'use client';
import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { TrendingUp, AlertTriangle, Star, Clock, BarChart2 } from 'lucide-react';

export default function ProgressPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/progress').then(r => r.json()).then(setData);
  }, []);

  if (!data) return (
    <div><Sidebar />
      <main className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading your progress... 📊</div>
      </main>
    </div>
  );

  const overallPct = data.totalTopics > 0 ? Math.round((data.studiedTopics / data.totalTopics) * 100) : 0;

  return (
    <div>
      <Sidebar />
      <main className="main-content">
        <h1 style={{ fontFamily: 'Space Mono', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>Progress 📊</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Track your strengths, weaknesses & study journey</p>

        {/* Overall stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Syllabus Done', value: `${overallPct}%`, color: 'var(--accent)', icon: TrendingUp },
            { label: 'Topics Studied', value: `${data.studiedTopics}/${data.totalTopics}`, color: 'var(--blue)', icon: BarChart2 },
            { label: 'Tests Taken', value: data.tests?.length || 0, color: 'var(--green)', icon: Clock },
            { label: 'Avg Score', value: `${data.avgScore}%`, color: '#a78bfa', icon: Star },
          ].map(({ label, value, color, icon: Icon }) => (
            <div key={label} className="card" style={{ textAlign: 'center' }}>
              <Icon size={20} color={color} style={{ margin: '0 auto 0.5rem' }} />
              <div style={{ fontFamily: 'Space Mono', fontSize: '1.4rem', fontWeight: 700, color }}>{value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Per subject progress */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Subject Breakdown</h3>
          {data.subjects?.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No subjects yet. Add subjects to see progress!</p>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.subjects?.map((s: any) => {
              const pct = s.totalTopics > 0 ? Math.round((s.studiedTopics / s.totalTopics) * 100) : 0;
              return (
                <div key={s.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{s.name}</span>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      {s.lastScore !== null && <span className={`badge ${s.lastScore >= 70 ? 'badge-green' : s.lastScore >= 40 ? 'badge-orange' : 'badge-red'}`}>Last: {s.lastScore}%</span>}
                      <span style={{ fontFamily: 'Space Mono', fontSize: '0.85rem', color: 'var(--accent)' }}>{pct}%</span>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{s.studiedTopics} of {s.totalTopics} topics done</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="card">
            <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--green)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Star size={13} /> Strong Areas
            </h3>
            {data.strongTopics?.length > 0 ? data.strongTopics.map((t: string, i: number) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', flexShrink: 0 }} /> {t}
              </div>
            )) : <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Take tests to discover your strengths!</p>}
          </div>
          <div className="card">
            <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <AlertTriangle size={13} /> Weak Areas
            </h3>
            {data.weakTopics?.length > 0 ? data.weakTopics.map((t: string, i: number) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--red)', flexShrink: 0 }} /> {t}
              </div>
            )) : <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Take tests to find weak spots!</p>}
          </div>
        </div>

        {/* Recent test history */}
        {data.tests?.length > 0 && (
          <div className="card">
            <h3 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Recent Tests</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {data.tests.slice(0, 10).map((t: any, i: number) => {
                const pct = Math.round((t.score / t.total) * 100);
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 0.75rem', background: 'var(--surface2)', borderRadius: 8 }}>
                    <div style={{ fontFamily: 'Space Mono', fontSize: '1rem', fontWeight: 700, color: pct >= 70 ? 'var(--green)' : pct >= 40 ? 'var(--accent)' : 'var(--red)', width: 45 }}>{pct}%</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: 500 }}>{t.subject_name}</p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{t.score}/{t.total} correct · {t.difficulty}</p>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      <Clock size={10} style={{ display: 'inline', marginRight: 3 }} />
                      {Math.floor(t.time_taken / 60)}m {t.time_taken % 60}s
                    </div>
                    <span className={`badge ${pct >= 70 ? 'badge-green' : pct >= 40 ? 'badge-orange' : 'badge-red'}`}>{t.difficulty}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
