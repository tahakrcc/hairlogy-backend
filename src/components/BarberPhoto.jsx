import React from 'react'

const photos = new Map([
  ['/yasin-new.jpg', 'yasin'],
  ['/WhatsApp%20Image%202025-12-09%20at%2012.00.59.jpeg', 'emir'],
  ['/WhatsApp Image 2025-12-09 at 12.00.59.jpeg', 'emir']
])

export default function BarberPhoto({ src, alt }) {
  const photo = photos.get(src)
  return (
    <img
      src={photo ? `/${photo}-960.webp` : src}
      srcSet={photo ? `/${photo}-480.webp 480w, /${photo}-960.webp 960w` : undefined}
      sizes={photo ? '(max-width: 540px) 92vw, 480px' : undefined}
      alt={alt}
      loading="lazy"
      decoding="async"
    />
  )
}
