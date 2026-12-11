import { createOrderSchema, orderTotal } from './order.js';
import { formatCents } from './money.js';

describe('createOrderSchema', () => {
  it('accepts a valid order', () => {
    const parsed = createOrderSchema.safeParse({
      customerEmail: 'dana@example.com',
      items: [{ productId: 'p-1', quantity: 2 }],
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects an empty item list and a bad email', () => {
    const parsed = createOrderSchema.safeParse({ customerEmail: 'not-an-email', items: [] });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const paths = parsed.error.issues.map((i) => i.path.join('.'));
      expect(paths).toEqual(expect.arrayContaining(['customerEmail', 'items']));
    }
  });

  const base = { customerEmail: 'dana@example.com', items: [{ productId: 'p-1', quantity: 2 }] };

  it('trims the note', () => {
    const parsed = createOrderSchema.safeParse({ ...base, note: '  ring the bell  ' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.note).toBe('ring the bell');
    }
  });

  it('accepts a note of 280 characters', () => {
    const parsed = createOrderSchema.safeParse({ ...base, note: 'a'.repeat(280) });
    expect(parsed.success).toBe(true);
  });

  it('rejects a note of 281 characters', () => {
    const parsed = createOrderSchema.safeParse({ ...base, note: 'a'.repeat(281) });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const paths = parsed.error.issues.map((i) => i.path.join('.'));
      expect(paths).toEqual(['note']);
    }
  });

  it('accepts an order without a note', () => {
    const parsed = createOrderSchema.safeParse(base);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.note).toBeUndefined();
    }
  });

  it('stores a blank note as no note', () => {
    const parsed = createOrderSchema.safeParse({ ...base, note: '   ' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.note).toBeUndefined();
    }
  });
});

describe('orderTotal', () => {
  it('sums line totals in cents', () => {
    expect(orderTotal([{ lineTotalCents: 250 }, { lineTotalCents: 1999 }])).toBe(2249);
  });
});

describe('formatCents', () => {
  it('formats cents as dollars', () => {
    expect(formatCents(123456)).toBe('$1,234.56');
  });
});
