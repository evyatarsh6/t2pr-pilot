import { canChangeOrderStatus, type Order, type OrderStatus } from '@t2pr/shared';

/** The forward move offered for an order: the status it goes to and the button label. */
export interface OrderAdvance {
  status: OrderStatus;
  label: string;
}

/** An order with the actions the list may offer for it, worked out from the shared transition rule. */
export interface OrderView {
  order: Order;
  advance: OrderAdvance | null;
  canCancel: boolean;
}

const advances: readonly OrderAdvance[] = [
  { status: 'shipped', label: 'Mark shipped' },
  { status: 'delivered', label: 'Mark delivered' },
];

export function toOrderView(order: Order): OrderView {
  return {
    order,
    advance: advances.find((a) => canChangeOrderStatus(order.status, a.status)) ?? null,
    canCancel: canChangeOrderStatus(order.status, 'cancelled'),
  };
}
