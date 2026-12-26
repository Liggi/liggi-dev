import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ogCard, ogSize, ogContentType, og } from '@/lib/og'

export const alt = 'Giving my coding agents a place to work, by Jason Liggi. A pixel art harbour with a sleeping fox and agents at work'
export const size = ogSize
export const contentType = ogContentType

export default async function Image() {
  const harbour = await readFile(join(process.cwd(), 'src/app/posts/2026-12-26/og-harbour.png'), 'base64')
  return ogCard({
    meta: '003 · 26 dec 2026',
    footer: 'liggi.dev',
    picture: `data:image/png;base64,${harbour}`,
    children: <div style={{ fontSize: 68, lineHeight: 1.06, letterSpacing: '-0.015em', color: og.FG }}>Giving my coding agents a place to work</div>,
  })
}
