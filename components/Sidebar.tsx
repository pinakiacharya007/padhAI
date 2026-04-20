'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Brain, FileText, BarChart2, CheckSquare, Home, Plus, Zap } from 'lucide-react';

const nav = [
  { href: '/', icon: Home, label: 'Dashboard' },
  { href: '/subjects', icon: BookOpen, label: 'Subjects' },
  { href: '/learn', icon: Brain, label: 'Learn' },
  { href: '/test', icon: FileText, label: 'Test Paper' },
  { href: '/progress', icon: BarChart2, label: 'Progress' },
  { href: '/todo', icon: CheckSquare, label: 'To-Do' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <div style={{
            width: 32, height: 32, background: 'var(--accent)',
            borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Zap size={18} color="white" fill="white" />
          </div>
          <span style={{ fontFamily: 'Space Mono', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text)' }}>
            PadhAI
          </span>
        </div>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', paddingLeft: '0.25rem' }}>
          Your AI Study Partner
        </p>
      </div>

      {/* Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
        {nav.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={`nav-item ${pathname === href ? 'active' : ''}`}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>

      {/* Bottom hint */}
      <div style={{
        background: 'rgba(249,115,22,0.08)',
        border: '1px solid rgba(249,115,22,0.2)',
        borderRadius: 8,
        padding: '0.75rem',
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        lineHeight: 1.5,
      }}>
        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Pro tip:</span> Upload your syllabus first to get the best learning experience!
      </div>
    </aside>
  );
}
