"""Create test_admin and test_user in the local backend DB and write their
credentials to an env file (path = first argument). Idempotent: existing users
and an existing env file are left alone. Passwords are never printed.

Run from the backend api dir:
  PYTHONPATH=. .venv/bin/python <this script> <path/to/.env.test.local>
"""
import os
import secrets
import sys

from sqlalchemy import func

from app.database import SessionLocal
from app.models.user import RoleEnum, User
from app.security.utils import get_password_hash

USERS = [
    ("TEST_ADMIN", "test_admin", RoleEnum.ADMIN),
    ("TEST_USER", "test_user", RoleEnum.USER),
]


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: add_test_users.py <env-file-path>")
        return 2
    env_path = sys.argv[1]
    if os.path.exists(env_path):
        print(f"{env_path} already exists; leaving it and the users alone")
        return 0

    db = SessionLocal()
    lines = []
    try:
        existing = [u for _, u, _ in USERS if db.query(User).filter(User.username == u).first()]
        if existing:
            print(f"users already exist ({', '.join(existing)}); nothing changed")
            return 0
        for prefix, username, role in USERS:
            password = secrets.token_urlsafe(16)
            # Core insert with explicit id: the ORM insert of User fails on this
            # SQLAlchemy version (sentinel-column error on users.id).
            next_id = (db.query(func.max(User.id)).scalar() or 0) + 1
            db.execute(
                User.__table__.insert().values(
                    id=next_id,
                    username=username,
                    password=get_password_hash(password),
                    role_name=role,
                )
            )
            lines.append(f"{prefix}_USERNAME={username}\n{prefix}_PASSWORD={password}\n")
        db.commit()
    finally:
        db.close()

    fd = os.open(env_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "w") as f:
        f.write("".join(lines))
    print(f"created test users; credentials written to {env_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
