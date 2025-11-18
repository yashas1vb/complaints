# train_text_model.py

import os
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.utils.class_weight import compute_class_weight
import numpy as np
import pickle

# ---------------- LOAD DATA ----------------
df = pd.read_csv("dataset/text_dataset.csv")

# Ensure correct column names
assert "complaint_text" in df.columns, "❌ Column 'complaint_text' missing!"
assert "category" in df.columns, "❌ Column 'category' missing!"

X = df["complaint_text"].astype(str)
y = df["category"].astype(str)

# ---------------- FIX CLASS IMBALANCE ----------------
classes = np.unique(y)

class_weights = compute_class_weight(
    class_weight="balanced",
    classes=classes,
    y=y
)

class_weight_dict = {
    cls: weight for cls, weight in zip(classes, class_weights)
}

print("\n=== CLASS WEIGHTS USED ===")
print(class_weight_dict)

# ---------------- VECTORIZATION ----------------
vectorizer = TfidfVectorizer(
    stop_words='english',
    max_features=5000,
    ngram_range=(1, 2)
)

X_vec = vectorizer.fit_transform(X)

# ---------------- TRAIN / TEST SPLIT ----------------
X_train, X_test, y_train, y_test = train_test_split(
    X_vec, y, test_size=0.2, random_state=42, stratify=y
)

print("\nDataset split complete.")

# ---------------- TRAIN MODEL ----------------
# Logistic Regression performs significantly better than Naive Bayes
model = LogisticRegression(
    max_iter=300,
    class_weight=class_weight_dict
)

print("\nTraining model...")
model.fit(X_train, y_train)

# ---------------- EVALUATION ----------------
print("\n=== MODEL EVALUATION ===")
y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))

# ---------------- SAVE MODEL + VECTORIZER ----------------
os.makedirs("models", exist_ok=True)

with open("models/text_model.pkl", "wb") as f:
    pickle.dump(model, f)

with open("models/text_vectorizer.pkl", "wb") as f:
    pickle.dump(vectorizer, f)

print("\n✔ Model & vectorizer saved successfully in /models")
