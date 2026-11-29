
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp, BriefcaseBusiness, Plus, Sparkles, UserRound,
  Bot, LoaderCircle, Download, FileText, Image, FileDown
} from "lucide-react";

import "./App.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

const starters = [
  "Which AI career path should I choose?",
  "What skills do I need to become an AI Engineer?",
  "I know Python and SQL. Which path suits me?",
  "How can I move from Data Analyst to Data Scientist?"
];

const fallbackRoadmaps = {
  "AI Engineer": [
    "Build Python and programming fundamentals",
    "Learn machine learning and deep learning",
    "Study LLMs, prompt engineering and RAG",
    "Build AI applications and agent projects",
    "Deploy projects and build a portfolio"
  ],
  "Data Scientist": [
    "Strengthen Python, SQL and statistics",
    "Learn data cleaning and exploratory analysis",
    "Study machine learning algorithms",
    "Build end-to-end data science projects",
    "Create a portfolio and prepare for interviews"
  ],
  "Machine Learning Engineer": [
    "Learn Python, mathematics and statistics",
    "Study machine learning fundamentals",
    "Learn deep learning and model development",
    "Build and evaluate ML projects",
    "Deploy and monitor machine learning models"
  ],
  "MLOps Engineer": [
    "Strengthen Python, Linux and Git",
    "Learn machine learning fundamentals",
    "Study Docker and CI/CD workflows",
    "Learn cloud platforms and model deployment",
    "Build model monitoring and automation projects"
  ]
};

function getCareerTitle(text) {
  const titles = [
    "Machine Learning Engineer",
    "Data Scientist",
    "AI Engineer",
    "MLOps Engineer"
  ];

  return titles.find(title =>
    text.toLowerCase().includes(title.toLowerCase())
  ) || "Your Recommended Career";
}

function getRoadmap(text) {
  const title = getCareerTitle(text);
  const lines = text.split("\n").map(line => line.trim()).filter(Boolean);

  const headingIndex = lines.findIndex(line =>
    /roadmap|learning path|action plan|next steps|steps to become/i.test(line)
  );

  if (headingIndex !== -1) {
    const candidates = [];

    for (let i = headingIndex + 1; i < lines.length; i++) {
      const line = lines[i];

      if (/^#{1,3}\s/.test(line) && candidates.length) break;

      const cleaned = line
        .replace(/^[-*•]\s*/, "")
        .replace(/^\d+[\.)]\s*/, "")
        .replace(/\*\*/g, "")
        .replace(/^#+\s*/, "")
        .trim();

      if (
        cleaned.length > 12 &&
        cleaned.length < 180 &&
        !/^(conclusion|summary|good luck)/i.test(cleaned)
      ) {
        candidates.push(cleaned);
      }

      if (candidates.length === 6) break;
    }

    if (candidates.length >= 3) {
      return { title, stages: candidates, suggested: false };
    }
  }

  return {
    title,
    stages: fallbackRoadmaps[title] || [
      "Understand the fundamentals of your chosen field",
      "Build the essential technical skills",
      "Complete practical projects",
      "Create a professional portfolio",
      "Prepare for interviews and career opportunities"
    ],
    suggested: true
  };
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[char]);
}

function createRoadmapSvg(title, stages) {
  const width = 900;
  const cardHeight = 100;
  const gap = 22;
  const top = 100;
  const height = top + stages.length * (cardHeight + gap) + 30;

  const cards = stages.map((stage, index) => {
    const y = top + index * (cardHeight + gap);

    return `
      <line x1="78" y1="${y + cardHeight}" x2="78"
        y2="${y + cardHeight + gap}" stroke="#a78bfa"
        stroke-width="3" ${index === stages.length - 1 ? 'opacity="0"' : ""}/>
      <rect x="120" y="${y}" width="700" height="${cardHeight}"
        rx="16" fill="#f5f3ff" stroke="#c4b5fd" stroke-width="2"/>
      <circle cx="78" cy="${y + 50}" r="25" fill="#7658d6"/>
      <text x="78" y="${y + 57}" text-anchor="middle"
        font-size="20" font-weight="bold" fill="white">${index + 1}</text>
      <text x="155" y="${y + 42}" font-size="22"
        font-weight="bold" fill="#35266b">Stage ${index + 1}</text>
      <text x="155" y="${y + 72}" font-size="17"
        fill="#4b4561">${escapeHtml(stage.slice(0, 75))}</text>
    `;
  }).join("");

  return `
    <svg xmlns="http://www.w3.org/2000/svg"
      width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="100%" height="100%" fill="#ffffff"/>
      <text x="450" y="55" text-anchor="middle"
        font-size="30" font-weight="bold" fill="#35266b">
        ${escapeHtml(title)} Career Roadmap
      </text>
      ${cards}
    </svg>
  `;
}

