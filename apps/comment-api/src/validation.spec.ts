import { validateCreateComment } from './validation';

describe('validateCreateComment', () => {
  it('accepts and trims a valid comment', () => {
    expect(
      validateCreateComment({ pollId: 3, author: ' Ada ', text: ' hi ' }),
    ).toEqual({ pollId: 3, author: 'Ada', text: 'hi' });
  });

  it('rejects a missing pollId', () => {
    expect(validateCreateComment({ author: 'Ada', text: 'hi' })).toMatch(
      /pollId/,
    );
  });

  it('rejects an overly long text', () => {
    expect(
      validateCreateComment({
        pollId: 1,
        author: 'Ada',
        text: 'x'.repeat(501),
      }),
    ).toMatch(/text/);
  });
});
