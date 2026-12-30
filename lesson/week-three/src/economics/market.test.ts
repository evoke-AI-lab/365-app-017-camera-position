import { expect,test } from 'vitest'
// @ts-expect-error The same ES module runs in the browser and in these tests.
import * as m from './model.js'

test('one point in the table, diagram and explanation has one result',()=>{
 const a=m.initial()
 expect(m.outcome(a)).toMatchObject({p:7,qd:70,qs:50,eqP:8,eqQ:60,actualP:7,trade:50,gap:20,sign:'shortage',status:'free'})
 expect(m.outcome({...a,p:8})).toMatchObject({sign:'balance',trade:60,gap:0})
 expect(m.outcome({...a,p:10})).toMatchObject({sign:'surplus',trade:40,gap:40})
})

test('a non-binding restriction has no market gap at the price actually paid',()=>{
 for(const [mode,bound,loose,sign] of [['ceiling',6,10,'shortage'],['floor',10,6,'surplus']] as const){
   const a=m.initial(mode)
   expect(m.outcome({...a,p:bound})).toMatchObject({status:'binding',sign,gap:40,trade:40,actualP:bound})
   expect(m.outcome({...a,p:loose})).toMatchObject({status:'slack',sign:'balance',gap:0,trade:60,actualP:8})
   expect(m.outcome({...a,p:8})).toMatchObject({status:'edge',sign:'balance',gap:0,trade:60,actualP:8})
 }
})

test('editing one quantity shifts every row equally while own-price movement leaves both schedules in place',()=>{
 const a=m.initial()
 const next=m.edit(a,'d',6,100)
 expect(next).toMatchObject({d:20,s:0,p:6})
 for(const p of [4,6.05,8,10,12]){
  expect(m.amounts(next,p).qd-m.amounts(a,p).qd).toBe(20)
  expect(m.amounts(next,p).qs).toBe(m.amounts(a,p).qs)
 }
 expect(m.outcome(next)).toMatchObject({eqP:9,eqQ:70})
 expect(m.outcome(m.edit(a,'s',6,20))).toMatchObject({eqP:9,eqQ:50})
 expect(m.edit(a,'s',6,61)).toBeNull()
 expect(m.edit(a,'d',6,79.5)).toBeNull()
})

test('every permitted shift intersects once and the selected and equilibrium prices remain visible',()=>{
 const a=m.initial()
 for(let d=-20;d<=20;d++)for(let s=-20;s<=20;s++){
   const current={...a,d,s,p:4+(d+20)/5}
   const {eqP,eqQ}=m.outcome(current)
   const q=m.amounts(current,eqP)
   const prices=m.schedule(current)
   if(q.qd!==eqQ||q.qs!==eqQ||prices.length!==5||new Set(prices).size!==5||
     !prices.includes(eqP)||!prices.includes(current.p)||prices.some((p:number,i:number)=>i>0&&p>=prices[i-1]))
      throw Error(JSON.stringify({current,eqP,prices,q}))
 }
})

test('checked predictions are calculated from the task, never a supplied verdict',()=>{
 for(const mode of m.modes)for(let id=0;id<2;id++){
  const a=m.initial(mode)
  const b=m.exercise(mode,id)
  const r=m.outcome({...a,...b})
  const expected=[r.eqP,r.eqQ]
  if(mode!=='market') expected.splice(0,2,r.actualP,r.trade)
  const t={id,price:String(expected[0]),quantity:String(expected[1]),note:'reason',checked:true}
  expect(m.grade(mode,t)).toMatchObject({correct:true})
  expect(m.grade(mode,{...t,price:'1'})).toMatchObject({correct:false})
  expect(m.validate({...a,work:{...a.work,[mode]:{...t,verdict:true}}})).toBeNull()
 }
})

