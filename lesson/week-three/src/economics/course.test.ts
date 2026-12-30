import {expect,test} from 'vitest'
// @ts-expect-error Native JavaScript modules reused in the offline lesson.
import {catalog,findUnit,units,openStudy,readBook,travel,revise,core,entry} from './book.js'
// @ts-expect-error Native lesson calculations.
import {calculate,cell,marks,lessonsSequence,lessonFrame,preset} from './lesson-tools.js'
// @ts-expect-error Native lesson calculations.
import {extremum} from './extremes.js'
// @ts-expect-error Native lesson calculations.
import {compareElasticities} from './factors.js'
// @ts-expect-error Native lesson calculations.
import {economy} from './aggregate.js'
// @ts-expect-error Native lesson calculations.
import {credit} from './banking.js'
// @ts-expect-error Native lesson calculations.
import {smallEconomy,advantage} from './trade.js'
// @ts-expect-error Native lesson calculations.
import {frontier} from './development.js'

type Values=Record<string,number>
type Ref={refs:string}
type Arc={p1:number,p2:number,q1:number,q2:number,e:number}
function lesson(id:string,params:Values={},en=false){
  const u=findUnit(id)
  return calculate(u,{...preset(u),...params},en)
}

test('all A–J topics and both electives have a complete three-view case and a checkable bilingual question',()=>{
  expect(new Set(catalog.map((v:{id:string})=>v.id)).size).toBe(catalog.length)
  expect(new Set(units.map((v:{chapter:string})=>v.chapter))).toEqual(new Set('ABCDEFGHIJXY'))
  for(const u of units){
    const p=preset(u)
    const a=calculate(u,p)
    for(const en of [false,true]){
      const d=calculate(u,p,en),f=d.figure,q=d.question
      expect(q.answer,u.id).toBe(a.question.answer)
      expect(marks(q,q.options?String(q.answer):q.answer.toFixed(2)),u.id).toBe(true)
      const refs=f.kind==='plot'?[...f.lines,...f.points,...f.areas].map((o:Ref)=>o.refs):f.values.map((v:string[])=>v[2])
      const numbers=new Set(refs.flatMap((ref:string)=>Array.from(d.lookup(ref))))
      const cited=new Set(d.claims.flatMap((o:Ref)=>Array.from(d.lookup(o.refs))))
      for(const [i,r] of d.rows.entries()){
        expect(r.length,u.id).toBe(d.head.length)
        for(let j=0;j<r.length-1;j++){
          expect(numbers.has(cell(i,j)),u.id).toBe(true)
          expect(cited.has(cell(i,j)),u.id).toBe(true)
        }
      }
      for(let focus=0;focus<d.claims.length;focus++){
        const scenes=lessonsSequence(u,p,d,focus)
        for(const scene of scenes)for(const t of [0,.5,1]){
          const shot=lessonFrame(u,scene,t,en)
          expect(shot.claims[scene.focus]?.text,u.id).toBeTruthy()
          expect(shot.claims[scene.focus].cells.size,u.id).toBeGreaterThan(0)
          expect(shot.claims[scene.focus].text,u.id).not.toMatch(/NaN|undefined|Infinity/)
        }
        expect(lessonFrame(u,scenes.at(-1),1,en).rows,u.id).toEqual(d.rows)
      }
      expect(p).toEqual(preset(u))
    }
  }
})

test('switching between the market and any studies preserves each workbook entry and rejects invalid payloads',()=>{
  const old=openStudy('','market')
  expect(readBook(old)).toEqual(old)
  let saved={...old,d:17}
  for(const u of units){
    saved=travel(saved,u.id)
    const q=calculate(u,preset(u)).question
    saved=revise(saved,{reply:q.options?String(q.answer):q.answer.toFixed(2),checked:true,note:u.id})
  }
  const resumed=readBook(JSON.parse(JSON.stringify(saved)))
  expect(resumed).toEqual(saved)
  for(const u of units)expect(entry(travel(resumed,u.id)).note).toBe(u.id)
  expect(core(saved,'market').d).toBe(17)
  const active=travel(resumed,'extremes')
  const tamper=(patch:object)=>revise(active,patch)
  expect(readBook(tamper({note:'x'.repeat(221)}))).toBeNull()
  expect(readBook(tamper({params:{...entry(active).params,p1:3.9}}))).toBeNull()
  expect(readBook(tamper({params:{...entry(active).params,p1:6.1}}))).toBeNull()
  expect(readBook(tamper({checked:true,reply:'X'}))).toBeNull()
  expect(readBook({...active,book:{...active.book,active:'toString'}})).toBeNull()
  expect(readBook({...old,book:{active:'market',entries:{}}})).toBeNull()
  expect(readBook({...old,kind:'other-lesson'})).toBeNull()
})

