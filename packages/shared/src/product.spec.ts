import { updateProductSchema } from './product.js';

describe('updateProductSchema', () => {
  it('accepts one field', () => {
    expect(updateProductSchema.safeParse({ priceCents: 500 }).success).toBe(true);
  });

  it('accepts all fields', () => {
    expect(updateProductSchema.safeParse({ name: 'A', description: '', priceCents: 0 }).success).toBe(true);
  });

  it('refuses no field', () => {
    expect(updateProductSchema.safeParse({}).success).toBe(false);
  });

  it('refuses stock and id', () => {
    expect(updateProductSchema.safeParse({ name: 'A', stock: 1 }).success).toBe(false);
    expect(updateProductSchema.safeParse({ name: 'A', id: 'x' }).success).toBe(false);
  });

  it('refuses fractional prices', () => {
    expect(updateProductSchema.safeParse({ priceCents: 1.5 }).success).toBe(false);
  });
});
