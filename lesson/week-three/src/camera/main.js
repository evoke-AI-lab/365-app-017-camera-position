// icons: Camera Aperture ScanLine MapPin Compass Locate Crosshair Focus Telescope RotateCw BookImage Palette PencilLine Sparkles SlidersVertical GalleryHorizontal
import {
  $,
  $$,
  ib,
  btn,
  icon,
  chosen,
  select,
  segments,
  tx,
  en,
  esc,
  run,
  show,
  modal,
  dismiss,
  toast,
  listen,
  resize,
  cleanup,
  clamp,
  page,
} from '../shared/ui.js'
import { fit, surface, coords, poster, text, line, dot, box, label } from '../shared/art.js'
import {
  sites,
  choices,
  scenes,
  position,
  project,
  bearing,
  delta,
  normal,
  relative,
  within,
  compare,
  solve,
  create,
  initial,
  clean,
  share,
  parse,
  OPTIONS,
} from './model.js'
import { landscape, plan, place, targets } from './scenery.js'
let state = initial(),
  layer = 'goal',
  guide = true,
  wipe = 0.51
const credits = '© 香港特別行政區政府 地政總署 · CSDI / DATA.GOV.HK · DD365 教學模型'
const did = () => state.done.includes(share(state.goal))
const view = () => ({ ...state.goal, pos: state.pos, yaw: state.yaw })
const landmarkPair = (goal) =>
  goal.keys.map((k, i) => `<span><i>${i + 1}</i>${esc(place(k))}</span>`).join('')