test('the two limiting cases are correctly oriented, including coincident points',()=>{
  for(const side of [0,1])for(let shape=0;shape<=4;shape++){
    const a={side,shape,p1:6,p2:10,x1:40,x2:80}
    const r=extremum(a)
    if(shape===0){expect(r.e).toBe(0);expect(r.A.q).toBe(r.B.q)}
    if(shape===1)expect(r.e).toBeLessThan(1)
    if(shape===2)expect(r.e).toBeCloseTo(1)
    if(shape===3)expect(r.e).toBeGreaterThan(1)
    if(shape===4){expect(r.e).toBe(Infinity);expect(r.A.p).toBe(r.B.p)}
    expect(extremum({...a,p2:6,x2:40}).e).toBeNull()
  }
})
test('the two arcs use midpoint percentages with the same side and the named factor',()=>{
  for(const side of [0,1])for(let k=0;k<(side?6:7);k++)for(let target=8.5;target<=11.5;target+=.25){
    const {A,B}=compareElasticities({side,dFactor:k,sFactor:k,target})
    for(const {p1,p2,q1,q2,e} of [A,B] as Arc[]){
      expect(e).toBeCloseTo(Math.abs((q2-q1)*(p2+p1)/((q2+q1)*(p2-p1))),8)
    }
    expect(A.e).toBeLessThan(B.e)
    if(!side&&k===6)expect(A.p1).toBeLessThan(B.p1)
    else expect([A.p1,A.p2]).toEqual([B.p1,B.p2])
  }
})
test('the less elastic side receives the entire wedge at the limit, without inferring welfare',()=>{
  for(const law of [0,1])for(const edge of [0,1,2,3])for(let z=0;z<=4;z+=.25){
    const {rows:r}=lesson('incidence',{law,edge,z})
    const wedge=z*(law?-1:1)
    expect(r[0][2]-r[1][2]).toBeCloseTo(wedge)
    expect(r[2][2]).toBeCloseTo(60-(edge%2?10*wedge:0))
    expect(r[3][2]+r[4][2]).toBeCloseTo(z)
    expect(r[3][2]).toBe(edge===0||edge===3?z:0)
  }
})
test('external costs and benefits are corrected only by an equal intervention',()=>{
  for(const benefit of [0,1])for(let spill=0;spill<=8;spill++)for(let rate=0;rate<=8;rate++){
    const {rows:r}=lesson('external',{benefit,spill,rate})
    expect(r[1][2]).toBe(r[2][2])
    expect(r[3][1]).toBeCloseTo(Math.abs(r[0][1]-r[0][2])*Math.abs(r[1][1]-r[2][1])/2)
    expect(r[3][1]===0).toBe(rate===spill)
  }
})
test('monopoly sets MR equal to MC and reads price from demand',()=>{
  for(let a=16;a<=26;a+=2)for(let mc=2;mc<=12;mc++){
    const {rows:r}=lesson('monopoly',{a,mc})
    expect(a-r[0][2]).toBe(mc)
    expect(a-r[0][2]/2).toBe(r[1][2])
    expect(r[2][2]+r[3][2]+r[4][2]).toBe(r[2][1])
  }
})
test('unexpected inflation and money growth use distinct rate and index calculations',()=>{
  const r=lesson('fisher',{r:3,expected:2,actual:7}).rows
  expect(r[1][2]).toBe(5)
  expect(r[2][2]).toBe(-2)
  expect(r[3][2]).toBeCloseTo(10000/107)
  for(const y of [-20,0,10,40]){
    const rows=lesson('quantity',{m:20,y}).rows
    expect(rows[0][2]*rows[1][2]).toBeCloseTo(rows[4][2]*rows[2][2]/100)
  }
  expect(lesson('fiscal',{type:4,size:10}).rows.map((r:number[])=>r[2])).toEqual([40,40,44,102,102])
})
test('AD–AS prices and output remain at the intersection throughout the adjustment',()=>{
  for(let shock=0;shock<8;shock++)for(const intensity of [0,.05,.51,1])for(const progress of [0,.333,1]){
    const frame=economy({shock,ad:16,cost:20,capacity:-20,scale:14,intensity,progress})
    expect(frame.p+frame.y).toBeCloseTo(200+frame.d,6)
    expect(frame.p-frame.y).toBeCloseTo(frame.intercept,6)
    if(progress===1)expect(frame.gap).toBe(0)
  }
  expect(lesson('adslope',{channel:1,p:80}).claims[0].text).toContain('利率趨跌')
  expect(lesson('adas',{shock:1,horizon:0}).claims[2].text).toContain('供過於求')
  expect(lesson('adas',{shock:4,horizon:0}).claims[2].text).toContain('相同')
})
test('public cash is not counted twice and deposit creation is reversible',()=>{
  for(const source of [0,1,2,3]){
    const a=credit({source,n:100,required:20,extra:5})
    expect(a.actual.deposits).toBe(a.flow*4)
    expect(a.actual.money).toBe(a.actual.deposits+a.cash)
    expect(a.limit.money).toBe(a.flow*5+a.cash)
    expect(a.actual.loans+a.flow).toBe(a.actual.deposits)
  }
  const rows=lesson('aggregates',{type:0,n:10}).rows
  expect(rows.slice(0,3).every((r:number[])=>r[1]===r[2])).toBe(true)
  expect(rows.slice(3).map((r:number[])=>r[2])).toEqual([10,50])
})
test('small economy limits, trade gains and current-account conventions are coherent',()=>{
  for(let type=0;type<4;type++)for(const quota of [0,10,35,65])for(const tariff of [0,2,8]){
    const r=smallEconomy({type,world:6,tariff,quota})
    expect(r.p).toBeLessThanOrEqual(10)
    expect(r.m).toBe(r.qd-r.qs)
    expect(r.rent+r.gov).toBe((r.p-6)*r.m)
    if(type===1)expect(r.m).toBe(Math.min(40,quota))
  }
  for(let caseId=0;caseId<4;caseId++)for(let ratio=.5;ratio<=3.5;ratio+=.25){
    const r=advantage({caseId,ratio,qty:4})
    expect(r.sell?r.y1:r.y2).toBeGreaterThanOrEqual(4*ratio)
    expect(r.A+r.B).toBeCloseTo(Math.abs(r.a-r.b)*4)
  }
  expect(lesson('hkcurrent',{year:0}).rows.at(-1)[2]).toBeCloseTo(418.6)
  expect(lesson('hkcurrent',{year:1}).rows.at(-1)[2]).toBeCloseTo(406.6)
  expect(lesson('balances',{type:1,n:30,ca:20}).rows.map((r:number[])=>r[1])).toEqual([20,0,-30,-10,10])
  expect(lesson('lers',{caseId:0,usd:10}).rows.map((r:number[])=>r[1])).toEqual([10,78,0,78])
})
test('trade line maximises value and measures the vertical gain at the same consumption of X',()=>{
  for(let technology=0;technology<3;technology++)for(let terms=.5;terms<=3;terms+=.25)for(let share=0;share<=100;share+=5){
    const r=frontier({technology,terms,share})
    expect(r.frontier.every(([x,y]:number[])=>terms*x+y<=r.max)).toBe(true)
    expect(r.gain).toBeGreaterThanOrEqual(0)
    expect(r.d-r.autarky).toBeCloseTo(r.gain)
    expect(r.c*terms+r.d).toBeCloseTo(r.x*terms+r.y)
  }
  expect(lesson('hdi',{other:0}).rows.at(-1).slice(1)).toEqual([48994,'0.930',85])
  expect(lesson('hdi',{other:1}).rows.at(-1).slice(1)).toEqual([65266,'0.963',81.7])
})

