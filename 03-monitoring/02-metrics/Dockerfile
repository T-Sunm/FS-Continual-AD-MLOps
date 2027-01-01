FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY --from=common detector.py metrics_api.py /app/shared/
COPY app.py detector.py ./
CMD ["uvicorn","app:app","--host","0.0.0.0","--port","8000"]
