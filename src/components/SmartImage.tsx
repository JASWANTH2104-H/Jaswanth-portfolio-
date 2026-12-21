import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
}: SmartImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-zinc-100 via-zinc-200/70 to-zinc-100 text-zinc-500 p-6 text-center ${className}`}
      >
        <ImageOff className="w-6 h-6 mb-2 text-zinc-400" aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-display text-base font-semibold text-zinc-800">
            {fallbackTitle}
          </span>
        )}
        {fallbackSubtitle && (
          <span className="text-xs text-zinc-500 mt-1">{fallbackSubtitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
