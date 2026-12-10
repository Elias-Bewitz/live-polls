import type { CreateCommentRequest } from '@org/models';

export function parsePositiveInt(value: unknown): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Returns the cleaned request, or an error message. */
export function validateCreateComment(
  body: unknown,
): CreateCommentRequest | string {
  const b = (body ?? {}) as Record<string, unknown>;
  const pollId = parsePositiveInt(b.pollId);
  const author = typeof b.author === 'string' ? b.author.trim() : '';
  const text = typeof b.text === 'string' ? b.text.trim() : '';

  if (!pollId) return 'pollId must be a positive integer';
  if (!author || author.length > 50) return 'author is required (max 50 chars)';
  if (!text || text.length > 500) return 'text is required (max 500 chars)';
  return { pollId, author, text };
}