const lights = () => [tx("k5361a631d5d8"), tx("k36e061a5c807"), tx("k7717b5d8aab0")]
const room = () => (state.goal.dir === 'north' ? tx("kb8fb472835d4") : tx("k57afecb274fb"))
const desc = () => OPTIONS[state.pos] + '　' + state.yaw + '°'
const degrees = (f) => Math.abs(f).toFixed(1) + '°'
function hint() {
  const d = compare(state.goal, view())
  if (!state.checked)
    return tx("k103be3641c0a")
  if (d.aligned) {
    const answers = solve(state.goal).map((i) => OPTIONS[i])
    return (
      tx("kc875b84a72df") +
      answers.join('、') +
      (answers.length > 1
        ? tx("k09847d381f18")
        : '。')
    )
  }
  const diff = Math.abs(relative(view())) - Math.abs(relative(state.goal))
  if (Math.sign(relative(state.goal)) !== Math.sign(relative(view())))
    return tx("kc34e983abf8e")
  if (Math.abs(diff) > 2.4)
    return (
      (diff > 0
        ? tx("k28e7f3d13d2f")
        : tx("k821c1d86aee6")) +
      tx("ked480fb306d9")
    )
  if (Math.abs(d.pan) > 1.4)
    return d.pan > 0
      ? tx("kb0b47cfafb87")
      : tx("ka189f2170de3")
  return tx("kca1d0b8ee5af")
}
function lab(maker = false) {
  const g = state.goal
  const groups = choices[g.dir].map((k) => [k, place(k)])
  return `<div class="titleRow">
 <div class="row"><button class="sceneButton" data-act="scenes" type="button">${room()} ${icon('ChevronDown')}</button><span class="note badge">${tx("kd6a9fda2fae2")} · ${g.lens}°</span></div>
 ${
   maker
     ? segments(
         'light',
         lights().map((s, i) => [i, s]),
         g.light,
       )
     : segments(
         'layer',
         [
           ['goal', tx("kd6f7f606c375"), 'Image'],
           ['mine', tx("k34c1434d41fa"), 'Camera'],
           ['wipe', tx("k973089e3928e"), 'ScanLine'],
         ],
         layer,
       )
 }
 </div>
 <div class="split dock">
 <section class="panel finder">
 <div class="viewer">
 <canvas id="photo" tabindex="0" aria-label="${tx("k16da33692dc7")}"></canvas>
 <div class="shutterLabel"><span id="tag"></span>${ib('guide', tx("kbac952d459cd"), guide ? 'Eye' : 'EyeOff', '', chosen(guide))}</div>
 </div>
 <div class="legendRow"><div class="landmarks">${landmarkPair(g)}</div><span id="readout" class="note"></span></div>
 <div class="row turn">
 ${ib('rotate:-1', tx("k5d163a5fc732"), 'ChevronLeft')}<div class="dial grow"><span><span>0°</span><b id="angle" class="num"></b><span>359°</span></span><input id="yaw" type="range" min="0" max="359" step="1" value="${state.yaw}" aria-label="${tx("kfc0bce53b2d5")}"></div>${ib('rotate:1', tx("kb9f32956b9a5"), 'ChevronRight')}</div>
 <div class="between lower"><span class="note">${tx("k43318a2edfb7")}</span>${btn('resetView', tx("k83fc86bf4b5b"), 'RotateCcw', 'ghost small')}</div>
 </section>
 <section class="panel pad stack mapSide">
 <div class="between"><h3>${tx("k289d435bcee9")}</h3><span class="note">${maker ? tx("k81fedf94e0ab") : state.done.length + ' ' + tx("kff77b220ec02")}</span></div>
 <canvas id="plan" aria-label="${tx("k599cff9166b8")}"></canvas>
 <div class="places">${OPTIONS.map((a, i) => btn('place:' + i, a, '', '', chosen(state.pos === i))).join('')}</div>
 ${
   maker
     ? `<div class="pair">${g.keys.map((key, i) => select('point' + i, tx("k96b0bef1f198") + ' ' + (i + 1), groups, key)).join('')}</div>
 <label class="field"><span>${tx("k2c9d296abdad")} · <b id="lensNo">${g.lens}°</b></span><input type="range" id="lens" min="30" max="89" value="${g.lens}"></label><p class="note" id="promptHint"></p>
 ${btn('assign', tx("k653c6f73b024"), 'Camera', 'solid')}`
     : `<div class="hintBox ${state.checked && compare(g, view()).aligned ? 'success' : ''}" aria-live="polite"><div class="between"><span>${tx("k2773c21b52e6")}</span><b class="num" id="angles"></b></div><p id="hint">${esc(hint())}</p></div>
 <div class="actions">${btn('align', tx("k79116f038299"), 'Crosshair', '')}${btn('check', tx("k339c263f574a"), 'Check', 'solid grow')}</div>
 ${did() ? btn('next', tx("k7fbfd6a3ef35"), 'ArrowRight', 'tinted') : ''}`
 }
 </section></div>
 <div class="underPhoto"><span>${credits}</span><span>${tx("kee6160cf8130")}</span></div>
 ${
   maker
     ? ''
     : `<section class="panel pad stack memo"><div class="between"><h3>${tx("kaacdcbe9b651")}</h3>${btn('_export', tx("ka0256c1f039f"), 'FileDown', 'small')}</div>
 <textarea id="notes" rows="2" placeholder="${tx("k7ef834196aa7")}" maxlength="180" aria-label="${tx("k5fae6e59b0cc")}">${esc(state.notes)}</textarea></section>`
 }`
}
function album() {
  return `<div class="titleRow"><h2>${tx("k113390200c1f")}</h2>${btn('code', tx("k507e3bfdf913"), 'PencilLine')}</div><div class="gallery">
 ${scenes
   .map((def, i) => {
     const g = create(def),
       ok = state.done.includes(share(g))
     return `<button data-act="scene:${i}" class="panel"><canvas id="scene${i}"></canvas><div><b>${String(i + 1).padStart(2, '0')}　${g.keys.map((k) => esc(place(k))).join(' · ')}</b>${icon(ok ? 'CheckCheck' : 'ArrowRight')}</div></button>`
   })
   .join('')}</div>`
}
function albumMount() {
  scenes.forEach((s, i) => {
    const el = $('#scene' + i)
    resize(el, () => landscape(fit(el), el.clientWidth, el.clientHeight, create(s)))
  })
}
let paint = () => {}
function labMount(maker) {
  const photo = $('#photo'),
    map = $('#plan'),
    slider = $('#yaw')
  const targetCanvas = surface(1, 1)
  let cameraPins = [],
    drag = null
  function redraw(rebuild = false) {
    const c = fit(photo),
      w = photo.clientWidth,
      h = photo.clientHeight
    const g = state.goal,
      v = view(),
      scene = maker ? 'mine' : layer,
      match = compare(g, v).aligned
    if (w < 10 || h < 10) return
    const p = fit(map)
    cameraPins = plan(
      p,
      map.clientWidth,
      map.clientHeight,
      v,
      v.keys,
      state.checked && match ? solve(g) : [],
      true,
    )
    $$('.places button').forEach((b, i) => b.setAttribute('aria-pressed', i === state.pos ? 'true' : 'false'))
    if (rebuild || targetCanvas.width !== photo.width) landscape(fit(targetCanvas, w, h), w, h, g)
    if (scene === 'goal') c.drawImage(targetCanvas, 0, 0, w, h)
    else landscape(c, w, h, v, !!drag)
    if (guide) {
      if (scene === 'mine' && !maker) targets(c, w, h, g, true)
      targets(c, w, h, scene === 'goal' ? g : v)
    }
    if (scene === 'wipe') {
      const x = wipe * w
      c.save()
      c.beginPath()
      c.rect(0, 0, x, h)
      c.clip()
      c.drawImage(targetCanvas, 0, 0, w, h)
      if (guide) targets(c, w, h, g)
      c.restore()
      line(
        c,
        [
          [x, 0],
          [x, h],
        ],
        '#fffc',
        2.5,
      )
      dot(c, x, h / 2, 16, '#143746', '#fff', 1.5)
      text(c, '↔', x, h / 2, 19, '#fff', 700, 'center')
    }
    $('#angle').textContent = desc()
    $('#tag').textContent =
      scene === 'goal'
        ? tx("kaa412206a532")
        : scene === 'wipe'
          ? tx("k4d4f4224b252")
          : tx("kc97cbe3779c9") + OPTIONS[state.pos]
    $('#readout').textContent = tx("k503b077923c5") + degrees(relative(scene === 'goal' ? g : v))
    slider.value = state.yaw
    for (const b of $$('[data-act^="layer:"]'))
      b.setAttribute('aria-pressed', String(b.dataset.act === 'layer:' + layer))
    if (maker) {
      $('#lensNo').textContent = v.lens + '°'
      const possible = within(v, v.keys) && Math.abs(relative(v)) > 2 && v.keys[0] !== v.keys[1]
      $('[data-act=assign]').disabled = !possible
      $('#promptHint').textContent = possible
        ? tx("k2f99d2e092ef")
        : tx("kcb31ee91e1c4")
    } else {
      $('#angles').textContent = degrees(relative(g)) + ' / ' + degrees(relative(v))
      $('#hint').textContent = hint()
      $('.hintBox').classList.toggle('success', state.checked && match)
    }
  }
  paint = (change = true) => {
    if (change) {
      if (layer === 'goal') layer = 'mine'
      state.checked = false
    }
    redraw()
  }
  function turn(value) {
    state.yaw = normal(Math.round(value))
    paint()
  }
  listen(slider, 'input', () => turn(+slider.value))
  listen(photo, 'keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      turn(state.yaw + (e.key === 'ArrowLeft' ? -1 : 1))
    }
  })
  listen(photo, 'pointerdown', (e) => {
    photo.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, yaw: state.yaw }
  })
  listen(photo, 'pointermove', (e) => {
    if (!drag) return
    if (!maker && layer === 'wipe') {
      wipe = clamp(coords(e, photo)[0] / photo.clientWidth, 0.03, 0.97)
      redraw()
    } else turn(drag.yaw - ((e.clientX - drag.x) / photo.clientWidth) * state.goal.lens)
  })
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    listen(photo, ev, () => {
      if (drag) {
        drag = null
        redraw()
      }
    })
  listen(map, 'click', (e) => {
    const [x, y] = coords(e, map)
    let best = 36
    for (const [i, [a, b]] of cameraPins.entries()) {
      const d = Math.hypot(a - x, b - y)
      if (d < best) {
        state.pos = i
        best = d
      }
    }
    if (best !== 36) paint()
  })
  resize(photo, () => redraw(true))
  resize(map, () => redraw())
  if (maker) {
    for (const i of [0, 1])
      listen($('#point' + i), 'change', (e) => {
        const keys = state.goal.keys.slice()
        const key = e.target.value
        if (keys[1 - i] === key) keys[1 - i] = keys[i]
        keys[i] = key
        state.goal = { ...state.goal, keys }
        show()
      })
    listen($('#lens'), 'input', (e) => {
      state.goal.lens = +e.target.value
      paint()
    })
  } else listen($('#notes'), 'input', (e) => (state.notes = e.target.value))
  cleanup(() => {
    targetCanvas.width = 1
  })
}
function start(g) {
  savedGoal = null
  const done = state.done
  state = { ...initial(), goal: g, pos: (g.pos + 4) % 6, yaw: normal(g.yaw + 9), done }
  layer = 'goal'
  guide = true
  wipe = 0.5
  show('discover', true)
}
function action(k, arg) {
  const j = Number(arg)
  switch (k) {
    case 'place':
      state.pos = j
      paint()
      break
    case 'guide':
      guide = !guide
      show()
      break
    case 'rotate':
      state.yaw = normal(state.yaw + j)
      paint()
      break
    case 'layer':
      layer = arg
      paint(false)
      break
    case 'align': {
      const diff = compare(state.goal, view()).pan
      state.yaw = normal(Math.round(state.yaw + diff))
      layer = 'mine'
      paint()
      break
    }
    case 'check':
      layer = 'mine'
      state.attempts++
      state.checked = true
      if (compare(state.goal, view()).aligned && !did()) {
        state.done.push(share(state.goal))
        state.done = state.done.slice(-40)
      }
      show()
      break
    case 'scenes':
      if (savedGoal) {
        state = savedGoal
        savedGoal = null
      }
      show('album', true)
      break
    case 'scene':
      start(create(scenes[j]))
      break
    case 'next':
      start(create(scenes.find((s) => !state.done.includes(share(create(s)))) || scenes[0]))
      break
    case 'resetView':
      state.yaw = normal(Math.round(bearing(position(view()), sites[state.goal.keys[0]])))
      layer = 'mine'
      paint()
      break
    case 'light':
      state.goal.light = j
      paint()
      break
    case 'assign': {
      const target = view()
      const code = share(target)
      if (!parse(code)) return
      modal(
        tx("k8bd64e0afcd6"),
        `<div class="stack"><input class="num" readonly id="code" value="${code}" aria-label="${tx("kd1a558df4a09")}"><p>${tx("k617ca4a0f785")}</p>${btn('test', tx("kd48a9fbd98d5"), 'ArrowRight', 'solid')}</div>`,
      )
      break
    }
    case 'test':
      start(view())
      break
    case 'code':
      modal(
        tx("kac150f0d638b"),
        `<div class="stack"><input id="code" data-first class="num" maxlength="24" autocomplete="off" placeholder="N2-02-51-0-016" aria-label="${tx("kd1a558df4a09")}"><span class="note" id="error"></span>${btn('go', tx("k39f665995d3f"), 'Play', 'solid')}</div>`,
      )
      break
    case 'go': {
      const g = parse($('#code').value)
      if (g) start(g)
      else $('#error').textContent = tx("k90be09c4f8fd")
    }
  }
}
function evidence() {
  const maker = page() === 'make',
    g = maker ? view() : state.goal,
    v = view()
  const match = compare(g, v)
  if (maker && !parse(share(g))) {
    toast(tx("k992c5a61cf8e"))
    return
  }
  const asset = (c, w, h) => {
    if (maker) {
      landscape(c, w, h, g)
      targets(c, w, h, g)
      return
    }
    for (const [j, item] of [g, v].entries()) {
      c.save()
      c.translate((j * w) / 2, 0)
      landscape(c, w / 2 - 2, (w / 2 - 2) * 0.56, item)
      targets(c, w / 2 - 2, (w / 2 - 2) * 0.56, item)
      label(c, j ? desc() : tx("kd6f7f606c375"), 18, 30, '#172738', '#fff', 17, 'left')
      c.restore()
    }
    c.save()
    c.translate(0, w * 0.28)
    plan(c, w, h - w * 0.28, v, v.keys, state.checked && match.aligned ? solve(g) : [])
    c.restore()
  }
  return poster({
    heading: maker ? tx("kc6341bed543e") : tx("k922065fd0790"),
    tag: room() + ' · ' + g.keys.map(place).join(' / ') + ' · ' + g.lens + '°',
    height: maker ? 659 : 820,
    art: asset,
    rows: maker
      ? [
          [tx("kd1a558df4a09"), share(g)],
          [
            tx("k03942df9e87f"),
            tx("k83710dc050eb"),
          ],
        ]
      : [
          [tx("k1242ef5217cf"), desc() + ' · ' + (state.checked ? hint() : tx("k67feef4d2d36"))],
          [
            tx("kd6feaba0f97b"),
            tx("kc6f3c95953b8") +
              degrees(relative(g)) +
              ' · ' +
              tx("kaf2de1b7ace8") +
              degrees(relative(v)),
          ],
          [tx("k74a95a345ee3"), state.notes || '______________________________________'],
        ],
    notes: [
      tx("k448deccb70c3"),
    ],
    credit: credits,
  })
}

