# -----------------------------------------------------------
# inference.py - Clean ML Text Prediction Server
# -----------------------------------------------------------

from flask import Flask, request, jsonify
import pickle
import os
import traceback
from flask_cors import CORS  # Optional but helpful

app = Flask(__name__)
CORS(app)  # Allow requests from Node.js or frontend

# ---------------------- MODEL PATHS ----------------------
CATEGORY_MODEL_PATH = "./models/text_model.pkl"
CATEGORY_VECTORIZER_PATH = "./models/text_vectorizer.pkl"

URGENCY_MODEL_PATH = "./models/urgency_model.pkl"
URGENCY_VECTORIZER_PATH = "./models/urgency_vectorizer.pkl"


# ---------------------- SAFE LOADING ----------------------
def safe_load(path):
    try:
        if os.path.exists(path):
            with open(path, "rb") as f:
                return pickle.load(f)
        print(f"⚠️ Missing file: {path}")
        return None
    except Exception as e:
        print(f"❌ Error loading {path}: {e}")
        return None


category_model = safe_load(CATEGORY_MODEL_PATH)
category_vectorizer = safe_load(CATEGORY_VECTORIZER_PATH)

urgency_model = safe_load(URGENCY_MODEL_PATH)
urgency_vectorizer = safe_load(URGENCY_VECTORIZER_PATH)


# ---------------------- ROUTE /predict ----------------------
@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json or {}
        raw_text = data.get("text", "")

        if raw_text is None:
            raw_text = ""

        text = raw_text.strip()

        # Empty description → Node.js fallback applies
        if not text:
            return jsonify({
                "success": True,
                "category": None,
                "urgency": None
            })

        # ---------- CATEGORY ----------
        category_pred = None
        if category_model and category_vectorizer:
            try:
                vec = category_vectorizer.transform([text])
                category_pred = category_model.predict(vec)[0]
            except Exception as e:
                print("⚠️ Category model failed:", e)

        # ---------- URGENCY ----------
        urgency_pred = None
        if urgency_model and urgency_vectorizer:
            try:
                vec2 = urgency_vectorizer.transform([text])
                urgency_pred = urgency_model.predict(vec2)[0]
            except Exception as e:
                print("⚠️ Urgency model failed:", e)

        return jsonify({
            "success": True,
            "category": category_pred,
            "urgency": urgency_pred
        })

    except Exception as e:
        print("🔥 PYTHON SERVER CRASH:", e)
        traceback.print_exc()
        return jsonify({
            "success": False,
            "category": None,
            "urgency": None,
            "error": str(e)
        })


# ---------------------- START SERVER ----------------------
if __name__ == "__main__":
    print("🚀 ML Server Ready: http://localhost:7000/predict")
    # Avoids double-loading bug on Windows
    app.run(host="0.0.0.0", port=7000, debug=False)
