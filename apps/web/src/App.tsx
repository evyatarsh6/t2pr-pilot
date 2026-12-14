import type { ShopApi } from './api';
import { cartItems } from './cart';
import { CartPanel } from './components/CartPanel';
import { OrderList } from './components/OrderList';
import { ProductList } from './components/ProductList';
import { useCart } from './hooks/useCart';
import { useShop } from './hooks/useShop';

export function App({ api }: { api: ShopApi }) {
  const { products, orders, busy, error, notice, checkout, cancel } = useShop(api);
  const { cart, add, remove, clear } = useCart();

  return (
    <main>
      <h1>Brew Supply</h1>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <ProductList products={products} onAdd={add} />
      <CartPanel
        cart={cart}
        products={products}
        busy={busy}
        onRemove={remove}
        onCheckout={(email) => void checkout(email, cartItems(cart), clear)}
      />
      <OrderList orders={orders} onCancel={cancel} />
    </main>
  );
}
