// Real photo (Firebase Storage URL or /images/menu/*.webp) when present;
// otherwise an original generated poster tile.
//
// Menu photos ship as three widths (480 / 768 / 1024) so a phone never
// downloads a 1024px file to paint a 96px thumbnail, and a retina desktop
// still gets the full-resolution frame.

import { useState } from 'react'

const PHOTO_SRC = /^\/images\/menu\/.+\.webp$/

function srcSetFor(src) {
  if (!PHOTO_SRC.test(src)) return undefined
  const base = src.replace(/\.webp$/, '')
  return `${base}-480.webp 480w, ${base}-768.webp 768w, ${src} 1024w`
}

/**
 * @param sizes   the `sizes` attribute for this placement
 * @param ratio   tailwind aspect class, default 4/3
 * @param priority first-screen images load eagerly instead of lazily
 */
export default function ProductArt({
  name,
  src,
  className = '',
  ratio = 'aspect-[4/3]',
  sizes = '100vw',
  priority = false,
}) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed

  if (showImage) {
    return (
      <img
        src={src}
        srcSet={srcSetFor(src)}
        sizes={sizes}
        alt={name}
        width={1024}
        height={768}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onError={() => setFailed(true)}
        className={`${ratio} w-full bg-coal-soft object-cover ${className}`}
      />
    )
  }

  return (
    <div
      className={`relative grid ${ratio} place-items-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,var(--tk-red-700),var(--tk-photo-bg)_75%)] ${className}`}
      aria-hidden
    >
      <span className="absolute -start-6 top-0 h-full w-10 -skew-x-[18deg] bg-blood-bright/80" />
      <span className="absolute start-10 top-0 h-full w-1 -skew-x-[18deg] bg-white/20" />
      <span className="font-display text-7xl font-bold text-white/90">
        {name.trim().charAt(0)}
      </span>
    </div>
  )
}
