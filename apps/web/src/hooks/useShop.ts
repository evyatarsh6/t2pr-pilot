import type { CreateOrderInput, Order, Product } from '@t2pr/shared';
import { useCallback, useEffect, useState } from 'react';
import type { ShopApi } from '../api';

function loadFailedMessage(e: unknown): string {
  return `Could not load the shop: ${(e as Error).message}`;
}

function orderPlacedMessage(order: Order): string {
  return `Order ${order.id} placed.`;
}

function orderFailedMessage(e: unknown): string {
  return `Order failed: ${(e as Error).message}`;
}

function cancelFailedMessage(e: unknown): string {
  return `Cancel failed: ${(e as Error).message}`;
}

export function useShop(api: ShopApi) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [p, o] = await Promise.all([api.listProducts(), api.listOrders()]);
      setProducts(p);
      setOrders(o);
      setError(null);
    } catch (e) {
      setError(loadFailedMessage(e));
    }
  }, [api]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  /** Places the order; onPlaced runs right after the API accepts it (App clears the cart there), before the notice and the reload. */
  const checkout = useCallback(
    async (email: string, items: CreateOrderInput['items'], onPlaced: () => void) => {
      setBusy(true);
      setNotice(null);
      try {
        const order = await api.placeOrder({ customerEmail: email, items });
        onPlaced();
        setNotice(orderPlacedMessage(order));
        setError(null);
        await refresh();
      } catch (e) {
        setError(orderFailedMessage(e));
      } finally {
        setBusy(false);
      }
    },
    [api, refresh],
  );

  const cancel = useCallback(
    async (id: string) => {
      try {
        await api.cancelOrder(id);
        await refresh();
      } catch (e) {
        setError(cancelFailedMessage(e));
      }
    },
    [api, refresh],
  );

  return { products, orders, busy, error, notice, refresh, checkout, cancel };
}
