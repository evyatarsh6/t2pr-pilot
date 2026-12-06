import { formatCents, type Order } from '@t2pr/shared';

interface Props {
  orders: Order[];
  onCancel(id: string): void;
}

const orderDateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** Formats an order's createdAt (ISO string) in the shopper's local, readable form. */
export function formatOrderDate(createdAt: string): string {
  return orderDateFormat.format(new Date(createdAt));
}

export function OrderList({ orders, onCancel }: Props) {
  if (orders.length === 0) return null;
  const newestFirst = [...orders].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return (
    <section aria-label="Orders">
      <h2>Your orders</h2>
      <ul>
        {newestFirst.map((o) => (
          <li key={o.id}>
            {o.id}: {formatCents(o.totalCents)} ({o.status}) <time dateTime={o.createdAt}>{formatOrderDate(o.createdAt)}</time>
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
