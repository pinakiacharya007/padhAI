# 🔥 PadhAI — Your AI Study Partner

AI-powered learning platform for university students. Upload your syllabus, study with an AI tutor, take tests, and track your progress.

## Features
- 📚 **Subject Management** — Add subjects, upload PDFs/syllabi, track topics
- 🧠 **AI Tutor** — Chat with AI backed by your materials + live Tavily web search
- 📝 **Test Generator** — MCQ tests with 3 difficulty levels, instant results
- 📊 **Progress Tracker** — Strengths/weaknesses, per-subject analytics
- ✅ **To-Do List** — Study task manager with subject tagging

## Quick Start

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Open in browser
http://localhost:3000
```

## Stack
- **Frontend/Backend**: Next.js 14 (App Router)
- **Database**: SQLite via better-sqlite3
- **AI**: Groq (llama-3.3-70b)
- **Web Search**: Tavily API
- **PDF Parsing**: pdf-parse
- **UI**: Tailwind CSS + Lucide Icons

## First Steps
1. Go to **Subjects** → Add a subject
2. Upload your syllabus PDF (auto-extracts topics!)
3. Go to **Learn** → Select subject → Start chatting
4. Go to **Test** → Generate MCQs → See your score
5. Check **Progress** for strengths & weaknesses

## Security Notes
- ⚠️ Never commit `.env.local` to version control
- API keys are loaded from environment variables only
- Input validation on all API routes
- Database queries use prepared statements to prevent SQL injection
- File uploads limited to 50MB

## Development
- TypeScript enabled with strict mode
- Database indexes for performance
- Proper error handling and logging
- Input validation on all endpoints
