import type { FromWorker, ToWorker } from './landscape.worker'

/** Dusk, and well after dark. Each has a still of the same name in public/fjord. */
export const HOURS = { dusk: 19.3, night: 20.8 }
export type Hour = keyof typeof HOURS

type Watcher = (picture: ImageBitmap) => void
const watchers: Record<Hour, Set<Watcher>> = { dusk: new Set(), night: new Set() }
const latest: Partial<Record<Hour, ImageBitmap>> = {}
let worker: Worker | null = null

function ask() {
  const names = (Object.keys(HOURS) as Hour[]).filter((name) => watchers[name].size)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  worker?.postMessage({ hours: document.hidden || still ? [] : names.map((name) => HOURS[name]), still } satisfies ToWorker)
}

function start() {
  if (worker || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return
  worker = new Worker(new URL('./landscape.worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
    const name = (Object.keys(HOURS) as Hour[]).find((key) => HOURS[key] === data.hour)!
    latest[name]?.close()
    latest[name] = data.picture
    for (const watcher of watchers[name]) watcher(data.picture)
  }
  document.addEventListener('visibilitychange', ask)
}

/** Hears each new picture of that hour until the returned function is called. Only hours being watched are painted. */
export function watch(name: Hour, watcher: Watcher): () => void {
  start()
  watchers[name].add(watcher)
  if (latest[name]) watcher(latest[name])
  ask()
  return () => {
    watchers[name].delete(watcher)
    ask()
  }
}
