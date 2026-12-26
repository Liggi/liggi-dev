'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { watch, type Hour } from '@/landscape/pictures'
import { NIGHT } from '@/lib/night'

const WIDE = 480, TALL = 260
/* how far along the picture a narrow screen looks: at the fire, with the runestone in view */
const LOOK = 0.563
const FADE_ROWS = 14
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 + 0.03)

export type Crop = { x: number; y: number; w: number; h: number }
export type Place = { href: string; title: string; x: number; y: number }
type Props = {
  /** Left out, it is dusk, or night when it is late where the reader is. */
  hour?: Hour
  crop?: Crop
  places?: Place[]
  /** Breaks the foot of a crop up into the page, as the whole picture does by itself. */
  fade?: boolean
  className?: string
}

/** Which part of the picture fills a box of this size: a crop from its middle, the whole from its foot. */
function fitTo(width: number, height: number, crop?: Crop) {
  const { x, y, w, h } = crop ?? { x: 0, y: 0, w: WIDE, h: TALL }
  const z = Math.max(width / w, height / h)
  return { z, left: x + (w - width / z) * (crop ? 0.5 : LOOK), top: y + (h - height / z) * (crop ? 0.5 : 1) }
}

const still = (hour: Hour) => `/fjord/${hour}.png`

/* the still that is there before, or instead of, the moving picture */
function Still({ hour, crop, className = '' }: { hour: Hour; crop?: Crop; className?: string }) {
  if (!crop) {
    // eslint-disable-next-line @next/next/no-img-element -- drawn pixel for pixel, so it must not be resampled
    return <img src={still(hour)} alt="" className={`absolute inset-0 h-full w-full object-cover [image-rendering:pixelated] ${className}`} style={{ objectPosition: `${LOOK * 100}% 100%` }} />
  }
  return (
    <svg aria-hidden viewBox={`${crop.x} ${crop.y} ${crop.w} ${crop.h}`} preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 h-full w-full ${className}`}>
      <image href={still(hour)} width={WIDE} height={TALL} style={{ imageRendering: 'pixelated' }} />
    </svg>
  )
}

/** The fjord, or a crop of it, filling its box. Places are links that stand over it. */
export function Landscape({ hour, crop, places = [], fade = false, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [fit, setFit] = useState<ReturnType<typeof fitTo> | null>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const name = hour ?? (document.documentElement.classList.contains(NIGHT) ? 'night' : 'dusk')
    const page = getComputedStyle(document.documentElement).getPropertyValue('--background')
    let picture: ImageBitmap | null = null, stop: (() => void) | null = null

    const paint = () => {
      const { width, height } = canvas, dpr = devicePixelRatio || 1
      if (!picture || !width) return
      const { z, left, top } = fitTo(width, height, crop), g = canvas.getContext('2d')!
      g.imageSmoothingEnabled = false
      g.drawImage(picture, -left * z, -top * z, WIDE * z, TALL * z)
      canvas.style.opacity = '1'
      if (!fade) return
      g.fillStyle = page
      const cell = Math.max(1, Math.round(z / dpr) * dpr)
      for (let r = 0; r < FADE_ROWS; r++) for (let c = 0; c * cell < width; c++) {
        if (BAYER[(r & 3) * 4 + (c & 3)] < ((r + 1) / FADE_ROWS) * 1.06) g.fillRect(c * cell, height - (FADE_ROWS - r) * cell, cell, cell)
      }
    }
    const resize = new ResizeObserver(() => {
      const { width, height } = canvas.getBoundingClientRect(), dpr = devicePixelRatio || 1
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      setFit(fitTo(width, height, crop))
      paint()
    })
    resize.observe(canvas)
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) stop ??= watch(name, (next) => { picture = next; paint() })
      else { stop?.(); stop = null; picture = null }
    }, { rootMargin: '200px' })
    seen.observe(canvas)
    return () => { stop?.(); resize.disconnect(); seen.disconnect() }
  }, [hour, crop, fade])

  return (
    <div className={`overflow-hidden ${className}`}>
      {hour ? <Still hour={hour} crop={crop} /> : (
        <>
          <Still hour="dusk" crop={crop} className="at-dusk" />
          <Still hour="night" crop={crop} className="at-night" />
        </>
      )}
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full opacity-0" />
      {fit && places.map((p) => (
        <Link key={p.href} href={p.href} className="place hidden md:block" style={{ left: (p.x - fit.left) * fit.z, top: (p.y - fit.top) * fit.z }}>
          {p.title}
        </Link>
      ))}
    </div>
  )
}
