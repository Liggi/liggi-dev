import type { Ctx, Face, Ground, Light, Point, Range, Sheet } from './art/types'
import type { Scene } from './scene'
import { BAYER, EMIT, FRONT, ID, RIGHT, UP, bend, canvasOf, clamp, lattice, lerp, mix, noise, random, sheet, smooth } from './art/engine'
import { brushes } from './art/brushes'
import { mountains } from './art/mountains'
import { skyColour } from './art/sky'
import { flora } from './art/trees'
import { type Still, TALL, WIDE, brushOf, strip } from './strip'

/* ---- a fjord at the end of the day ----
   A point of land runs in from the left with a hall on it. Past its end the water opens and the sun goes down.
   Rows are counted from the top of the picture; T turns them into the brushes' own. */
const T = 70
const SHORE = 150
const GAP = 318
export const HALL = [196, 190]
export const FIRE = [262, 203]
export const STONE = [306, 203]
const SHIP = [352, 214]

const RANGES: Range[] = [
  {
    name: 'beyond', base: T + SHORE, tilt: 0.05, z: [0, 80], far: [138, 160],
    list: [
      { p: [[190, 50, 34], [214, 50, 42], [232, 48, 36], [250, 50, 27], [270, 50, 17], [290, 50, 9], [312, 50, 4], [334, 50, 7], [352, 50, 16], [372, 48, 30], [390, 50, 40], [430, 50, 46]], s: [1.1, 1.1], k: 22, g: 7 },
      { p: [[214, 50, 42], [219, 30, 27], [212, 12, 10]], s: [1.1, 1.1], k: 14, g: 7 },
      { p: [[372, 48, 30], [366, 30, 18], [372, 12, 8]], s: [1.1, 1.1], k: 14, g: 7 },
    ],
  },
  {
    name: 'walls', base: T + SHORE + 8, tilt: 0.09, z: [0, 120], far: [58, 92],
    list: [
      /* the long wall behind the hall, stepping down to the water */
      { p: [[-30, 100, 86], [-6, 102, 78], [14, 101, 69], [30, 100, 73], [48, 100, 64], [66, 99, 55], [84, 98, 59], [104, 98, 66], [120, 97, 60], [138, 96, 50], [156, 95, 53], [172, 94, 45], [190, 92, 35], [210, 88, 24], [232, 82, 12]], s: [1.6, 1.7], k: 17, g: 6 },
      { p: [[30, 100, 73], [26, 80, 58], [34, 58, 42], [28, 36, 24]], s: [1.6, 1.7], k: 14, g: 6 },
      { p: [[104, 98, 66], [98, 78, 52], [106, 56, 38], [100, 34, 20]], s: [1.6, 1.7], k: 14, g: 6 },
      { p: [[156, 95, 53], [160, 74, 40], [154, 50, 26]], s: [1.6, 1.7], k: 13, g: 6 },
      /* the mountain across the water */
      { p: [[372, 84, 18], [384, 88, 36], [394, 92, 52], [402, 95, 60], [411, 97, 80], [418, 98, 92], [424, 99, 101], [430, 99, 95], [438, 98, 84], [447, 98, 79], [456, 98, 86], [466, 99, 78], [480, 98, 70], [510, 98, 66]], s: [1.85, 1.75], k: 17, g: 6 },
      { p: [[424, 99, 101], [420, 84, 86], [428, 68, 68], [421, 50, 50], [429, 32, 30]], s: [1.8, 1.8], k: 15, g: 6 },
      { p: [[402, 95, 60], [398, 74, 46], [404, 50, 30]], s: [1.7, 1.7], k: 13, g: 6 },
      { p: [[456, 98, 86], [462, 78, 66], [456, 54, 46], [464, 30, 26]], s: [1.7, 1.7], k: 14, g: 6 },
    ],
  },
]

/* where the point meets the water, toward us and behind */
const front = bend([[0, 222], [40, 224], [90, 221], [140, 219], [190, 222], [240, 224], [286, 221], [318, 214], [338, 205], [350, 194]])
const back = bend([[0, 158], [150, 160], [220, 166], [280, 176], [325, 185], [350, 194]])
/* the bank we are standing on */
const bank = bend([[0, 234], [60, 243], [130, 250], [220, 253], [320, 252], [400, 246], [440, 238], [480, 230]])
const PATH = [[252, 206], [232, 204], [212, 203], [196, 200], [180, 199]],
  WEST = [[188, 201], [150, 204], [112, 199], [80, 192], [52, 190]],
  EAST = [[262, 207], [286, 208], [310, 209], [330, 206]]

const SPRUCES = [
    [10, 168, 30], [22, 172, 24], [34, 166, 27], [60, 168, 22], [4, 184, 36], [16, 190, 28], [74, 172, 28], [126, 172, 26], [138, 168, 20], [146, 174, 31], [156, 170, 22],
    [246, 176, 25], [255, 179, 19], [240, 173, 18], [2, 210, 44], [20, 213, 34], [34, 217, 24], [98, 170, 18], [116, 170, 20],
  ],
  LARCHES = [[48, 171, 20], [132, 178, 18], [262, 181, 15], [28, 200, 20]],
  BUSHES = [[52, 203, 4], [150, 199, 3], [140, 190, 3], [246, 190, 3], [286, 193, 3], [326, 199, 3], [160, 216, 4], [44, 216, 4], [230, 217, 3], [270, 188, 2]]
