// HK 1980 Grid metres, translated by E 835000 / N 817000. Icons model the
// centre and approximate roof elevation of selected CSDI building features.
export const sites = {
  clock: [512, 186, 44, 9, '鐘樓', 'Clock tower'],
  pier: [403, 186, 11, 56, '天星碼頭', 'Ferry pier'],
  hall: [595, 211, 60, 96, '文化中心', 'Cultural Centre'],
  museum: [786, 178, 38, 69, '藝術館', 'Museum of Art'],
  k11: [1152, 330, 265, 54, '尖沙咀東高樓', 'East tower'],
  hotel: [974, 168, 59, 90, '海旁酒店', 'Harbour hotel'],
  ifc: [-545, -732, 408, 54, '國金二期', 'Two IFC'],
  bank: [-309, -1399, 310, 53, '中銀大廈', 'Bank of China'],
  hsbc: [-518, -1286, 181, 58, '滙豐總行', 'HSBC Building'],
  plaza: [923, -1314, 381, 60, '中環廣場', 'Central Plaza'],
  expo: [874, -986, 70, 213, '會展', 'Convention Centre'],
}
export const choices = {
  north: ['clock', 'pier', 'hall', 'museum', 'hotel', 'k11'],
  south: ['ifc', 'bank', 'hsbc', 'plaza', 'expo'],
}
export const OPTIONS = ['A', 'B', 'C', 'D', 'E', 'F']
const RAD = Math.PI / 180
export const normal = (a) => ((a % 360) + 360) % 360
export const delta = (a, b) => normal(a - b + 180) - 180
export const bearing = ([x, y], [u, v]) => normal(Math.atan2(u - x, v - y) / RAD)
export const position = (s) => (s.dir === 'north' ? [265 + s.pos * 102, -80] : [-180 + s.pos * 266, -132])
export const scenes = [
  ['north', 2, 'clock', 'hall', 51, 0],
  ['south', 2, 'bank', 'ifc', 57, 1],
  ['north', 4, 'pier', 'clock', 42, 1],
  ['north', 5, 'museum', 'hall', 64, 2],
  ['south', 0, 'bank', 'plaza', 78, 0],
  ['south', 4, 'expo', 'bank', 79, 2],
  ['north', 1, 'hall', 'museum', 61, 1],
  ['south', 3, 'ifc', 'bank', 70, 2],
]
export function relative(s) {
  const [a, b] = s.keys.map((key) => bearing(position(s), sites[key]))
  return delta(b, a)
}
export function create([dir, pos, a, b, lens, light]) {
  const s = { dir, pos, keys: [a, b], lens, light }
  s.yaw = normal(Math.round(bearing(position(s), sites[a]) + relative(s) / 2))
  return s
}
export function project([x, y, z], s, w, h) {
  const [u, v] = position(s),
    theta = s.yaw * RAD
  const a = x - u,
    b = y - v
  const distance = Math.hypot(a, b)
  const depth = a * Math.sin(theta) + b * Math.cos(theta)
  if (depth < 1) return null
  const fx = (0.5 * w) / Math.tan(s.lens * RAD * 0.5)
  const scale = fx / depth
  return {
    x: w / 2 + scale * (a * Math.cos(theta) - b * Math.sin(theta)),
    y: 0.714 * h - (z - 4) * scale,
    scale,
    distance,
    depth,
  }
}
export function observation(g, key) {
  const p = project(sites[key], g, 1, 0.56)
  return p ? { ...p, heading: bearing(position(g), sites[key]), key } : null
}
export function within(s, keys) {
  return keys.every((k) => {
    const p = observation(s, k)
    return p && p.x > 0.056 && p.x < 0.944 && p.y > 0.04 && p.y < 0.53
  })
}
export function compare(goal, guess) {
  const offsets = goal.keys.map((k) => {
    const a = observation(goal, k),
      b = observation(guess, k)
    return { k, dx: b ? b.x - a.x : 2, dy: b ? b.y - a.y : 2 }
  })
  const aligned =
    within(guess, goal.keys) && offsets.every((v) => Math.abs(v.dx) < 0.03 && Math.abs(v.dy) < 0.022)
  const separation = delta(relative(guess), relative(goal))
  const pan = delta(
    bearing(position(guess), sites[goal.keys[0]]) - bearing(position(goal), sites[goal.keys[0]]) + goal.yaw,
    guess.yaw,
  )
  return { aligned, offsets, separation, pan }
}
// Test every station and every whole-degree bearing using the same evidence criterion.
export function solve(goal) {
  return OPTIONS.map((v, i) => i).filter((i) => {
    const target = normal(
      Math.round(
        bearing(position({ ...goal, pos: i }), sites[goal.keys[0]]) -
          bearing(position(goal), sites[goal.keys[0]]) +
          goal.yaw,
      ),
    )
    for (let d = -4; d <= 4; d++)
      if (compare(goal, { ...goal, pos: i, yaw: normal(target + d) }).aligned) return true
    return false
  })
}
export function share(s) {
  const n = (k) => choices[s.dir].indexOf(k)
  return (
    (s.dir === 'north' ? 'N' : 'S') +
    s.pos +
    '-' +
    s.keys.map(n).join('') +
    '-' +
    s.lens +
    '-' +
    s.light +
    '-' +
    String(s.yaw).padStart(3, '0')
  )
}
export function parse(code) {
  const m = /^([NS])([0-5])-([0-5])([0-5])-([3-8]\d)-([012])-(\d{3})$/.exec(String(code).trim().toUpperCase())
  if (!m || m[3] === m[4] || +m[7] >= 360) return null
  const dir = m[1] === 'N' ? 'north' : 'south'
  const keys = [choices[dir][+m[3]], choices[dir][+m[4]]]
  if (!keys.every(Boolean)) return null
  const s = { dir, pos: +m[2], keys, lens: +m[5], light: +m[6], yaw: +m[7] }
  return within(s, keys) && Math.abs(relative(s)) > 2 ? s : null
}
export function initial(def = scenes[0]) {
  const goal = create(def)
  return {
    goal,
    pos: (goal.pos + 4) % 6,
    yaw: normal(goal.yaw + 9),
    done: [],
    attempts: 0,
    checked: false,
    notes: '',
  }
}
export function clean(o) {
  try {
    const goal = parse(share(o.goal))
    if (
      !goal ||
      !Array.isArray(o.done) ||
      o.done.length > 40 ||
      !o.done.every((v) => typeof v === 'string' && parse(v))
    )
      return null
    if (
      !Number.isInteger(o.pos) ||
      o.pos < 0 ||
      o.pos >= 6 ||
      !Number.isInteger(o.yaw) ||
      o.yaw < 0 ||
      o.yaw >= 360
    )
      return null
    if (
      !Number.isInteger(o.attempts) ||
      o.attempts < 0 ||
      o.attempts > 100000 ||
      typeof o.checked !== 'boolean' ||
      typeof o.notes !== 'string' ||
      o.notes.length > 180
    )
      return null
    return {
      goal,
      pos: o.pos,
      yaw: o.yaw,
      done: o.done,
      attempts: o.attempts,
      checked: o.checked,
      notes: o.notes,
    }
  } catch {
    return null
  }
}
