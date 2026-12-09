import { formatCents, type Product } from '@t2pr/shared';
import { canAddToCart, type Cart } from '../cart';

interface Props {
  products: Product[];
  cart: Cart;
  onAdd(product: Product): void;
}

export function ProductList({ products, cart, onAdd }: Props) {
  return (
    <ul className="products">
      {products.map((p) => (
        <li key={p.id}>
          <strong>{p.name}</strong>
          <span>{formatCents(p.priceCents)}</span>
          <small>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</small>
          <button type="button" disabled={!canAddToCart(cart, p)} onClick={() => onAdd(p)} aria-label={`Add ${p.name}`}>
            Add
          </button>
        </li>
      ))}
    </ul>
  );
}
