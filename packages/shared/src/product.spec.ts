import { updateProductSchema } from './product.js';

describe('updateProductSchema', () => {
  it('accepts a single field', () => {
    const parsed = updateProductSchema.safeParse({ priceCents: 1999 });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({ priceCents: 1999 });
    }
  });

  it('accepts all fields', () => {
    const parsed = updateProductSchema.safeParse({
      name: 'New name',
      description: 'New text',
      priceCents: 0,
    });
    expect(parsed.success).toBe(true);
  });

  it('refuses an empty body', () => {
    const parsed = updateProductSchema.safeParse({});
    expect(parsed.success).toBe(false);
  });

  it('refuses stock', () => {
    const parsed = updateProductSchema.safeParse({ name: 'X', stock: 5 });
    expect(parsed.success).toBe(false);
  });

  it('refuses a non-integer price', () => {
    const parsed = updateProductSchema.safeParse({ priceCents: 12.5 });
    expect(parsed.success).toBe(false);
  });
});
