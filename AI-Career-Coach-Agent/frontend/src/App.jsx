import { useEffect, useRef, useState } from "react";
import { ArrowUp, BriefcaseBusiness, Plus, Sparkles, UserRound, Bot, LoaderCircle } from "lucide-react";
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
const starters = ["Which AI career path should I choose?","What skills do I need to become an AI Engineer?","I know Python and SQL. Which path suits me?","How can I move from Data Analyst to Data Scientist?"];
export default function App() {
  const [threadId,setThreadId]=useState(()=>localStorage.getItem("careerbuddy_thread"));
  const [messages,setMessages]=useState([]),[input,setInput]=useState(""),[loading,setLoading]=useState(false),[error,setError]=useState("");
  const bottomRef=useRef(null);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"});},[messages,loading]);
  useEffect(()=>{let cancelled=false; (async()=>{try{
    let id=threadId;
    if(!id){const r=await fetch(API_URL+"/new-chat",{method:"POST"});if(!r.ok)throw Error("Could not start a conversation.");id=(await r.json()).thread_id;localStorage.setItem("careerbuddy_thread",id);if(!cancelled)setThreadId(id);}
    const r=await fetch(API_URL+"/history/"+encodeURIComponent(id));if(!r.ok)throw Error("Could not load conversation history.");const h=await r.json();if(!cancelled)setMessages(h);
  }catch(e){if(!cancelled)setError(e.message+" Check that the backend is running.");}})();return()=>{cancelled=true;};},[]);
  async function startNewChat(){setLoading(false);setError("");setMessages([]);try{const r=await fetch(API_URL+"/new-chat",{method:"POST"});if(!r.ok)throw Error("Could not create a new chat.");const d=await r.json();localStorage.setItem("careerbuddy_thread",d.thread_id);setThreadId(d.thread_id);}catch(e){setError(e.message);}}
  async function sendMessage(text=input){const message=text.trim();if(!message||loading||!threadId)return;setInput("");setError("");setMessages(p=>[...p,{role:"user",content:message}]);setLoading(true);try{
    const r=await fetch(API_URL+"/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({thread_id:threadId,message})});const d=await r.json();if(!r.ok)throw Error(d.detail||"The assistant could not respond.");setMessages(p=>[...p,{role:"assistant",content:d.reply}]);
  }catch(e){setError(e.message+" Please check your connection and try again.");}finally{setLoading(false);}}
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-mark"><BriefcaseBusiness size={19}/></div><span>CareerBuddy</span></div><button className="new-chat" onClick={startNewChat}><Plus size={17}/> New conversation</button><div className="side-note"><Sparkles size={16}/><p>Make your next career move with clarity.</p></div><div className="sidebar-footer">AI career guidance · Data · AI · ML</div></aside>
  <main className="main-panel"><header className="topbar"><div><span className="online-dot"/> Career coach</div><span className="model-label">POWERED BY CLAUDE</span></header><section className="chat-area">
  {messages.length===0?<div className="welcome"><div className="welcome-icon"><Sparkles size={25}/></div><p className="eyebrow">YOUR CAREER, YOUR NEXT CHAPTER</p><h1>Find the path<br/><span>that fits you.</span></h1><p className="welcome-copy">Tell me where you're starting from and what you enjoy. We'll map out your next steps in Data Science, AI and ML.</p><div className="starter-grid">{starters.map(s=><button key={s} onClick={()=>sendMessage(s)}>{s}<span>↗</span></button>)}</div></div>
  :<div className="messages">{messages.map((m,i)=><div className={"message "+(m.role==="user"?"user-message":"assistant-message")} key={i}><div className="avatar">{m.role==="user"?<UserRound size={17}/>:<Bot size={18}/>}</div><div className="message-content"><div className="message-role">{m.role==="user"?"YOU":"CAREERBUDDY"}</div><div className="message-text">{m.content}</div></div></div>)}</div>}
  {loading&&<div className="thinking"><LoaderCircle className="spin" size={17}/> CareerBuddy is thinking...</div>}{error&&<div className="error-banner">{error}</div>}<div ref={bottomRef}/></section>
  <footer className="composer-wrap"><form className="composer" onSubmit={e=>{e.preventDefault();sendMessage();}}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about your career path..." disabled={loading}/><button type="submit" disabled={!input.trim()||loading}><ArrowUp size={19}/></button></form><p className="disclaimer">Career guidance grounded in the provided knowledge base. Verify role requirements with current job descriptions.</p></footer></main></div>;
}
