'use client';
import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { BookOpen, Brain, FileText, BarChart2, CheckSquare, TrendingUp, Zap } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const [stats, setStats] = useState({ subjects: 0, topics: 0, studied: 0, tests: 0, todos: 0, avgScore: 0 });

  useEffect(() => {
    fetch('/api/progress').then(r => r.json()).then(d => {
      setStats({
        subjects: d.subjects?.length || 0,
        topics: d.totalTopics || 0,
        studied: d.studiedTopics || 0,
        tests: d.tests?.length || 0,
        todos: d.todos || 0,
        avgScore: d.avgScore || 0,
      });
    }).catch(() => {});
  }, []);

  const pct = stats.topics > 0 ? Math.round((stats.studied / stats.topics) * 100) : 0;

  const cards = [
    { icon: BookOpen, label: 'Subjects', value: stats.subjects, color: '#f97316', href: '/subjects' },
    { icon: Brain, label: 'Topics Studied', value: `${stats.studied}/${stats.topics}`, color: '#60a5fa', href: '/learn' },
    { icon: FileText, label: 'Tests Taken', value: stats.tests, color: '#4ade80', href: '/test' },
    { icon: BarChart2, label: 'Avg Score', value: `${stats.avgScore}%`, color: '#a78bfa', href: '/progress' },
  ];

  return (
    <div>
      <Sidebar />
      <main className="main-content">
        {/* Hero */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'Space Mono', fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Namaste! 👋
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Ready to grind? Let's see where you stand today.
          </p>
        </div>

        {/* Overall progress */}
        <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'rgba(249,115,22,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={16} color="var(--accent)" />
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Overall Syllabus Progress</span>
            </div>
            <span style={{ fontFamily: 'Space Mono', fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 700 }}>
              {pct}%
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.5rem' }}>
            {stats.studied} of {stats.topics} topics covered across all subjects
          </p>
        </div>

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {cards.map(({ icon: Icon, label, value, color, href }) => (
            <Link key={label} href={href} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', transition: 'border-color 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = color)}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <div style={{ padding: '0.4rem', background: `${color}18`, borderRadius: 6 }}>
                    <Icon size={16} color={color} />
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{label}</span>
                </div>
                <div style={{ fontFamily: 'Space Mono', fontSize: '1.6rem', fontWeight: 700, color }}>{value}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
            Quick Actions
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
            {[
              { label: '+ Add Subject', href: '/subjects', color: 'var(--accent)' },
              { label: '▶ Start Learning', href: '/learn', color: 'var(--blue)' },
              { label: '📝 Take a Test', href: '/test', color: 'var(--green)' },
              { label: '✅ View Todos', href: '/todo', color: '#a78bfa' },
            ].map(({ label, href, color }) => (
              <Link key={label} href={href} style={{ textDecoration: 'none' }}>
                <button className="btn-ghost" style={{ width: '100%', borderColor: 'var(--border)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = color; (e.currentTarget as HTMLButtonElement).style.color = color; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)'; }}>
                  {label}
                </button>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
