from pathlib import Path
from langchain.tools import tool

KNOWLEDGE_FILE = Path(__file__).parent / "career_paths.md"

@tool
def search_career_paths(query: str) -> str:
    """Search the CareerBuddy career knowledge base for relevant career paths."""
    if not KNOWLEDGE_FILE.exists():
        return "Career knowledge base is unavailable."
    content = KNOWLEDGE_FILE.read_text(encoding="utf-8")
    sections, title, lines = [], "Introduction", []
    for line in content.splitlines():
        if line.startswith("## Path ") or line.startswith("## Choosing a path"):
            if lines:
                sections.append((title, "\n".join(lines)))
            title, lines = line.lstrip("# ").strip(), [line]
        elif lines:
            lines.append(line)
    if lines:
        sections.append((title, "\n".join(lines)))
    terms = {w.lower().strip(".,?!:;()") for w in query.split() if len(w) > 2}
    ranked = []
    for title, section in sections:
        score = sum(term in (title + " " + section).lower() for term in terms)
        if score:
            ranked.append((score, section))
    ranked.sort(key=lambda x: x[0], reverse=True)
    if not ranked:
        return "No exact keyword match. Use the Choosing a path section and ask about the user's background and interests."
    return "\n\n---\n\n".join(section for _, section in ranked[:3])
