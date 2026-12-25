"""
scripts/backup_db.py

Creates a safe online backup of the SQLite database (using sqlite3's backup API
so writes never corrupt the snapshot), compresses it with gzip, writes a SHA-256
checksum, prunes old backups past retention count, and can verify restoring.

Usage:
    python scripts/backup_db.py
    python scripts/backup_db.py --verify
"""

import argparse
import gzip
import hashlib
import shutil
import sqlite3
import tempfile
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB = BASE_DIR / "aerovision.db"
BACKUP_DIR = BASE_DIR / "backups"
KEEP_LATEST = 14


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def run_backup(db_path: Path = DEFAULT_DB, out_dir: Path = BACKUP_DIR, keep: int = KEEP_LATEST) -> dict:
    if not db_path.exists():
        raise FileNotFoundError(f"Database file not found: {db_path}")

    out_dir.mkdir(parents=True, exist_ok=True)
    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    raw_backup = out_dir / f"myroad_{ts}.db"
    gz_backup = out_dir / f"myroad_{ts}.db.gz"
    sha_file = out_dir / f"myroad_{ts}.db.gz.sha256"

    src = sqlite3.connect(str(db_path))
    dst = sqlite3.connect(str(raw_backup))
    try:
        src.backup(dst)
    finally:
        dst.close()
        src.close()

    with raw_backup.open("rb") as f_in, gzip.open(gz_backup, "wb", compresslevel=6) as f_out:
        shutil.copyfileobj(f_in, f_out)
    raw_backup.unlink(missing_ok=True)

    digest = sha256_file(gz_backup)
    sha_file.write_text(f"{digest}  {gz_backup.name}\n", encoding="utf-8")

    # Prune old backups
    archives = sorted(out_dir.glob("myroad_*.db.gz"), reverse=True)
    for old in archives[keep:]:
        old.unlink(missing_ok=True)
        Path(str(old) + ".sha256").unlink(missing_ok=True)

    return {
        "backup_file": str(gz_backup),
        "size_bytes": gz_backup.stat().st_size,
        "sha256": digest,
        "total_retained": min(len(archives), keep),
    }


def verify_backup(gz_path: Path) -> bool:
    sha_path = Path(str(gz_path) + ".sha256")
    if sha_path.exists():
        expected = sha_path.read_text(encoding="utf-8").split()[0]
        actual = sha256_file(gz_path)
        if expected != actual:
            raise ValueError(f"Checksum mismatch for {gz_path}")

    with tempfile.TemporaryDirectory() as tmp:
        restored = Path(tmp) / "restore_check.db"
        with gzip.open(gz_path, "rb") as f_in, restored.open("wb") as f_out:
            shutil.copyfileobj(f_in, f_out)
        conn = sqlite3.connect(str(restored))
        try:
            row = conn.execute("PRAGMA integrity_check;").fetchone()
            if not row or row[0] != "ok":
                raise ValueError(f"SQLite integrity check failed: {row}")
        finally:
            conn.close()
    return True


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Safe online DB backup & integrity verification")
    parser.add_argument("--verify", action="store_true", help="Decompress and run PRAGMA integrity_check")
    args = parser.parse_args()

    result = run_backup()
    print(f"Backup created: {result['backup_file']} ({result['size_bytes']:,} bytes)")
    print(f"SHA-256: {result['sha256']}")
    if args.verify:
        verify_backup(Path(result["backup_file"]))
        print("Restore verification: OK (PRAGMA integrity_check passed)")
