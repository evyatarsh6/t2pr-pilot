import { formatCents, type Order } from '@t2pr/shared';

interface Props {
  orders: Order[];
  onCancel(id: string): void;
}

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : dateFormat.format(d);
}

export function OrderList({ orders, onCancel }: Props) {
  if (orders.length === 0) return null;
  const sorted = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  return (
    <section aria-label="Orders">
      <h2>Your orders</h2>
      <ul>
        {sorted.map((o) => (
          <li key={o.id}>
            {o.id}: {formatCents(o.totalCents)} ({o.status}){' '}
            <time dateTime={o.createdAt}>{formatDate(o.createdAt)}</time>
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
