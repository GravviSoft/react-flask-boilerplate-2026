import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

cors_origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "").split(",") if origin.strip()]
if cors_origins:
    CORS(app, resources={r"/api/*": {"origins": cors_origins}})
else:
    CORS(app)


@app.get("/api/health")
def health():
    return jsonify(
        {
            "status": "ok",
            "app_slug": os.getenv("APP_SLUG", "myapp"),
            "dev_app_domain": os.getenv("DEV_APP_DOMAIN", "myapp.localhost"),
            "app_domain": os.getenv("APP_DOMAIN", "myapp.example.com"),
            "api_base_url": os.getenv("REACT_APP_API_BASE_URL", "/api"),
        }
    )


@app.get("/api/message")
def message():
    return jsonify(
        {
            "message": "Backend is running.",
            "note": "This starter is set up for same-domain routing through Traefik.",
        }
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "7000")), debug=True)
