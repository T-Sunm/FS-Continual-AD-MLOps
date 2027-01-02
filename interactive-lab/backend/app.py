"""Phase 0. Single local learner, isolated store, no arbitrary execution."""
import json
if __package__:
    from . import before
else:
    import before
import sqlite3
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field
import os
import uuid
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Lock

import mlflow
from fastapi import FastAPI, HTTPException
from mlflow import MlflowClient
from mlflow.exceptions import MlflowException

app = FastAPI(openapi_url="/api/openapi.json", docs_url="/api/docs")
mlflow.set_tracking_uri(os.environ["MLFLOW_TRACKING_URI"])
client = MlflowClient()
state = Path(os.getenv("LAB_STATE", ".runtime/current.json"))
lock = Lock()
params = "shots: 4\nquantile: 0.95\n"
samples = {"run_015": (0.983, 0.133), "run_017": (0.967, 0.089)}


class Identity(mlflow.pyfunc.PythonModel):
    def predict(self, context, model_input):
        return model_input


def seed():
    name = "lab-" + uuid.uuid4().hex[:10]
    experiment = client.create_experiment(name)
    client.create_registered_model(name)
    runs = {}
    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "params.yaml").write_text(params, encoding="utf8")
        mlflow.pyfunc.save_model(str(root / "model"), python_model=Identity(),
                                 pip_requirements=["mlflow==3.19.0"])
        for label, (recall, fpr) in samples.items():
            with mlflow.start_run(experiment_id=experiment, run_name=label) as run:
                rid = run.info.run_id
                runs[label] = rid
                mlflow.log_params({"shots": 4, "quantile": 0.95})
                mlflow.log_metrics({"recall": recall, "fpr": fpr})
                mlflow.set_tag("dataset", "V2")
                mlflow.log_artifact(str(root / "params.yaml"))
                mlflow.log_artifacts(str(root / "model"), "model")
                client.create_model_version(name, f"runs:/{rid}/model", run_id=rid)
    client.set_registered_model_alias(name, "champion", "1")
    return dict(name=name, experiment=experiment, runs=runs)



class Scenario(BaseModel):
    quiz_id: str = "mlflow-01"
    version: Literal[1] = 1
    mission: str = "select-model"
    dataset: str = "V2"
    max_fpr: float = 0.10


scenario = Scenario()


class Draft(BaseModel):
    model_config = ConfigDict(extra="forbid")
    candidate: str = ""
    notes: str = Field("", max_length=20000)
    message: str = Field("", max_length=4000)
    pins: list[str] = Field(default_factory=list, max_length=100)
    view: Literal["lab", "files", "tool"] = "lab"
    tool_run: str = ""


class Attempt(BaseModel):
    attempt_id: str


class Progress(Attempt):
    revision: int
    draft: Draft


class Submission(Attempt):
    revision: int
    run_id: str


class PipelineRequest(Attempt):
    fields: list[Literal["params", "metrics", "dataset", "artifacts"]]


@app.post("/api/pipeline", responses={501: {"description": "Runner available in Phase 3"}})
def pipeline(request: PipelineRequest):
    """Reserved contract. No execution in Phase 1."""
    raise HTTPException(501, "Pipeline execution is not enabled")


class Session(Attempt):
    session_id: str
    scenario: Scenario
    experiment: str
    name: str
    runs: dict[str, str]
    revision: int = 0
    draft: Draft = Field(default_factory=Draft)
    result: dict | None = None


state.parent.mkdir(exist_ok=True, parents=True)
db = sqlite3.connect(state.with_suffix(".sqlite3"), check_same_thread=False)
if db.execute("PRAGMA user_version").fetchone()[0] == 0:
    db.executescript(Path(__file__).with_name("001.sql").read_text("utf8"))


before.install(app, db, lock)


def save(s):
    with db:
        db.execute("INSERT INTO attempts VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload",
                   (s["attempt_id"], json.dumps(s)))
    return s


