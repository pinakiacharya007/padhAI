'use client';
import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Plus, BookOpen, Trash2, Upload, FileText, ChevronDown, ChevronUp } from 'lucide-react';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const [materials, setMaterials] = useState<Record<number, any[]>>({});
  const [topics, setTopics] = useState<Record<number, any[]>>({});
  const [newTopic, setNewTopic] = useState('');
  const [newTopicUnit, setNewTopicUnit] = useState('');

  const load = async () => {
    const r = await fetch('/api/subjects');
    setSubjects(await r.json());
  };

  useEffect(() => { load(); }, []);

  const addSubject = async () => {
    if (!newName.trim()) return;
    setLoading(true);
    await fetch('/api/subjects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newName, description: newDesc }) });
    setNewName(''); setNewDesc('');
    await load();
    setLoading(false);
  };

  const deleteSubject = async (id: number) => {
    if (!confirm('Delete this subject and all its data?')) return;
    await fetch('/api/subjects', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    await load();
  };

  const toggleExpand = async (id: number) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    const [mRes, tRes] = await Promise.all([
      fetch(`/api/upload?subjectId=${id}`),
      fetch(`/api/test?subjectId=${id}`)
    ]);
    setMaterials(prev => ({ ...prev, [id]: [] }));
    setTopics(prev => ({ ...prev, [id]: [] }));
    const mData = await mRes.json();
    const tData = await tRes.json();
    setMaterials(prev => ({ ...prev, [id]: mData }));
    setTopics(prev => ({ ...prev, [id]: tData }));
  };

  const uploadFile = async (subjectId: number, file: File, type: string) => {
    setUploading(true);
    setUploadMsg('Uploading & processing...');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('subjectId', String(subjectId));
    fd.append('type', type);
    const r = await fetch('/api/upload', { method: 'POST', body: fd });
    const d = await r.json();
    setUploadMsg(d.topicsExtracted ? `✅ Extracted ${d.topicsExtracted} topics!` : '✅ Uploaded!');
    setTimeout(() => setUploadMsg(''), 3000);
    setUploading(false);
    await load();
    toggleExpand(subjectId);
  };

  const addTopic = async (subjectId: number) => {
    if (!newTopic.trim()) return;
    const db_url = `/api/test`;
    // We'll use a direct DB insert via a dedicated endpoint - for now using test API workaround
    await fetch('/api/topics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subjectId, name: newTopic, unit: newTopicUnit }) });
    setNewTopic(''); setNewTopicUnit('');
    const r = await fetch(`/api/test?subjectId=${subjectId}`);
    setTopics(prev => ({ ...prev, [subjectId]: await r.json() }));
    load();
  };

  const markStudied = async (subjectId: number, topicId: number, studied: boolean) => {
    await fetch('/api/topics', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: topicId, studied }) });
    const r = await fetch(`/api/test?subjectId=${subjectId}`);
    setTopics(prev => ({ ...prev, [subjectId]: await r.json() }));
    load();
  };

  return (
    <div>
      <Sidebar />
      <main className="main-content">
        <h1 style={{ fontFamily: 'Space Mono', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Subjects 📚</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Manage your subjects, upload materials & track topics</p>

        {/* Add Subject */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Add New Subject</h3>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input className="input" style={{ flex: 2, minWidth: 180 }} placeholder="Subject name (e.g. Numerical Techniques)" value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSubject()} />
            <input className="input" style={{ flex: 3, minWidth: 200 }} placeholder="Description (optional)" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
            <button className="btn-primary" onClick={addSubject} disabled={loading || !newName.trim()}>
              <Plus size={14} style={{ display: 'inline', marginRight: 4 }} /> Add
            </button>
          </div>
        </div>

        {/* Subject list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {subjects.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <BookOpen size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p>No subjects yet. Add your first subject above!</p>
            </div>
          )}
          {subjects.map((s: any) => {
            const pct = s.totalTopics > 0 ? Math.round((s.studiedTopics / s.totalTopics) * 100) : 0;
            return (
              <div key={s.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }} onClick={() => toggleExpand(s.id)}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                      <span style={{ fontWeight: 600 }}>{s.name}</span>
                      <span className="badge badge-orange">{s.materials} files</span>
                      <span className="badge badge-blue">{s.totalTopics} topics</span>
                    </div>
                    {s.description && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.description}</p>}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                      <div className="progress-bar" style={{ flex: 1, maxWidth: 200 }}>
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{pct}% studied</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button onClick={e => { e.stopPropagation(); deleteSubject(s.id); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}>
                      <Trash2 size={14} />
                    </button>
                    {expanded === s.id ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
                  </div>
                </div>

                {expanded === s.id && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '1.25rem', background: 'var(--surface2)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                      {/* Upload section */}
                      <div>
                        <h4 style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Upload Materials</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          {[
                            { label: '📋 Upload Syllabus (auto-extracts topics)', type: 'syllabus' },
                            { label: '📖 Upload Reference PDF', type: 'reference' },
                            { label: '📝 Upload Notes', type: 'notes' },
                          ].map(({ label, type }) => (
                            <label key={type} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem', background: 'var(--surface)', borderRadius: 6, border: '1px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              <Upload size={12} />
                              {label}
                              <input type="file" accept=".pdf,.txt" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) uploadFile(s.id, f, type); }} />
                            </label>
                          ))}
                          {uploadMsg && <p style={{ fontSize: '0.8rem', color: 'var(--green)' }}>{uploadMsg}</p>}
                        </div>

                        {/* Existing materials */}
                        {(materials[s.id] || []).length > 0 && (
                          <div style={{ marginTop: '0.75rem' }}>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Uploaded files:</p>
                            {(materials[s.id] || []).map((m: any) => (
                              <div key={m.id} style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
                                <FileText size={10} /> {m.filename} <span className={`badge badge-${m.type === 'syllabus' ? 'orange' : 'blue'}`}>{m.type}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Topics section */}
                      <div>
                        <h4 style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Topics</h4>
                        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                          <input className="input" style={{ flex: 2, minWidth: 120, fontSize: '0.8rem', padding: '0.4rem 0.6rem' }} placeholder="Topic name" value={newTopic} onChange={e => setNewTopic(e.target.value)} />
                          <input className="input" style={{ width: 70, fontSize: '0.8rem', padding: '0.4rem 0.6rem' }} placeholder="Unit" value={newTopicUnit} onChange={e => setNewTopicUnit(e.target.value)} />
                          <button className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => addTopic(s.id)}>Add</button>
                        </div>
                        <div style={{ maxHeight: 200, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                          {(topics[s.id] || []).map((t: any) => (
                            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.5rem', background: t.studied ? 'rgba(74,222,128,0.05)' : 'var(--surface)', borderRadius: 6, border: `1px solid ${t.studied ? 'rgba(74,222,128,0.2)' : 'var(--border)'}`, fontSize: '0.8rem', cursor: 'pointer' }}
                              onClick={() => markStudied(s.id, t.id, !t.studied)}>
                              <div style={{ width: 14, height: 14, borderRadius: 3, border: `1.5px solid ${t.studied ? 'var(--green)' : 'var(--border)'}`, background: t.studied ? 'var(--green)' : 'transparent', flexShrink: 0 }} />
                              <span style={{ flex: 1, textDecoration: t.studied ? 'line-through' : 'none', color: t.studied ? 'var(--text-muted)' : 'var(--text)' }}>{t.name}</span>
                              {t.unit && <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t.unit}</span>}
                            </div>
                          ))}
                          {(topics[s.id] || []).length === 0 && <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Upload a syllabus to auto-extract topics, or add manually.</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
