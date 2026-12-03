"""Analyse d'une photo de plage. Seul point d'entrée : analyze(path).

Le reste du backend n'appelle que cette fonction : la zone ML remplace l'intérieur
(modèle ONNX, YOLO, etc.) sans toucher aux vues ni à l'API.
Contrat de retour : {"waste_count": int, "pollution_score": float 0..100, "labels": [str]}.
"""
from pathlib import Path

from ultralytics import YOLO


MODEL_PATH = Path(__file__).with_name("yolo11s.pt")
WASTE_CLASSES = {
    "bottle",
    "wine glass",
    "cup",
    "bowl",
    "fork",
    "knife",
    "spoon",
    "handbag",
    "backpack",
    "suitcase",
}
MODEL = None


def _get_model():
    global MODEL
    if MODEL is None:
        MODEL = YOLO(str(MODEL_PATH))
    return MODEL


def analyze(path):
    model = _get_model()
    results = model.predict(source=path, imgsz=640, conf=0.25, verbose=False)

    labels = set()
    waste_count = 0
    for result in results:
        if result.boxes is None:
            continue
        class_ids = result.boxes.cls.tolist()
        confidences = result.boxes.conf.tolist()
        for class_id, confidence in zip(class_ids, confidences):
            if confidence < 0.25:
                continue
            label = model.names[int(class_id)]
            if label in WASTE_CLASSES:
                waste_count += 1
                labels.add(label)

    pollution_score = round(min(100.0, waste_count * 12.5), 1)
    return {
        "waste_count": waste_count,
        "pollution_score": pollution_score,
        "labels": sorted(labels),
    }
