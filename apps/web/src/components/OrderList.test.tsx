import type { Order } from '@t2pr/shared';
import { render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { formatOrderDate } from '../orders';
import { OrderList } from './OrderList';

const older: Order = {
  id: 'o-1',
  customerEmail: 'dana@example.com',
  lines: [],
  totalCents: 2490,
  status: 'placed',
  createdAt: '2026-01-05T09:30:00.000Z',
};
const newer: Order = { ...older, id: 'o-2', createdAt: '2026-02-10T14:00:00.000Z' };

describe('OrderList', () => {
  it('lists orders newest first and shows each date', () => {
    const orders = [older, newer];
    render(<OrderList orders={orders} onCancel={vi.fn()} />);
    const items = within(screen.getByRole('region', { name: 'Orders' })).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('o-2');
    expect(items[0]).toHaveTextContent(formatOrderDate(newer.createdAt));
    expect(items[1]).toHaveTextContent('o-1');
    expect(items[1]).toHaveTextContent(formatOrderDate(older.createdAt));
    expect(orders.map((o) => o.id)).toEqual(['o-1', 'o-2']);
  });
});
