import { updateProductSchema } from './product.js';

describe('updateProductSchema', () => {
  it('accepts one field and leaves the others out', () => {
    const parsed = updateProductSchema.safeParse({ priceCents: 1999 });
    expect(parsed.success).toBe(true);
    expect(parsed.data).toEqual({ priceCents: 1999 });
    expect(parsed.data).not.toHaveProperty('description');
  });

  it('accepts all fields', () => {
    const parsed = updateProductSchema.safeParse({ name: 'Mug', description: 'Blue', priceCents: 1200 });
    expect(parsed.success).toBe(true);
  });

  it('refuses a body with no field', () => {
    expect(updateProductSchema.safeParse({}).success).toBe(false);
  });

  it('refuses stock', () => {
    expect(updateProductSchema.safeParse({ priceCents: 100, stock: 5 }).success).toBe(false);
  });

  it('refuses a non-integer price', () => {
    expect(updateProductSchema.safeParse({ priceCents: 1.5 }).success).toBe(false);
  });
});
