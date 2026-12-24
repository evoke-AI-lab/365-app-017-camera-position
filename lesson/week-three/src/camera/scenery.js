import pack from '../../data/scenery.deflate'
import { unzlibSync, strFromU8 } from 'fflate'
import { line, dot, text, label, shape, box, rand, mono, lerp, surface } from '../shared/art.js'
import { clamp, en, tx } from '../shared/ui.js'
import { sites, position, choices, project, bearing, delta, OPTIONS } from './model.js'
const data = JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(pack), (s) => s.charCodeAt(0)))))
export const tones = [
  ['#478dc4', '#a5dcf0', '#ffe1a5', '#338099', '#164765', '#166785', '#5fa9b3', '#ffffff', '#ffeab2'],
  ['#536799', '#e89694', '#ffd891', '#55436b', '#354064', '#373968', '#b77f89', '#ffce93', '#fff1ac'],
  ['#0b1e3e', '#293e78', '#747db7', '#132c59', '#182747', '#0c213f', '#2e5081', '#cfd6ff', '#fee1a4'],
]
const PI = Math.PI
export const place = (k) => sites[k][en() ? 5 : 4]
function backdrop(c, w, h, s, p) {
  const day = s.light,
    night = day === 2
  const r = rand(10),
    sky = c.createLinearGradient(0, 0, 0, h * 0.74)
  sky.addColorStop(0, p[0])
  sky.addColorStop(0.62, p[1])
  sky.addColorStop(1, p[2])
  c.fillStyle = sky
  c.fillRect(0, 0, w, h)
  const sun = w * (0.79 + (delta(s.dir === 'north' ? 8 : 206, s.yaw) / s.lens) * 0.28)
  const rise = h * (day === 1 ? 0.43 : 0.23)
  const glow = c.createRadialGradient(sun, rise, 0, sun, rise, w * 0.29)
  glow.addColorStop(0, p[8] + (night ? '55' : 'dd'))
  glow.addColorStop(1, p[7] + '00')
  c.fillStyle = glow
  c.fillRect(0, 0, w, h)
  dot(c, sun, rise, h * (night ? 0.026 : 0.047), night ? '#fffde7' : '#fff6d1')
  if (night) for (let i = 0; i < 64; i++) dot(c, w * r(), h * r() * 0.55, r() * 1.3, '#fff9')
  if (!night)
    for (let i = 0; i < 26; i++) {
      const x = (r() * 1.25 - 0.17) * w,
        y = h * (0.12 + 0.48 * r())
      const size = w * (0.028 + r() * 0.1)
      for (let j = 0; j < 8; j++) {
        c.beginPath()
        c.fillStyle = i % 2 ? '#fff6e424' : '#fbe6dc1d'
        c.ellipse(
          x + j * size * 0.27,
          y - r() * size * 0.13,
          size * (0.31 + r() * 0.47),
          size * (0.016 + 0.105 * r()),
          -0.03,
          0,
          2 * PI,
        )
        c.fill()
      }
    }
  const hz = h * 0.714
  if (s.dir === 'south') {
    data.ridges.forEach((row, i) => {
      const profile = row
        .map((v) => project(v, s, w, h))
        .filter((a) => a && a.x > -w && a.x < 2 * w)
        .sort((a, b) => a.x - b.x)
      if (profile.length < 2) return
      shape(
        c,
        [[profile[0].x, hz], ...profile.map((a) => [a.x, Math.min(hz, a.y)]), [profile.at(-1).x, hz]],
        i ? p[4] + 'bb' : p[3] + '88',
      )
    })
  } else {
    const ridge = [[0, hz]]
    for (let j = 0; j < 100; j++) {
      const f = j / 99
      ridge.push([
        f * w,
        h * (0.51 + 0.012 * r() + 0.04 * Math.sin(f * 10 + s.yaw * 0.06) + 0.02 * Math.cos(f * 15)),
      ])
    }
    shape(c, [...ridge, [w, hz]], p[3] + '80')
  }
}
function slab(c, x, y, w, h, color, alt, p, night, level, seed, style) {
  const l = x - w / 2,
    side = w * 0.21,
    r = rand(seed + 4)
  if (y === Infinity || h < 1) return
  c.fillStyle = color
  c.fillRect(l, y, w, h)
  c.fillStyle = alt
  c.fillRect(l, y, side, h)
  if (w >= 4) {
    c.fillStyle = p[7] + 'ac'
    c.fillRect(l + side, y, w - side, Math.min(1.7, h * 0.06))
    if (style !== 2 && r() > 0.5) c.fillRect(x - 1, y - 2, w * 0.27, 2)
  }
  if (w < 3 || h < 7 || level === 0) return
  const gap = Math.max(2.5, Math.min(h / 5, w / 4, 6))
  const a = l + side + 0.8
  if (style === 0 || style === 2)
    for (let j = gap; j < h; j += gap) {
      c.fillStyle = night && r() > 0.52 ? p[8] + 'ac' : p[4] + '80'
      c.fillRect(a, y + j, w - side - 1, Math.max(0.6, gap * 0.34))
    }
  if (style !== 0)
    for (let j = side + 2; j < w; j += Math.max(2, w / 8)) {
      c.fillStyle = night ? p[1] + 'a4' : p[7] + '57'
      c.fillRect(l + j, y + 2, Math.min(w * 0.03, 1.9), h - 2)
    }
  if (night && w >= 6)
    for (let i = 0; i < h * 0.28; i++) {
      c.fillStyle = r() > 0.64 ? '#ffcd81' : '#fff7cfb8'
      c.fillRect(a + Math.floor(r() * Math.max(1, w - side - 2)), y + r() * h, 1.8, 1.25)
    }
}
function iconic(c, k, q, p, s) {
  const [, , z, width] = sites[k]
  const night = s.light === 2,
    f = q.scale
  const base = q.y + (z - 3) * f
  c.save()
  c.translate(q.x, base)
  c.scale(f, f)
  const H = z - 3,
    W = width * 0.92
  const l = -W / 2
  const dark = night ? '#162646' : '#325679',
    glass = night ? '#1c4b75' : '#6197af',
    shine = night ? '#ffc67d' : '#f8e9c4'
  const band = night ? '#eee5a2' : '#d5e9ee'
  if (k === 'clock') {
    const brick = night ? '#914340' : '#c65b3a'
    box(c, -5, -3, 10, 3, 0.25, '#bba587')
    box(c, -4, -31, 8, 29, 0, brick)
    for (let u = 1; u < 22; u += 1.2)
      line(
        c,
        [
          [-3, -5 - u],
          [3, -5 - u],
        ],
        '#722c344d',
        0.22,
      )
    box(c, -3.9, -29, 1.8, 27, 0, '#84392f')
    for (const x of [-3.85, 3.33]) box(c, x, -28, 0.58, 26, 0, shine)
    for (const y of [-29, -21, -5]) box(c, -4.3, y, 8.6, 0.84, 0.09, shine)
    for (const y of [-17, -13, -9]) {
      box(c, -0.8, y, 1.6, 2, 0.66, '#462e34')
      line(
        c,
        [
          [-1, y + 2.1],
          [1, y + 2.1],
        ],
        shine,
        0.35,
      )
    }
    box(c, -4.25, -30.6, 8.5, 1.45, 0.15, shine)
    dot(c, 0, -25, 3.05, shine, dark, 0.5)
    for (let i = 0; i < 12; i++)
      dot(c, 2.45 * Math.cos((i * PI) / 6), -25 + 2.45 * Math.sin((i * PI) / 6), 0.13, dark)
    line(
      c,
      [
        [-1.42, -26],
        [0, -25],
        [1.9, -26.5],
      ],
      dark,
      0.42,
    )
    box(c, -3.3, -36, 6.6, 6, 0.6, shine)
    for (let x = -2.6; x < 2; x += 2) box(c, x, -35.8, 1.2, 5.1, 0.6, dark)
    box(c, -3.9, -36.4, 7.8, 0.8, 0.17, shine)
    c.beginPath()
    c.arc(0, -36.5, 3.3, PI, PI * 2)
    c.fillStyle = '#31695e'
    c.fill()
    dot(c, 0, -40, 0.63, shine)
    line(
      c,
      [
        [0, -40],
        [0, -47],
      ],
      dark,
      0.28,
    )
  } else if (k === 'hall') {
    box(c, l, -14, W, 14, 0, night ? '#803f5f' : '#d1ac86')
    for (let i = 0; i < 3; i++) {
      const start = l + i * 6,
        y = -H + i * 9
      c.beginPath()
      c.moveTo(start, -5)
      c.lineTo(start, y)
      c.quadraticCurveTo(-16, y + 33, 40 - i * 5, y + 2)
      c.lineTo(40 - i * 5, -7)
      c.closePath()
      c.fillStyle = (night ? ['#b86770', '#955569', '#6d445a'] : ['#f6d8ad', '#eac393', '#ce9d79'])[i]
      c.fill()
      c.strokeStyle = shine
      c.lineWidth = 0.8
      c.stroke()
      c.save()
      c.clip()
      for (let a = -44; a <= 44; a += 3)
        line(
          c,
          [
            [a, y],
            [a, -5],
          ],
          '#7d594838',
          0.26,
        )
      c.restore()
    }
    box(c, -28, -8, 64, 8, 0, dark)
    for (let i = -28; i < 36; i += 4) box(c, i, -9, 1.4, 9, 0, shine)
  } else if (k === 'pier') {
    box(c, l, -7, W, 7, 0, shine)
    for (let x = l; x < -l; x += 4.8) box(c, x, -5.5, 3.35, 4, 0, dark)
    shape(
      c,
      [
        [l - 2, -7],
        [l + 1, -9],
        [-l - 1, -9],
        [-l + 2, -7],
      ],
      '#14635d',
    )
    line(
      c,
      [
        [l, -2],
        [-l, -2],
      ],
      '#287c78',
      0.7,
    )
  } else if (k === 'expo') {
    box(c, l, -31, W, 31, 0, glass)
    for (let i = 0; i < 12; i++) box(c, l + (i * W) / 12, -30, 2, 30, 0, dark)
    c.fillStyle = band
    c.beginPath()
    c.moveTo(l, -21)
    c.bezierCurveTo(-69, -64, -50, -67, -3, -58)
    c.bezierCurveTo(45, -51, 49, -56, -l, -61)
    c.lineTo(65, -27)
    c.closePath()
    c.fill()
    for (let j = 0; j < 3; j++)
      line(
        c,
        [
          [l + 27 * j, -25 - 8 * j],
          [22, -39 - 4 * j],
          [-l - 12, -55],
        ],
        '#3d6f7a',
        2,
      )
  } else if (k === 'bank') {
    const r = 34
    shape(
      c,
      [
        [-r, 0],
        [-r, -H + 58],
        [0, -H],
        [r, -H + 78],
        [r, 0],
      ],
      glass,
    )
    shape(
      c,
      [
        [0, 0],
        [0, -H],
        [r, -H + 78],
        [r, 0],
      ],
      dark,
    )
    for (let i = 0; i < 4; i++) {
      const y = (-i * (H - 55)) / 4,
        x = i % 2 ? r : -r
      line(
        c,
        [
          [x, y],
          [-x, y - (H - 55) / 4],
        ],
        band,
        3.5,
      )
    }
    line(
      c,
      [
        [0, 0],
        [0, -H],
      ],
      band,
      3,
    )
    line(
      c,
      [
        [-r, -H + 58],
        [0, -H],
        [r, -H + 78],
      ],
      band,
      3,
    )
    line(
      c,
      [
        [0, -H],
        [-2, -H - 48],
      ],
      band,
      2.5,
    )
    line(
      c,
      [
        [7, -H + 13],
        [7, -H - 38],
      ],
      band,
      2,
    )
  } else if (k === 'ifc') {
    const b = 40
    for (let i = 0; i < 4; i++) {
      const width = b - i * 6,
        top = -H + (3 - i) ** 2 * 5
      box(c, -width, top, width * 2, -top, 2.5, i % 2 ? dark : glass)
      for (const side of [-1, 1])
        line(
          c,
          [
            [side * width, top + 3],
            [side * width, 0],
          ],
          band,
          2.35,
        )
    }
    for (let i = 0; i < 10; i++) box(c, -21 + i * 4.4, -H - 4, 1.95, 27, 0, shine)
    for (let y = -H + 24; y < 0; y += 7)
      line(
        c,
        [
          [-21, y],
          [21, y],
        ],
        night ? shine + 'ab' : '#bdebf17a',
        2.1,
      )
  } else if (k === 'plaza') {
    box(c, -36, -H + 69, 72, H - 69, 0, glass)
    shape(
      c,
      [
        [-35, -H + 67],
        [0, -H + 21],
        [35, -H + 67],
      ],
      night ? '#efad59' : band,
    )
    line(
      c,
      [
        [0, -H + 27],
        [0, -H],
      ],
      band,
      2,
    )
    for (let x = -32; x <= 32; x += 8)
      line(
        c,
        [
          [x, 0],
          [x, -H + 70],
        ],
        band,
        1.8,
      )
  } else {
    slab(c, 0, -H, W, H, k === 'museum' ? band : glass, dark, p, night, 1, 22, 1)
    if (k === 'museum') box(c, l, -17, W, 3, 0, '#18344b')
    if (k === 'hsbc')
      for (let j = 0; j < 4; j++)
        line(
          c,
          [
            [l, -j * 43],
            [-l, -j * 43 - 39],
            [l, -j * 43 - 39],
          ],
          band,
          3,
        )
  }
  c.restore()
}
function buildingList(s, w, h) {
  const city = data.towers[s.dir]
  const list = []
  const special = choices[s.dir].map((key) => sites[key])
  for (let j = 0; j < city.length; j++) {
    const [x, y, z, roof, width] = city[j]
    const q = project([x, y, roof], s, w, h)
    if (!q || q.x < -q.scale * width || q.x > w + q.scale * width) continue
    if (special.some((a) => Math.abs(a[0] - x) < a[3] * 0.43 && Math.abs(a[1] - y) < a[3] * 0.41)) continue
    list.push({ q, roof, z, width, j })
  }
  for (const key of choices[s.dir]) {
    const q = project(sites[key], s, w, h)
    if (q && q.x >= -w * 0.4 && q.x < w * 1.4) list.push({ key, q })
  }
  return list.sort((a, b) => b.q.depth - a.q.depth)
}
function vessel(c, w, h, p, night) {
  c.save()
  c.translate(w * 0.185, h * 0.838)
  c.scale(w / 820, w / 820)
  c.shadowColor = '#0a27367f'
  c.shadowBlur = 4
  shape(
    c,
    [
      [-56, -4],
      [56, -4],
      [44, 4],
      [-42, 4],
    ],
    '#133944',
  )
  box(c, -45, -16, 90, 12, 2, '#337e72')
  box(c, -40, -24, 80, 10, 3, night ? '#e9ce97' : '#fff5dc')
  for (let x = -36; x < 37; x += 6) {
    box(c, x, -21, 4, 5, 1, night ? '#fd9538' : '#255166')
    box(c, x, -12, 4, 4, 1, '#f2e6c1')
  }
  line(
    c,
    [
      [-44, -24],
      [43, -24],
    ],
    '#133a3e',
    2,
  )
  box(c, -10, -30, 14, 6, 1, '#214a48')
  line(
    c,
    [
      [5, -24],
      [5, -36],
    ],
    '#efffff',
    1.4,
  )
  c.restore()
}
export function landscape(c, w, h, s, coarse = false) {
  c.save()
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  const p = tones[s.light],
    night = s.light === 2
  backdrop(c, w, h, s, p)
  const list = buildingList(s, w, h)
  const hz = h * 0.714
  for (const row of list) {
    const { q, key, z, roof, width, j } = row
    if (key) {
      iconic(c, key, q, p, s)
      continue
    }
    const x = q.x,
      y = q.y,
      W = Math.max(1, width * q.scale),
      height = (roof - 3) * q.scale
    if (y > hz || height < 1) continue
    const colors = night
      ? ['#284066', '#142a4c', '#344a78', '#22385d', '#36517b']
      : s.light
        ? ['#826078', '#544c6b', '#956779', '#b57276', '#625476']
        : ['#6e8faa', '#507ba1', '#87a9bf', '#9abbd1', '#5c7e9d']
    const col = colors[(j * 17 + 3) % colors.length]
    slab(c, x, y, W, height, col, p[4], p, night, coarse ? 0 : 1, j + 1, j % 3)
  }
  const random = rand(100)
  c.fillStyle = p[4]
  c.fillRect(0, hz - 2, w, 3)
  const water = c.createLinearGradient(0, hz, 0, h)
  water.addColorStop(0, p[6])
  water.addColorStop(1, p[5])
  c.fillStyle = water
  c.fillRect(0, hz, w, h - hz)
  // Sample the completed skyline only above the horizon for broken reflections.
  const mat = c.getTransform()
  if (!coarse && mat.b === 0 && mat.c === 0) {
    const reflection = surface(w, Math.ceil(hz))
    reflection.getContext('2d').drawImage(c.canvas, mat.e, mat.f, w * mat.a, hz * mat.d, 0, 0, w, hz)
    for (let y = 0; y < h - hz; y += 2) {
      const sy = hz - 4 - y * 1.55
      c.globalAlpha = 0.38 * (1 - y / h)
      c.drawImage(reflection, 0, sy, w, 2, (random() - 0.5) * (y * 0.24), hz + y, w, 2.5)
    }
    reflection.width = 1
  }
  c.globalAlpha = 1
  for (let j = 0; j < (coarse ? 130 : 700); j++) {
    const x = w * random(),
      y = hz + (h - hz) * random()
    const t = (y - hz) / h
    c.fillStyle = j % 3 === 0 ? p[7] + '9b' : p[3] + '77'
    c.fillRect(x, y, (w * 0.014 + w * 0.15 * t) * random(), 0.5 + t * 3.3)
  }
  vessel(c, w, h, p, night)
  c.restore()
}
export function targets(c, w, h, s, ghost = false) {
  const zones = []
  s.keys.forEach((k, i) => {
    const q = project(sites[k], s, w, h)
    if (!q || q.x < 0 || q.x > w || q.y < 0 || q.y > h) return
    const color = i ? '#ffca71' : '#71f1dd'
    const x = q.x,
      y = q.y
    if (ghost) {
      c.save()
      c.setLineDash([4, 4])
      dot(c, x, y, 11, '#00102b55', color, 2.4)
      c.restore()
      line(
        c,
        [
          [x, y + 13],
          [x, y + 26],
        ],
        color,
        1.5,
      )
      return
    }
    dot(c, x, y, 5, color, '#122737', 1.6)
    const cy = clamp(y - 23, 24, h - 20)
    line(
      c,
      [
        [x, y - 5],
        [x, cy],
      ],
      color,
      1.5,
    )
    const cx = clamp(x, 22, w - 22)
    dot(c, cx, cy, 10.5, color, '#102837', 1.1)
    text(c, i ? '2' : '1', cx, cy, 12, '#152c34', 850, 'center')
    zones.push([cx, cy])
  })
  return zones
}

