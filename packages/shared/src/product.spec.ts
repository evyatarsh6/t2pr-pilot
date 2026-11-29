import { describe, expect, it } from 'vitest';
import { createProductSchema } from './product.js';

const base = { description: '', priceCents: 100, stock: 1 };

describe('createProductSchema name', () => {
  it('rejects a whitespace-only name', () => {
    expect(createProductSchema.safeParse({ ...base, name: '   ' }).success).toBe(false);
  });
  it('trims surrounding spaces', () => {
    const r = createProductSchema.parse({ ...base, name: '  Mug ' });
    expect(r.name).toBe('Mug');
  });
});
