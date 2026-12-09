import type { Order } from '@t2pr/shared';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { OrderList } from './OrderList';

function order(id: string, createdAt: string): Order {
  return { id, customerEmail: 'dana@example.com', lines: [], totalCents: 1000, status: 'placed', createdAt };
}

const older = order('o-old', '2024-01-05T10:00:00.000Z');
const newer = order('o-new', '2024-03-20T15:30:00.000Z');
const fmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

describe('OrderList', () => {
  it('lists orders newest first and shows each date', () => {
    const orders = [older, newer];
    render(<OrderList orders={orders} onCancel={vi.fn()} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('o-new');
    expect(items[0]).toHaveTextContent(fmt.format(new Date(newer.createdAt)));
    expect(items[1]).toHaveTextContent('o-old');
    expect(items[1]).toHaveTextContent(fmt.format(new Date(older.createdAt)));
  });

  it('does not reorder the orders prop', () => {
    const orders = [older, newer];
    render(<OrderList orders={orders} onCancel={vi.fn()} />);
    expect(orders).toEqual([older, newer]);
    expect(orders[0]).toBe(older);
  });
});
