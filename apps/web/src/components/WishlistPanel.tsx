import type { Product } from '@t2pr/shared';

interface Props {
  email: string;
  items: Product[];
  onEmailChange(email: string): void;
  onRemove(productId: string): void;
}

export function WishlistPanel({ email, items, onEmailChange, onRemove }: Props) {
  return (
    <section aria-label="Saved">
      <h2>Saved</h2>
      <label>
        Wishlist email
        <input type="email" value={email} onChange={(e) => onEmailChange(e.target.value)} />
      </label>
      <ul>
        {items.map((p) => (
          <li key={p.id}>
            {p.name}
            <button type="button" onClick={() => onRemove(p.id)} aria-label={`Remove ${p.name} from saved`}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