const NEAR = [[6, 262, 92], [24, 268, 70], [42, 270, 50], [470, 260, 84], [452, 268, 62], [434, 270, 42], [60, 272, 32]]

const near = (path: number[][], x: number, y: number) => {
  let best = 1e9
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1], [bx, by] = path[i],
      t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))
    best = Math.min(best, Math.hypot(x - ax - (bx - ax) * t, (y - ay - (by - ay) * t) * 1.8))
  }
  return best
}

function lake({ at, put }: Sheet, sprig: ReturnType<typeof flora>['sprig'], R: () => number) {
  for (let r = SHORE; r < TALL; r++) for (let x = 0; x < WIDE; x++) {
    at(r + T, 0)
    put(x, r + T, ID.water, UP)
  }
  const wood: Point[] = []
  for (let k = 0; k < 2200; k++) {
    const x = R() * WIDE,
      open = smooth(1 - Math.abs(x - GAP) / 74),
      r = SHORE - R() * lerp(5 + 17 * noise(x / 26, 4), 1.4, open),
      h = lerp(9.5, 4, open) * (0.62 + R() * 0.7)
    if (R() < open * 0.5 || (r < SHORE - 9 && noise(x / 15, r / 7) < 0.42)) continue
    wood.push([x, r, h, open])
  }
  wood.sort((a, b) => a[1] - b[1])
  for (const [x, r, h, open] of wood) {
    at(r + T, Math.round(lerp(76 - (r - SHORE + 22), 112, open)))
    sprig(x, r + T, h, noise(x / 13, r / 8 + 40) > 0.74 ? ID.larch : ID.spruce, (noise(x / 18, r / 6) - 0.5) * 0.8)
  }
  at(SHORE + T, 60)
  for (let x = 0; x < WIDE; x++) put(x, SHORE + T, noise(x / 9, 3) > 0.7 ? ID.rock : ID.wet, FRONT, -1.3)
}

function turf({ at, put }: Sheet) {
  for (let x = 0; x < 350; x++) {
    const edge = front(x) + (noise(x / 7, 2) - 0.5) * 3.4,
      beach = x > 268
    for (let r = Math.floor(back(x) + (noise(x / 9, 7) - 0.5) * 2); r <= edge; r++) {
      const left = edge - r,
        patch = noise(x / 30 + 3, r / 9),
        camp = Math.hypot((x - 240) / 92, (r - 203) / 13),
        hearth = Math.hypot((x - FIRE[0]) / 21, (r - FIRE[1] - 1) / 6),
        lane = Math.min(near(PATH, x, r), near(WEST, x, r) * 1.25, near(EAST, x, r) * 1.2)
      let m = ID.grass,
        face: Face = [clamp((x - 190) / 260, -0.35, 0.45), 0.84],
        t = patch > 0.62 ? 0.5 : patch < 0.36 ? -0.5 : 0
      if (camp < 1 + (noise(x / 9, r / 4) - 0.5) * 0.5) { m = ID.meadow; t *= 0.7 }
      if (lane < 3.4 + noise(x / 4, r / 2) * 1.6 || hearth < 0.8 + noise(x / 5, r / 3) * 0.4) { m = ID.earth; face = UP; t = lane > 3 && hearth > 0.8 ? -0.6 : lattice(x >> 1, r) > 0.92 ? -0.4 : 0.2 }
      if (left < 1.2) { m = ID.wet; face = FRONT; t = -0.7 }
      else if (beach && left < 5) { m = ID.shingle; face = UP; t = lattice(x >> 1, r) > 0.8 ? 0.5 : -0.1 }
      else if (left < 3.4) { m = noise(x / 5, r / 2) > 0.5 ? ID.rock : ID.wet; face = [(noise(x / 3, 5) - 0.5) * 1.4, 0.3]; t = (noise(x / 2.4, r) - 0.5) * 1.8 }
      else if (left < 4.6) t = 0.7
      if (m === ID.grass && lattice(x >> 1, r) > 0.93) t += noise(x, 9) > 0.5 ? 0.9 : -0.8
      at(r + T, Math.round(clamp((186 - r) / 30) * 24))
      put(x, r + T, m, face, t)
    }
  }
}

/* A hall seen from its corner: the gable to the lower left, the long side to the lower right, and a roof that
   comes most of the way down. The ridge sags a little in the middle and the gables end in crossed beasts. */
