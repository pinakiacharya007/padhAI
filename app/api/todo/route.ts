import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../lib/db';
import { validateTodo } from '../../../lib/validation';

export async function GET() {
  try {
    const db = getDb();
    const todos = db.prepare('SELECT t.*, s.name as subject_name FROM todos t LEFT JOIN subjects s ON t.subject_id = s.id ORDER BY done ASC, created_at DESC').all();
    return NextResponse.json(todos);
  } catch (e) {
    console.error('Error fetching todos:', e);
    return NextResponse.json({ error: 'Failed to fetch todos' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { title, subjectId, dueDate } = await req.json();
    
    // Validate input
    const errors = validateTodo(title);
    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const db = getDb();
    const result = db.prepare('INSERT INTO todos (title, subject_id, due_date) VALUES (?, ?, ?)').run(title.trim(), subjectId || null, dueDate || null);
    return NextResponse.json({ id: result.lastInsertRowid });
  } catch (e) {
    console.error('Error creating todo:', e);
    return NextResponse.json({ error: 'Failed to create todo' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { id, done } = await req.json();
    
    if (!id || isNaN(id)) {
      return NextResponse.json({ error: 'Invalid todo ID' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('UPDATE todos SET done = ? WHERE id = ?').run(done ? 1 : 0, id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Error updating todo:', e);
    return NextResponse.json({ error: 'Failed to update todo' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    
    if (!id || isNaN(id)) {
      return NextResponse.json({ error: 'Invalid todo ID' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('DELETE FROM todos WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Error deleting todo:', e);
    return NextResponse.json({ error: 'Failed to delete todo' }, { status: 500 });
  }
}
