import {useEffect, useState} from 'react';
import {GlassType} from '../types';
import {GlassIcon} from './GlassIcon';

interface CocktailImageProps {
  src?: string;
  alt: string;
  glass: GlassType;
  size: 'thumb' | 'card' | 'hero';
  className?: string;
}

function getSizedUrl(url: string, size: CocktailImageProps['size']): string {
  if (size !== 'hero' && url.includes('thecocktaildb.com/images/media/drink/')) {
    return `${url.replace(/\/(preview|small|medium|large)$/, '')}/medium`;
  }
  return url;
}

export function CocktailImage({src, alt, glass, size, className = ''}: CocktailImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImg = Boolean(src) && !failed;
  const resolvedSrc = src ? getSizedUrl(src, size) : '';

  if (size === 'hero') {
    if (!showImg) return null;
    return (
      <div className={`relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100 ${className}`}>
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-52 w-full object-cover"
        />
      </div>
    );
  }

  const boxSize = size === 'card' ? 'h-14 w-14' : 'h-12 w-12';
  const iconSize = size === 'card' ? 'h-6 w-6' : 'h-5 w-5';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-400 ${boxSize} ${className}`}
    >
      {showImg ? (
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <GlassIcon glass={glass} className={iconSize} />
      )}
    </div>
  );
}
