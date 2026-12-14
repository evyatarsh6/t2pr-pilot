import type { Order, Product } from '@t2pr/shared';
import { useCallback, useEffect, useState } from 'react';
import type { ShopApi } from '../api';

export type OrderItem = { productId: string; quantity: number };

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
      setError(`Could not load the shop: ${(e as Error).message}`);
    }
  }, [api]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const checkout = useCallback(
    async (email: string, items: OrderItem[], onPlaced?: () => void) => {
      setBusy(true);
      setNotice(null);
      try {
        const order = await api.placeOrder({ customerEmail: email, items });
        onPlaced?.();
        setNotice(`Order ${order.id} placed.`);
        setError(null);
        await refresh();
      } catch (e) {
        setError(`Order failed: ${(e as Error).message}`);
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
        setError(`Cancel failed: ${(e as Error).message}`);
      }
    },
    [api, refresh],
  );

  return { products, orders, busy, error, notice, refresh, checkout, cancel };
}
