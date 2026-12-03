# AI Career Coach Agent – CareerBuddy

An AI-powered career guidance assistant that helps users explore career paths, understand required skills, and build personalized career roadmaps through an interactive chat interface.

**Live Demo:** https://careerbuddy-mi04qx2ok-uppuu.vercel.app/

**GitHub Repository:** https://github.com/upendar-duggineni/AI-Career-Coach-Agent

---

## Overview

CareerBuddy is an AI-powered career coaching application built using React, FastAPI, LangChain, LangGraph, and Anthropic Claude.

The application provides personalized career guidance through conversational AI. Users can ask questions about career opportunities, required technical skills, learning paths, and career preparation.

The agent uses career-related knowledge and AI reasoning to generate relevant recommendations and structured career roadmaps.

## Key Features

- **AI Career Assistant:** Interact with an AI agent to receive personalized career guidance.
- **Career Path Exploration:** Explore different career opportunities in the technology industry.
- **Personalized Roadmaps:** Generate structured learning roadmaps based on career interests.
- **Career Knowledge Retrieval:** Retrieve relevant information from career guidance documents.
- **Conversation History:** Access previous conversations.
- **New Conversations:** Start a separate conversation whenever needed.
- **Report Downloads:** Download generated career guidance and roadmap reports.
- **Persistent Conversations:** Store conversation state using SQLite-based LangGraph checkpointing.
- **Interactive UI:** Chat-based interface built with React.

## Supported Career Tracks

The application currently focuses on the following career paths:

1. Data Scientist
2. Machine Learning Engineer
3. AI Engineer
4. MLOps Engineer

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, FastAPI |
| AI Model | Anthropic Claude |
| Agent Framework | LangChain |
| Agent Orchestration | LangGraph |
| Conversation Memory | SQLite, LangGraph Checkpointing |
| Knowledge Retrieval | Career Guide, Keyword-Based Retrieval |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## System Architecture

The application follows a frontend-backend architecture.

1. The user interacts with the React frontend.
2. The frontend sends the user's message to the FastAPI backend.
3. The backend processes the request through the AI career coach agent.
4. The agent uses career knowledge retrieval tools when relevant.
5. Anthropic Claude generates a contextual response.
6. LangGraph manages conversation state and checkpointing.
7. The backend returns the response to the frontend.
8. The conversation history is maintained for future interactions.

### Architecture Flow

```text
                 USER
                   |
                   v
           React Frontend
             (Vercel)
                   |
                   v
             FastAPI API
              (Render)
                   |
                   v
          LangChain AI Agent
                   |
          +--------+--------+
          |                 |
          v                 v
    Career Retrieval    Anthropic Claude
        Tool              LLM
          |                 |
          +--------+--------+
                   |
                   v
          LangGraph Memory
              (SQLite)
                   |
                   v
          Response to User
```

## Project Structure

```text
AI-Career-Coach-Agent/
│
├── backend/
│   ├── main.py
│   ├── agent.py
│   ├── tools.py
│   ├── database.py
│   ├── requirements.txt
│   └── career_guide.md
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── render.yaml
├── vercel.json
└── README.md
```

*Note: The structure above represents the main application components. Individual filenames and folders may vary as the project evolves.*

## Getting Started

Follow these instructions to run the application locally.

### 1. Clone the Repository

```bash
git clone https://github.com/upendar-duggineni/AI-Career-Coach-Agent.git

cd AI-Career-Coach-Agent
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows:**

```bash
venv\Scripts\activate
```

**Linux / macOS:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the backend directory.

```env
ANTHROPIC_API_KEY=your_anthropic_api_key
ANTHROPIC_MODEL=your_supported_claude_model
DATABASE_PATH=career_coach.db
FRONTEND_ORIGINS=http://localhost:5173
```

Replace the API key with your own Anthropic API key and configure a model supported by your Anthropic account.

**Important:** Never upload API keys or other secrets to GitHub.

### 4. Run the Backend

```bash
uvicorn main:app --reload
```

Backend runs at:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 5. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:8000
```

Start the development server:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend welcome endpoint |
| GET | `/health` | Check backend health |
| POST | `/new-chat` | Create a new conversation |
| POST | `/chat` | Send a message to the AI career agent |
| GET | `/history/{thread_id}` | Retrieve conversation history |

## Deployment

The application is deployed using Vercel and Render.

### Frontend – Vercel

The React frontend is deployed on Vercel.

**Live Application:**

https://careerbuddy-mi04qx2ok-uppuu.vercel.app/

Configure the following environment variable in Vercel:

```env
VITE_API_URL=your_render_backend_url
```

### Backend – Render

The FastAPI backend is deployed on Render.

Configure the following environment variables:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key
ANTHROPIC_MODEL=your_supported_claude_model
DATABASE_PATH=/var/data/career_coach.db
FRONTEND_ORIGINS=https://careerbuddy-mi04qx2ok-uppuu.vercel.app
```

Configure a persistent disk mounted at `/var/data` if SQLite conversation data needs to survive backend restarts or redeployments.

Make sure the frontend's `VITE_API_URL` points to the deployed Render backend URL.

## AI Agent Capabilities

The career coach agent combines language-model reasoning with career knowledge retrieval.

- Understands natural-language career questions.
- Retrieves relevant information from career guidance resources.
- Provides career-specific learning recommendations.
- Generates structured career roadmaps.
- Maintains conversation context.
- Helps users understand skills and preparation requirements for different technology roles.

## Future Enhancements

Some potential improvements for the project include:

- Resume analysis and feedback.
- Job description analysis.
- Skill-gap identification.
- Personalized interview preparation.
- Integration with job-search platforms.
- More career tracks and learning resources.
- Advanced semantic search using vector databases.
- User authentication and personalized profiles.

## Limitations

- Career recommendations depend on the available knowledge resources and AI model responses.
- The current career tracks are limited to the paths supported by the application.
- AI-generated recommendations should be independently verified before making important career decisions.
- Availability depends on the deployed frontend, backend, and external AI service.

## Author

**Upendar Duggineni**

GitHub: https://github.com/upendar-duggineni

---

⭐ If you find this project useful, consider giving the repository a star!
