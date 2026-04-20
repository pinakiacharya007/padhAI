import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../lib/db';
import { chatWithAI, tavilySearch } from '../../../lib/ai';
import { validateChatMessage } from '../../../lib/validation';

export async function POST(req: NextRequest) {
  try {
    const { message, subjectId, topic, history } = await req.json();
    
    // Validate input
    const errors = validateChatMessage(message);
    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const db = getDb();

    // Get material context
    let materialContext = '';
    if (subjectId) {
      try {
        const materials = db.prepare('SELECT content FROM materials WHERE subject_id = ? LIMIT 3').all(subjectId) as any[];
        materialContext = materials.map(m => m.content).join('\n\n').slice(0, 4000);
      } catch (e) {
        console.error('Error fetching materials:', e);
      }
    }

    // Web search for better explainability
    let webContext = '';
    try {
      webContext = await tavilySearch(`${topic || ''} ${message} university explanation`);
    } catch (e) {
      console.error('Tavily search failed:', e);
      // Don't fail the entire request, just use what we have
    }

    const systemPrompt = `You are PadhAI, an energetic and friendly AI tutor for university students in India. 
You are teaching: ${topic || 'General study session'}
Subject: ${subjectId ? 'See material below' : 'General'}

Your style:
- Explain clearly like a friendly senior explaining to a junior
- Use examples relevant to Indian students
- Break down complex topics step by step
- Use bullet points and formatting for clarity
- If asked for examples, give real practical ones
- Be encouraging and motivating

${materialContext ? `UPLOADED MATERIAL CONTEXT:\n${materialContext}` : ''}

${webContext ? `WEB SEARCH RESULTS (use to supplement explanation):\n${webContext}` : ''}

Always prioritize uploaded material first, then supplement with web search results.`;

    // Build message history
    const messages = [
      ...(history || []).slice(-8).map((h: any) => ({ role: h.role, content: h.content })),
      { role: 'user' as const, content: message }
    ];

    const response = await chatWithAI(messages, systemPrompt);

    // Save to chat history
    if (subjectId) {
      try {
        db.prepare('INSERT INTO chat_history (subject_id, topic, role, content) VALUES (?, ?, ?, ?)').run(subjectId, topic || '', 'user', message);
        db.prepare('INSERT INTO chat_history (subject_id, topic, role, content) VALUES (?, ?, ?, ?)').run(subjectId, topic || '', 'assistant', response);
      } catch (e) {
        console.error('Error saving chat history:', e);
      }
    }

    return NextResponse.json({ response, webUsed: !!webContext });
  } catch (e) {
    console.error('Chat error:', e);
    return NextResponse.json({ error: 'Failed to process chat message' }, { status: 500 });
  }
}
