import type { Order } from '@t2pr/shared';
import { render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { OrderList, formatOrderDate } from './OrderList';

function order(id: string, createdAt: string): Order {
  return { id, customerEmail: 'dana@example.com', lines: [], totalCents: 2490, status: 'placed', createdAt };
}

describe('OrderList', () => {
  it('lists orders newest first and shows the date each was placed', () => {
    const older = order('o-old', '2026-01-05T10:00:00.000Z');
    const newer = order('o-new', '2026-03-20T15:30:00.000Z');
    const orders = [older, newer];
    render(<OrderList orders={orders} onCancel={vi.fn()} />);

    const items = within(screen.getByRole('region', { name: 'Orders' })).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('o-new');
    expect(items[0]).toHaveTextContent(formatOrderDate(newer.createdAt));
    expect(items[1]).toHaveTextContent('o-old');
    expect(items[1]).toHaveTextContent(formatOrderDate(older.createdAt));
    expect(items[0]!.querySelector('time')).toHaveAttribute('dateTime', newer.createdAt);
  });

  it('does not reorder the array passed in', () => {
    const orders = [order('o-old', '2026-01-05T10:00:00.000Z'), order('o-new', '2026-03-20T15:30:00.000Z')];
    render(<OrderList orders={orders} onCancel={vi.fn()} />);
    expect(orders.map((o) => o.id)).toEqual(['o-old', 'o-new']);
  });

  it('formats the date with Intl.DateTimeFormat', () => {
    const iso = '2026-03-20T15:30:00.000Z';
    expect(formatOrderDate(iso)).toBe(
      new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso)),
    );
  });
});
