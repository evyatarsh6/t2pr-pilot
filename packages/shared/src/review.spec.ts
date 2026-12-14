import { createReviewSchema, formatRating, summarizeRatings } from './review.js';

const valid = { author: 'Dana', rating: 3 };

describe('createReviewSchema', () => {
  it('refuses rating 0 and 6', () => {
    for (const rating of [0, 6]) {
      const parsed = createReviewSchema.safeParse({ ...valid, rating });
      expect(parsed.success).toBe(false);
      if (!parsed.success) {
        expect(parsed.error.issues.map((i) => i.path.join('.'))).toEqual(['rating']);
      }
    }
  });

  it('accepts rating 1 and 5', () => {
    expect(createReviewSchema.safeParse({ ...valid, rating: 1 }).success).toBe(true);
    expect(createReviewSchema.safeParse({ ...valid, rating: 5 }).success).toBe(true);
  });

  it('refuses a text of 501 characters', () => {
    const parsed = createReviewSchema.safeParse({ ...valid, text: 'a'.repeat(501) });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.map((i) => i.path.join('.'))).toEqual(['text']);
    }
    expect(createReviewSchema.safeParse({ ...valid, text: 'a'.repeat(500) }).success).toBe(true);
  });

  it('trims the author', () => {
    expect(createReviewSchema.parse({ ...valid, author: '  Dana  ' }).author).toBe('Dana');
    expect(createReviewSchema.safeParse({ ...valid, author: '   ' }).success).toBe(false);
  });
});

describe('summarizeRatings', () => {
  it('averages the ratings rounded to one decimal with their count', () => {
    expect(summarizeRatings([4, 4, 5])).toEqual({ average: 4.3, count: 3 });
  });

  it('returns zero average and count for no ratings', () => {
    expect(summarizeRatings([])).toEqual({ average: 0, count: 0 });
  });
});

describe('formatRating', () => {
  it('shows the average and count of a rated product', () => {
    expect(formatRating({ average: 4.3, count: 12 })).toBe('4.3 ★ (12)');
  });

  it('shows no reviews for an unrated product', () => {
    expect(formatRating({ average: 0, count: 0 })).toBe('No reviews yet');
  });
});
