# Interactive Robot

A FastAPI app with an interactive robot canvas and action controls.

## Run locally

1. Create and activate a Python environment.
2. Install dependencies:
   - `pip install -r requirements.txt`
3. Start the app:
   - `uvicorn app:app --reload`
4. Open:
   - `http://127.0.0.1:8000`

## Deploy to Render (Free)

This repo is already configured for Render Blueprint deployment via `render.yaml`.

### Steps

1. Push this project to a GitHub repository.
2. In Render, click **New +** -> **Blueprint**.
3. Connect your GitHub and select the repository.
4. Render will auto-detect `render.yaml` and create the web service.
5. Wait for deploy to finish, then open your Render URL.

### Config used

- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app:app --host 0.0.0.0 --port $PORT`
- Health check: `/health`

## API endpoints

- `/` main app page
- `/health` health status