# Single learner, one API worker. All writes run under lock.
def active(reset=False):
    row = db.execute("SELECT payload FROM attempts ORDER BY rowid DESC LIMIT 1").fetchone()
    if row and not reset:
        return json.loads(row[0])
    resources = json.loads(state.read_text("utf8")) if not row and not reset and state.exists() else seed()
    sid = json.loads(row[0])["session_id"] if row else uuid.uuid4().hex
    return save(Session(**resources, scenario=scenario, session_id=sid,
                        attempt_id=uuid.uuid4().hex).model_dump())


def checked(request):
    s = active()
    if request.attempt_id != s["attempt_id"] or getattr(request, "revision", s["revision"]) != s["revision"]:
        raise HTTPException(409, "Stale attempt or revision")
    return s


@app.put("/api/progress")
def progress(request: Progress) -> Session:
    with lock:
        s = checked(request)
        d = request.draft
        if ((d.candidate and d.candidate not in s["runs"].values())
                or (d.tool_run and d.tool_run not in s["runs"])
                or set(d.pins).difference(s["runs"])):
            raise HTTPException(422, "Unknown run")
        if s["draft"]["candidate"] != d.candidate:
            s["result"] = None
        s["draft"] = d.model_dump()
        s["revision"] += 1
        return save(s)


@app.post("/api/reset")
def reset(request: Attempt) -> Session:
    with lock:
        checked(request)
        return active(True)


@app.get("/api/tool")
def tool(attempt_id: str, run: str = ""):
    with lock:
        s = checked(Attempt(attempt_id=attempt_id))
        if run and run not in s["runs"]:
            raise HTTPException(404, "Unknown run")
        suffix = "/" + s["runs"][run] if run else ""
        return {"url": f"/tools/mlflow/#/experiments/{s['experiment']}/runs{suffix}?workflowType=machine_learning"}


@app.post("/api/submit")
def submit(request: Submission) -> Session:
    with lock:
        s = checked(request)
        if not request.run_id or request.run_id != s["draft"]["candidate"]:
            raise HTTPException(422, "Save candidate first")
        verdict = evaluate(s, request.run_id)
        s["result"] = {k: verdict[k] for k in ("accepted", "metrics")}
        s["revision"] += 1
        return save(s)


@app.exception_handler(MlflowException)
async def unavailable(request, exc):
    from fastapi.responses import JSONResponse
    return JSONResponse({"detail": "MLflow unavailable or resource missing"}, 503)


@app.post("/api/session")
def session(reset: bool = False) -> Session:
    with lock:
        return active(reset)


@app.get("/api/verify")
def verify(run_id: str):
    with lock:
        return evaluate(active(), run_id)


def evaluate(s, run_id):
    label = next((k for k, v in s["runs"].items() if v == run_id), None)
    if not label:
        raise HTTPException(404, "Run outside current session")
    run = client.get_run(run_id)
    data = run.data
    recall, fpr = samples[label]
    with TemporaryDirectory() as tmp:
        file = client.download_artifacts(run_id, "params.yaml", tmp)
        artifact = Path(file).read_text(encoding="utf8") == params
    checks = {
        "experiment": run.info.experiment_id == s["experiment"] and run.info.status == "FINISHED",
        "dataset": data.tags.get("dataset") == s["scenario"]["dataset"],
        "metrics": data.metrics.get("recall") == recall and data.metrics.get("fpr") == fpr,
        "params": data.params == {"shots": "4", "quantile": "0.95"},
        "artifact": artifact,
        "fpr_limit": fpr <= s["scenario"]["max_fpr"],
        "best_recall": recall == max(r for r, f in samples.values() if f <= s["scenario"]["max_fpr"]),
    }
    champion = client.get_model_version_by_alias(s["name"], "champion")
    return dict(accepted=all(checks.values()), checks=checks, metrics=data.metrics,
                champion=champion.version, alias_matches=champion.run_id == run_id)