function hall(s: Sheet, x: number, y: number, gw: number, len: number, wh: number, rh: number, grand = false) {
  const { put, at, shade, lamp } = s,
    A: Face = [-0.62, 0.2], B: Face = [0.7, 0.2],
    x0 = Math.round(x - (gw + len) / 2), apex = gw / 2, top = y - wh - rh,
    sag = (i: number) => Math.round(Math.sin(Math.PI * clamp((i - apex) / len)) * -(grand ? 2.4 : 1))
  at(y)
  shade(x, y + 1, (gw + len) * 0.56, grand ? 4 : 2.4, 1.1)
  /* long side: upright planks between posts, on a stone foot */
  for (let i = gw; i < gw + len; i++) for (let j = 0; j < wh; j++) {
    const post = (i - gw) % (grand ? 9 : 7) === 0
    put(x0 + i, y - j, j < 2 ? ID.stone : post ? ID.timber : ID.oldwood, B, (j > wh - 3 ? -1.5 : 0) + (post ? 0.6 : i % 2 ? -0.35 : 0.1))
  }
  /* gable */
  for (let i = 0; i < gw; i++) {
    const h = wh + Math.round(rh * (1 - Math.abs(i + 0.5 - apex) / (apex + 0.6)))
    for (let j = 0; j < h; j++) {
      const beam = grand && (j === wh || (i === Math.floor(apex) && j > wh))
      put(x0 + i, y - j, j < 2 ? ID.stone : beam ? ID.timber : ID.oldwood, A, (beam ? 0.8 : i % 2 ? -0.35 : 0.1) + (h - j < 3 ? -1.1 : 0))
    }
  }
  /* roof: turf or thatch in courses, thick at the eave */
  for (let j = -1; j <= rh + 3; j++) {
    const f = j / rh, l = Math.round(apex + f * (apex + 1))
    for (let i = l; i <= l + len + (j > rh ? -1 : 0); i++) {
      const yy = top + j - sag(i - l + apex),
        moss = noise((x0 + i) / 6, j / 4 + y) > 0.6
      put(x0 + i, yy, j >= rh + 2 ? ID.umber : moss ? ID.grass : ID.hay, j >= rh + 2 ? [0.55, 0.2] : [0.5, 0.78],
        (j === -1 ? 0.9 : j % 4 === 3 ? -0.9 : j % 4 === 0 ? 0.3 : 0) + (lattice((x0 + i) >> 1, (j / 4) | 0) - 0.5) * 1.1 - (moss ? 0.1 : 0.9) + (i === l + len ? 0.8 : 0) + (j >= rh + 2 ? -1 : 0))
    }
  }
  /* barge boards, crossing above the ridge */
  const over = grand ? 6 : 3
  for (let j = -over; j <= rh + 2; j++) {
    const w = (j / rh) * (apex + 1)
    for (const k of [0, 1]) {
      put(x0 + Math.round(apex - w) - k, top + j, ID.timber, [-0.5, 0.6], k ? -0.5 : 0.9)
      if (j < 1) put(x0 + Math.round(apex + w) + k, top + j, ID.timber, [0.5, 0.6], 0.4)
    }
  }
  const rx = x0 + Math.round(apex) + len
  for (let j = 1; j <= over - 1; j++) { put(rx + (j >> 1), top - j, ID.timber, B, 0.7); put(rx - (j >> 1), top - j, ID.timber, A, 0) }
  if (grand) {
    const c = x0 + Math.round(apex), q = Math.round((over / rh) * (apex + 1))
    for (const d of [-1, 1]) { put(c + d * (q + 1), top - over, ID.ochre, FRONT, 1); put(c + d * (q + 2), top - over + 1, ID.ochre, FRONT, 0.4); put(c + d * q, top - over - 1, ID.ochre, FRONT, 0.8) }
  }
  /* the door stands open on the fire inside */
  const dh = grand ? 11 : 6, dw = grand ? 6 : 3, dx = x0 + Math.round(apex - dw / 2)
  for (let j = 0; j < dh; j++) for (let i = -1; i <= dw; i++) {
    const jamb = i < 0 || i === dw || j === dh - 1
    put(dx + i, y - 1 - j, jamb ? ID.timber : j < dh * 0.4 ? ID.hot : ID.glow, jamb ? A : FRONT, jamb ? 0.7 : 0)
  }
  lamp(dx + dw / 2, y + 3, grand ? 24 : 12, 0.75)
  /* small lights along the side, between the posts */
  for (let i = gw + (grand ? 4 : 3); i < gw + len - 2; i += grand ? 9 : 7) {
    const w = grand ? 3 : 2, h = 2
    for (let q = -1; q <= w; q++) put(x0 + i + q, y - Math.round(wh * 0.42) - h, ID.timber, B, 0.5)
    for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) put(x0 + i + q, y - Math.round(wh * 0.42) - j, j ? ID.glow : ID.hot, FRONT)
    lamp(x0 + i + 1, y - Math.round(wh * 0.4), 8, 0.35)
    lamp(x0 + i + 1, y + 3, 10, 0.34)
  }
  if (grand) for (const px of [dx - 4, dx + dw + 3]) { /* shields either side of the door */
    for (let j = -2; j <= 2; j++) for (let i = -1; i <= 1; i++) if (Math.hypot(i * 1.3, j) < 2.5) put(px + i, y - 8 + j, i === 0 && j === 0 ? ID.iron : (j < 0) === (px < dx) ? ID.red : ID.cream, A, 0.3)
  }
  s.hearth(x, y + 2, Math.round(len * 0.8), 0.7)
  s.hearth(x, y, Math.round(len * 1.7), 0.35)
  return [x0 + apex + len * 0.42, top + 2 - sag(apex + len * 0.42)] as Point
}

