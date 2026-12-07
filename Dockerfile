# builder: has uv, builds the venv
FROM python:3.11-slim AS builder
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/
WORKDIR /app

# Dependencies first: this layer stays cached until uv.lock changes
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-install-project --no-dev

COPY src/ ./src/
COPY scripts/ ./scripts/
COPY models/histgb_full_year_pipeline.joblib ./models/
RUN uv sync --locked --no-editable --no-dev

# runtime: only what serves a prediction
FROM python:3.11-slim AS runtime
WORKDIR /app

COPY --from=builder /app/.venv ./.venv
COPY src/ ./src/
COPY scripts/ ./scripts/
COPY models/histgb_full_year_pipeline.joblib ./models/

EXPOSE 8000
CMD ["/app/.venv/bin/uvicorn", "scripts.serve:app", "--host", "0.0.0.0", "--port", "8000"]
