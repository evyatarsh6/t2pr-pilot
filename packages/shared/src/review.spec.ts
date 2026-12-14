import { createReviewSchema } from './review.js';

describe('createReviewSchema', () => {
  it('refuses a rating below 1 or above 5', () => {
    expect(createReviewSchema.safeParse({ author: 'Dana', rating: 0 }).success).toBe(false);
    expect(createReviewSchema.safeParse({ author: 'Dana', rating: 6 }).success).toBe(false);
  });

  it('accepts ratings 1 and 5', () => {
    expect(createReviewSchema.safeParse({ author: 'Dana', rating: 1 }).success).toBe(true);
    expect(createReviewSchema.safeParse({ author: 'Dana', rating: 5 }).success).toBe(true);
  });

  it('refuses a text of 501 characters and accepts 500', () => {
    expect(
      createReviewSchema.safeParse({ author: 'Dana', rating: 4, text: 'x'.repeat(501) }).success,
    ).toBe(false);
    expect(
      createReviewSchema.safeParse({ author: 'Dana', rating: 4, text: 'x'.repeat(500) }).success,
    ).toBe(true);
  });

  it('trims the author and refuses a blank one', () => {
    const parsed = createReviewSchema.parse({ author: '  Dana  ', rating: 4 });
    expect(parsed.author).toBe('Dana');
    expect(createReviewSchema.safeParse({ author: '   ', rating: 4 }).success).toBe(false);
  });
});
