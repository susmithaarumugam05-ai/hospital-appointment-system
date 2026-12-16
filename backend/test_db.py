from dotenv import load_dotenv
load_dotenv()

from utils.db import get_db

db = get_db()
cur = db.cursor()
cur.execute("SHOW TABLES")
print(cur.fetchall())
db.close()