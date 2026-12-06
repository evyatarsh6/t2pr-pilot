import { createProductSchema } from './product.js';

describe('createProductSchema name', () => {
  it('rejects a name made only of spaces', () => {
    const parsed = createProductSchema.safeParse({ name: '   ', priceCents: 100, stock: 1 });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.map((i) => i.path.join('.'))).toContain('name');
    }
  });

  it('accepts a name with surrounding spaces and stores it trimmed', () => {
    const parsed = createProductSchema.safeParse({ name: '  Mug ', priceCents: 100, stock: 1 });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe('Mug');
    }
  });
});
