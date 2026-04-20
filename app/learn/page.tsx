'use client';
import { useState, useEffect, useRef } from 'react';
import Sidebar from '../../components/Sidebar';
import { Send, Globe, BookOpen, Zap, RefreshCw } from 'lucide-react';

export default function LearnPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [messages, setMessages] = useState<{ role: string; content: string; webUsed?: boolean }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/subjects').then(r => r.json()).then(setSubjects);
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      fetch(`/api/test?subjectId=${selectedSubject}`).then(r => r.json()).then(setTopics);
      setMessages([]);
    }
  }, [selectedSubject]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startSession = () => {
    const sub = subjects.find(s => s.id == selectedSubject);
    const topic = selectedTopic || 'General';
    setMessages([{
      role: 'assistant',
      content: `Hey! 👋 Ready to learn **${topic}**${sub ? ` from ${sub.name}` : ''}?\n\nAsk me anything — I'll explain using your uploaded materials + live web search for better understanding. Let's go! 🚀`
    }]);
  };

  const send = async () => {
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput('');
    const newMessages = [...messages, { role: 'user', content: msg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          subjectId: selectedSubject || null,
          topic: selectedTopic || topics.find(t => t.id == selectedTopic)?.name || '',
          history: newMessages.slice(-8),
        }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response, webUsed: data.webUsed }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, something went wrong. Try again!' }]);
    }
    setLoading(false);
  };

  const markTopicStudied = async () => {
    const topic = topics.find(t => t.id == selectedTopic);
    if (!topic) return;
    await fetch('/api/topics', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: topic.id, studied: true }) });
    const r = await fetch(`/api/test?subjectId=${selectedSubject}`);
    setTopics(await r.json());
    alert(`✅ "${topic.name}" marked as studied!`);
  };

  const quickPrompts = [
    'Explain this topic with a simple example',
    'Give me the key points to remember',
    'What are common exam questions on this?',
    'Explain with a real-world analogy',
  ];

  return (
    <div>
      <Sidebar />
      <main className="main-content" style={{ display: 'flex', flexDirection: 'column', height: '100vh', paddingBottom: 0 }}>
        <h1 style={{ fontFamily: 'Space Mono', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>Learn 🧠</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>AI tutor powered by your materials + web search</p>

        {/* Controls */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select className="input" style={{ width: 'auto', minWidth: 180 }} value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
            <option value="">Select Subject</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select className="input" style={{ width: 'auto', minWidth: 180 }} value={selectedTopic} onChange={e => setSelectedTopic(e.target.value)} disabled={!selectedSubject}>
            <option value="">Select Topic (optional)</option>
            {topics.map(t => <option key={t.id} value={t.id}>{t.studied ? '✅' : '○'} {t.name} {t.unit ? `(${t.unit})` : ''}</option>)}
          </select>
          <button className="btn-primary" onClick={startSession} disabled={!selectedSubject}>
            <Zap size={13} style={{ display: 'inline', marginRight: 4 }} /> Start Session
          </button>
          {selectedTopic && (
            <button className="btn-ghost" onClick={markTopicStudied} style={{ fontSize: '0.8rem' }}>
              ✅ Mark as Studied
            </button>
          )}
        </div>

        {/* Chat area */}
        <div style={{ flex: 1, overflowY: 'auto', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '0.75rem', minHeight: 0 }}>
          {messages.length === 0 && (
            <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)' }}>
              <BookOpen size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p style={{ fontSize: '0.9rem' }}>Select a subject and topic, then click <strong>Start Session</strong></p>
              <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>I'll teach you using your uploaded materials + live web search 🔥</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className="fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div className={m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                {m.content}
              </div>
              {m.webUsed && m.role === 'assistant' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.25rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  <Globe size={10} /> web search used
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{ alignSelf: 'flex-start' }}>
              <div className="chat-bubble-ai" style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                <span style={{ animation: 'pulse-glow 1s infinite', display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }} />
                <span style={{ animation: 'pulse-glow 1s 0.2s infinite', display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }} />
                <span style={{ animation: 'pulse-glow 1s 0.4s infinite', display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        {messages.length > 0 && (
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
            {quickPrompts.map(p => (
              <button key={p} onClick={() => { setInput(p); }} style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 999, color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { (e.target as HTMLButtonElement).style.borderColor = 'var(--accent)'; (e.target as HTMLButtonElement).style.color = 'var(--accent)'; }}
                onMouseLeave={e => { (e.target as HTMLButtonElement).style.borderColor = 'var(--border)'; (e.target as HTMLButtonElement).style.color = 'var(--text-muted)'; }}>
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{ display: 'flex', gap: '0.5rem', paddingBottom: '1.5rem' }}>
          <input className="input" placeholder="Ask anything about the topic..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()} disabled={messages.length === 0} />
          <button className="btn-primary" onClick={send} disabled={loading || !input.trim() || messages.length === 0} style={{ padding: '0.6rem 1rem' }}>
            <Send size={15} />
          </button>
        </div>
      </main>
    </div>
  );
}
