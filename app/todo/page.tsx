'use client';
import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Plus, Trash2, CheckSquare, Square, Calendar } from 'lucide-react';

export default function TodoPage() {
  const [todos, setTodos] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [dueDate, setDueDate] = useState('');

  const load = async () => {
    const [t, s] = await Promise.all([
      fetch('/api/todo').then(r => r.json()),
      fetch('/api/subjects').then(r => r.json()),
    ]);
    setTodos(t);
    setSubjects(s);
  };

  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!title.trim()) return;
    await fetch('/api/todo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, subjectId: subjectId || null, dueDate: dueDate || null }),
    });
    setTitle(''); setSubjectId(''); setDueDate('');
    load();
  };

  const toggle = async (id: number, done: boolean) => {
    await fetch('/api/todo', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, done: !done }) });
    load();
  };

  const del = async (id: number) => {
    await fetch('/api/todo', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    load();
  };

  const pending = todos.filter(t => !t.done);
  const done = todos.filter(t => t.done);

  return (
    <div>
      <Sidebar />
      <main className="main-content">
        <h1 style={{ fontFamily: 'Space Mono', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>To-Do ✅</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          {pending.length} pending • {done.length} done
        </p>

        {/* Add todo */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>New Task</h3>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input className="input" style={{ flex: 3, minWidth: 200 }} placeholder="Task title..." value={title} onChange={e => setTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} />
            <select className="input" style={{ flex: 1, minWidth: 140 }} value={subjectId} onChange={e => setSubjectId(e.target.value)}>
              <option value="">No subject</option>
              {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="date" className="input" style={{ flex: 1, minWidth: 140 }} value={dueDate} onChange={e => setDueDate(e.target.value)} />
            <button className="btn-primary" onClick={add} disabled={!title.trim()}>
              <Plus size={14} style={{ display: 'inline', marginRight: 4 }} /> Add
            </button>
          </div>
        </div>

        {/* Pending */}
        {pending.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Pending ({pending.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {pending.map((t: any) => (
                <div key={t.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem' }}>
                  <button onClick={() => toggle(t.id, t.done)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', flexShrink: 0 }}>
                    <Square size={18} />
                  </button>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t.title}</p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                      {t.subject_name && <span className="badge badge-orange">{t.subject_name}</span>}
                      {t.due_date && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Calendar size={10} /> {t.due_date}
                        </span>
                      )}
                    </div>
                  </div>
                  <button onClick={() => del(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Done */}
        {done.length > 0 && (
          <div>
            <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Completed ({done.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {done.map((t: any) => (
                <div key={t.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', opacity: 0.6 }}>
                  <button onClick={() => toggle(t.id, t.done)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--green)', flexShrink: 0 }}>
                    <CheckSquare size={18} />
                  </button>
                  <p style={{ flex: 1, fontSize: '0.9rem', textDecoration: 'line-through', color: 'var(--text-muted)' }}>{t.title}</p>
                  <button onClick={() => del(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {todos.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <CheckSquare size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p>No tasks yet. Add something to study!</p>
          </div>
        )}
      </main>
    </div>
  );
}
