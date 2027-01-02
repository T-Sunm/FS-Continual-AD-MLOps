"""Quiz 1, synthetic validation results. No MLflow dependency in Before."""
import json
import uuid
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/before")
records = {
    "run_012": ("V1", 1, 0.93, 0.991, 0.071),
    "run_013": ("V2", 1, 0.95, 0.913, 0.062),
    "run_014": ("V2", 4, 0.97, 0.951, 0.100),
    "run_015": ("V2", 4, 0.91, 0.983, 0.133),
    "run_016": ("V1", 8, 0.95, 0.974, 0.084),
    "run_017": ("V2", 4, 0.95, 0.967, 0.089),
    "run_018": ("V2", 8, 0.97, 0.946, 0.041),
    "run_019": ("V2", 8, 0.92, 0.979, 0.112),
}


class File(BaseModel):
    run: str
    name: Literal["metrics.json", "params.yaml"]


class Draft(BaseModel):
    view: Literal["lab", "files", "pipeline"] = "lab"
    pins: list[str] = Field(default_factory=list, max_length=8)
    editors: list[File] = Field(default_factory=list, max_length=2)
    candidate: str = ""
    attachment: str = ""
    message: str = Field("", max_length=1000)
    notes: str = Field("", max_length=10000)
    review: bool = False
    mission: bool = False


class Update(BaseModel):
    attempt_id: str
    revision: int
    draft: Draft


def create():
    runs = {}
    for key, (dataset, shots, quantile, recall, fpr) in records.items():
        runs[key] = {"metrics.json": {"dataset": dataset, "recall": recall, "fpr": fpr},
                     "params.yaml": {"dataset": dataset, "shots": shots, "quantile": quantile}}
    return dict(attempt_id=uuid.uuid4().hex, revision=0, runs=runs,
                scenario=dict(version=2, dataset="V2", max_fpr=0.1),
                draft=Draft().model_dump(), result=None)


def assess(s, d):
    if not d.candidate or not d.attachment:
        raise HTTPException(422, "Missing handover evidence")
    rule = s["scenario"]
    rows = {k: r["metrics.json"] for k, r in s["runs"].items()}
    row = rows[d.candidate]
    if row["dataset"] != rule["dataset"]:
        return "dataset"
    if row["fpr"] > rule["max_fpr"]:
        return "fpr"
    if any(r["dataset"] == rule["dataset"] and r["fpr"] <= rule["max_fpr"]
           and r["recall"] > row["recall"] for r in rows.values()):
        return "recall"
    if d.attachment != d.candidate:
        return "attachment"
    return "accepted"


def install(app, db, lock):
    with db:
        db.execute("CREATE TABLE IF NOT EXISTS before_attempts(id TEXT PRIMARY KEY, payload TEXT NOT NULL)")

    def save(s):
        with db:
            db.execute("INSERT INTO before_attempts VALUES (?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload",
                       (s["attempt_id"], json.dumps(s)))
        return s

    def current():
        row = db.execute("SELECT payload FROM before_attempts ORDER BY rowid DESC LIMIT 1").fetchone()
        return json.loads(row[0]) if row else save(create())

    @router.post("/session")
    def session():
        with lock:
            return current()

    @router.post("/{action}")
    def update(action: Literal["progress", "submit", "reset"], request: Update):
        with lock:
            s = current()
            if request.attempt_id != s["attempt_id"] or request.revision != s["revision"]:
                raise HTTPException(409, "Stale attempt")
            if action == "reset":
                return save(create())
            d = request.draft
            keys = [*d.pins, d.candidate, d.attachment, *(f.run for f in d.editors)]
            if any(k and k not in s["runs"] for k in keys) or any(not f.run for f in d.editors):
                raise HTTPException(422, "Unknown run")
            changed = any(s["draft"][k] != getattr(d, k) for k in ("candidate", "attachment", "message"))
            if changed and s["result"] == "accepted":
                raise HTTPException(409, "Already submitted")
            if changed:
                s["result"] = None
            if (d.mission or d.view == "pipeline") and s["result"] != "accepted":
                raise HTTPException(422, "Handover required")
            if action == "submit":
                s["result"] = assess(s, d)
                d.review = False
            s.update(revision=s["revision"] + 1, draft=d.model_dump())
            return save(s)

    app.include_router(router)
