import type { Order } from '@t2pr/shared';
import { render, screen } from '@testing-library/react';
import { OrderList } from './OrderList';

const make = (id: string, createdAt: string): Order => ({
  id,
  customerEmail: 'a@b.c',
  lines: [],
  totalCents: 100,
  status: 'placed',
  createdAt,
});

describe('OrderList', () => {
  it('lists newest first with dates, without mutating props', () => {
    const orders = [make('old', '2024-01-02T10:00:00Z'), make('new', '2025-03-04T10:00:00Z')];
    const { container } = render(<OrderList orders={orders} onCancel={() => {}} />);
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('new');
    expect(items[1]).toHaveTextContent('old');
    const fmt = (iso: string) =>
      new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
    expect(items[0]).toHaveTextContent(fmt('2025-03-04T10:00:00Z'));
    expect(items[1]).toHaveTextContent(fmt('2024-01-02T10:00:00Z'));
    expect(container.querySelectorAll('time')).toHaveLength(2);
    expect(orders.map((o) => o.id)).toEqual(['old', 'new']);
  });
});
