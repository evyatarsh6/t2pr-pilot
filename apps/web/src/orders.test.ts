import type { Order } from '@t2pr/shared';
import { formatOrderDate, sortOrdersNewestFirst } from './orders';

function order(id: string, createdAt: string): Order {
  return { id, customerEmail: 'dana@example.com', lines: [], totalCents: 100, status: 'placed', createdAt };
}

describe('orders', () => {
  it('sorts newest first without changing the input', () => {
    const input = [
      order('o-1', '2026-01-01T10:00:00.000Z'),
      order('o-2', '2026-03-01T10:00:00.000Z'),
      order('o-3', '2026-02-01T10:00:00.000Z'),
    ];
    const copy = [...input];
    expect(sortOrdersNewestFirst(input).map((o) => o.id)).toEqual(['o-2', 'o-3', 'o-1']);
    expect(input).toEqual(copy);
    expect(sortOrdersNewestFirst(input)).not.toBe(input);
  });

  it('formats the date with Intl.DateTimeFormat', () => {
    const iso = '2026-03-01T10:00:00.000Z';
    expect(formatOrderDate(iso, 'en-US')).toBe(
      new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso)),
    );
    expect(formatOrderDate(iso, 'en-US')).toContain('2026');
  });
});
