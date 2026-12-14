import { wishlistEmailSchema, type Product } from '@t2pr/shared';
import { useState } from 'react';

interface Props {
  email: string | null;
  items: Product[];
  onEmailChange(email: string | null): void;
  onRemove(productId: string): void;
}

export function WishlistPanel({ email, items, onEmailChange, onRemove }: Props) {
  const [input, setInput] = useState('');
  return (
    <section aria-label="Saved">
      <h2>Saved</h2>
      <label>
        Wishlist email
        <input
          type="email"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            const parsed = wishlistEmailSchema.safeParse(e.target.value.trim());
            onEmailChange(parsed.success ? parsed.data : null);
          }}
        />
      </label>
      {email === null ? (
        <p>Enter your email to see saved products.</p>
      ) : items.length === 0 ? (
        <p>No saved products yet.</p>
      ) : (
        <ul>
          {items.map((p) => (
            <li key={p.id}>
              <span>{p.name}</span>
              <button type="button" onClick={() => onRemove(p.id)} aria-label={`Remove ${p.name} from saved`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
