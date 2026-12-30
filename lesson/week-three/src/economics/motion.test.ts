import {expect, test} from 'vitest'
// @ts-expect-error Browser-native lesson modules.
import {initial,schedule} from './model.js'
// @ts-expect-error Browser-native lesson modules.
import {sequence,frameAt,subtitle,explanation} from './motion.js'
// @ts-expect-error Browser-native lesson modules.
import {topics} from './policy.js'

test('the original price, the shortfall, and movement along supply are separate stages',()=>{
  const book=Object.freeze({...initial(),d:20})
  const play=sequence(book,'oldMoveS')
  expect(play.map((s:{id:string})=>s.id)).toEqual(['original','shift','oldGap','rise','cleared'])
  expect(frameAt(play[1],.5).r).toMatchObject({actualP:8,qd:70,qs:60})
  expect(frameAt(play[2],1).r).toMatchObject({actualP:8,qd:80,qs:60,gap:20})
  expect(frameAt(play[3],.5).r).toMatchObject({actualP:8.5,qd:75,qs:65,gap:10})
  expect(frameAt(play[4],1).r).toMatchObject({actualP:9,qd:70,qs:70,gap:0})
  expect(book.p).toBe(7)
})

test('two equal shifts change quantity but imply no pressure on the original price',()=>{
  for(const d of [-20,-7,9,20]) {
    const play=sequence({...initial(),d,s:d},'shifts')
    expect(play.map((s:{id:string})=>s.id)).toEqual(['original','shift','cleared'])
    expect(frameAt(play.at(-1),1).r).toMatchObject({eqP:8,eqQ:60+d,gap:0})
  }
})
test('the legal limit never forces a trade at a non-binding price or removes rationing when binding',()=>{
  for(const mode of ['ceiling','floor'])for(const p of [4,7,8,8.25,12])for(const d of [-20,0,20])for(const s of [-20,0,20]){
    const a={...initial(mode),p,d,s},z=(160+d-s)/20
    const stages=sequence(a,'limit')
    const {r}=frameAt(stages.at(-1),1)
    const legal=mode==='ceiling'?Math.min(z,p):Math.max(z,p)
    expect(r.actualP).toBe(legal)
    expect(r.trade).toBe(Math.min(140+d-10*legal,10*legal-20+s))
    for(const scene of stages)for(const t of [0,.5,1]){
      const f=frameAt(scene,t)
      expect(schedule(f.model)).toContain(f.r.actualP)
    }
  }
})
test('all eight topic sequences have coherent finite frames and never mutate a save',()=>{
  for(const mode of topics)for(const law of mode==='welfare'?['tax','subsidy','ceiling','floor','quota']:[initial(mode).law])
  for(const n of [-20,0,20])for(const amt of [0,4]){
    const a={...initial(mode),d:n,s:-n,law,unit:amt,p:amt?4:12,cap:amt?100:1,first:amt?4:12,second:12,comparison:'steepD'}
    const snap=structuredClone(a)
    const stages=sequence(a)
    for(const scene of stages)for(const t of [0,.25,.5,.75,1]){
      const f=frameAt(scene,t),r=f.r
      for(const lang of [0,1])expect(subtitle(f,(...x:string[])=>x[lang])).not.toMatch(/undefined|NaN|Infinity/)
      if('pb'in r)expect(r.total).toBeCloseTo(r.cs+r.psGain+r.gov,6)
    }
    expect(a).toEqual(snap)
  }
})

test('opposite shifts leave equilibrium quantity fixed even on half a shift tick',()=>{
  for(const d of [1,3,9,20,-1,-3,-9,-20]){
    const step=sequence({...initial(),d,s:-d},'shifts')[1]
    for(const t of [.025,.25,.5,.75,.975]){
      const {r,model}=frameAt(step,t)
      expect(model.d+model.s).toBe(0)
      expect(r.eqQ).toBe(60)
      expect(r.actualP).toBe(8)
    }
  }
})

test('inspecting trade at a quoted price does not imply a move there from the initial equilibrium',()=>{
  const a={...initial(),d:20,p:7}
  const ids=(p:number,key:string)=>sequence({...a,p},key).map((s:{id:string})=>s.id)
  expect(ids(7,'trade')).toEqual(['quoted','gap','rationed','rise','cleared'])
  expect(ids(7,'pressure')).toEqual(['quoted','gap','rise','cleared'])
  expect(ids(9,'trade')).toEqual(['original','shift','oldGap','rise','cleared'])
  expect(ids(7,'oldGap')).toEqual(ids(9,'trade'))
  const step=sequence({...a,d:1},'oldGap')[3]
  expect(explanation(frameAt(step,.2),(zh:string)=>zh)).not.toMatch(/由 8 元升至 8 元/)
})

test('zero wedges have no incidence shares and rounded dollar labels put the sign before the currency',()=>{
  const lang=(z:string,e:string)=>e
  for(const law of ['subsidy','tax']){
    const path=sequence({...initial(law),law,unit:0})
    expect(path.map((s:{id:string})=>s.id)).not.toContain('instrument')
    const shot=frameAt(path.find((s:{id:string})=>s.id==='pay'),1)
    expect(subtitle(shot,lang)).toContain(law==='subsidy'?'Gain':'Tax')
    expect(explanation(shot,lang)).toContain('shares do not apply')
  }
  const welfare=sequence({...initial('welfare'),law:'tax',comparison:'steepD',d:1,unit:2},'psGain')
  expect(subtitle(frameAt(welfare[0],1),lang)).toContain('≈$')
  for(const step of welfare)expect(subtitle(frameAt(step,1),lang)).not.toMatch(/\$≈|= ≈/)
})

