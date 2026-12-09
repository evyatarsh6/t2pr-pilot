import { formatCents, type Order } from '@t2pr/shared';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

interface Props {
  orders: Order[];
  onCancel(id: string): void;
}

export function OrderList({ orders, onCancel }: Props) {
  if (orders.length === 0) return null;
  const sorted = [...orders].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return (
    <section aria-label="Orders">
      <h2>Your orders</h2>
      <ul>
        {sorted.map((o) => (
          <li key={o.id}>
            {o.id}: {formatCents(o.totalCents)} ({o.status}) <time dateTime={o.createdAt}>{dateFormat.format(new Date(o.createdAt))}</time>
            {o.status === 'placed' && (
              <button type="button" onClick={() => onCancel(o.id)} aria-label={`Cancel ${o.id}`}>
                Cancel
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
