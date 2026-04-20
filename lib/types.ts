// Database types
export interface Subject {
  id: number;
  name: string;
  description?: string;
  created_at: string;
}

export interface Material {
  id: number;
  subject_id: number;
  filename: string;
  content: string;
  type: 'pdf' | 'material' | 'syllabus';
  created_at: string;
}

export interface Topic {
  id: number;
  subject_id: number;
  name: string;
  unit?: string;
  studied: number;
  created_at: string;
}

export interface ChatMessage {
  id: number;
  subject_id?: number;
  topic?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

export interface TestResult {
  id: number;
  subject_id?: number;
  subject_name: string;
  score: number;
  total: number;
  difficulty: 'easy' | 'medium' | 'hard';
  time_taken: number;
  weak_topics: string[];
  strong_topics: string[];
  created_at: string;
}

export interface Todo {
  id: number;
  title: string;
  subject_id?: number;
  subject_name?: string;
  done: number;
  due_date?: string;
  created_at: string;
}

export interface TestQuestion {
  question: string;
  options: string[];
  answer: string;
  topic: string;
  explanation: string;
}

export interface ChatMessagePayload {
  role: 'user' | 'assistant' | 'system';
  content: string;
}
