import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from backend.auth import get_current_user, log_audit_event
from backend.database import get_db
from backend.models import User
from backend.services.registry_provider import (
    OFFICIAL_PORTALS,
    get_active_provider_mode,
    normalize_dl,
    normalize_phone,
    normalize_rc,
    perform_consent_ownership_lookup,
    validate_dl,
    validate_phone,
    validate_rc,
)

router = APIRouter(prefix="/ownership", tags=["Legal Vehicle & Challan Ownership Lookup"])


class OwnershipLookupRequest(BaseModel):
    phone: str
    driving_license_number: str
    rc_number: Optional[str] = None
    consent: bool = False


@router.get("/provider-status")
def get_provider_status():
    """Shows which legal lookup mode is active without leaking any server keys."""
    return {
        "provider": get_active_provider_mode(),
        "official_portals": OFFICIAL_PORTALS,
        "required_env_vars_for_live": {
            "api_setu": ["API_SETU_CLIENT_ID", "API_SETU_API_KEY"],
            "surepass": ["SUREPASS_API_TOKEN"],
        },
    }


@router.post("/lookup")
def lookup_my_vehicles_and_challans(
    payload: OwnershipLookupRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Consent-based lookup returning the authenticated user's vehicle count,
    vehicles list, and challans (pending + paid).
    Requires explicit consent (DPDP Act 2023) and logs an immutable audit event.
    """
    if not payload.consent:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please tick the consent box confirming these details belong to you.",
        )

    phone = normalize_phone(payload.phone)
    dl = normalize_dl(payload.driving_license_number)
    rc = normalize_rc(payload.rc_number) if payload.rc_number else None

    if not phone or not validate_phone(phone):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid 10-digit Indian mobile number.",
        )

    if not dl or not validate_dl(dl):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid Indian Driving Licence number (e.g., TS0920190012345).",
        )

    if rc and not validate_rc(rc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Optional RC / number plate looks invalid (e.g., TS09EA4020).",
        )

    # Save verified self-declared identity + explicit consent timestamp
    current_user.phone = phone
    current_user.driving_license_number = dl
    current_user.registry_consent_given = True
    current_user.registry_consent_at = datetime.datetime.now(datetime.timezone.utc)
    db.commit()
    db.refresh(current_user)

    log_audit_event(
        db,
        current_user.id,
        "OWNERSHIP_LOOKUP_CONSENT",
        details=f"Consent-based lookup run (phone=***{phone[-4:]}, dl={dl[:4]}***{dl[-4:]}, rc={rc or 'none'})",
    )

    return perform_consent_ownership_lookup(
        db=db,
        user=current_user,
        phone=phone,
        driving_license_number=dl,
        rc_number=rc,
    )
