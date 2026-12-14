import { canChangeOrderStatus, formatCents, type Order, type OrderStatus } from '@t2pr/shared';

interface Props {
  orders: Order[];
  onCancel(id: string): void;
  onChangeStatus(id: string, status: OrderStatus): void;
}

export function OrderList({ orders, onCancel, onChangeStatus }: Props) {
  if (orders.length === 0) return null;
  return (
    <section aria-label="Orders">
      <h2>Your orders</h2>
      <ul>
        {orders.map((o) => (
          <li key={o.id}>
            {o.id}: {formatCents(o.totalCents)} <span className={`badge badge-${o.status}`}>{o.status}</span>
            {canChangeOrderStatus(o.status, 'shipped') && (
              <button type="button" onClick={() => onChangeStatus(o.id, 'shipped')} aria-label={`Mark ${o.id} shipped`}>
                Mark shipped
              </button>
            )}
            {canChangeOrderStatus(o.status, 'delivered') && (
              <button type="button" onClick={() => onChangeStatus(o.id, 'delivered')} aria-label={`Mark ${o.id} delivered`}>
                Mark delivered
              </button>
            )}
            {canChangeOrderStatus(o.status, 'cancelled') && (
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
