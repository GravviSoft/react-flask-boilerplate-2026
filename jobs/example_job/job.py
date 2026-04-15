import os
from dotenv import load_dotenv

load_dotenv()

print("Example ETL job ran successfully.")
print("APP_SLUG:", os.getenv("APP_SLUG", "myapp"))
print("APP_DOMAIN:", os.getenv("APP_DOMAIN", "myapp.example.com"))
