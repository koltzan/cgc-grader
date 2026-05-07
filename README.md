# CGC Grader

Gamified comic book pre-grading platform. Upload comic scans, get graded scores with a comic-book-styled reveal.

## Quick start

```bash
cp .env.example .env
docker compose up
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Health check: http://localhost:8000/api/health

## Development (without Docker for frontend)

If Docker volume mounts are slow on macOS, run the frontend natively:

```bash
# Terminal 1 — backend only
docker compose up backend

# Terminal 2 — frontend native
cd frontend
npm install
npm run dev
```

## Running backend tests

```bash
cd backend
pip install uv
uv venv && source .venv/bin/activate
uv pip install -e ".[dev]"
pytest
```

## API

### `GET /api/health`

```json
{ "status": "ok", "version": "0.1.0" }
```

### `POST /api/grade`

Multipart form upload. Field name: `image`. Accepts `image/jpeg`, `image/png`, `image/webp`. Max size: 10MB (configurable via `MAX_UPLOAD_BYTES`).

**200 OK**
```json
{
  "score": 5.0,
  "grade": "FN",
  "label": "FN 5.0",
  "verdict": "FINE",
  "details": {
    "modelVersion": "stub-v0",
    "stub": true,
    "processedAt": "2026-05-07T04:30:00Z"
  }
}
```

**Error envelope**
```json
{
  "error": {
    "code": "MISSING_IMAGE | UNSUPPORTED_TYPE | FILE_TOO_LARGE | DECODE_FAILED",
    "message": "human-friendly description"
  }
}
```

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |
| `MAX_UPLOAD_BYTES` | `10485760` | Max upload size in bytes (10MB) |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Backend URL for frontend |