/* a carved stone, taller than a person. The cut lines are laid in twice: dark as stone, then lit in `life` */
export const RUNES: Point[] = []
function runestone(s: Sheet, x: number, y: number) {
  const { put, shade } = s, h = 27, half = 7
  RUNES.length = 0
  shade(x + 2, y + 1, 11, 2.6, 1.2)
  const wide = (j: number) => { const f = j / h; return half * (f < 0.75 ? 0.84 + 0.16 * Math.sin(f * 4) : Math.sqrt(Math.max(0, 1 - ((f - 0.75) / 0.27) ** 2)) * 0.96) }
  for (let j = 0; j <= h; j++) {
    const w = Math.round(wide(j)), lean = Math.round(j * 0.06)
    for (let i = -w; i <= w + 2; i++) {
      const side = i > w
      put(x + i + lean, y - j, ID.lichen, side ? [0.85, 0.1] : [-0.25, 0.25], -1.2 + (side ? 0.5 : 0) + (noise((x + i) / 3, j / 3) - 0.5) * 1.6 + (j > h - 2 ? 0.8 : 0) + (j < 3 ? -0.8 : 0))
    }
    if (j < 4 && j % 2 === 0) { put(x - w - 1, y - j, ID.grass, UP, -0.4); put(x + w + 3, y - j, ID.grass, UP, -0.2) }
  }
  /* a plain band cut round the edge, and three staves large enough to read as runes */
  const spot = (i: number, j: number): Point => [x + i + Math.round(j * 0.06), y - j]
  for (let j = 5; j <= h - 2; j++) { const w = Math.round(wide(j)) - 1; if (w > 1) for (const i of [-w, w]) { const [X, Y] = spot(i, j); s.tone(X, Y, -2.2) } }
  const STAVES = [['100', '110', '101', '110', '100'], ['010', '111', '010', '010', '010'], ['101', '111', '010', '010', '010']]
  STAVES.forEach((rows, n) => rows.forEach((bits, k) => [...bits].forEach((bit, i) => {
    if (bit === '0') return
    const [X, Y] = spot(i - 1, h - 5 - n * 7 - k)
    put(X, Y, ID.umber, FRONT, -2)
    RUNES.push([X, Y])
  })))
}

function longship(s: Sheet, x: number, y: number) {
  const { put, line, at } = s, n = 78
  at(y, 0)
  const gun = (i: number) => { const f = Math.abs(i / n - 0.5) * 2; return Math.round(7 + 3 * f ** 2 + 17 * Math.max(0, f - 0.8) ** 1.25 * 6) }
  for (let i = 0; i <= n; i++) {
    const f = Math.abs(i / n - 0.5) * 2, g = gun(i), keel = Math.round(Math.max(0, f - 0.74) * 36)
    for (let j = keel; j <= g; j++) {
      const strake = (g - j) % 3 === 2
      put(x + i, y - j, j === g ? ID.timber : ID.oldwood, j === g ? UP : [clamp((i / n - 0.5) * 1.2, -0.6, 0.6), 0.1], j === g ? 0.7 : (strake ? -1 : 0.5) - (j < 2 ? 0.6 : 0))
    }
  }
  /* stem posts: a beast at the prow, a curl at the stern */
  const px = x - 1, py = y - gun(0)
  for (let k = 0; k < 13; k++) for (const w of [0, 1]) put(px - Math.round(Math.sin(k / 5) * 2.4) + w, py - k, ID.timber, w ? RIGHT : [-0.8, 0.2], w ? 0.2 : 0.9)
  for (const [i, j, m] of [[-6, -13, 'timber'], [-5, -13, 'timber'], [-4, -13, 'timber'], [-3, -13, 'timber'], [-2, -13, 'timber'], [-1, -13, 'timber'], [-7, -12, 'timber'], [-6, -12, 'timber'], [-5, -12, 'timber'], [-4, -12, 'timber'], [-3, -12, 'timber'], [-2, -12, 'timber'], [-6, -10, 'timber'], [-5, -11, 'red'], [-4, -11, 'timber'], [-3, -11, 'timber'], [-2, -14, 'timber'], [-1, -15, 'ochre'], [0, -14, 'ochre'], [0, -12, 'ochre'], [1, -10, 'ochre'], [1, -8, 'ochre']] as [number, number, string][])
    put(px + i, py + j, ID[m], [-0.4, 0.5], 0.7)
  put(px - 4, py - 13, ID.ink, FRONT)
  const qx = x + n, qy = y - gun(n)
  for (let k = 0; k < 11; k++) for (const w of [0, 1]) put(qx + Math.round(Math.sin(k / 4) * 2.2) - w, qy - k, ID.timber, RIGHT, 0.4)
  for (const [i, j] of [[0, -11], [-1, -12], [-2, -12], [-3, -11], [-3, -10], [-2, -9]]) put(qx + i, qy + j, ID.timber, RIGHT, 0.7)
  /* shields along the rail */
  for (let k = 0; k < 9; k++) {
    const cx = x + 13 + k * 6.5, cy = y - gun(13 + k * 6.5) + 2, m = [ID.red, ID.cream, ID.teal][k % 3]
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i, j) < 2.5) put(cx + i, cy + j, i === 0 && j === 0 ? ID.iron : m, [i / 4, 0.3 - j / 6], j > 1 ? -0.8 : 0.2)
  }
  /* mast, and the sail furled along its yard */
  const mx = x + 40, my = y - 8
  for (let j = 0; j < 54; j++) for (const w of [0, 1]) put(mx + w, my - j, ID.timber, w ? RIGHT : [-0.7, 0.2], 0.2)
  for (let i = -23; i <= 24; i++) {
    const yy = my - 45 + Math.round(i * 0.07), fat = Math.round(2.4 + Math.abs(Math.sin(i * 0.42)) * 1.6) - (Math.abs(i) > 21 ? 2 : 0)
    put(mx + i, yy - 1, ID.timber, UP, 0.4)
    for (let j = 0; j < fat; j++) put(mx + i, yy + j, ((i + 40) >> 2) % 2 ? ID.red : ID.cream, [0, 0.5 - j * 0.25], j === fat - 1 ? -1 : 0)
  }
  line(mx, my - 53, x + 3, py + 2, ID.umber, FRONT, -0.5)
  line(mx + 1, my - 53, qx - 3, qy + 2, ID.umber, FRONT, -0.5)
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9 - j; i++) put(mx + 2 + i, my - 53 + j, ID.ochre, FRONT, i % 3 ? 0.5 : -0.2)
}

