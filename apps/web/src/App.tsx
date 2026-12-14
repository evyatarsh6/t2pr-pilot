import type { Order, Product } from '@t2pr/shared';
import { useCallback, useEffect, useState } from 'react';
import type { ShopApi } from './api';
import { addToCart, cartItems, removeFromCart, type Cart } from './cart';
import { CartPanel } from './components/CartPanel';
import { WishlistPanel } from './components/WishlistPanel';
import { OrderList } from './components/OrderList';
import { ProductList } from './components/ProductList';

export function App({ api }: { api: ShopApi }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<Cart>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [wishlistEmail, setWishlistEmail] = useState<string | null>(null);
  const [saved, setSaved] = useState<Product[]>([]);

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

  useEffect(() => {
    if (wishlistEmail === null) {
      setSaved([]);
      return;
    }
    let current = true;
    api
      .getWishlist(wishlistEmail)
      .then((w) => {
        if (current) setSaved(w.items);
      })
      .catch((e) => {
        if (current) setError(`Could not load saved products: ${(e as Error).message}`);
      });
    return () => {
      current = false;
    };
  }, [api, wishlistEmail]);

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

  async function save(product: Product) {
    if (wishlistEmail === null) return;
    try {
      setSaved((await api.addToWishlist(wishlistEmail, product.id)).items);
    } catch (e) {
      setError(`Save failed: ${(e as Error).message}`);
    }
  }

  async function unsave(productId: string) {
    if (wishlistEmail === null) return;
    try {
      setSaved((await api.removeFromWishlist(wishlistEmail, productId)).items);
    } catch (e) {
      setError(`Remove failed: ${(e as Error).message}`);
    }
  }

  return (
    <main>
      <h1>Brew Supply</h1>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <ProductList
        products={products}
        onAdd={(p) => setCart((c) => addToCart(c, p))}
        canSave={wishlistEmail !== null}
        savedIds={saved.map((p) => p.id)}
        onSave={save}
      />
      <CartPanel
        cart={cart}
        products={products}
        busy={busy}
        onRemove={(id) => setCart((c) => removeFromCart(c, id))}
        onCheckout={checkout}
      />
      <WishlistPanel email={wishlistEmail} items={saved} onEmailChange={setWishlistEmail} onRemove={unsave} />
      <OrderList orders={orders} onCancel={cancel} />
    </main>
  );
}
