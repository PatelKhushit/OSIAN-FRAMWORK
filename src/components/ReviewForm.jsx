import { useState } from 'react';
import RatingStars from './ui/RatingStars.jsx';
import Textarea from './ui/Textarea.jsx';
import Button from './ui/Button.jsx';

export default function ReviewForm({ onSubmit, submitting, initialRating = 0, initialComment = '' }) {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!rating) return;
    onSubmit({ rating, comment });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border bg-surface p-5">
      <div>
        <p className="mb-2 text-sm text-foreground-secondary">Your rating</p>
        <RatingStars value={rating} onChange={setRating} size="lg" />
      </div>
      <Textarea
        label="Your review (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience with this tool…"
      />
      <Button type="submit" disabled={!rating || submitting}>
        {submitting ? 'Submitting…' : 'Submit review'}
      </Button>
      <p className="text-xs text-foreground-muted">Reviews are moderated and will appear publicly once approved.</p>
    </form>
  );
}
