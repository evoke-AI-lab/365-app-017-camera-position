import { expect, test, vi } from 'vitest'
// @ts-expect-error Plain ES module shared with the browser.
import { arrange, fits } from './ticks.js'
// @ts-expect-error Plain ES module shared with the browser.
import { geometry, hit } from './chart.js'
vi.mock('../shared/ui.js',()=>({}))
vi.mock('../shared/art.js',()=>({}))

test('low quantities are centred on their own projection',()=>{
 const x=(n:number)=>38+n*294/134
 for(const q of [0,20,40]){
  expect(arrange([[q,'qs'],[60,'eq'],[100,'qd']],x,23,319)[0].at).toBeCloseTo(x(q))
 }
})
test('tight labels share the space, suppressing every covered regular tick',()=>{
 const x=(n:number)=>38+n*294/134
 for(const gap of [5,2.5,.5]){
  const result=arrange([[60,'eq'],[60+gap,'qd'],[60-gap,'qs']],x,23,319)
  expect(result[1].at).toBeCloseTo(x(60))
  expect(fits(result,x(60),18)).toBe(false)
  for(let i=1;i<=2;i++){
   expect(result[i].at-result[i-1].at).toBeGreaterThanOrEqual((result[i].length+result[i-1].length)/2+2)
  }
 }
})
test('both axes collapse coincident points and keep labels inside a small diagram',()=>{
 for(const vertical of [false,true]){
  const items=arrange([[6,'eq'],[6,'p']],(x:number)=>x*2,19,130,vertical)
  expect(items.length).toBe(1)
  expect(items[0].at-items[0].length/2).toBeGreaterThanOrEqual(19)
  const pair=arrange([[12,'p'],[11,'eq']],(x:number)=>x*11,19,130,vertical)
  expect(pair[1].at+pair[1].length/2).toBeLessThanOrEqual(130)
 }
})

test('drag targets stay on their curves and clear the equilibrium label after opposite shifts',()=>{
 for(const [w,h] of [[290,142],[346,225],[495,300]]){
  for(const d of [-20,0,20])for(const s of [-20,0,20])for(const p of [4,7,8.05,10,12]){
   const a={d,s,p,mode:'market'}
   const g=geometry(w,h,a)
   for(const k of ['d','s']){
    const [x,y]=g.handles[k]
    expect(g.q(x)).toBeCloseTo(k==='d'?140+d-10*g.p(y):10*g.p(y)-20+s)
    expect(hit(g,a,x,y)).toBe(k)
    expect(Math.abs(x-g.labelX)>(g.compact?25:30)||Math.abs(y-g.labelY)>20).toBe(true)
   }
  }
 }
})
