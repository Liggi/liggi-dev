/* Paints the fjord away from the page, so that laying out the land never holds up a scroll or a tap. */
import { makeFjord } from './fjord'
import type { Scene } from './scene'
import { TALL, WIDE } from './strip'

export type ToWorker = { hours: number[]; still: boolean }
export type FromWorker = { hour: number; picture: ImageBitmap }

const EVERY_MS = 110
const scope = self as unknown as { onmessage: (e: MessageEvent<ToWorker>) => void; postMessage: (m: FromWorker, transfer: Transferable[]) => void }
const scenes = new Map<number, { scene: Scene; canvas: OffscreenCanvas }>()
let wanted: ToWorker = { hours: [], still: false }
let timer: ReturnType<typeof setTimeout> | undefined

function paint() {
  const started = performance.now()
  for (const hour of wanted.hours) {
    let it = scenes.get(hour)
    if (!it) scenes.set(hour, (it = { scene: makeFjord(), canvas: new OffscreenCanvas(WIDE, TALL) }))
    it.scene.draw(it.canvas, wanted.still ? 0 : started / 100, { time: hour, rise: 7, set: 19, weather: 'clear', still: wanted.still, width: WIDE, height: TALL, dpr: 1 })
    const picture = it.canvas.transferToImageBitmap()
    scope.postMessage({ hour, picture }, [picture])
  }
  if (!wanted.still && wanted.hours.length) timer = setTimeout(paint, Math.max(20, EVERY_MS - (performance.now() - started)))
}

scope.onmessage = ({ data }) => {
  wanted = data
  clearTimeout(timer)
  timer = setTimeout(paint, 0)
}
