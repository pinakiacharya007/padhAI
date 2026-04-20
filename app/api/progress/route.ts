import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../lib/db';

export async function GET() {
  try {
    const db = getDb();
    const subjects = db.prepare('SELECT * FROM subjects').all() as any[];
    const tests = db.prepare('SELECT * FROM test_results ORDER BY created_at DESC LIMIT 20').all() as any[];
    const todos = db.prepare('SELECT COUNT(*) as count FROM todos WHERE done = 0').get() as any;

    const topicsData = db.prepare('SELECT COUNT(*) as total, SUM(studied) as studied FROM topics').get() as any;

    // Per-subject breakdown
    const subjectProgress = subjects.map(s => {
      const t = db.prepare('SELECT COUNT(*) as total, SUM(studied) as studied FROM topics WHERE subject_id = ?').get(s.id) as any;
      const lastTest = db.prepare('SELECT score, total FROM test_results WHERE subject_id = ? ORDER BY created_at DESC LIMIT 1').get(s.id) as any;
      return {
        ...s,
        totalTopics: t.total || 0,
        studiedTopics: t.studied || 0,
        lastScore: lastTest ? Math.round((lastTest.score / lastTest.total) * 100) : null,
      };
    });

    // Average score from tests
    const avgScore = tests.length > 0
      ? Math.round(tests.reduce((acc: number, t: any) => acc + (t.score / t.total) * 100, 0) / tests.length)
      : 0;

    // Weak/strong topics across all tests
    const weakMap: Record<string, number> = {};
    const strongMap: Record<string, number> = {};
    tests.forEach((t: any) => {
      try {
        const weak = JSON.parse(t.weak_topics || '[]');
        const strong = JSON.parse(t.strong_topics || '[]');
        weak.forEach((w: string) => { weakMap[w] = (weakMap[w] || 0) + 1; });
        strong.forEach((s: string) => { strongMap[s] = (strongMap[s] || 0) + 1; });
      } catch (e) {
        console.error('Error parsing test results:', e);
      }
    });

    const topWeak = Object.entries(weakMap).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);
    const topStrong = Object.entries(strongMap).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);

    return NextResponse.json({
      subjects: subjectProgress,
      tests,
      totalTopics: topicsData.total || 0,
      studiedTopics: topicsData.studied || 0,
      avgScore,
      pendingTodos: todos.count || 0,
      weakTopics: topWeak,
      strongTopics: topStrong,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