type Fjord = Ground & { shore: Uint8Array; smokes: Point[] }
function build(): Fjord {
  const s = sheet(WIDE, TALL, 0, T), R = random(9107), { put, at, box, shade, line, lamp } = s,
    { sprig, spruce, bush } = flora(s, R), casts: Point[] = [], smokes: Point[] = []
  mountains(s, RANGES)
  lake(s, sprig, R)
  turf(s)
  /* a wood along the back of the point, under the wall */
  const wood: Point[] = []
  for (let k = 0; k < 420; k++) {
    const x = R() * 250, r = back(x) + R() * 13 - 2
    if (noise(x / 14, r / 5) < 0.4 || (Math.abs(x - 90) < 26 && r > 165)) continue
    wood.push([x, r, 9 + R() * 8])
  }
  wood.sort((a, b) => a[1] - b[1])
  for (const [x, r, h] of wood) { at(r + T, 34); sprig(x, r + T, h, noise(x / 13, r / 8) > 0.72 ? ID.larch : ID.spruce, (noise(x / 18, r / 6) - 0.5) * 0.8) }

  const queue: [number, (y: number) => void][] = [], stand = (r: number, raise: (y: number) => void) => queue.push([r, raise])
  const conifer = ([x, r, h]: Point, look = {}) => {
    casts.push([x, r + T, h * 0.2, h])
    stand(r, (y) => { shade(x - 1, y + 1, h * 0.2, Math.max(1.4, h * 0.05), 1); spruce(x, y, h, look) })
  }
  for (const t of SPRUCES) conifer(t)
  for (const t of LARCHES) conifer(t, { m: ID.larch, wide: 1.15 })
  for (const [x, r, k] of BUSHES) stand(r, (y) => bush(x, y, k))
  for (const [x, r, gw, len, wh, rh, big] of [[HALL[0], HALL[1], 25, 64, 13, 25, 1], [92, 184, 13, 25, 7, 12, 0], [62, 193, 14, 22, 8, 12, 0], [118, 196, 13, 24, 7, 12, 0]]) {
    casts.push([x, r + T, (gw + len) * 0.45, wh + rh])
    stand(r, (y) => { const [cx, cy] = hall(s, x, y, gw, len, wh, rh, !!big); smokes.push([cx, cy, big ? 0.75 : 0.45, x]) })
  }
  /* posts with lamps on the way to the water */
  for (const [x, r] of [[142, 206], [232, 210], [328, 208]]) stand(r, (y) => {
    box(x, y - 11, 1, 12, ID.oldwood, FRONT, 0.2); box(x - 1, y - 15, 3, 4, ID.ink, FRONT); box(x, y - 14, 1, 2, ID.hot, FRONT); line(x - 1, y - 16, x + 1, y - 16, ID.iron, UP, 0.5)
    lamp(x, y - 12, 14, 0.6); lamp(x, y + 1, 16, 0.6)
  })
  casts.push([STONE[0], STONE[1] + T, 7, 26])
  stand(STONE[1], (y) => runestone(s, STONE[0], y))
  stand(FIRE[1], (y) => {
    const [x] = FIRE
    s.hearth(x, y + 1, 60, 0.9); s.hearth(x, y - 8, 120, 0.3); shade(x, y + 1, 11, 3, 0.8)
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; put(x + Math.cos(a) * 5.6, y + Math.sin(a) * 2.2, ID.stone, [Math.cos(a) * 0.7, 0.6], 0.4); put(x + Math.cos(a) * 5.6, y + 1 + Math.sin(a) * 2.2, ID.stone, FRONT, -1) }
    for (const [dx, w] of [[-26, 12], [15, 12]]) { box(x + dx, y + 4, w, 1, ID.timber, UP, 0.8); box(x + dx, y + 5, w, 2, ID.oldwood, FRONT, -0.8); put(x + dx + w, y + 5, ID.hay, RIGHT); put(x + dx + w, y + 6, ID.hay, RIGHT, -0.5) }
  })
  /* a landing stage out to the ship */
  stand(206, (y) => {
    for (let x = 326; x < 386; x++) {
      put(x, y - 1, ID.timber, UP, x % 4 ? 0.6 : -0.6); put(x, y, ID.timber, UP, x % 4 ? 0.2 : -0.8); put(x, y + 1, ID.oldwood, FRONT, -0.6)
      if (x % 11 === 3) for (let j = 2; j < 7; j++) put(x, y + j, ID.oldwood, FRONT, -0.8)
    }
  })
  stand(SHIP[1], (y) => longship(s, SHIP[0], y))
  queue.sort((a, b) => a[0] - b[0])
  for (const [r, raise] of queue) { at(r + T, Math.round(clamp((186 - r) / 30) * 20)); raise(r + T) }

  /* the near bank, and the trees we look out between */
  for (let x = 0; x < WIDE; x++) for (let r = Math.round(bank(x) + (noise(x / 8, 5) - 0.5) * 4); r < TALL; r++) {
    const d = r - bank(x)
    at(r + T, 0)
    put(x, r + T, d < 2 ? ID.rock : ID.grass, d < 2 ? [(noise(x / 3, 5) - 0.5), 0.4] : [0, 0.8], (noise(x / 9, r / 4) - 0.5) * 2 - 1.2 - d * 0.12)
  }
  for (const [x, r, h] of NEAR) { at(r + T, 0); spruce(x, r + T, h, { lift: -1.2 }) }
  s.W.forEach((w, i) => (s.W[i] = w * 0.72))
  return { ...s, casts, smokes, snowy: 0, shore: mirrors(s) }
}

