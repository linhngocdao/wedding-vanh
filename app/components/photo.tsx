import Image from 'next/image';

export function Photo({ file, alt, className, eager = false }: {
  file: string;
  alt: string;
  className: string;
  eager?: boolean;
}) {
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden bg-[#e2e8dc] ${className}`}>
      <Image
        src={`/assets/${file}`}
        alt={alt}
        fill
        unoptimized
        loading={eager ? 'eager' : 'lazy'}
        className="object-cover"
      />
    </div>
  );
}
