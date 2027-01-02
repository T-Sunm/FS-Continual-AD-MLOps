FROM python:3.12-slim
ENV MLFLOW_DISABLE_AGENT_HINT=1 MLFLOW_ENABLE_ARTIFACTS_PROGRESS_BAR=false
RUN pip install --no-cache-dir mlflow==3.19.0 fastapi uvicorn
WORKDIR /lab
COPY app.py before.py 001.sql ./
CMD ["uvicorn","app:app","--host","0.0.0.0","--port","15352"]
