import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../lib/db';
import { generateTestQuestions } from '../../../lib/ai';
import { validateTestGeneration } from '../../../lib/validation';

export async function POST(req: NextRequest) {
  try {
    const { subjectId, topicIds, difficulty, count } = await req.json();
    
    // Validate input
    const errors = validateTestGeneration(subjectId, count, difficulty);
    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const db = getDb();

    const subject = db.prepare('SELECT * FROM subjects WHERE id = ?').get(subjectId) as any;
    if (!subject) return NextResponse.json({ error: 'Subject not found' }, { status: 404 });

    let topics: any[];
    if (topicIds && topicIds.length > 0) {
      const placeholders = topicIds.map(() => '?').join(',');
      topics = db.prepare(`SELECT * FROM topics WHERE id IN (${placeholders}) AND subject_id = ?`).all(...topicIds, subjectId) as any[];
    } else {
      topics = db.prepare('SELECT * FROM topics WHERE subject_id = ? AND studied = 1').all(subjectId) as any[];
      if (topics.length === 0) {
        topics = db.prepare('SELECT * FROM topics WHERE subject_id = ?').all(subjectId) as any[];
      }
    }

    if (topics.length === 0) return NextResponse.json({ error: 'No topics found. Add topics first.' }, { status: 400 });

    const materials = db.prepare('SELECT content FROM materials WHERE subject_id = ? LIMIT 2').all(subjectId) as any[];
    const materialContext = materials.map((m: any) => m.content).join('\n\n');

    const questions = await generateTestQuestions(
      subject.name,
      topics.map((t: any) => t.name),
      difficulty || 'medium',
      count || 10,
      materialContext
    );

    return NextResponse.json({ questions, subject: subject.name, topics: topics.map((t: any) => t.name) });
  } catch (e) {
    console.error('Test generation error:', e);
    return NextResponse.json({ error: 'Failed to generate test' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  // Save test result
  try {
    const { subjectId, subjectName, score, total, difficulty, timeTaken, weakTopics, strongTopics } = await req.json();
    
    if (!subjectId || !subjectName || score === undefined || !total || !difficulty) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const db = getDb();
    db.prepare(`INSERT INTO test_results (subject_id, subject_name, score, total, difficulty, time_taken, weak_topics, strong_topics)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
      subjectId, subjectName, score, total, difficulty,
      timeTaken, JSON.stringify(weakTopics || []), JSON.stringify(strongTopics || [])
    );
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Error saving test result:', e);
    return NextResponse.json({ error: 'Failed to save test result' }, { status: 500 });
  }
}

// Get topics for a subject
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const subjectId = searchParams.get('subjectId');
    if (!subjectId) return NextResponse.json([]);
    const db = getDb();
    const topics = db.prepare('SELECT * FROM topics WHERE subject_id = ? ORDER BY unit, name').all(subjectId);
    return NextResponse.json(topics);
  } catch (e) {
    console.error('Error fetching topics:', e);
    return NextResponse.json({ error: 'Failed to fetch topics' }, { status: 500 });
  }
}
