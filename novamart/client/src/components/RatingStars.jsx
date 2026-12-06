import React from 'react';
import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, count, size = 16, interactive = false, onChange }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex items-center gap-1">
      {stars.map((star) => (
        <button
          key={star}
          type={interactive ? 'button' : undefined}
          onClick={interactive ? () => onChange?.(star) : undefined}
          className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
          disabled={!interactive}
        >
          <Star
            size={size}
            className={star <= rating ? 'text-amber-400' : 'text-gray-200'}
            fill="currentColor"
          />
        </button>
      ))}
      {count !== undefined && (
        <span className="text-sm text-muted ml-1">({count})</span>
      )}
    </div>
  );
}