/* what each piece of water gives back: a near bank and whatever stands on it, or else the far shore and the sky */
function mirrors({ M, Z, SRC, RD }: Sheet) {
  const dry = (i: number) => M[i] !== undefined && M[i] !== ID.water, shore = new Uint8Array(WIDE * TALL).fill(99)
  for (let x = 0; x < WIDE; x++) {
    let edge = SHORE + 1, afloat = true
    for (let r = SHORE + 1; r < TALL; r++) {
      const i = r * WIDE + x, rigging = x > SHIP[0] - 8 && r < SHIP[1] - 7, water = M[i] === ID.water
      /* ropes and sail stand in front of the water; they are not a shore */
      if (rigging && !water) continue
      if (water && !afloat) edge = r
      afloat = water
      if (!water) continue
      let far = r - edge, q = (edge - 1 - far) * WIDE + x
      if (edge > SHORE + 1 && (q < 0 || !dry(q) || Z[q] < Math.max(edge - 40, SHORE + 4) + T)) { far = r - SHORE - 1; q = Math.max(0, SHORE - far) * WIDE + x }
      SRC[i] = Math.max(x, q); RD[i] = Math.min(255, far)
      for (let k = 1; k < 9; k++) if (dry(i - k) || dry(i + k) || dry(i - k * WIDE) || dry(i + k * WIDE)) { shore[i] = k - 1; break }
    }
  }
  return shore
}

function water(g: Ctx, F: number, { lit, mirror, orb }: Still, { M, G, UP: height, SRC, RD, shore }: Fjord) {
  if (!mirror) return
  const im = new ImageData(WIDE, TALL), calm = { clear: 1, cloud: 0.75, snow: 0.8, rain: 0.45 }[lit.weather], rough = lit.weather === 'rain' ? 1.8 : 0.45,
    sky = skyColour(lit, 120), glint = lit.moon ? [214, 214, 236] : lit.dir.map((v) => clamp(v * 225, 0, 255)),
    low = lit.moon ? 0.7 : clamp(1.15 - Math.abs(lit.e) / 2.6), road = !lit.wet && (lit.isDay || lit.moon) && low > 0.05
  for (let y = SHORE; y < TALL; y++) {
    const depth = (y - SHORE) / 110, amp = 0.5 + depth * 3.4,
      slide = Math.round(Math.sin(y * 0.62 + F * 0.04) * amp * 0.42 + Math.sin(y * 0.23 - F * 0.022) * amp * 0.35 + (lattice(y, 3) - 0.5) * amp * rough),
      veil = lerp(0.88, 0.56, clamp(depth * 1.3)) * calm
    for (let x = 0; x < WIDE; x++) {
      const i = y * WIDE + x
      if (M[i] !== ID.water) continue
      const row = SRC[i] - (SRC[i] % WIDE), sx = clamp((SRC[i] % WIDE) + slide, 0, WIDE - 1), q = row + sx, o = q * 4, n = shore[i]
      let c = mix(lit.shoal, lit.deep, smooth((n + 1) / 9) * 0.7 + depth * 0.4)
      c = mix(c, [mirror[o] * 0.9, mirror[o + 1] * 0.91, mirror[o + 2] * 0.96], veil * (1 - clamp(RD[i] / 160) * 0.3))
      if (lit.lamps > 0.4) {
        const lampHere = EMIT.has(M[q]), trail = EMIT.has(M[q - WIDE * 3] || 0) || EMIT.has(M[q + WIDE * 3] || 0)
        if ((lampHere || trail) && lattice(((x + slide) / 3) | 0, y * 3 + (F >> 4)) > (lampHere ? 0.3 : 0.6)) c = mix(c, [255, 176, 92], (lampHere ? 0.6 : 0.36) * lit.lamps * calm)
      }
      const lane = noise(x / 46 + F * 0.004, y / 5.4) > 0.64, ripple = lattice(Math.floor(x / (3 + depth * 7) + lattice(y, 9) * 50), y)
      if (lane) c = mix(c, mix(lit.deep, sky, 0.55), 0.3)
      if (y % 2 === 0 && ripple > (lane ? 0.865 : 0.955)) c = mix(c, sky, 0.42)
      else if (ripple < 0.02) c = mix(c, lit.deep, 0.4)
      if (road && height[q] === 0) {
        const off = Math.abs(x - orb.x + slide * 0.6) / (4 + (y - SHORE) * 0.17),
          glitter = lattice(((x + Math.floor(lattice(y, 5) * 9)) / (2 + depth * 5)) | 0, y + Math.floor(F / 14 + lattice(y, 4) * 3) * 7)
        if (off < 2.2 && glitter > 0.36 + off * 0.34 + depth * 0.4 + (y % 2) * 0.18) c = mix(c, glint, (0.85 - off * 0.22) * low)
      }
      const warm = Math.max(0, 1 - Math.hypot((x - FIRE[0] + slide) / 34, (y - FIRE[1] - 24) / 14)) * lit.lamps
      if (warm > 0.04 && lattice(((x + slide) / 3) | 0, y + (F >> 3) * 5) > 0.66 - warm * 0.4) c = mix(c, [255, 150, 72], warm * 0.8 * calm)
      if (n === 0) c = mix(c, lit.deep, 0.35)
      else if (n === 1 && noise(x / 7, y / 3 + F * 0.015) > 0.5) c = mix(c, sky, 0.35)
      const glow = Math.min(1, G[i]) * lit.lamps * (ripple > 0.35 ? 1 : 0.35)
      im.data.set([c[0] + 120 * glow, c[1] + 66 * glow, c[2] + 20 * glow, 255], i * 4)
    }
  }
  const el = canvasOf(WIDE, TALL)
  brushOf(el).putImageData(im, 0, 0)
  g.drawImage(el, 0, 0)
}

