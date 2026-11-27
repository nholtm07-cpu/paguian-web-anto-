import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = '',
  fallbackTitle,
  loading = 'lazy',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-[#F4F0FF] text-[#132653] p-6 text-center ${containerClassName}`}
      >
        <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-xs">
          <ImageOff className="w-6 h-6 text-[#7545CF]" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold">{fallbackTitle || 'Imagen ilustrativa'}</p>
        <p className="text-xs text-[#132653]/75 max-w-xs">{alt}</p>
      </div>
    );
  }

  return (
    <div className={containerClassName}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    </div>
  );
}
