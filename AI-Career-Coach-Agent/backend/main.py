
import os
import sqlite3
import uuid
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from langgraph.checkpoint.sqlite import SqliteSaver
from agent import build_agent

# Load environment variables
load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent

raw_db = Path(
    os.getenv("DATABASE_PATH", str(BASE_DIR / "memory.db"))
)

DB_PATH = (
    raw_db
    if raw_db.is_absolute()
    else (BASE_DIR / raw_db).resolve()
)

DB_PATH.parent.mkdir(parents=True, exist_ok=True)

agent = None
sqlite_connection = None


# Extract only readable text from Claude response blocks
def extract_text(content):

    if isinstance(content, str):
        return content

    if isinstance(content, list):

        text_parts = []

        for block in content:

            if isinstance(block, dict):

                if block.get("type") == "text":
                    text = block.get("text", "")

                    if text:
                        text_parts.append(text)

            else:

                block_type = getattr(block, "type", None)
                block_text = getattr(block, "text", None)

                if block_type == "text" and block_text:
                    text_parts.append(block_text)

        return "\n".join(text_parts).strip()

    return ""


# Application lifecycle
@asynccontextmanager
async def lifespan(app: FastAPI):

    global agent, sqlite_connection

    if not os.getenv("ANTHROPIC_API_KEY"):
        raise RuntimeError(
            "ANTHROPIC_API_KEY is not configured."
        )

    sqlite_connection = sqlite3.connect(
        str(DB_PATH),
        check_same_thread=False
    )

    checkpointer = SqliteSaver(sqlite_connection)
    checkpointer.setup()

    agent = build_agent(checkpointer)

    logger.info("CareerBuddy agent initialized successfully.")

    yield

    if sqlite_connection:
        sqlite_connection.close()


# FastAPI application
app = FastAPI(
    title="CareerBuddy API",
    version="1.1.0",
    lifespan=lifespan
)


# CORS configuration
origins = [
    x.strip()
    for x in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173"
    ).split(",")
    if x.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Request model
class ChatRequest(BaseModel):

    thread_id: str = Field(min_length=1)

    message: str = Field(
        min_length=1,
        max_length=10000
    )


# Health check
@app.get("/")
def root():

    return {
        "message": "CareerBuddy API is running"
    }


@app.get("/health")
def health():

    return {
        "status": "ok"
    }


# Create a new conversation
@app.post("/new-chat")
def new_chat():

    return {
        "thread_id": str(uuid.uuid4())
    }


# Chat endpoint
@app.post("/chat")
def chat(request: ChatRequest):

    if agent is None:

        raise HTTPException(
            status_code=503,
            detail="CareerBuddy agent is not ready."
        )

    try:

        result = agent.invoke(
            {
                "messages": [
                    {
                        "role": "user",
                        "content": request.message
                    }
                ]
            },
            config={
                "configurable": {
                    "thread_id": request.thread_id
                }
            }
        )

        for item in reversed(
            result.get("messages", [])
        ):

            if getattr(item, "type", "") == "ai":

                reply = extract_text(item.content)

                if not reply:

                    reply = (
                        "I couldn't generate a readable response. "
                        "Please try again."
                    )

                return {
                    "reply": reply
                }

        return {
            "reply": "I couldn't generate a response. Please try again."
        }

    except Exception:

        logger.exception("CareerBuddy agent request failed")

        raise HTTPException(
            status_code=500,
            detail=(
                "CareerBuddy couldn't process your message. "
                "Please try again."
            )
        )


# Conversation history endpoint
@app.get("/history/{thread_id}")
def history(thread_id: str):

    if agent is None:

        raise HTTPException(
            status_code=503,
            detail="CareerBuddy agent is not ready."
        )

    try:

        snapshot = agent.get_state(
            {
                "configurable": {
                    "thread_id": thread_id
                }
            }
        )

        items = []

        for message in (
            snapshot.values or {}
        ).get("messages", []):

            role = getattr(message, "type", "")

            if role in ("human", "ai"):

                content = extract_text(message.content)

                items.append(
                    {
                        "role": (
                            "user"
                            if role == "human"
                            else "assistant"
                        ),
                        "content": content
                    }
                )

        return items

    except Exception:

        logger.exception(
            "CareerBuddy history request failed"
        )

        raise HTTPException(
            status_code=500,
            detail="Could not load conversation history."
        )
