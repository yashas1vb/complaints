# train_urgency_model.py

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.utils.class_weight import compute_class_weight
import numpy as np
import pickle
import os

# ---------------- LOAD DATA ----------------
df = pd.read_csv("dataset/text_dataset.csv")

# Validate columns
assert "complaint_text" in df.columns, "❌ Column 'complaint_text' missing!"
assert "urgency" in df.columns, "❌ Column 'urgency' missing!"

X = df["complaint_text"].astype(str)
y = df["urgency"].astype(str)   # Expected: Low, Medium, High

# ---------------- CLASS BALANCING ----------------
classes = np.unique(y)

class_weights = compute_class_weight(
    class_weight="balanced",
    classes=classes,
    y=y
)

class_weight_dict = {cls: w for cls, w in zip(classes, class_weights)}

print("\n=== CLASS WEIGHTS USED ===")
print(class_weight_dict)

# ---------------- TEXT VECTORIZATION ----------------
vectorizer = TfidfVectorizer(
    stop_words="english",
    ngram_range=(1, 2),
    max_features=5000
)

X_vec = vectorizer.fit_transform(X)

# ---------------- TRAIN / TEST SPLIT ----------------
X_train, X_test, y_train, y_test = train_test_split(
    X_vec, y, test_size=0.2, random_state=42, stratify=y
)

print("\nDataset split complete.")

# ---------------- TRAIN MODEL ----------------
model = LogisticRegression(
    max_iter=300,
    class_weight=class_weight_dict
)

print("\nTraining urgency model...")
model.fit(X_train, y_train)

# ---------------- EVALUATION ----------------
print("\n=== URGENCY MODEL REPORT ===")
y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))

# ---------------- SAVE OUTPUT ----------------
os.makedirs("models", exist_ok=True)

with open("models/urgency_model.pkl", "wb") as f:
    pickle.dump(model, f)

with open("models/urgency_vectorizer.pkl", "wb") as f:
    pickle.dump(vectorizer, f)

print("\n✔ Urgency model saved in /models")
