import { formatCents, type CreateReviewInput, type Product, type RatedProduct } from '@t2pr/shared';
import { ReviewForm } from './ReviewForm';

interface Props {
  products: RatedProduct[];
  onAdd(product: Product): void;
  onReview(productId: string, input: CreateReviewInput): Promise<void>;
}

export function ProductList({ products, onAdd, onReview }: Props) {
  return (
    <ul className="products">
      {products.map((p) => (
        <li key={p.id}>
          <strong>{p.name}</strong>
          <span>{formatCents(p.priceCents)}</span>
          <small>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</small>
          <small className="rating">{p.rating.count > 0 ? `${p.rating.average.toFixed(1)} ★ (${p.rating.count})` : 'No reviews yet'}</small>
          <button type="button" disabled={p.stock === 0} onClick={() => onAdd(p)} aria-label={`Add ${p.name}`}>
            Add
          </button>
          <ReviewForm productName={p.name} onSubmit={(input) => onReview(p.id, input)} />
        </li>
      ))}
    </ul>
  );
}
