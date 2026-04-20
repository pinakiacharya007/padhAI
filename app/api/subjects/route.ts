import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../lib/db';
import { validateSubject } from '../../../lib/validation';

export async function GET() {
  try {
    const db = getDb();
    const subjects = db.prepare('SELECT * FROM subjects ORDER BY created_at DESC').all();
    const result = subjects.map((s: any) => {
      const topics = db.prepare('SELECT COUNT(*) as total, SUM(studied) as studied FROM topics WHERE subject_id = ?').get(s.id) as any;
      const materials = db.prepare('SELECT COUNT(*) as count FROM materials WHERE subject_id = ?').get(s.id) as any;
      return { ...s, totalTopics: topics.total || 0, studiedTopics: topics.studied || 0, materials: materials.count || 0 };
    });
    return NextResponse.json(result);
  } catch (e) {
    console.error('Error fetching subjects:', e);
    return NextResponse.json({ error: 'Failed to fetch subjects' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, description } = await req.json();
    
    // Validate input
    const errors = validateSubject(name, description);
    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const db = getDb();
    const result = db.prepare('INSERT INTO subjects (name, description) VALUES (?, ?)').run(name.trim(), (description || '').trim());
    return NextResponse.json({ id: result.lastInsertRowid, name: name.trim(), description: description || '' });
  } catch (e) {
    console.error('Error creating subject:', e);
    return NextResponse.json({ error: 'Failed to create subject' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    
    if (!id || isNaN(id)) {
      return NextResponse.json({ error: 'Invalid subject ID' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('DELETE FROM subjects WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Error deleting subject:', e);
    return NextResponse.json({ error: 'Failed to delete subject' }, { status: 500 });
  }
}
