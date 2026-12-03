import { useState } from 'react';

const FALLBACK = '/images/placeholder.svg';

export default function SmartImage({ src, alt, className = '', eager = false }) {
  const [resolved, setResolved] = useState(src);

  return (
    <img
      src={resolved}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setResolved(FALLBACK)}
      className={className}
    />
  );
}
