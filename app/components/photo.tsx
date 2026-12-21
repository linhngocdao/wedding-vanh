// Files named with a `{w}` token exist in each of these widths (see public/assets/*-800.webp, *-1600.webp),
// so phones download only the size their screen needs.
const RESPONSIVE_WIDTHS = [800, 1600] as const;
// The invitation is never wider than 540px (see `.invitation` max-width).
const SIZES = '(min-width: 540px) 540px, 100vw';

export function Photo({ file, alt, className, eager = false }: {
  file: string;
  alt: string;
  className: string;
  eager?: boolean;
}) {
  const responsive = file.includes('{w}');
  const at = (width: number) => `/assets/${file.replace('{w}', String(width))}`;
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden bg-[#e2e8dc] ${className}`}>
      <img
        src={responsive ? at(RESPONSIVE_WIDTHS.at(-1)!) : `/assets/${file}`}
        srcSet={responsive ? RESPONSIVE_WIDTHS.map(width => `${at(width)} ${width}w`).join(', ') : undefined}
        sizes={responsive ? SIZES : undefined}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
    </div>
  );
}
