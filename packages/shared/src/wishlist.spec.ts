import { addWishlistItemSchema, wishlistEmailSchema } from './wishlist.js';

describe('wishlistEmailSchema', () => {
  it('accepts a valid email and lower-cases it', () => {
    expect(wishlistEmailSchema.parse('Dana@Example.com')).toBe('dana@example.com');
  });

  it('rejects an invalid email', () => {
    expect(wishlistEmailSchema.safeParse('not-an-email').success).toBe(false);
  });
});

describe('addWishlistItemSchema', () => {
  it('accepts a productId', () => {
    expect(addWishlistItemSchema.parse({ productId: 'p-1' })).toEqual({ productId: 'p-1' });
  });

  it('rejects a missing productId', () => {
    const parsed = addWishlistItemSchema.safeParse({});
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.map((i) => i.path.join('.'))).toEqual(['productId']);
    }
  });
});
