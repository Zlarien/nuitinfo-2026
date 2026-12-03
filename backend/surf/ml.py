"""Analyse d'une photo de plage. Seul point d'entrée : analyze(path).

Le reste du backend n'appelle que cette fonction : la zone ML remplace l'intérieur
(modèle ONNX, YOLO, etc.) sans toucher aux vues ni à l'API.
Contrat de retour : {"waste_count": int, "pollution_score": float 0..100, "labels": [str]}.
"""
from PIL import Image, ImageStat


def analyze(path):
    # ponytail: heuristique de couleur en attendant le vrai modèle de la zone ML.
    # Plus l'image est terne et brunâtre, plus le score monte. Ne détecte aucun déchet.
    with Image.open(path) as img:
        r, g, b = ImageStat.Stat(img.convert("RGB").resize((128, 128))).mean
    brownness = max(0.0, (r - b) / 255)
    dullness = 1 - (max(r, g, b) - min(r, g, b)) / 255
    score = round(min(100.0, 100 * (0.6 * brownness + 0.4 * dullness)), 1)
    return {"waste_count": 0, "pollution_score": score, "labels": ["heuristique-couleur"]}
