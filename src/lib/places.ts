import type { Crop } from '@/components/Landscape'

/** Where each post is in the picture: the point its name stands over, the crop beside it on the homepage, and the wider one at the top of its page. */
export const places: Record<string, { at: [x: number, y: number]; crop: Crop; banner: Crop }> = {
  '2026-12-26': { at: [92, 160], crop: { x: 44, y: 160, w: 104, h: 65 }, banner: { x: 0, y: 166, w: 240, h: 72 } },
  '2026-09-26': { at: [188, 143], crop: { x: 146, y: 140, w: 120, h: 75 }, banner: { x: 40, y: 144, w: 360, h: 88 } },
  '2025-12-29': { at: [307, 170], crop: { x: 246, y: 158, w: 96, h: 60 }, banner: { x: 200, y: 162, w: 240, h: 72 } },
}
