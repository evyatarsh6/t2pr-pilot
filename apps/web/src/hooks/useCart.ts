import type { Product } from '@t2pr/shared';
import { useCallback, useState } from 'react';
import { addToCart, removeFromCart, type Cart } from '../cart';

/** Cart state for the shop: add one unit (capped by stock), remove a product, clear. */
export function useCart() {
  const [cart, setCart] = useState<Cart>({});
  const add = useCallback((product: Product) => setCart((c) => addToCart(c, product)), []);
  const remove = useCallback((productId: string) => setCart((c) => removeFromCart(c, productId)), []);
  const clear = useCallback(() => setCart({}), []);
  return { cart, add, remove, clear };
}