/* people, facing right; those across the fire are turned round */
const SEATED = ['..hhhh...', '.hhhhSS..', '.hhhsSS..', '.hhhhhS..', '..hhhh...', '.cccCCC..', '.cccCCCC.', '.cccCCCSS', '.cccPPPP.', '.pppPPPPP', '......pPP', '......kkk']
const CAPPED = ['...hh....', '..hhhh...', '.hhhhhh..', '..ssSS...', '..ssSS...', '..cCCC...', '.cccCCC..', '.cccCCCS.', '.cccCSS..', '.pppPPPP.', '......PP.', '......kkk']
const BRAIDED = ['..hhhh...', '.hhhhSS..', '.hhhsSS..', '.hhhsS...', '.hhcCC...', '.hccCCC..', '.hccCCCC.', '.cccCCSS.', '.cccCCCC.', '.cccCCCCC', '..ccCCCCC', '......kk.']
const SMALL = ['..hhh...', '.hhhSS..', '.hhsSS..', '..hhS...', '..cCC...', '.ccCCC..', '.ccCCSS.', '.ppPPP..', '....PP..', '....kkk.']
const WORKING = ['..hhhh..', '.hhhhSS.', '.hhhsSS.', '..hhhS..', '..cCCC..', '.ccCCCC.', '.ccCCCSS', '.ccCCC..', '.kkkkk..', '..pPPP..', '..pP.PP.', '..pP.PP.', '..kk.kk.']
const READING = ['..hhhh..', '.hhhhSS.', '.hhhsSS.', '..hhhS..', '..cCCC..', '.ccCCCbB', '.ccCSSbB', '.ccCCCbB', '.pppPPP.', '.oooooPP', '.oooookk']
/* what each is up to, in a thought bubble: a pencil, a book, a flask */
const THOUGHTS = [
  ['....rr.', '...ooR.', '..ooo..', '.ooo...', '.wo....'],
  ['.......', 'bbb.bbb', 'bwwbwwb', 'bwwbwwb', 'bbbbbbb'],
  ['..ggg..', '...g...', '..g.g..', '.gtttg.', '.ggggg.'],
]
const TELLER = [
  '...hhhh...', '..hhhhhh..', '..Shhhhh..', '..SSshhh..', '..bbbbhg..', '..bbbbgg..', '...bbggg..', '..GGggggg.', '.GGGggggg.', '.GGggggggg',
  '.GGgKggggg', '..GgKggggg', '..kkkkkkkk', '..GgKggggg', '..GgKggggg', '..GgKggggg', '...pp.pp..', '...pp.pp..', '..kkk.kkk.',
]

