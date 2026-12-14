import type { Order, Product, Wishlist } from '@t2pr/shared';
import { useCallback, useEffect, useState } from 'react';
import type { ShopApi } from './api';
import { addToCart, cartItems, removeFromCart, type Cart } from './cart';
import { CartPanel } from './components/CartPanel';
import { OrderList } from './components/OrderList';
import { ProductList } from './components/ProductList';
import { WishlistPanel } from './components/WishlistPanel';
import { canSaveProduct, wishlistEmail, wishlistErrorMessage } from './wishlist';

export function App({ api }: { api: ShopApi }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<Cart>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [wishlistInput, setWishlistInput] = useState('');
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const savedEmail = wishlistEmail(wishlistInput);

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
    setWishlist(null);
    if (savedEmail === null) return;
    let current = true;
    api.getWishlist(savedEmail).then(
      (w) => { if (current) setWishlist(w); },
      (e) => { if (current) setError(wishlistErrorMessage('load', e as Error)); },
    );
    return () => { current = false; };
  }, [api, savedEmail]);

  async function save(product: Product) {
    if (savedEmail === null) return;
    try {
      setWishlist(await api.addToWishlist(savedEmail, product.id));
    } catch (e) {
      setError(wishlistErrorMessage('save', e as Error));
    }
  }

  async function removeSaved(productId: string) {
    if (savedEmail === null) return;
    try {
      setWishlist(await api.removeFromWishlist(savedEmail, productId));
    } catch (e) {
      setError(wishlistErrorMessage('remove', e as Error));
    }
  }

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

  return (
    <main>
      <h1>Brew Supply</h1>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <ProductList
        products={products}
        canSave={(p) => canSaveProduct(savedEmail, wishlist?.items ?? null, p.id)}
        onAdd={(p) => setCart((c) => addToCart(c, p))}
        onSave={save}
      />
      <CartPanel
        cart={cart}
        products={products}
        busy={busy}
        onRemove={(id) => setCart((c) => removeFromCart(c, id))}
        onCheckout={checkout}
      />
      <WishlistPanel
        email={wishlistInput}
        items={wishlist?.items ?? []}
        onEmailChange={setWishlistInput}
        onRemove={removeSaved}
      />
      <OrderList orders={orders} onCancel={cancel} />
    </main>
  );
}
