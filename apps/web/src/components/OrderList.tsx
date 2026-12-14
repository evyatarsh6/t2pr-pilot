import { formatCents, type OrderStatus } from '@t2pr/shared';
import type { OrderView } from '../order-actions';

interface Props {
  orders: OrderView[];
  onCancel(id: string): void;
  onChangeStatus(id: string, status: OrderStatus): void;
}

export function OrderList({ orders, onCancel, onChangeStatus }: Props) {
  if (orders.length === 0) return null;
  return (
    <section aria-label="Orders">
      <h2>Your orders</h2>
      <ul>
        {orders.map(({ order: o, advance, canCancel }) => (
          <li key={o.id}>
            {o.id}: {formatCents(o.totalCents)}{' '}
            <span className="badge" data-status={o.status}>
              {o.status}
            </span>
            {advance && (
              <button
                type="button"
                onClick={() => onChangeStatus(o.id, advance.status)}
                aria-label={`${advance.label} ${o.id}`}
              >
                {advance.label}
              </button>
            )}
            {canCancel && (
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
