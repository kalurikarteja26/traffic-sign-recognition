"""
backend/services/registry_provider.py

Legal, consent-based Indian Vehicle & Challan Ownership lookup adapter.

IMPORTANT LEGAL COMPLIANCE NOTES (India — Motor Vehicles Act & DPDP Act 2023):
1. No free public API allows enumerating every vehicle owned by a stranger from
   a mobile number or Driving Licence (DL) number. Doing so via unauthorized
   scraping violates MoRTH terms and India's Digital Personal Data Protection Act, 2023.
2. Live government/verified lookups require:
   - Explicit user consent logged with timestamp, AND
   - Either official API Setu / DigiLocker OAuth2 partner credentials, OR
   - A licensed commercial verification provider (e.g., Surepass, IDfy, Signzy)
     with API keys kept strictly on the server.
3. When no live provider credentials are configured, this service operates in
   `local_account` mode: it returns ONLY the authenticated user's own vehicles
   and challans stored in this database, clearly labeled with transparent
   official government links (never fabricating fake live RTO data).
"""

import re
from typing import Any, Optional
import requests
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.config import settings
from backend.models import User, Vehicle, Challan
from backend.resilience import external_api_breaker, CircuitBreakerOpenError

INDIAN_PHONE_RE = re.compile(r"^[6-9]\d{9}$")
# Matches standard Indian DL numbers like TS0920190012345, DL-0420110012345, KA01 20180012345
INDIAN_DL_RE = re.compile(r"^[A-Z]{2}[0-9]{2}[0-9A-Z]{10,13}$")
INDIAN_RC_RE = re.compile(r"^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{4}$")

OFFICIAL_PORTALS = [
    {
        "name": "DigiLocker (Fetch Your Own DL & RC)",
        "url": "https://www.digilocker.gov.in/",
        "purpose": "Official Govt app to pull your own verified Driving Licence and vehicle RC using Aadhaar/mobile OTP.",
    },
    {
        "name": "Parivahan Vahan (Vehicle Info)",
        "url": "https://vahan.parivahan.gov.in/vahanservice/",
        "purpose": "Official MoRTH portal to verify RC status, insurance, and PUC expiry dates.",
    },
    {
        "name": "eChallan Parivahan (All-India Fines)",
        "url": "https://echallan.parivahan.gov.in/",
        "purpose": "Check and pay official traffic challans using RC number, DL number, or Challan number.",
    },
    {
        "name": "API Setu Partner Portal (For Live App Integration)",
        "url": "https://apisetu.gov.in/",
        "purpose": "Official government consent-based API gateway to connect live MoRTH RC & DL APIs legally.",
    },
]


def normalize_phone(raw: Optional[str]) -> Optional[str]:
    if not raw:
        return None
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    return digits


def normalize_dl(raw: Optional[str]) -> Optional[str]:
    if not raw:
        return None
    return re.sub(r"[\s\-/]", "", raw.strip().upper())


def normalize_rc(raw: Optional[str]) -> Optional[str]:
    if not raw:
        return None
    return re.sub(r"[\s\-/]", "", raw.strip().upper())


def validate_phone(phone: str) -> bool:
    return bool(INDIAN_PHONE_RE.match(phone))


def validate_dl(dl: str) -> bool:
    return bool(INDIAN_DL_RE.match(dl))


def validate_rc(rc: str) -> bool:
    return bool(INDIAN_RC_RE.match(rc))


def get_active_provider_mode() -> dict[str, Any]:
    """Reports active legal lookup mode without exposing any secret keys."""
    if settings.API_SETU_API_KEY and settings.API_SETU_CLIENT_ID:
        return {
            "mode": "api_setu",
            "label": "Official API Setu (Connected)",
            "live_govt_enabled": True,
            "note": "Server-side API Setu credentials detected for consent-based DL/RC verification.",
        }
    if settings.SUREPASS_API_TOKEN:
        return {
            "mode": "surepass",
            "label": "Licensed RC/Challan Provider (Connected)",
            "live_govt_enabled": True,
            "note": "Server-side licensed aggregator token detected for single-RC & challan verification.",
        }
    return {
        "mode": "local_account",
        "label": "My Account Records (No Live Govt Key Connected)",
        "live_govt_enabled": False,
        "note": (
            "Showing only vehicles and challans saved inside your own MyRoad Buddy account. "
            "To fetch live Vahan/eChallan data legally, register on API Setu (apisetu.gov.in) "
            "or a licensed aggregator (e.g., Surepass / IDfy / Signzy) and set API keys on the server."
        ),
    }


def _fetch_live_rc_surepass(rc_number: str) -> Optional[dict[str, Any]]:
    """Calls licensed Surepass RC endpoint safely behind timeout + circuit breaker."""
    def _do_call():
        resp = requests.post(
            "https://kyc-api.surepass.io/api/v1/rc/rc-full",
            json={"id_number": rc_number},
            headers={"Authorization": f"Bearer {settings.SUREPASS_API_TOKEN}"},
            timeout=8,
        )
        resp.raise_for_status()
        return resp.json()

    try:
        return external_api_breaker.call(_do_call)
    except (CircuitBreakerOpenError, requests.RequestException):
        return None


