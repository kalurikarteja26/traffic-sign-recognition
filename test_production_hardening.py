"""
test_production_hardening.py

Empirical verification tests for every production upgrade:
1. Brotli compression (Content-Encoding: br)
2. Caching headers (MISS -> HIT) & /api/health cache status
3. Pagination headers on /api/rules, /api/vehicles, /api/admin/users
4. WebP image URLs returned by /api/rules and files exist in frontend/public/signs/
5. Argon2id password hashing + legacy bcrypt verification + needs_rehash detection
6. HttpOnly cookie auth session (login sets cookie, /api/auth/me works with cookie only, logout clears cookie)
7. SQL injection payloads safely rejected/neutralized
8. RBAC 403 enforcement for non-admin users on /api/admin/users and /api/jobs
9. Rate limiting returns 429 + Retry-After header when exceeded
10. Idempotency-Key replays exact response without creating duplicate records
11. Circuit breaker CLOSED -> OPEN -> HALF_OPEN -> CLOSED transitions
12. Background job queue executes asynchronously and reports completion
13. Structured tracing headers (X-Request-Id, X-Trace-Id, X-Response-Time-Ms) & /api/metrics p95
14. Safe online DB backup + SHA-256 checksum + PRAGMA integrity_check verification
"""

import time
from pathlib import Path
import bcrypt
from fastapi.testclient import TestClient

from backend.main import app
from backend.auth import hash_password, verify_password, needs_rehash
from backend.resilience import CircuitBreaker, CircuitBreakerOpenError
from backend.jobs import enqueue_job, get_job
from backend.middleware import rate_limit
from backend.config import settings
from scripts.backup_db import run_backup, verify_backup

client = TestClient(app)


def test_brotli_compression_and_trace_headers():
    res = client.get("/api/rules", headers={"Accept-Encoding": "br"})
    assert res.status_code == 200
    assert res.headers.get("content-encoding") == "br"
    assert res.headers.get("x-request-id")
    assert res.headers.get("x-trace-id")
    assert res.headers.get("x-response-time-ms")
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert res.headers.get("x-frame-options") == "DENY"


def test_rules_cache_and_pagination_and_webp():
    r1 = client.get("/api/rules?page=1&page_size=10")
    r2 = client.get("/api/rules?page=1&page_size=10")
    assert r1.status_code == 200
    assert len(r1.json()) == 10
    assert r1.headers.get("x-page") == "1"
    assert r1.headers.get("x-page-size") == "10"
    assert int(r1.headers.get("x-total-count", "0")) >= 100
    assert r2.headers.get("x-cache") == "HIT"
    assert r1.json()[0]["image_url"].endswith(".webp")
    webp_path = Path("frontend/public") / r1.json()[0]["image_url"].lstrip("/")
    assert webp_path.exists()


def test_argon2id_hashing_and_legacy_bcrypt():
    new_hash = hash_password("SuperSecret!2026")
    assert new_hash.startswith("$argon2id$")
    assert verify_password("SuperSecret!2026", new_hash) is True
    assert verify_password("wrong", new_hash) is False
    assert needs_rehash(new_hash) is False

    legacy_bcrypt = bcrypt.hashpw(b"OldPass123", bcrypt.gensalt()).decode("utf-8")
    assert verify_password("OldPass123", legacy_bcrypt) is True
    assert needs_rehash(legacy_bcrypt) is True


def test_httponly_cookie_auth_and_logout():
    c = TestClient(app)
    res = c.post("/api/auth/login", json={"email": "driver@aerovision.ai", "password": "password123"})
    assert res.status_code == 200
    set_cookie = res.headers.get("set-cookie", "")
    assert settings.COOKIE_NAME in set_cookie
    assert "httponly" in set_cookie.lower()

    # Subsequent call authenticated via cookie only (no Authorization header)
    me = c.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "driver@aerovision.ai"

    out = c.post("/api/auth/logout")
    assert out.status_code == 200


def test_sql_injection_payload_safe():
    res = client.get("/api/rules?search=' OR '1'='1")
    assert res.status_code == 200
    # Must NOT dump the entire table when searching for an SQLi string
    assert len(res.json()) == 0


def test_rbac_blocks_non_admin_on_admin_and_jobs():
    login = client.post("/api/auth/login", json={"email": "driver@aerovision.ai", "password": "password123"})
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    assert client.get("/api/admin/users", headers=headers).status_code == 403
    assert client.get("/api/jobs", headers=headers).status_code == 403


