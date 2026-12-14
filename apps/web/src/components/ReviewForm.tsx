import type { CreateReviewInput } from '@t2pr/shared';
import { useState, type FormEvent } from 'react';

interface Props {
  productName: string;
  onSubmit(input: CreateReviewInput): Promise<void>;
}

export function ReviewForm({ productName, onSubmit }: Props) {
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const trimmed = text.trim();
      await onSubmit({ author, rating, ...(trimmed ? { text: trimmed } : {}) });
      setAuthor('');
      setText('');
      setRating(5);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="review-form" onSubmit={submit}>
      <input aria-label={`Your name for ${productName}`} value={author} maxLength={60} required onChange={(e) => setAuthor(e.target.value)} />
      <select aria-label={`Rating for ${productName}`} value={rating} onChange={(e) => setRating(Number(e.target.value))}>
        {[1, 2, 3, 4, 5].map((n) => (<option key={n} value={n}>{n}</option>))}
      </select>
      <input aria-label={`Review of ${productName}`} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} />
      <button type="submit" disabled={busy} aria-label={`Post review for ${productName}`}>Post review</button>
    </form>
  );
}
