from dotenv import load_dotenv
load_dotenv()

from getpass import getpass
import bcrypt
from utils.db import get_db

name = "Admin"
email = input("Admin email: ").strip().lower()
password = getpass("Password: ").encode()

if "@" not in email or not 8 <= len(password) <= 72:
    raise SystemExit("Valid email and 8-72 char password venum")

hashed = bcrypt.hashpw(password, bcrypt.gensalt()).decode()

db = get_db()
cur = db.cursor()
cur.execute(
    "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, 'admin')",
    (name, email, hashed),
)
db.commit()
db.close()
print("Admin created")