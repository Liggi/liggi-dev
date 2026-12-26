import type { Sky } from './art/types'

/** What the picture is drawn for: the hour and weather, and the space it fills in CSS pixels. */
export interface SceneEnv extends Sky {
  still: boolean
  width: number
  height: number
  dpr: number
}

export interface Scene {
  /** `frame` is the time in tenths of a second. */
  draw: (canvas: OffscreenCanvas, frame: number, env: SceneEnv) => boolean
}