function help() {
  return {
    intro: tx("k8cc7c045eb88"),
    steps: [
      [
        tx("kab7ea7d9900a"),
        tx("kb310c6b38f1a"),
      ],
      [
        tx("k341b2fd6ebb7"),
        tx("k1c1c422a3f68"),
      ],
      [
        tx("k4740e749290d"),
        tx("kcb34b66a5de6"),
      ],
    ],
    extra: `<details><summary>${tx("kc366752edadd")}</summary><p>${tx("k68ff96ae7b89")}</p></details>`,
    limit: tx("k7f5262bafe4d"),
    sources: [
      ['地政總署 · 建築物', 'https://data.gov.hk/tc-data/dataset/hk-landsd-openmap-landsd-building'],
      ['地政總署 · 數碼地形模型', 'https://www.landsd.gov.hk/tc/spatial-data/open-data/kf_dtm.html'],
      [
        '古物古蹟辦事處 · 前九廣鐵路鐘樓',
        'https://www.amo.gov.hk/tc/historic-buildings/monuments/kowloon/monuments_43/index.html',
      ],
      ['香港浸會大學 · 圖像核查', 'https://factcheck.hkbu.edu.hk/home/en/fc_literacy/metadata_quiz/'],
    ],
    credit: credits,
  }
}
let savedGoal = null
run({
  start: 'discover',
  icon: 'Camera',
  tabs: () => [
    ['discover', tx("k77e915dc7217"), 'Focus'],
    ['album', tx("k84308fcfa60d"), 'BookImage'],
    ['make', tx("k09266fee8a03"), 'Aperture'],
  ],
  before(k) {
    if (k === 'make' && page() !== 'make') {
      savedGoal = structuredClone(state)
      state.pos = state.goal.pos
      state.yaw = state.goal.yaw
      state.checked = false
    } else if (k !== 'make' && savedGoal) {
      state = savedGoal
      savedGoal = null
    }
  },
  render: (k) => (k === 'album' ? album() : lab(k === 'make')),
  mount: (k) => (k === 'album' ? albumMount() : labMount(k === 'make')),
  action,
  help,
  output: evidence,
  save: () => (page() === 'make' ? (parse(share(view())) ? { ...state, goal: view() } : savedGoal) : state),
  validate: clean,
  load: (s) => {
    state = s
    savedGoal = null
    layer = 'goal'
    return 'discover'
  },
  reset: () => {
    state = initial()
    savedGoal = null
    layer = 'goal'
    guide = true
  },
})
