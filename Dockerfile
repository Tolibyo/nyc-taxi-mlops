
FROM python:3.11-slim

COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app


COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-install-project --no-dev

COPY src/ ./src/
COPY scripts/ ./scripts/
COPY models/histgb_full_year_pipeline.joblib ./models/

RUN uv sync --locked --no-editable --no-dev

EXPOSE 8000
CMD ["/app/.venv/bin/uvicorn", "scripts.serve:app", "--host", "0.0.0.0", "--port", "8000"]