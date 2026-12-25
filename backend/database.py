from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker
from backend.config import settings

# Create engine with thread-checking disabled for SQLite
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def run_safe_schema_migrations() -> None:
    """Adds newly introduced nullable columns on existing databases without losing data."""
    try:
        insp = inspect(engine)
        if "users" not in insp.get_table_names():
            return
        existing_cols = {col["name"] for col in insp.get_columns("users")}
        additions = {
            "driving_license_number": "VARCHAR(60)",
            "phone_verified": "BOOLEAN DEFAULT 0",
            "registry_consent_given": "BOOLEAN DEFAULT 0",
            "registry_consent_at": "DATETIME",
        }
        with engine.begin() as conn:
            for col_name, col_type in additions.items():
                if col_name not in existing_cols:
                    conn.execute(text(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}"))
    except Exception as exc:
        print(f"[DB MIGRATION WARNING] {exc}")


def get_db():
    """Dependency that yields a database session and closes it cleanly."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
