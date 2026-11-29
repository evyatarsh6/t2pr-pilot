import { formatCents, type Product } from '@t2pr/shared';

interface Props {
  products: Product[];
  onAdd(product: Product): void;
}

function stockLabel(stock: number): string {
  if (stock <= 0) return 'Out of stock';
  if (stock <= 5) return `Only ${stock} left`;
  return `${stock} in stock`;
}

export function ProductList({ products, onAdd }: Props) {
  return (
    <ul className="products">
      {products.map((p) => (
        <li key={p.id}>
          <strong>{p.name}</strong>
          <span>{formatCents(p.priceCents)}</span>
          <small>{stockLabel(p.stock)}</small>
          <button type="button" disabled={p.stock === 0} onClick={() => onAdd(p)} aria-label={`Add ${p.name}`}>
            Add
          </button>
        </li>
      ))}
    </ul>
  );
}