test('new work is strict and remains isolated from previous activities',()=>{
 const start=m.initial()
 expect(m.validate(start)).toEqual(start)
 const copy=m.validate(start)
 copy.work.market.note='x'
 expect(start.work.market.note).toBe('')
 for(const bad of [null,{},[],{goal:{},draft:{}},{...start,p:6.01},{...start,p:12.05},{...start,d:-21},{...start,s:.5},
   {...start,mode:'other'},{...start,work:{}},{...start,topic:'foreign'}])expect(m.validate(bad)).toBeNull()
})

test('a shortage or surplus measures a gap, not the amount sold',()=>{
 const ceiling=m.outcome(m.initial('ceiling'))
 expect(ceiling).toMatchObject({p:6,trade:40,gap:40})
 for(const [mode,p,trade,gap,sign] of [['ceiling',7,50,20,'shortage'],['floor',11,30,60,'surplus']]){
  const a={...m.initial(mode),...m.exercise(mode,0)}
  expect(m.outcome(a)).toMatchObject({p,actualP:p,trade,gap,sign,status:'binding'})
 }
})

test('holding a ceiling fixed while supply rises can make the ceiling non-binding',()=>{
 const a={...m.initial('ceiling'),p:7.5}
 expect(m.outcome(a)).toMatchObject({status:'binding',eqP:8,trade:55,gap:10})
 expect(m.outcome({...a,s:10})).toMatchObject({status:'edge',trade:65,gap:0})
 expect(m.outcome({...a,s:20})).toMatchObject({status:'slack',actualP:7,trade:70,gap:0})
 expect(m.amounts({...a,s:20})).toEqual({qd:65,qs:75})
})

test('all permitted prices can be typed, looked up and edited including half-unit averages',()=>{
 for(let p20=80;p20<=240;p20++){
  const p=p20/20,a={...m.initial(),p}
  expect(m.priceOK(p)).toBe(true)
  expect(m.schedule(a)).toContain(p)
  for(const key of ['d','s']){
   const q=m.amounts(a)['q'+key]
   expect(m.edit(a,key,p,q-20)[key]).toBe(-20)
   expect(m.edit(a,key,p,q+20)[key]).toBe(20)
   expect(m.edit(a,key,p,q+.5)).toBeNull()
  }
 }
 for(const input of ['','1e2','1234','-1','NaN','3.123','0x11',' ,'])expect(m.answer(input)).toBeNull()
})

test('the edited price, original equilibrium price and new equilibrium price all stay in the schedule',()=>{
 const a={...m.initial(),p:7,d:20}
 expect(m.schedule(a)).toEqual([12,9,8,7,4])
 expect(m.schedule({...a,p:8.05,d:1,s:1})).toContain(8)
})

test('one retained prediction per question and policy, including an unfinished reason',()=>{
 let a=m.initial()
 const t={id:0,price:'9',quantity:'70',note:'More buyers',checked:true}
 a.work.market=t
 a=m.switchQuestion(a)
 expect(a.work.market.id).toBe(1)
 a.work.market.note='cost'
 a=m.switchQuestion(a)
 expect(a.work.market).toEqual(t)
 expect(a.other.market.note).toBe('cost')
 expect(a.work.ceiling).toEqual(m.empty())
 expect(m.validate(a)).toEqual(a)
 expect(m.validate({...a,other:{...a.other,market:t}})).toBeNull()
 for(const patch of [{price:'a'},{quantity:''},{note:'  '},{note:'v'.repeat(221)}]){
  expect(m.validate({...a,work:{...a.work,market:{...t,...patch}}})).toBeNull()
 }
})

test('a simultaneous increase in both schedules need not change equilibrium price',()=>{
 const a={...m.initial(),p:8,d:20,s:20}
 expect(m.outcome(a)).toMatchObject({eqP:8,eqQ:80,trade:80,gap:0})
 expect(m.outcome({...a,d:-20,s:20})).toMatchObject({eqP:6,eqQ:60,trade:40,gap:40})
})

