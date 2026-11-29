import os
import sqlite3
import uuid
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from langgraph.checkpoint.sqlite import SqliteSaver
from agent import build_agent

load_dotenv()
BASE_DIR = Path(__file__).resolve().parent
raw_db = Path(os.getenv("DATABASE_PATH", str(BASE_DIR / "memory.db")))
DB_PATH = raw_db if raw_db.is_absolute() else (BASE_DIR / raw_db).resolve()
DB_PATH.parent.mkdir(parents=True, exist_ok=True)
agent = None
sqlite_connection = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global agent, sqlite_connection
    if not os.getenv("ANTHROPIC_API_KEY"):
        raise RuntimeError("ANTHROPIC_API_KEY is not configured.")
    sqlite_connection = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    checkpointer = SqliteSaver(sqlite_connection)
    checkpointer.setup()
    agent = build_agent(checkpointer)
    yield
    sqlite_connection.close()

app = FastAPI(title="CareerBuddy API", version="1.0.0", lifespan=lifespan)
origins = [x.strip() for x in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",") if x.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

class ChatRequest(BaseModel):
    thread_id: str = Field(min_length=1)
    message: str = Field(min_length=1, max_length=10000)

@app.get("/")
def root():
    return {"message": "CareerBuddy API is running"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/new-chat")
def new_chat():
    return {"thread_id": str(uuid.uuid4())}

@app.post("/chat")
def chat(request: ChatRequest):
    if agent is None:
        raise HTTPException(status_code=503, detail="Agent is not ready.")
    try:
        result = agent.invoke(
            {"messages": [{"role": "user", "content": request.message}]},
            config={"configurable": {"thread_id": request.thread_id}}
        )
        for item in reversed(result.get("messages", [])):
            if getattr(item, "type", "") == "ai":
                content = item.content
                return {"reply": content if isinstance(content, str) else str(content)}
        return {"reply": "I couldn't generate a response. Please try again."}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Agent error: {exc}")

@app.get("/history/{thread_id}")
def history(thread_id: str):
    if agent is None:
        raise HTTPException(status_code=503, detail="Agent is not ready.")
    try:
        snapshot = agent.get_state({"configurable": {"thread_id": thread_id}})
        items = []
        for message in (snapshot.values or {}).get("messages", []):
            role = getattr(message, "type", "")
            if role in ("human", "ai"):
                content = message.content
                items.append({"role": "user" if role == "human" else "assistant",
                              "content": content if isinstance(content, str) else str(content)})
        return items
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"History error: {exc}")
