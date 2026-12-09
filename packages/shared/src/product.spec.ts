import { updateProductSchema } from './product.js';

describe('updateProductSchema', () => {
  it('accepts a single field', () => {
    const parsed = updateProductSchema.safeParse({ priceCents: 1999 });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({ priceCents: 1999 });
      expect(parsed.data).not.toHaveProperty('description');
    }
  });

  it('accepts all fields', () => {
    const parsed = updateProductSchema.safeParse({ name: 'Mug', description: 'Blue', priceCents: 1200 });
    expect(parsed.success).toBe(true);
  });

  it('refuses an empty body', () => {
    expect(updateProductSchema.safeParse({}).success).toBe(false);
  });

  it('refuses stock', () => {
    expect(updateProductSchema.safeParse({ stock: 5 }).success).toBe(false);
    expect(updateProductSchema.safeParse({ name: 'Mug', stock: 5 }).success).toBe(false);
  });

  it('refuses a non-integer price', () => {
    expect(updateProductSchema.safeParse({ priceCents: 12.5 }).success).toBe(false);
  });
});
