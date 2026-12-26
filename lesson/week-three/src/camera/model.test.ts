import { test, expect } from 'vitest'
// @ts-expect-error Editable geography module
import * as model from './model.js'
const {
  bearing,
  delta,
  project,
  relative,
  position,
  scenes,
  create,
  solve,
  compare,
  clean,
  initial,
  share,
  parse,
  within,
  OPTIONS,
} = model
test('bearings use grid north, clockwise and wrap at 360', () => {
  expect(bearing([0, 0], [0, 10])).toBe(0)
  expect(bearing([0, 0], [3, 0])).toBe(90)
  expect(delta(359, 1)).toBe(-2)
  expect(delta(1, 359)).toBe(2)
  expect(delta(180, -180)).toBe(0)
})
test('a camera cannot project a point behind its plane', () => {
  const s = { dir: 'north', pos: 0, yaw: 0, lens: 60 },
    [x, y] = position(s)
  expect(project([x, y - 2, 0], s, 600, 300)).toBeNull()
  expect(project([x, y + 2, 4], s, 600, 300).x).toBeCloseTo(300)
})
test('relative angular separation is invariant under a pan', () => {
  const t = create(scenes[0])
  expect(relative(t)).toBeCloseTo(relative({ ...t, yaw: t.yaw + 45 }))
  expect(compare(t, { ...t, yaw: t.yaw + 12 }).aligned).toBe(false)
})
for (const [i, def] of scenes.entries()) {
  test('viewfinder solves its own shot and the challenge code round trips ' + i, () => {
    const goal = create(def)
    expect(compare(goal, goal).aligned).toBe(true)
    expect(solve(goal)).toContain(goal.pos)
    expect(within(goal, goal.keys)).toBe(true)
    expect(parse(share(goal))).toEqual(goal)
    expect(OPTIONS.length).toBe(6)
  })
}
test('reject invalid imports and arbitrary template code', () => {
  const s = initial()
  expect(clean(s)).toEqual(s)
  expect(clean({ ...s, goal: { ...s.goal, pos: -9 } })).toBeNull()
  expect(parse('<img onerror>')).toBeNull()
  expect(parse(share(s.goal) + '9')).toBeNull()
})
