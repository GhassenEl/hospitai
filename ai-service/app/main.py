from __future__ import annotations

from fastapi import FastAPI
from pydantic import BaseModel, Field
import random

app = FastAPI(title="HospitAI Vision Service", version="1.0.0")


class AnalyzeRequest(BaseModel):
    kind: str = Field(default="xray", pattern="^(xray|ppe|fall)$")
    inputLabel: str = "sample"
    jobId: str | None = None


@app.get("/health")
def health():
    return {
        "ok": True,
        "service": "hospitai-ai",
        "engines": ["tensorflow-lite-sim", "yolo-sim"],
    }


@app.post("/analyze")
def analyze(req: AnalyzeRequest):
    """
    Simulation pédagogique TensorFlow / YOLO.
    Remplacer par un vrai modèle (.pt / SavedModel) en production.
    """
    rng = random.Random(hash((req.kind, req.inputLabel)) & 0xFFFFFFFF)

    if req.kind == "xray":
        labels = [
            ("normal", 0.88),
            ("opacity_suspect", 0.76),
            ("consolidation", 0.69),
            ("cardiomegaly_hint", 0.62),
        ]
        label, base = labels[rng.randrange(len(labels))]
        return {
            "engine": "tensorflow-lite-sim",
            "kind": req.kind,
            "inputLabel": req.inputLabel,
            "jobId": req.jobId,
            "label": label,
            "confidence": round(min(0.98, base + rng.random() * 0.1), 3),
            "findings": [
                "Analyse radio thorax (pipeline TF simulé)",
                f"Classe dominante: {label}",
            ],
            "boxes": [],
        }

    if req.kind == "ppe":
        missing = rng.choice([["mask"], ["gloves"], ["gown"], []])
        return {
            "engine": "yolo-sim",
            "kind": req.kind,
            "inputLabel": req.inputLabel,
            "jobId": req.jobId,
            "label": "ppe_ok" if not missing else "ppe_violation",
            "confidence": round(0.8 + rng.random() * 0.15, 3),
            "findings": (
                ["EPI complets détectés"]
                if not missing
                else [f"EPI manquant: {', '.join(missing)}"]
            ),
            "boxes": [{"class": m, "xyxy": [10, 20, 80, 120], "conf": 0.91} for m in missing],
        }

    fall = rng.random() > 0.7
    return {
        "engine": "yolo-sim",
        "kind": req.kind,
        "inputLabel": req.inputLabel,
        "jobId": req.jobId,
        "label": "fall_detected" if fall else "no_fall",
        "confidence": round(0.75 + rng.random() * 0.2, 3),
        "findings": ["Chute probable — alerter le personnel"] if fall else ["Aucune chute"],
        "boxes": [{"class": "person_down", "xyxy": [40, 60, 200, 300], "conf": 0.87}] if fall else [],
    }
