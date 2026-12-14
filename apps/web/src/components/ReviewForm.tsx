import type { CreateReviewInput } from '@t2pr/shared';
import { useState } from 'react';

interface Props {
  productName: string;
  onSubmit(input: CreateReviewInput): void;
}

export function ReviewForm({ productName, onSubmit }: Props) {
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState('5');
  const [text, setText] = useState('');
  return (
    <form
      className="review-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ author, rating: Number(rating), text: text || undefined });
      }}
    >
      <input aria-label={`Author for ${productName}`} placeholder="Your name" required maxLength={60} value={author} onChange={(e) => setAuthor(e.target.value)} />
      <select aria-label={`Rating for ${productName}`} value={rating} onChange={(e) => setRating(e.target.value)}>
        {['1', '2', '3', '4', '5'].map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
      <textarea aria-label={`Review for ${productName}`} placeholder="Optional review" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" aria-label={`Post review for ${productName}`}>Post review</button>
    </form>
  );
}