function downloadText(text, title) {
  const blob = new Blob([title + "\n\n" + text], {
    type: "text/plain;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "CareerBuddy-Career-Guidance.txt";
  link.click();
  URL.revokeObjectURL(url);
}

async function downloadRoadmap(title, stages) {
  const svg = createRoadmapSvg(title, stages);
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const image = new window.Image();

  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = image.height * 2;

    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(png => {
      const pngUrl = URL.createObjectURL(png);
      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = "CareerBuddy-Career-Roadmap.png";
      link.click();
      URL.revokeObjectURL(pngUrl);
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  image.onerror = () => URL.revokeObjectURL(url);
  image.src = url;
}

function downloadCompleteReport(reply, roadmap) {
  const stages = roadmap.stages.map((stage, index) =>
    `<li><strong>Stage ${index + 1}:</strong> ${escapeHtml(stage)}</li>`
  ).join("");

  const reportWindow = window.open("", "_blank");

  if (!reportWindow) {
    alert("Please allow pop-ups to generate your PDF report.");
    return;
  }

  reportWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>CareerBuddy Career Report</title>
      <style>
        body { font-family: Arial, sans-serif; color: #222;
          max-width: 850px; margin: 40px auto; line-height: 1.7; }
        h1, h2 { color: #5540a5; }
        .guidance { white-space: pre-wrap; }
        li { margin: 15px 0; }
        @media print { body { margin: 20px; } }
      </style>
    </head>
    <body>
      <h1>CareerBuddy Career Report</h1>
      <h2>AI Career Guidance</h2>
      <div class="guidance">${escapeHtml(reply)}</div>
      <h2>${escapeHtml(roadmap.title)} – Career Roadmap</h2>
      <ol>${stages}</ol>
      <p>Generated by CareerBuddy – AI Career Coach</p>
      <script>window.onload = () => window.print();<\/script>
    </body>
    </html>
  `);

  reportWindow.document.close();
}

function CareerDownloads({ reply }) {
  const roadmap = getRoadmap(reply);

  return (
    <div className="career-report">
      <div className="roadmap-heading">
        <div>
          <h3><Sparkles size={17} /> Your Career Roadmap</h3>
          <p>{roadmap.title}</p>
        </div>
        {roadmap.suggested && (
          <span className="suggested-label">Suggested roadmap</span>
        )}
      </div>

      <div className="roadmap-stages">
        {roadmap.stages.map((stage, index) => (
          <div className="roadmap-stage" key={index}>
            <div className="stage-number">{index + 1}</div>
            <div className="stage-description">
              <strong>Stage {index + 1}</strong>
              <p>{stage}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="download-actions">
        <button onClick={() => downloadText(reply, "CAREER GUIDANCE")}>
          <FileText size={15} /> Download AI Response
        </button>

        <button onClick={() => downloadRoadmap(roadmap.title, roadmap.stages)}>
          <Image size={15} /> Download Roadmap
        </button>

        <button className="report-button"
          onClick={() => downloadCompleteReport(reply, roadmap)}>
          <FileDown size={15} /> Complete Report (PDF)
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [threadId, setThreadId] = useState(
    () => localStorage.getItem("careerbuddy_thread")
  );
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        let id = threadId;

        if (!id) {
          const r = await fetch(API_URL + "/new-chat", { method: "POST" });
          if (!r.ok) throw Error("Could not start a conversation.");

          id = (await r.json()).thread_id;
          localStorage.setItem("careerbuddy_thread", id);
          if (!cancelled) setThreadId(id);
        }

        const r = await fetch(API_URL + "/history/" + encodeURIComponent(id));
        if (!r.ok) throw Error("Could not load conversation history.");

        const history = await r.json();
        if (!cancelled) setMessages(history);
      } catch (e) {
        if (!cancelled) setError(e.message + " Check that the backend is running.");
      }
    })();

    return () => { cancelled = true; };
  }, []);

  async function startNewChat() {
    setLoading(false);
    setError("");
    setMessages([]);

    try {
      const r = await fetch(API_URL + "/new-chat", { method: "POST" });
      if (!r.ok) throw Error("Could not create a new chat.");

      const data = await r.json();
      localStorage.setItem("careerbuddy_thread", data.thread_id);
      setThreadId(data.thread_id);
    } catch (e) {
      setError(e.message);
    }
  }

  async function sendMessage(text = input) {
    const message = text.trim();
    if (!message || loading || !threadId) return;

    setInput("");
    setError("");
    setMessages(previous => [...previous, { role: "user", content: message }]);
    setLoading(true);

    try {
      const r = await fetch(API_URL + "/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thread_id: threadId, message })
      });

      const data = await r.json();
      if (!r.ok) throw Error(data.detail || "The assistant could not respond.");

      setMessages(previous => [
        ...previous,
        { role: "assistant", content: data.reply }
      ]);
    } catch (e) {
      setError(e.message + " Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><BriefcaseBusiness size={19} /></div>
          <span>CareerBuddy</span>
        </div>

        <button className="new-chat" onClick={startNewChat}>
          <Plus size={17} /> New conversation
        </button>

        <div className="side-note">
          <Sparkles size={16} />
          <p>Make your next career move with clarity.</p>
        </div>

        <div className="sidebar-footer">
          AI career guidance · Data · AI · ML
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div><span className="online-dot" /> Career coach</div>
          <span className="model-label">POWERED BY CLAUDE</span>
        </header>

        <section className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon"><Sparkles size={25} /></div>
              <p className="eyebrow">YOUR CAREER, YOUR NEXT CHAPTER</p>
              <h1>Find the path<br /><span>that fits you.</span></h1>
              <p className="welcome-copy">
                Tell me where you're starting from and what you enjoy.
                We'll map out your next steps in Data Science, AI and ML.
              </p>
              <div className="starter-grid">
                {starters.map(s => (
                  <button key={s} onClick={() => sendMessage(s)}>
                    {s}<span>↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((m, i) => (
                <div
                  className={"message " + (m.role === "user" ? "user-message" : "assistant-message")}
                  key={i}
                >
                  <div className="avatar">
                    {m.role === "user" ? <UserRound size={17} /> : <Bot size={18} />}
                  </div>

                  <div className="message-content">
                    <div className="message-role">
                      {m.role === "user" ? "YOU" : "CAREERBUDDY"}
                    </div>

                    <div className="message-text">{m.content}</div>

                    {m.role === "assistant" && (
                      <CareerDownloads reply={m.content} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {loading && (
            <div className="thinking">
              <LoaderCircle className="spin" size={17} />
              CareerBuddy is thinking...
            </div>
          )}

          {error && <div className="error-banner">{error}</div>}
          <div ref={bottomRef} />
        </section>

        <footer className="composer-wrap">
          <form className="composer" onSubmit={e => {
            e.preventDefault();
            sendMessage();
          }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about your career path..."
              disabled={loading}
            />
            <button type="submit" disabled={!input.trim() || loading}>
              <ArrowUp size={19} />
            </button>
          </form>

          <p className="disclaimer">
            Career guidance grounded in the provided knowledge base.
            Verify role requirements with current job descriptions.
          </p>
        </footer>
      </main>
    </div>
  );
}
