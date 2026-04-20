import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../lib/db';
import { validateTopic } from '../../../lib/validation';

export async function POST(req: NextRequest) {
  try {
    const { subjectId, name, unit } = await req.json();
    
    // Validate input
    const errors = validateTopic(name, subjectId);
    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const db = getDb();
    const result = db.prepare('INSERT INTO topics (subject_id, name, unit) VALUES (?, ?, ?)').run(subjectId, name.trim(), unit || '');
    return NextResponse.json({ id: result.lastInsertRowid });
  } catch (e) {
    console.error('Error creating topic:', e);
    return NextResponse.json({ error: 'Failed to create topic' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { id, studied } = await req.json();
    
    if (!id || isNaN(id)) {
      return NextResponse.json({ error: 'Invalid topic ID' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('UPDATE topics SET studied = ? WHERE id = ?').run(studied ? 1 : 0, id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Error updating topic:', e);
    return NextResponse.json({ error: 'Failed to update topic' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    
    if (!id || isNaN(id)) {
      return NextResponse.json({ error: 'Invalid topic ID' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('DELETE FROM topics WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Error deleting topic:', e);
    return NextResponse.json({ error: 'Failed to delete topic' }, { status: 500 });
  }
}
