import { addWishlistItemSchema, wishlistEmailSchema } from './wishlist.js';

describe('wishlistEmailSchema', () => {
  it('accepts an email and stores it in lower case', () => {
    const parsed = wishlistEmailSchema.safeParse('Dana@Example.com');
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toBe('dana@example.com');
    }
  });

  it('rejects a value that is not an email', () => {
    const parsed = wishlistEmailSchema.safeParse('not-an-email');
    expect(parsed.success).toBe(false);
  });
});

describe('addWishlistItemSchema', () => {
  it('accepts a product id', () => {
    const parsed = addWishlistItemSchema.safeParse({ productId: 'p-1' });
    expect(parsed.success).toBe(true);
  });

  it('rejects a body without a productId', () => {
    const parsed = addWishlistItemSchema.safeParse({});
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const paths = parsed.error.issues.map((i) => i.path.join('.'));
      expect(paths).toEqual(expect.arrayContaining(['productId']));
    }
  });
});
