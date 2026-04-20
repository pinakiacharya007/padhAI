import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../lib/db';
import { chatWithAI } from '../../../lib/ai';
import { validateFile } from '../../../lib/validation';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const subjectId = formData.get('subjectId') as string;
    const type = formData.get('type') as string || 'material';

    if (!file || !subjectId) {
      return NextResponse.json({ error: 'File and subjectId required' }, { status: 400 });
    }

    // Validate file
    const fileErrors = validateFile(file);
    if (fileErrors.length > 0) {
      return NextResponse.json({ errors: fileErrors }, { status: 400 });
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: `File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB` }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    let content = '';

    // Extract text from PDF or plain text
    if (file.name.endsWith('.pdf')) {
      try {
        const pdfParse = (await import('pdf-parse')).default;
        const parsed = await pdfParse(buffer);
        content = parsed.text || '';
      } catch (e) {
        console.error('PDF parsing error:', e);
        content = `[PDF: ${file.name} - content extraction failed, using filename as reference]`;
      }
    } else {
      try {
        content = buffer.toString('utf-8');
      } catch (e) {
        return NextResponse.json({ error: 'Failed to read file content' }, { status: 400 });
      }
    }

    const db = getDb();

    // Save material
    db.prepare('INSERT INTO materials (subject_id, filename, content, type) VALUES (?, ?, ?, ?)').run(
      parseInt(subjectId), file.name, content, type
    );

    // If it's a syllabus, auto-extract topics via AI
    if (type === 'syllabus') {
      try {
        const topicsRaw = await chatWithAI([{
          role: 'user',
          content: `Extract all topics and subtopics from this syllabus. Return ONLY a JSON array like:
[{"name": "Topic Name", "unit": "Unit 1"}]
No markdown, no explanation.

Syllabus:
${content.slice(0, 4000)}`
        }]);

        const clean = topicsRaw.replace(/```json|```/g, '').trim();
        const topics = JSON.parse(clean);

        const insertTopic = db.prepare('INSERT INTO topics (subject_id, name, unit) VALUES (?, ?, ?)');
        const insertMany = db.transaction((topics: any[]) => {
          for (const t of topics) {
            insertTopic.run(parseInt(subjectId), t.name, t.unit || '');
          }
        });
        insertMany(topics);

        return NextResponse.json({ success: true, topicsExtracted: topics.length });
      } catch (e) {
        console.error('Topic extraction failed:', e);
        // Don't fail - just return success without extracted topics
      }
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Upload error:', e);
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const subjectId = searchParams.get('subjectId');
    const db = getDb();
    const materials = subjectId
      ? db.prepare('SELECT id, filename, type, created_at FROM materials WHERE subject_id = ? ORDER BY created_at DESC').all(subjectId)
      : [];
    return NextResponse.json(materials);
  } catch (e) {
    console.error('Error fetching materials:', e);
    return NextResponse.json({ error: 'Failed to fetch materials' }, { status: 500 });
  }
}