const PAGE = '#15130f'
function life(g: Ctx, F: number, lit: Light, map: Fjord) {
  const { fire, smoke, tone, D, shine } = brushes(g, F, lit, map), [x, row] = FIRE, y = row + T, z = y + 12
  for (const [a, b, k, seed] of map.smokes) smoke(a, b, k, seed, 0.6, b + 70)
  smoke(x, y - 8, 0.5, 2, 0.4, y + 20)
  /* the cut lines catch the firelight, one after another */
  shine(STONE[0] - 6, STONE[1] + T - 8, 26, 0.3)
  RUNES.forEach(([a, b]) => {
    const wave = 0.5 + 0.5 * Math.sin(F * 0.05 - b * 0.16)
    g.globalAlpha = 0.45 + 0.55 * wave * Math.max(0.3, lit.lamps)
    g.fillStyle = wave > 0.75 ? '#ffd98a' : '#e8953f'
    g.fillRect(a, b, 1, 1)
  })
  g.globalAlpha = 1
  fire(x, y)
  /* everyone is lit from the fire's side: capitals are the lit half of a colour */
  const person = (rows: string[], left: number, foot: number, flip: boolean, c: Record<string, string>) => rows.forEach((line, j) => [...line].forEach((ch, i) => {
    if (c[ch]) D(left + (flip ? line.length - 1 - i : i), foot - rows.length + 1 + j, 1, 1, c[ch], z)
  }))
  const looks = (coat: string, hair: string) => ({ s: '#c98458', S: '#f2b27c', h: hair, c: tone(coat, 2), C: tone(coat, 7), p: tone('umber', 1), P: tone('umber', 5), k: tone('ink', 2) })
  const nod = (n: number) => (Math.floor(F / 11 + n * 2.3) % 9 === 0 ? 1 : 0)
  person(SEATED, x - 28, y + 6, false, looks('teal', '#a8683a'))
  person(CAPPED, x - 18 + nod(1), y + 6, false, { ...looks('red', '#d9a65a'), h: tone('ochre', 5) })
  person(BRAIDED, x + 17, y + 6, true, looks('violet', '#e0b060'))
  person(SMALL, x + 28 - nod(2), y + 6, true, looks('blue', '#7a4a2c'))
  /* the village at work: one at the bench, one reading, one carrying */
  const bubble = (bx: number, by: number, n: number) => {
    const lift = Math.floor(F / 7 + n * 3) % 6 < 3 ? 0 : 1, X = bx, Y = by - lift
    for (let j = -1; j <= 8; j++) for (let i = -1; i <= 11; i++) {
      const edge = i < 0 || i > 10 || j < 0 || j > 7, corner = (i < 0 || i > 10) && (j < 0 || j > 7)
      if (!corner) D(X + i, Y + j, 1, 1, edge ? '#3a2c48' : '#f4eadb', z + 40)
    }
    D(X + 3, Y + 9, 2, 1, '#f4eadb', z + 40); D(X + 2, Y + 11, 1, 1, '#f4eadb', z + 40)
    const ink: Record<string, string> = { r: '#c8463a', R: '#8a2f34', o: '#dc9c48', w: '#5a4a5e', b: '#3f6f96', g: '#4c7f74', t: '#5fb0a0' }
    if (n === 1) ink.w = '#ffffff'
    THOUGHTS[n].forEach((line, j) => [...line].forEach((ch, i) => ink[ch] && D(X + 2 + i, Y + 1 + j + (n === 1 ? 0 : 1), 1, 1, ink[ch], z + 40)))
  }
  const wy = 211 + T, hit = Math.floor(F / 4) % 4
  D(82, wy - 5, 13, 1, tone('timber', 7), wy); D(82, wy - 4, 13, 1, tone('oldwood', 3), wy); D(83, wy - 3, 1, 4, tone('oldwood', 3), wy); D(93, wy - 3, 1, 4, tone('oldwood', 3), wy)
  person(WORKING, 74, wy, false, looks('ochre', '#7a4a2c'))
  D(82, wy - (hit === 0 ? 7 : 11), 1, hit === 0 ? 2 : 5, tone('timber', 6), wy); D(81, wy - (hit === 0 ? 8 : 12), 3, 2, tone('iron', 7), wy)
  person(READING, 108, wy + 3, false, { ...looks('blue', '#d9a65a'), b: '#6d3f36', B: '#f4eadb', o: tone('oldwood', 4) })
  const step = Math.floor(F / 5) % 2, cx = 134
  person(step ? WORKING : [...WORKING.slice(0, 10), '..pPPP..', '...pPP..', '...kkk..'], cx, wy - 2, true, looks('red', '#c9803c'))
  D(cx - 6, wy - 11, 20, 1, tone('timber', 7), wy); D(cx - 6, wy - 10, 20, 1, tone('timber', 3), wy)
  bubble(69, wy - 27, 0); bubble(107, wy - 23, 1)
  /* the one telling it, on his feet, hood down, one arm out over the fire */
  const tx = x + 6, ty = y - 1, up = Math.floor(F / 9) % 5 < 2 ? 2 : 0
  person(TELLER, tx, ty, false, { h: '#6a4028', s: '#c98458', S: '#f2b27c', b: '#7d4b2b', g: tone('leaf', 1), G: tone('leaf', 6), K: tone('ink', 2), k: tone('ink', 1), p: tone('ink', 3) })
  for (const [i, j] of [[1, 9], [0, 9], [-1, 8 - (up >> 1)], [-2, 8 - up]]) { D(tx + i, ty - 19 + j, 1, 2, tone('leaf', i < 0 ? 7 : 5), z) }
  D(tx - 4, ty - 11 - up, 2, 2, '#f2b27c', z)
  /* the bank breaks up into the page */
  g.fillStyle = PAGE
  for (let r = TALL - 22; r < TALL; r++) {
    const f = (r - (TALL - 22)) / 21
    for (let c = 0; c < WIDE; c++) if (BAYER[(r & 3) * 4 + (c & 3)] < f * 1.06) g.fillRect(c, r + T, 1, 1)
  }
}

export const makeFjord = (): Scene => strip({
  top: T, horizon: SHORE - 1, gap: GAP, focus: 240, mist: SHORE - 6,
  bars: [[408, 38, 90, 5, 3], [236, 103, 80, 7, 2], [330, 108, 90, 11, 3], [18, 58, 50, 13, 2]],
  heaps: [[90, 56, 70, 15, 3], [330, 40, 84, 17, 5], [230, 86, 50, 10, 8]],
  build, water, life,
})
