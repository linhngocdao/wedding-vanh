import type { ComponentProps } from 'react';

// Files named with a `{w}` token exist in each of these widths (see public/assets/*-800.webp, *-1600.webp),
// so phones download only the size their screen needs.
const RESPONSIVE_WIDTHS = [800, 1600] as const;
// The invitation is never wider than 540px (see `.invitation` max-width).
const SIZES = '(min-width: 540px) 540px, 100vw';

/** The JPEG/PNG copy of a WebP file, for browsers without WebP (iOS 13 and older). */
export function webpFallback(src: string) {
  return src.replace(/-(?:800|1600)\.webp$/, '-800.jpg').replace(/\.webp$/, '.png');
}

/** An <img> for a WebP file that also displays where WebP is not supported. Other formats pass through. */
export function WebpImage({ src, srcSet, sizes, ...props }: ComponentProps<'img'> & { src: string }) {
  if (!src.endsWith('.webp')) return <img {...props} src={src} />;
  return (
    <picture>
      <source type="image/webp" srcSet={srcSet ?? src} sizes={sizes} />
      <img {...props} src={webpFallback(src)} />
    </picture>
  );
}

/** The src/srcSet/sizes a photo is served with; preloads must use the same values to reuse the download. */
export function photoSources(file: string) {
  if (!file.includes('{w}')) return { src: `/assets/${file}` };
  const at = (width: number) => `/assets/${file.replace('{w}', String(width))}`;
  return {
    src: at(RESPONSIVE_WIDTHS[RESPONSIVE_WIDTHS.length - 1]),
    srcSet: RESPONSIVE_WIDTHS.map(width => `${at(width)} ${width}w`).join(', '),
    sizes: SIZES,
  };
}

/**
 * `priority` photos (the cover) download straight away. The rest start as `lazy` so they don't compete
 * with the doors and cover for bandwidth; `warmPhotosAfterLoad` then switches them to eager once the opening
 * screen has loaded, so every photo is ready before the doors open and auto-scroll reaches it.
 */
export function Photo({ file, alt, className, priority = false }: {
  file: string;
  alt: string;
  className: string;
  priority?: boolean;
}) {
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden bg-[#e2e8dc] ${className}`}>
      <WebpImage
        {...photoSources(file)}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'low'}
        decoding={priority ? 'sync' : 'async'}
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
    </div>
  );
}

/** After the opening screen (doors, seal, cover) has loaded, download every remaining photo. */
export function warmPhotosAfterLoad() {
  const warm = () => document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
  if (document.readyState === 'complete') {
    warm();
    return () => {};
  }
  window.addEventListener('load', warm, { once: true });
  return () => window.removeEventListener('load', warm);
}
