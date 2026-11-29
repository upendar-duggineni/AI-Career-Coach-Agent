# CareerBuddy — AI Career Coach Agent

React + FastAPI career coach for Data Science, AI and ML. Uses LangChain `create_agent`, Claude, a searchable Markdown knowledge base and SQLite-backed LangGraph checkpoint memory.

## Local setup

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```
Copy `.env.example` to `.env`, add your Anthropic API key, then run:
```bash
uvicorn main:app --reload
```
API docs: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

## Deployment
Deploy `backend/` to Render with a persistent disk mounted at `/var/data`; set `DATABASE_PATH=/var/data/memory.db`, `ANTHROPIC_API_KEY`, and `FRONTEND_ORIGINS` to the deployed Vercel URL. Deploy the repository root to Vercel using `vercel.json` and set `VITE_API_URL` to the backend URL. Never commit secrets or the SQLite database.
