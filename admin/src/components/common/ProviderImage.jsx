import { useEffect, useState } from 'react';
import { resolveImageUrl } from '../../api/http.js';
import { afterPaint } from '../../utils/afterPaint.js';

// Thumbnail for a provider photo; resolves the API URL, shows a placeholder on miss/error, and opens full size in a new tab.
const ProviderImage = ({ src, alt, className = 'provider-image', emptyLabel = '' }) => {
  // Absolute image URL from a relative or absolute src path.
  const resolved = resolveImageUrl(src);
  // True after the img fails to load so we can fall back to the empty placeholder.
  const [failed, setFailed] = useState(false);

  // Clears the failure flag when a new source arrives, after the current task.
  useEffect(() => afterPaint(() => setFailed(false)), [resolved]);

  if (!resolved || failed) {
    return (
      <div className={`${className} provider-image--empty`} aria-hidden="true">
        {emptyLabel}
      </div>
    );
  }

  return (
    <a href={resolved} target="_blank" rel="noreferrer" className="provider-image-link">
      <img
        src={resolved}
        alt={alt}
        className={className}
        onError={() => setFailed(true)}
      />
    </a>
  );
};

export default ProviderImage;