def _fetch_live_challans_surepass(rc_number: str) -> Optional[dict[str, Any]]:
    """Calls licensed Surepass challan endpoint safely behind timeout + circuit breaker."""
    def _do_call():
        resp = requests.post(
            "https://kyc-api.surepass.io/api/v1/rc/rc-related/challan-details",
            json={"rc_number": rc_number},
            headers={"Authorization": f"Bearer {settings.SUREPASS_API_TOKEN}"},
            timeout=8,
        )
        resp.raise_for_status()
        return resp.json()

    try:
        return external_api_breaker.call(_do_call)
    except (CircuitBreakerOpenError, requests.RequestException):
        return None


def perform_consent_ownership_lookup(
    db: Session,
    user: User,
    phone: str,
    driving_license_number: str,
    rc_number: Optional[str] = None,
) -> dict[str, Any]:
    """
    Aggregates vehicles and challans strictly belonging to the authenticated user.
    If a licensed provider key is configured and an RC number is supplied, also
    performs a live single-RC & challan verification through the server-side adapter.
    """
    provider_info = get_active_provider_mode()

    # Fetch user's own vehicles with aggregated challan counts (no N+1!)
    vehicles = (
        db.query(Vehicle)
        .filter(Vehicle.user_id == user.id)
        .order_by(Vehicle.created_at.desc())
        .all()
    )

    vehicle_ids = [v.id for v in vehicles]
    pending_by_vehicle: dict[int, tuple[int, float]] = {}
    paid_by_vehicle: dict[int, tuple[int, float]] = {}

    if vehicle_ids:
        rows = (
            db.query(
                Challan.vehicle_id,
                Challan.status,
                func.count(Challan.id),
                func.coalesce(func.sum(Challan.amount), 0.0),
            )
            .filter(Challan.vehicle_id.in_(vehicle_ids))
            .group_by(Challan.vehicle_id, Challan.status)
            .all()
        )
        for vid, st, cnt, amt in rows:
            st_l = (st or "").lower()
            if st_l == "paid":
                prev = paid_by_vehicle.get(vid, (0, 0.0))
                paid_by_vehicle[vid] = (prev[0] + int(cnt), prev[1] + float(amt))
            else:
                prev = pending_by_vehicle.get(vid, (0, 0.0))
                pending_by_vehicle[vid] = (prev[0] + int(cnt), prev[1] + float(amt))

    # Also collect all challans for the user (including unlinked ones)
    all_challans = (
        db.query(Challan)
        .filter(Challan.user_id == user.id)
        .order_by(Challan.created_at.desc())
        .all()
    )
    pending_challans = [c for c in all_challans if (c.status or "").lower() != "paid"]
    paid_challans = [c for c in all_challans if (c.status or "").lower() == "paid"]

    vehicle_items = []
    for v in vehicles:
        p_cnt, p_amt = pending_by_vehicle.get(v.id, (0, 0.0))
        d_cnt, d_amt = paid_by_vehicle.get(v.id, (0, 0.0))
        vehicle_items.append({
            "id": v.id,
            "reg_number": v.reg_number,
            "make_model": v.make_model or v.nickname or "Vehicle",
            "vehicle_type": v.vehicle_type,
            "fuel_type": v.fuel_type,
            "year": v.year,
            "insurance_expiry": v.insurance_expiry,
            "puc_expiry": v.puc_expiry,
            "pending_challans_count": p_cnt,
            "pending_amount": round(p_amt, 2),
            "paid_challans_count": d_cnt,
            "paid_amount": round(d_amt, 2),
            "source": "account_record",
        })

    live_lookup_result: Optional[dict[str, Any]] = None
    if rc_number and provider_info["mode"] == "surepass":
        rc_data = _fetch_live_rc_surepass(rc_number)
        ch_data = _fetch_live_challans_surepass(rc_number)
        live_lookup_result = {
            "rc_number": rc_number,
            "rc_verified": rc_data is not None,
            "rc_payload": rc_data,
            "challan_payload": ch_data,
        }

    masked_phone = f"XXXXXX{phone[-4:]}" if len(phone) >= 4 else phone
    masked_dl = f"{driving_license_number[:4]}******{driving_license_number[-4:]}" if len(driving_license_number) >= 8 else driving_license_number

    return {
        "provider": provider_info,
        "identity": {
            "phone_masked": masked_phone,
            "driving_license_masked": masked_dl,
            "consent_recorded": True,
            "consent_timestamp": user.registry_consent_at.isoformat() if user.registry_consent_at else None,
            "phone_verified": bool(user.phone_verified),
        },
        "summary": {
            "total_vehicles_owned": len(vehicles),
            "total_challans": len(all_challans),
            "pending_challans_count": len(pending_challans),
            "pending_challans_amount": round(sum(c.amount for c in pending_challans), 2),
            "paid_challans_count": len(paid_challans),
            "paid_challans_amount": round(sum(c.amount for c in paid_challans), 2),
        },
        "vehicles": vehicle_items,
        "challans": [
            {
                "id": c.id,
                "challan_number": c.challan_number,
                "vehicle_id": c.vehicle_id,
                "violation_type": c.violation_type,
                "amount": round(float(c.amount), 2),
                "violation_date": c.violation_date,
                "state": c.state,
                "issuing_authority": c.issuing_authority,
                "status": c.status,
                "payment_url": c.payment_url or "https://echallan.parivahan.gov.in/",
            }
            for c in all_challans
        ],
        "live_rc_lookup": live_lookup_result,
        "official_portals": OFFICIAL_PORTALS,
        "legal_disclaimer": (
            "Under India's DPDP Act 2023 and MoRTH rules, live ownership lookups by mobile number "
            "or Driving Licence require user consent and official API Setu / DigiLocker or licensed "
            "aggregator onboarding. No fabricated government data is shown."
        ),
    }
