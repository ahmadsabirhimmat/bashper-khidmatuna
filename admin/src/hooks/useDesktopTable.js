import { useEffect, useState } from 'react';

// Tracks whether the viewport matches a desktop media query for table layouts.
export const useDesktopTable = (query = '(min-width: 1280px)') => {
  // True when the current viewport matches the desktop media query.
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );

  // Subscribes to media-query changes and keeps isDesktop in sync.
  useEffect(() => {
    // MediaQueryList for the provided breakpoint query.
    const media = window.matchMedia(query);
    // Syncs React state whenever the media query match result changes.
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return isDesktop;
};