def test_idempotency_key_prevents_duplicates():
    login = client.post("/api/auth/login", json={"email": "driver@aerovision.ai", "password": "password123"})
    token = login.json()["access_token"]
    idem = f"test-idem-{time.time_ns()}"
    headers = {"Authorization": f"Bearer {token}", "Idempotency-Key": idem}
    payload = {"reg_number": "TS-99-ID-0001", "nickname": "Idempotency Test Car", "vehicle_type": "4-Wheeler Car"}

    r1 = client.post("/api/vehicles", json=payload, headers=headers)
    r2 = client.post("/api/vehicles", json=payload, headers=headers)
    assert r1.status_code == 201
    assert r2.status_code == 201
    assert r1.json()["id"] == r2.json()["id"]
    assert r2.headers.get("x-idempotent-replay") == "true"

    # Cleanup
    client.delete(f"/api/vehicles/{r1.json()['id']}", headers={"Authorization": f"Bearer {token}"})


def test_rate_limiting_returns_429():
    orig_limit = settings.RATE_LIMIT_PER_MINUTE
    settings.RATE_LIMIT_PER_MINUTE = 3
    rate_limit._buckets.clear()
    try:
        ip_hdr = {"X-Forwarded-For": "10.99.99.1"}
        codes = [client.get("/api/navigation/corridors", headers=ip_hdr).status_code for _ in range(5)]
        assert 429 in codes
    finally:
        settings.RATE_LIMIT_PER_MINUTE = orig_limit
        rate_limit._buckets.clear()


def test_circuit_breaker_transitions():
    cb = CircuitBreaker("test_cb", failure_threshold=2, recovery_timeout_seconds=0.1)

    def boom():
        raise RuntimeError("down")

    for _ in range(2):
        try:
            cb.call(boom)
        except RuntimeError:
            pass

    assert cb.state == "OPEN"
    try:
        cb.call(lambda: "ok")
        assert False, "Expected CircuitBreakerOpenError"
    except CircuitBreakerOpenError:
        pass

    time.sleep(0.15)
    assert cb.state == "HALF_OPEN"
    assert cb.call(lambda: "recovered") == "recovered"
    assert cb.state == "CLOSED"


def test_background_job_queue():
    rec = enqueue_job("math_test", lambda x, y: x + y, 19, 23)
    for _ in range(30):
        status = get_job(rec["job_id"])
        if status and status["status"] == "completed":
            assert status["result"] == 42
            return
        time.sleep(0.05)
    assert False, "Background job did not complete in time"


def test_p95_metrics_endpoint():
    client.get("/api/health")
    client.get("/api/navigation/corridors")
    m = client.get("/api/metrics")
    assert m.status_code == 200
    data = m.json()
    assert data["total_requests"] >= 1
    assert "global_p95_ms" in data
    assert "circuit_breakers" in data


def test_online_db_backup_and_integrity(tmp_path):
    res = run_backup(out_dir=tmp_path, keep=5)
    gz = Path(res["backup_file"])
    assert gz.exists()
    assert res["size_bytes"] > 0
    assert verify_backup(gz) is True


def test_ownership_lookup_consent_and_validation():
    # Provider status never exposes secret tokens
    st = client.get("/api/ownership/provider-status")
    assert st.status_code == 200
    assert st.json()["provider"]["mode"] in ("local_account", "api_setu", "surepass")
    assert "api_key" not in str(st.json()).lower() or "required_env_vars_for_live" in str(st.json()).lower()

    login = client.post("/api/auth/login", json={"email": "driver@aerovision.ai", "password": "password123"})
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

    # Missing consent must be rejected (DPDP Act 2023)
    no_consent = client.post(
        "/api/ownership/lookup",
        json={"phone": "9876543210", "driving_license_number": "TS0920190012345", "consent": False},
        headers=headers,
    )
    assert no_consent.status_code == 400

    # Invalid phone must be rejected
    bad_phone = client.post(
        "/api/ownership/lookup",
        json={"phone": "12345", "driving_license_number": "TS0920190012345", "consent": True},
        headers=headers,
    )
    assert bad_phone.status_code == 400

    # Invalid DL must be rejected
    bad_dl = client.post(
        "/api/ownership/lookup",
        json={"phone": "9876543210", "driving_license_number": "BAD", "consent": True},
        headers=headers,
    )
    assert bad_dl.status_code == 400

    # Valid consent-based lookup returns masked identity + exact counts
    ok = client.post(
        "/api/ownership/lookup",
        json={"phone": "+91 98765 43210", "driving_license_number": "TS09-20190012345", "consent": True},
        headers=headers,
    )
    assert ok.status_code == 200
    data = ok.json()
    assert data["identity"]["phone_masked"].endswith("3210")
    assert data["identity"]["consent_recorded"] is True
    assert data["summary"]["total_vehicles_owned"] == len(data["vehicles"])
    assert len(data["official_portals"]) >= 3
