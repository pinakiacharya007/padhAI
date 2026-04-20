// Input validation utilities
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_FILE_TYPES = ['application/pdf', 'text/plain'];
const MAX_SUBJECT_NAME_LENGTH = 100;
const MAX_TOPIC_NAME_LENGTH = 200;
const MAX_TODO_TITLE_LENGTH = 500;
const MAX_CHAT_MESSAGE_LENGTH = 4000;

export interface ValidationError {
  field: string;
  message: string;
}

export function validateSubject(name: string, description?: string): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!name || name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Subject name is required' });
  }
  if (name && name.length > MAX_SUBJECT_NAME_LENGTH) {
    errors.push({ field: 'name', message: `Subject name must be under ${MAX_SUBJECT_NAME_LENGTH} characters` });
  }
  if (description && description.length > 500) {
    errors.push({ field: 'description', message: 'Description must be under 500 characters' });
  }

  return errors;
}

export function validateTopic(name: string, subjectId: number | string): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!name || name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Topic name is required' });
  }
  if (name && name.length > MAX_TOPIC_NAME_LENGTH) {
    errors.push({ field: 'name', message: `Topic name must be under ${MAX_TOPIC_NAME_LENGTH} characters` });
  }
  if (!subjectId || (typeof subjectId === 'string' && !subjectId.trim())) {
    errors.push({ field: 'subjectId', message: 'Subject ID is required' });
  }

  return errors;
}

export function validateFile(file: File): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!file) {
    errors.push({ field: 'file', message: 'File is required' });
    return errors;
  }

  if (file.size > MAX_FILE_SIZE) {
    errors.push({ field: 'file', message: `File size must be under ${MAX_FILE_SIZE / (1024 * 1024)}MB` });
  }

  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    errors.push({ field: 'file', message: 'Only PDF and text files are allowed' });
  }

  return errors;
}

export function validateChatMessage(message: string): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!message || message.trim().length === 0) {
    errors.push({ field: 'message', message: 'Message cannot be empty' });
  }
  if (message && message.length > MAX_CHAT_MESSAGE_LENGTH) {
    errors.push({ field: 'message', message: `Message must be under ${MAX_CHAT_MESSAGE_LENGTH} characters` });
  }

  return errors;
}

export function validateTodo(title: string): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!title || title.trim().length === 0) {
    errors.push({ field: 'title', message: 'Todo title is required' });
  }
  if (title && title.length > MAX_TODO_TITLE_LENGTH) {
    errors.push({ field: 'title', message: `Title must be under ${MAX_TODO_TITLE_LENGTH} characters` });
  }

  return errors;
}

export function validateTestGeneration(
  subjectId: number | string,
  count: number,
  difficulty: string
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!subjectId) {
    errors.push({ field: 'subjectId', message: 'Subject ID is required' });
  }
  if (count < 1 || count > 50) {
    errors.push({ field: 'count', message: 'Question count must be between 1 and 50' });
  }
  if (!['easy', 'medium', 'hard'].includes(difficulty)) {
    errors.push({ field: 'difficulty', message: 'Invalid difficulty level' });
  }

  return errors;
}
