import { expect, test } from 'vitest'
// @ts-expect-error Same dependency-free ES modules as the lesson.
import * as m from './model.js'
// @ts-expect-error Same dependency-free ES modules as the lesson.
import * as p from './policy.js'
const arc=(first:number,second:number,side='d',d=0,s=0)=>p.arc({first,second,side,d,s})
const scenario=(law:string,patch:Record<string,unknown>={})=>p.allocation({...m.initial(law),...patch})

test('arc elasticity and revenue use the demand schedule rather than rationed sales',()=>{
  for(const [a,b,k,tr0,tr1] of [[4,6,'inelastic',400,480],[6,8,'unitary',480,480],[8,10,'elastic',480,400]] as const){
    const r=arc(a,b)
    expect(r).toMatchObject({kind:k,A:{tr:tr0},B:{tr:tr1}})
    expect(arc(b,a).e).toEqual(r.e)
    expect(arc(b,a).deltaTR).toEqual(-r.deltaTR||0)
  }
  expect(arc(8,10).e).toBeCloseTo(1.8)
  expect(arc(8,10,'s')).toMatchObject({A:{tr:null},B:{tr:null},deltaTR:null})
  expect(arc(4,6,'s',0,20).kind).toBe('unitary')
})
test('coincident prices are undefined even at a zero quantity',()=>{
  for(const z of [arc(8,8),arc(4,4,'s',0,-20),arc(12,12,'d',-20)]){
    expect(z.e).toBeNull()
    expect(z.kind).toBe('undefined')
    expect(z.valid).toBe(false)
  }
})
test('a rounded coefficient must not drive the classification',()=>{
  const z=arc(6,8.05)
  expect(p.concise(z.e)).toBe('1.01')
  expect(z.kind).toBe('elastic')
  const s=arc(4,4.05,'s',0,20)
  expect(s.kind).toBe('unitary')
})
test('a $2 charge and a $2 payment have opposite wedges but the same efficiency loss',()=>{
  expect(scenario('tax')).toMatchObject({q:50,pb:9,ps:7,gov:100,cs:125,psGain:125,total:350,loss:10})
  expect(scenario('subsidy')).toMatchObject({q:70,pb:7,ps:9,gov:-140,cs:245,psGain:245,total:350,loss:10})
})
test('less elastic side takes the larger share at a common equilibrium',()=>{
  for(const law of ['tax','subsidy']){
    expect(scenario(law,{comparison:'steepD'})).toMatchObject({p0:8,q0:60,buyer:1.5,seller:.5})
    expect(scenario(law,{comparison:'steepS'})).toMatchObject({p0:8,q0:60,buyer:.5,seller:1.5})
    const r=scenario(law,{unit:0})
    expect(r).toMatchObject({q:60,cs:180,psGain:180,gov:0,benchmark:360,total:360,loss:0})
  }
})
test('quota rent accrues to producers only once, and vanishes when the quota does not bind',()=>{
  expect(scenario('quota')).toMatchObject({q:40,pb:10,ps:10,mc:6,rent:160,gov:0,cs:80,psGain:240,total:320,loss:40})
  expect(scenario('quota',{cap:60})).toMatchObject({q:60,status:'edge',rent:0,loss:0})
  expect(scenario('quota',{cap:70})).toMatchObject({q:60,status:'slack',rent:0,loss:0})
})
test('efficient rationing under binding and non-binding price controls',()=>{
  expect(scenario('ceiling',{p:7})).toMatchObject({q:50,pb:7,cs:225,psGain:125,gov:0,total:350,loss:10})
  expect(scenario('floor',{p:11})).toMatchObject({q:30,cs:45,psGain:225,total:270,loss:90})
  for(const [law,price] of [['floor',6],['ceiling',10],['floor',8],['ceiling',8]] as const)
    expect(scenario(law,{p:price})).toMatchObject({q:60,pb:8,ps:8,loss:0,total:360})
  for(const r of [scenario('floor',{p:12,d:-20}),scenario('ceiling',{p:4,s:-20})])
    expect(r).toMatchObject({q:0,cs:0,psGain:0,total:0})
})
test('social surplus equals total benefit minus total cost across shocks, wedges and limits',()=>{
  let n=0
  for(const d of [-20,-1,0,1,20])for(const s of [-20,-1,0,1,20]){
    for(const law of p.laws)for(const comparison of (p.isWedge(law)?p.comparisons:['equal'])){
      const r=p.rangeFor(law)
      for(const x of [r.min,r.max,p.snap(r,(r.min+r.max)/2)]){
        const z=scenario(law,{d,s,comparison,[r.key]:x})
        expect(z.cs+z.psGain+z.gov).toBeCloseTo(z.total,7)
        expect(z.total).toBeCloseTo((z.mb0+z.mb-z.mc0-z.mc)*z.q/2,7)
        expect(z.total+z.loss).toBeCloseTo(z.benchmark,7)
        expect(z.loss).toBeGreaterThanOrEqual(0)
        if(z.wedge)expect(z.buyerSum+z.sellerSum).toBeCloseTo(Math.abs(z.gov),7)
        n++
      }
    }
  }
  expect(n).toBe(675)
})
test('all sixteen exercises preserve independent notes, inputs and scoring',()=>{
  let a=m.initial()
  for(const mode of p.topics){
    a.mode=mode
    if(p.laws.includes(mode))a.law=mode
    for(let id=0;id<=1;id++){
      const t=a.work[mode]
      const result=m.grade(mode,t)
      expect(t.id).toBe(id)
      Object.assign(t,{price:String(result.price),quantity:String(result.quantity),note:mode+id,checked:true})
      expect(m.grade(mode,t).correct).toBe(true)
      expect(m.inTask({...a,...m.exercise(mode,id)},t)).toBe(true)
      a=m.switchQuestion(a)
    }
  }
  const reload=m.validate(a)
  for(const mode of p.topics){
    expect(reload.work[mode].note).toBe(mode+'0')
    expect(reload.other[mode].note).toBe(mode+'1')
  }
})
test('legacy economics files migrate their six answers and cannot bring in a foreign file',()=>{
  const pack=(id:number)=>Object.fromEntries(m.modes.map((k:string)=>[k,{...m.empty(id),note:k+id}]))
  const legacy={kind:'school-market-1',p:7.75,d:3,s:-5,mode:'floor',work:pack(0),other:pack(1)}
  const z=m.validate(legacy)
  expect(z).toMatchObject({kind:'school-market-2',p:7.75,d:3,s:-5,law:'floor',mode:'floor'})
  expect(z.work.market.note).toBe('market0')
  expect(z.other.floor.note).toBe('floor1')
  expect(m.validate(z)).toEqual(z)
  for(const bad of [{done:[],draft:{}},{...legacy,mode:'welfare'},{...legacy,work:{}},{...legacy,s:24}])
    expect(m.validate(bad)).toBeNull()
})
test('reject mismatched policies, out-of-scope controls, forged answers and malformed values',()=>{
  const a=m.initial('tax')
  for(const patch of [{law:'subsidy'},{comparison:'unknown'},{first:3.95},{second:10.12},{cap:.5},
    {unit:0.3},{cap:100.5},{unit:4.2},{unit:'2'},{measure:'p'},{side:'p'},{cs:999},{kind:'school-market-1'}])
    expect(m.validate({...a,...patch})).toBeNull()
  expect(m.validate({...a,work:{...a.work,tax:{...a.work.tax,correct:true}}})).toBeNull()
})
