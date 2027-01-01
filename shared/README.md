# Shared Python Modules

The [DVC](../01-dvc/README.md), [MLflow](../02-mlflow/README.md), and [monitoring](../03-monitoring/README.md) modules share image preparation and scoring code. The workshop entry points preserve the commands in each exercise.

![Shared Python modules and the modules that use them](assets/pipeline.png)

## Module Reference

| Module | Purpose |
| --- | --- |
| [detector.py](detector.py) | Extract grayscale features and calculate brightness and anomaly scores. MLflow packages this file with the PyFunc model. |
| [prepare.py](prepare.py) | Generate synthetic images or import one MVTec AD 2 category. |
| [baseline.py](baseline.py) | Train and export the standalone detector for DVC stages 03–05. |
| [metrics_api.py](metrics_api.py) | Serve the FastAPI application used in the metrics and dashboard exercises. |
| [demo.py](demo.py) | Generate a synthetic bundle in the current directory for standalone API tests. |
| [send.py](send.py) | Send HTTP requests with optional brightness adjustments. |

## Setup and Verification

Complete the [installation](../README.md#installation) and activate the Python 3.12 environment. Run these commands from the repository root. The shared modules require no separate installation.

```bash
python pipeline.py all
python pipeline.py serve
```

In a second terminal, send two requests to the running API.

```bash
python shared/send.py --count 2
```

After changing the scoring algorithm, rebuild the model package and rerun the tests with `python pipeline.py all`. Restart the API to load the new bundle. Docker Compose exposes this directory to BuildKit through the `common` build context.
