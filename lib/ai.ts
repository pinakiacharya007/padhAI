import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function tavilySearch(query: string): Promise<string> {
  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query,
        search_depth: 'basic',
        max_results: 4,
        include_answer: true,
      }),
    });
    const data = await res.json();
    if (data.answer) return `Web Search Result: ${data.answer}\n\nSources:\n${data.results?.map((r: any) => `- ${r.title}: ${r.content?.slice(0, 200)}`).join('\n')}`;
    return data.results?.map((r: any) => `${r.title}: ${r.content?.slice(0, 300)}`).join('\n\n') || '';
  } catch (e) {
    console.error('Tavily error:', e);
    return '';
  }
}

export async function chatWithAI(
  messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
  systemPrompt?: string
): Promise<string> {
  const allMessages = systemPrompt
    ? [{ role: 'system' as const, content: systemPrompt }, ...messages]
    : messages;

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: allMessages,
    temperature: 0.7,
    max_tokens: 2048,
  });

  return completion.choices[0]?.message?.content || 'No response generated.';
}

export async function generateTestQuestions(
  subjectName: string,
  topics: string[],
  difficulty: 'easy' | 'medium' | 'hard',
  count: number,
  materialContext: string
): Promise<any[]> {
  const prompt = `You are a university exam paper setter for ${subjectName}.

Generate exactly ${count} MCQ questions based on these topics: ${topics.join(', ')}
Difficulty: ${difficulty}

Material context:
${materialContext.slice(0, 3000)}

Return ONLY a valid JSON array (no markdown, no explanation) like:
[
  {
    "question": "Question text here?",
    "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
    "answer": "A",
    "topic": "topic name",
    "explanation": "Brief explanation of why this is correct"
  }
]`;

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.5,
    max_tokens: 4000,
  });

  const raw = completion.choices[0]?.message?.content || '[]';
  try {
    const clean = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    console.error('Failed to parse questions:', raw);
    return [];
  }
}
