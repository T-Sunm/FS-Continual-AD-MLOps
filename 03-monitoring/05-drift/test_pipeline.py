"""Cross-stage checks for the local deployment."""
import hashlib
import json
import os
from pathlib import Path
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
import yaml


@unittest.skipUnless(os.getenv("CHECK_PIPELINE"), "Run through pipeline.py test")
class PipelineTest(unittest.TestCase):
    @patch("app.publish")
    def test_snapshot_to_response(self, publish):
        import app
        workspace = Path(__file__).resolve().parent.parent.parent / "01-dvc/workspace/data"
        raw = workspace / "raw"
        deployment = Path(os.environ["BUNDLE"]).parent
        meta = json.loads((deployment / "deployment.json").read_text(encoding="utf8"))
        manifest = {p.relative_to(raw).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
                    for p in sorted(raw.rglob("*")) if p.is_file()}
        digest = hashlib.sha256((json.dumps(manifest, indent=2) + "\n").encode()).hexdigest()
        pointer = yaml.safe_load((workspace / "raw.dvc").read_text())["outs"][0]
        self.assertEqual(pointer["md5"], meta["dvc_hash"])
        self.assertEqual(meta["data_id"], digest)
        identity = dict(data_id=digest, category=(raw / "category.txt").read_text(encoding="utf8"),
                        run_id=meta["training_run"], model_version=str(meta["version"]))
        client = TestClient(app.app)
        self.assertEqual(client.get("/health").json(), identity)
        for label in ("good", "bad"):
            image = next((raw / "test_public" / label).glob("*"))
            result = client.post("/predict", content=image.read_bytes())
            self.assertEqual(result.status_code, 200)
            for key, value in identity.items():
                self.assertEqual(result.json()[key], value)
        self.assertEqual(publish.call_count, 2)