export function plan(c, w, h, s, keyed = ['a', 'b'], possible = [], overlay = true) {
  const north = s.dir === 'north'
  const west = north ? 112 : -850,
    east = north ? 1280 : 1430
  const top = north ? 495 : 216,
    bottom = north ? -305 : -1685
  const u = Math.min((w - 28) / (east - west), (h - 24) / (top - bottom))
  const offset = [w / 2 - ((west + east) / 2) * u, h / 2 + ((top + bottom) / 2) * u]
  const point = ([x, y]) => [x * u + offset[0], -y * u + offset[1]]
  c.save()
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  c.fillStyle = '#b2dfe7'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#f4f1e3'
  data.coast.forEach((row, j) => {
    const y = point([0, 1300 - j * 15])[1]
    for (let i = 0; i < row.length; i += 2) {
      const x = point([-2900 + row[i] * 15, 0])[0]
      c.fillRect(x, y, (row[i + 1] - row[i]) * 15 * u + 0.5, 15 * u + 0.75)
    }
  })
  c.fillStyle = '#a1aca6aa'
  for (const [x, y, , , l] of data.towers[s.dir]) {
    const p = point([x, y]),
      a = Math.max(1, l * u)
    c.fillRect(p[0] - a / 2, p[1] - a / 2, a, a)
  }
  const positions = OPTIONS.map((_, pos) => point(position({ ...s, pos })))
  const [x, y] = positions[s.pos]
  const ray = (dir, r) => [x + Math.sin((dir * PI) / 180) * r, y - Math.cos((dir * PI) / 180) * r]
  const bounds = [s.yaw - s.lens / 2, s.yaw + s.lens / 2].map((k) => ray(k, 1.3 * w))
  shape(c, [[x, y], ...bounds], '#248c8644')
  for (const p of bounds) line(c, [[x, y], p], '#14685980', 1, [5, 5])
  line(c, [positions[0], positions.at(-1)], '#275877', 2, [3, 5])
  const busy = []
  for (const k of choices[s.dir]) {
    const [a, b] = point(sites[k]),
      i = s.keys.indexOf(k)
    if (i < 0) {
      dot(c, a, b, 3, '#7b8d92')
      continue
    }
    const clr = i ? '#ad4c13' : '#00675e'
    if (overlay)
      line(
        c,
        [
          [x, y],
          [a, b],
        ],
        clr,
        2,
        [4, 3],
      )
    const fs = w < 355 ? 10 : 11.5
    dot(c, a, b, 6, clr, '#fff', 2)
    const lx = clamp(a, 47, w - 47),
      width = place(k).length * fs + 24
    let ly = clamp(b + (north ? -25 : 24), 17, h - 16)
    if (busy.some(([px, py, d]) => Math.abs(px - lx) < (d + width) / 2 && Math.abs(py - ly) < 24))
      ly = clamp(ly + (north ? -30 : -42), 17, h - 16)
    label(c, i + 1 + ' ' + place(k), lx, ly, clr, '#fff', fs)
    busy.push([lx, ly, width])
  }
  const circle = clamp((positions[1][0] - positions[0][0]) * 0.43, 8, 14)
  for (const [j, point] of positions.entries()) {
    const active = j === s.pos
    if (possible.includes(j)) dot(c, ...point, circle + 5, '#fff9', '#ec742a', 2.3)
    dot(c, ...point, circle, active ? '#143648' : '#fff', active ? '#fffffa' : '#6e8c93', active ? 2 : 1)
    text(c, OPTIONS[j], ...point, clamp(circle, 10, 13), active ? '#fff' : '#143648', 760, 'center')
  }
  const [a, b] = ray(s.yaw, circle + 5)
  shape(
    c,
    [
      ray(s.yaw, circle + 16),
      [a + 5 * Math.cos((s.yaw * PI) / 180), b + 5 * Math.sin((s.yaw * PI) / 180)],
      [a - 5 * Math.cos((s.yaw * PI) / 180), b - 5 * Math.sin((s.yaw * PI) / 180)],
    ],
    '#143648',
  )
  text(c, 'N', w - 18, 15, 11, '#23495b', 820, 'center')
  shape(
    c,
    [
      [w - 18, 24],
      [w - 24, 40],
      [w - 18, 37],
      [w - 12, 40],
    ],
    '#20485c',
  )
  const m = north ? 100 : 250
  line(
    c,
    [
      [16, h - 16],
      [16, h - 12],
      [16 + m * u, h - 12],
      [16 + m * u, h - 16],
    ],
    '#20485c',
    2,
  )
  text(c, m + ' m', 16, h - 25, 10, '#214956', 700, 'left', 100, mono)
  c.restore()
  return positions
}
