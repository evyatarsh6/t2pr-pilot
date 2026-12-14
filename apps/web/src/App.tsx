import type { Order, OrderStatus, Product } from '@t2pr/shared';
import { useCallback, useEffect, useState } from 'react';
import type { ShopApi } from './api';
import { addToCart, cartItems, removeFromCart, type Cart } from './cart';
import { CartPanel } from './components/CartPanel';
import { OrderList } from './components/OrderList';
import { ProductList } from './components/ProductList';
import { toOrderView } from './order-actions';

export function App({ api }: { api: ShopApi }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<Cart>({});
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

  async function checkout(email: string) {
    setBusy(true);
    setNotice(null);
    try {
      const order = await api.placeOrder({ customerEmail: email, items: cartItems(cart) });
      setCart({});
      setNotice(`Order ${order.id} placed.`);
      setError(null);
      await refresh();
    } catch (e) {
      setError(`Order failed: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function cancel(id: string) {
    try {
      await api.cancelOrder(id);
      await refresh();
    } catch (e) {
      setError(`Cancel failed: ${(e as Error).message}`);
    }
  }

  async function changeStatus(id: string, status: OrderStatus) {
    try {
      await api.changeOrderStatus(id, status);
      await refresh();
    } catch (e) {
      setError(`Status change failed: ${(e as Error).message}`);
    }
  }

  return (
    <main>
      <h1>Brew Supply</h1>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <ProductList products={products} onAdd={(p) => setCart((c) => addToCart(c, p))} />
      <CartPanel
        cart={cart}
        products={products}
        busy={busy}
        onRemove={(id) => setCart((c) => removeFromCart(c, id))}
        onCheckout={checkout}
      />
      <OrderList orders={orders.map(toOrderView)} onCancel={cancel} onChangeStatus={changeStatus} />
    </main>
  );
}
