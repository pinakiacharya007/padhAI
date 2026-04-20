'use client';
import { useState, useEffect, useRef } from 'react';
import Sidebar from '../../components/Sidebar';
import { FileText, Play, CheckCircle, XCircle, Clock, Zap } from 'lucide-react';

type Question = { question: string; options: string[]; answer: string; topic: string; explanation: string };
type Phase = 'setup' | 'loading' | 'test' | 'result';

export default function TestPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<number[]>([]);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [count, setCount] = useState(10);
  const [phase, setPhase] = useState<Phase>('setup');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [current, setCurrent] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<any>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    fetch('/api/subjects').then(r => r.json()).then(setSubjects);
  }, []);

  useEffect(() => {
    if (selectedSubject) fetch(`/api/test?subjectId=${selectedSubject}`).then(r => r.json()).then(setTopics);
  }, [selectedSubject]);

  useEffect(() => {
    if (phase === 'test') {
      const start = Date.now();
      setStartTime(start);
      timerRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const generate = async () => {
    if (!selectedSubject) return;
    setPhase('loading');
    try {
      const res = await fetch('/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subjectId: parseInt(selectedSubject), topicIds: selectedTopics, difficulty, count }),
      });
      const data = await res.json();
      if (data.questions?.length > 0) {
        setQuestions(data.questions);
        setAnswers({});
        setCurrent(0);
        setStartTime(Date.now());
        setPhase('test');
      } else {
        alert('Could not generate questions. Make sure subject has topics!');
        setPhase('setup');
      }
    } catch {
      alert('Error generating test. Try again!');
      setPhase('setup');
    }
  };

  const selectAnswer = (ans: string) => {
    setAnswers(prev => ({ ...prev, [current]: ans }));
  };

  const submit = async () => {
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    let score = 0;
    const weakTopics: string[] = [];
    const strongTopics: string[] = [];
    const perTopic: Record<string, { correct: number; total: number }> = {};

    questions.forEach((q, i) => {
      const userAns = answers[i]?.charAt(0);
      const correct = q.answer?.charAt(0);
      if (!perTopic[q.topic]) perTopic[q.topic] = { correct: 0, total: 0 };
      perTopic[q.topic].total++;
      if (userAns === correct) { score++; perTopic[q.topic].correct++; }
    });

    Object.entries(perTopic).forEach(([topic, { correct, total }]) => {
      if (correct / total >= 0.7) strongTopics.push(topic);
      else weakTopics.push(topic);
    });

    const pct = Math.round((score / questions.length) * 100);
    const sub = subjects.find(s => s.id == selectedSubject);

    await fetch('/api/test', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectId: parseInt(selectedSubject), subjectName: sub?.name, score, total: questions.length, difficulty, timeTaken, weakTopics, strongTopics }),
    });

    setResult({ score, total: questions.length, pct, timeTaken, weakTopics, strongTopics, perTopic });
    setPhase('result');
  };

  const diffColors: Record<string, string> = { easy: 'var(--green)', medium: 'var(--accent)', hard: 'var(--red)' };

  return (
    <div>
      <Sidebar />
      <main className="main-content">
        <h1 style={{ fontFamily: 'Space Mono', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>Test Paper 📝</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>AI-generated MCQs from your syllabus</p>

        {/* SETUP */}
        {phase === 'setup' && (
          <div style={{ maxWidth: 640 }}>
            <div className="card" style={{ marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Configure Test</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Subject</label>
                  <select className="input" value={selectedSubject} onChange={e => { setSelectedSubject(e.target.value); setSelectedTopics([]); }}>
                    <option value="">Choose subject...</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>

                {topics.length > 0 && (
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                      Topics (leave empty = all studied topics)
                    </label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', maxHeight: 150, overflowY: 'auto', padding: '0.5rem', background: 'var(--surface2)', borderRadius: 8, border: '1px solid var(--border)' }}>
                      {topics.map(t => {
                        const sel = selectedTopics.includes(t.id);
                        return (
                          <button key={t.id} onClick={() => setSelectedTopics(prev => sel ? prev.filter(x => x !== t.id) : [...prev, t.id])}
                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', borderRadius: 999, border: `1px solid ${sel ? 'var(--accent)' : 'var(--border)'}`, background: sel ? 'rgba(249,115,22,0.15)' : 'var(--surface)', color: sel ? 'var(--accent)' : 'var(--text-muted)', cursor: 'pointer' }}>
                            {t.studied ? '✅' : '○'} {t.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Difficulty</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {(['easy', 'medium', 'hard'] as const).map(d => (
                      <button key={d} onClick={() => setDifficulty(d)}
                        style={{ flex: 1, padding: '0.5rem', border: `1.5px solid ${difficulty === d ? diffColors[d] : 'var(--border)'}`, borderRadius: 8, background: difficulty === d ? `${diffColors[d]}18` : 'var(--surface2)', color: difficulty === d ? diffColors[d] : 'var(--text-muted)', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', textTransform: 'capitalize' }}>
                        {d === 'easy' ? '😌' : d === 'medium' ? '🔥' : '💀'} {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Number of Questions: <strong style={{ color: 'var(--accent)' }}>{count}</strong></label>
                  <input type="range" min={5} max={30} step={5} value={count} onChange={e => setCount(parseInt(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    <span>5</span><span>10</span><span>15</span><span>20</span><span>25</span><span>30</span>
                  </div>
                </div>
              </div>
            </div>
            <button className="btn-primary" onClick={generate} disabled={!selectedSubject} style={{ width: '100%', padding: '0.75rem' }}>
              <Play size={15} style={{ display: 'inline', marginRight: 6 }} /> Generate Test
            </button>
          </div>
        )}

        {/* LOADING */}
        {phase === 'loading' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300, gap: '1rem' }}>
            <div style={{ width: 48, height: 48, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <p style={{ color: 'var(--text-muted)' }}>AI is cooking your questions... 🍳</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* TEST */}
        {phase === 'test' && questions.length > 0 && (
          <div style={{ maxWidth: 680 }}>
            {/* Progress */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div className="progress-bar" style={{ flex: 1 }}>
                <div className="progress-fill" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', fontFamily: 'Space Mono' }}>
                {current + 1} / {questions.length}
              </span>
              <span className={`badge badge-${difficulty === 'easy' ? 'green' : difficulty === 'medium' ? 'orange' : 'red'}`}>{difficulty}</span>
            </div>

            {/* Question */}
            <div className="card" style={{ marginBottom: '1rem', borderColor: 'rgba(249,115,22,0.2)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Topic: {questions[current].topic}</p>
              <p style={{ fontSize: '1rem', fontWeight: 500, lineHeight: 1.6 }}>Q{current + 1}. {questions[current].question}</p>
            </div>

            {/* Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
              {questions[current].options.map((opt, i) => {
                const letter = opt.charAt(0);
                const selected = answers[current] === opt;
                return (
                  <button key={i} onClick={() => selectAnswer(opt)}
                    style={{ padding: '0.75rem 1rem', border: `1.5px solid ${selected ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 10, background: selected ? 'rgba(249,115,22,0.12)' : 'var(--surface)', color: selected ? 'var(--accent)' : 'var(--text)', cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem', transition: 'all 0.15s', fontWeight: selected ? 600 : 400 }}>
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Nav buttons */}
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'space-between' }}>
              <button className="btn-ghost" onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}>← Prev</button>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                {questions.map((_, i) => (
                  <button key={i} onClick={() => setCurrent(i)}
                    style={{ width: 28, height: 28, borderRadius: 6, border: `1.5px solid ${i === current ? 'var(--accent)' : answers[i] ? 'var(--green)' : 'var(--border)'}`, background: i === current ? 'rgba(249,115,22,0.15)' : answers[i] ? 'rgba(74,222,128,0.1)' : 'var(--surface2)', color: i === current ? 'var(--accent)' : answers[i] ? 'var(--green)' : 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}>
                    {i + 1}
                  </button>
                ))}
              </div>
              {current < questions.length - 1
                ? <button className="btn-primary" onClick={() => setCurrent(c => c + 1)}>Next →</button>
                : <button className="btn-primary" onClick={submit} style={{ background: 'var(--green)' }}>Submit ✓</button>
              }
            </div>
          </div>
        )}

        {/* RESULT */}
        {phase === 'result' && result && (
          <div style={{ maxWidth: 640 }} className="fade-in">
            {/* Score card */}
            <div className="card" style={{ textAlign: 'center', marginBottom: '1rem', borderColor: result.pct >= 70 ? 'rgba(74,222,128,0.3)' : result.pct >= 40 ? 'rgba(249,115,22,0.3)' : 'rgba(248,113,113,0.3)' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Your Score</p>
              <p style={{ fontFamily: 'Space Mono', fontSize: '3rem', fontWeight: 700, color: result.pct >= 70 ? 'var(--green)' : result.pct >= 40 ? 'var(--accent)' : 'var(--red)' }}>
                {result.pct}%
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{result.score} / {result.total} correct</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                <Clock size={11} style={{ display: 'inline', marginRight: 4 }} />
                {Math.floor(result.timeTaken / 60)}m {result.timeTaken % 60}s
              </p>
              <p style={{ marginTop: '0.75rem', fontSize: '1rem' }}>
                {result.pct >= 90 ? '🔥 Absolute Legend!' : result.pct >= 70 ? '💪 Solid Work!' : result.pct >= 50 ? '📚 Keep Grinding!' : '😤 Time to Revise!'}
              </p>
            </div>

            {/* Strengths & Weaknesses */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="card">
                <h4 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--green)', marginBottom: '0.75rem' }}>💪 Strong Topics</h4>
                {result.strongTopics.length > 0 ? result.strongTopics.map((t: string) => (
                  <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', marginBottom: '0.3rem', color: 'var(--text)' }}>
                    <CheckCircle size={12} color="var(--green)" /> {t}
                  </div>
                )) : <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Need more data</p>}
              </div>
              <div className="card">
                <h4 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--red)', marginBottom: '0.75rem' }}>⚠️ Weak Topics</h4>
                {result.weakTopics.length > 0 ? result.weakTopics.map((t: string) => (
                  <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', marginBottom: '0.3rem', color: 'var(--text)' }}>
                    <XCircle size={12} color="var(--red)" /> {t}
                  </div>
                )) : <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>All good!</p>}
              </div>
            </div>

            {/* Answer review */}
            <div className="card" style={{ marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Answer Review</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: 400, overflowY: 'auto' }}>
                {questions.map((q, i) => {
                  const userAns = answers[i]?.charAt(0);
                  const correct = q.answer?.charAt(0);
                  const isRight = userAns === correct;
                  return (
                    <div key={i} style={{ padding: '0.75rem', background: isRight ? 'rgba(74,222,128,0.05)' : 'rgba(248,113,113,0.05)', border: `1px solid ${isRight ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`, borderRadius: 8 }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.3rem' }}>{i + 1}. {q.question}</p>
                      <p style={{ fontSize: '0.78rem', color: isRight ? 'var(--green)' : 'var(--red)', marginBottom: '0.2rem' }}>
                        {isRight ? '✅' : '❌'} Your answer: {answers[i] || 'Not answered'} | Correct: {q.options.find(o => o.startsWith(q.answer?.charAt(0)))}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{q.explanation}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn-primary" onClick={() => setPhase('setup')} style={{ flex: 1 }}>Take Another Test 🔄</button>
              <a href="/learn" style={{ flex: 1 }}>
                <button className="btn-ghost" style={{ width: '100%' }}>Go Study Weak Topics 📚</button>
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
