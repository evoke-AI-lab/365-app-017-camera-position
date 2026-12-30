import { expect, test, vi } from 'vitest'
// @ts-expect-error The ES module is shared with the browser.
import { initial, validate } from './model.js'
// @ts-expect-error The ES module is shared with the browser.
import { allocation, arc } from './policy.js'
// @ts-expect-error The ES module is shared with the browser.
import { selection, effects, measured, displayMeasure, linked, percent } from './evidence.js'
// @ts-expect-error The ES module is shared with the browser.
import { picture, highlight, traceHit } from './trace-graph.js'
// @ts-expect-error The ES module is shared with the browser.
import { geometry, graph } from './chart.js'
// @ts-expect-error The ES module is shared with the browser.
import { axes, extraGraph } from './extra-graph.js'
// @ts-expect-error The ES module is shared with the browser.
import { traceLabel, part } from './trace-copy.js'

vi.mock('../shared/ui.js',()=>({tx:(zh:string)=>zh,esc:String}))
vi.mock('../shared/art.js',()=>({line:()=>{},box:()=>{},shape:()=>{},text:()=>{},dot:()=>{}}))
const pen=new Proxy({}, {get:()=>()=>{}})
const cells=(state:object,key:string)=>[...selection(state,key).cells].sort()

test('a single table reading never changes the model, the selected price or the saved answer',()=>{
  const a=initial(),copy=structuredClone(a)
  const observed=selection(a,'qd@4')
  expect(observed).toMatchObject({p:4,qd:100,qs:20})
  expect(cells(a,'qd@4')).toEqual(['p@4','qd@4'])
  expect(cells(a,'gap')).toEqual(['p@7','qd@7','qs@7'])
  expect(cells(a,'trade')).toEqual(['p@7','qs@7'])
  expect(cells(a,'moveD')).toEqual(['p@7','p@8','qd@7','qd@8'])
  expect(linked(selection(a,'curveD'),'qd@4')).toBe(true)
  expect(linked(selection(a,'curveD'),'qs@4')).toBe(false)
  expect(validate(a)).toEqual(copy)
})

test('the gap after an increase in demand refers to the original price, even at a different quote',()=>{
  const a={...initial(),d:20,p:7}
  expect(cells(a,'shiftD')).toEqual(['p@8','qd@8'])
  expect(cells(a,'oldGap')).toEqual(['p@8','qd@8','qs@8'])
  expect(selection(a,'oldGap')).toMatchObject({p:8,qd:80,qs:60})
  expect(cells(a,'oldMoveS')).toEqual(['p@8','p@9','qs@8','qs@9'])
  expect(cells(a,'newEq')).toEqual(['p@8','p@9','qd@9','qs@9'])
  expect(selection(a,'gap')).toMatchObject({p:7,qd:90,qs:50})
})

test('a non-binding legal limit is distinguished from actual trade at equilibrium',()=>{
  for(const [mode,p] of [['ceiling',10],['floor',6]] as const){
    const a={...initial(mode),p}
    expect(selection(a,'limit').p).toBe(p)
    expect(selection(a,'quote').qd).not.toBe(selection(a,'quote').qs)
    expect(cells(a,'trade')).toEqual(['p@8','qd@8','qs@8'])
    expect(selection(a,'trade')).toMatchObject({p:8,qd:60,qs:60})
    expect(selection(a,'trade').z.trade).toBe(60)
  }
  expect(cells(initial('floor'),'trade')).toEqual(['p@10','qd@10'])
})

test('price and quantity effects value disjoint rectangles and sum to the signed change in TR',()=>{
  const a=initial('elasticity')
  expect(effects(arc(a))).toEqual({sold:40,price:8,priceEffect:80,quantityEffect:-160})
  expect(cells(a,'priceEffect')).toEqual(['price@0','price@1','qty@1','tr@0','tr@1'])
  expect(cells(a,'quantityEffect')).toEqual(['price@0','qty@0','qty@1','tr@0','tr@1'])
  for(const [first,second] of [[10,8],[6,8],[8,6],[4,4],[4,12],[7.25,7.3]]){
    const r=arc({...a,first,second}),fx=effects(r)
    expect(fx.priceEffect+fx.quantityEffect).toBeCloseTo(r.deltaTR,9)
  }
  expect(effects(arc({...a,side:'s'}))).toBeNull()
  expect(selection({...a,side:'s'},'arc').cells.has('tr@1')).toBe(false)
})

test('near-equal percentage changes remain distinguishable, exact TR preserves fractional cents',()=>{
  const a={...initial('elasticity'),d:-18,first:6.05,second:6.1}
  const r=arc(a)
  expect(r.kind).toBe('inelastic')
  expect(r.A.tr).toBe(372.075)
  expect(r.deltaTR).toBe(.025)
  expect(percent(r,Math.abs(r.pctQ))).toBe('≈0.816%')
  expect(percent(r,r.pctP)).toBe('≈0.823%')
  expect(traceLabel(a,selection(a,'arc'))).toContain('0.816% <')
  expect(traceLabel(a,selection(a,'revenue'))).toContain('+0.025')
  const same={...a,first:a.second}
  expect(traceLabel(same,selection(same,'arc'))).toContain('未能計算')
})

test('relative elasticity changes tax incidence without changing the initial equilibrium',()=>{
  for(const mode of ['tax','subsidy']){
    const a={...initial(mode),comparison:'steepD'}
    expect(cells(a,'buyer')).toEqual(['pb@0','pb@1','q@1'])
    expect(cells(a,'seller')).toEqual(['ps@0','ps@1','q@1'])
    expect(cells(a,'gov')).toEqual(['gov@1','pb@1','ps@1','q@1'])
    expect(selection(a,'buyer').r).toMatchObject({p0:8,q0:60,buyer:1.5,seller:.5})
    expect(traceLabel(a,selection(a,'allocation'))).toContain('75%')
    const zero={...a,unit:0}
    expect(traceLabel(zero,selection(zero,'supply'))).toContain('不變')
  }
})

test('original, current and changed consumer surplus use three distinct pieces of evidence',()=>{
  const a=initial('welfare')
  const before=selection(a,'cs0')
  const visible={...a,measure:displayMeasure(a,before)}
  expect(a.measure).toBe('total')
  expect(visible.measure).toBe('cs')
  expect(cells(a,'cs0')).toEqual(['cs@0'])
  expect(cells(a,'cs')).toEqual(['cs@1'])
  expect(cells(visible,'delta')).toEqual(['cs@0','cs@1'])
  expect(measured(before.r,'cs',true)).toBe(180)
  expect(measured(before.r,'cs')).toBe(125)
  expect(picture(a,before,'')).toBe('cs0')
  expect(picture(visible,selection(visible,'delta'),'')).toBe('difference')
  expect(traceLabel(visible,selection(visible,'delta'))).toContain('ΔCS · 180 → 125 (-55)')
})

test('producer quota rent is not government revenue and a demand shift resets the welfare benchmark',()=>{
  const a={...initial('welfare'),law:'quota'}
  expect(cells(a,'rent')).toEqual(['gov@1','psGain@1'])
  expect(allocation(a)).toMatchObject({rent:160,gov:0,loss:40,psGain:240})
  const high=selection({...a,d:20},'loss')
  expect(high.r).toMatchObject({q0:70,q:40,mb:12,mc:6,loss:90})
  expect([...high.cells].sort()).toEqual(['loss@1','total@0','total@1'])
})

test('decimal points do not split a bilingual sentence into extra keyboard stops',()=>{
  expect(part('gap','P = $7.75. Qd = 62.5.').match(/role="button"/g)).toHaveLength(2)
  expect(part('trade','交易量為 50 個。價格有上升壓力。').match(/tabindex="0"/g)).toHaveLength(2)
})

for(const [w,h] of [[282,131],[290,131],[298,146],[346,220],[490,280]]){
  test(`${w}×${h} market separates endpoints, shift arrows and movements along curves`,()=>{
    const a=initial(),g=geometry(w,h,a)
    const at=(q:number,p:number)=>traceHit(g,a,g.x(q),g.y(p))
    expect(at(60,8)).toBe('eq')
    expect(at(70,7)).toBe('qd')
    expect(at(50,7)).toBe('qs')
    expect(at(60,7)).toBe('gap')
    const drawn=graph(pen,w,h,a)
    expect(traceHit(drawn,a,drawn.x(60),drawn.gapY)).toBe('gap')
    expect(at(65,7.5)).toBe('moveD')
    expect(at(55,7.5)).toBe('moveS')
    for(const [key,q,p] of [['moveD',65,7.5],['moveS',55,7.5],['oldGap',70,8],['shiftD',70,8],['oldMoveS',65,8.5]] as const){
      const state=key.startsWith('move')?a:{...a,d:20}
      const t=selection(state,key),fig=graph(pen,w,h,state,'',t)
      highlight(pen,fig,state,t)
      expect(traceHit(fig,state,fig.x(q),fig.y(p),key)).toBe(key)
    }
  })

  test(`${w}×${h} visible welfare areas take precedence over hidden losses or limits`,()=>{
    for(const [law,p,mode] of [['quota',7,'total0'],['quota',7,'cs0'],['ceiling',10,'total'],['floor',6,'total']] as const){
      const a={...initial('welfare'),law,p,cap:1},g=extraGraph(pen,w,h,a,mode)
      for(const [label,u,v] of g.marks){
        if(!['CS','PS'].includes(label))continue
        expect(traceHit(g,a,u,v,mode)).toBe((label==='CS'?'cs':'psGain')+(mode.endsWith('0')?'0':''))
      }
    }
    for(const mode of ['tax','subsidy']){
      const a={...initial(mode),unit:4},g=extraGraph(pen,w,h,a,'ps')
      for(const [label,u,v,,col] of g.marks)if(label==='S')expect(traceHit(g,a,u,v,'ps')).toBe(col==='#965715'?'seller':'ps')
    }
  })
}

test('overlapping subsidy regions can be inspected separately, including the efficiency loss',()=>{
  const a={...initial('welfare'),law:'subsidy'}
  const g={...axes(490,280),law:allocation(a),marks:[]}
  const at=(q:number,p:number,k:string)=>traceHit(g,a,g.x(q),g.y(p),k)
  expect(at(67,8,'total')).toBe('loss')
  expect(at(28,8,'total')).toBe('gov')
  expect(at(28,8,'gov')).toBe('cs')
  expect(at(28,8,'cs')).toBe('psGain')
  expect(at(28,8,'psGain')).toBe('gov')
})

test('a historical statement labels the matching axes without changing the active price',()=>{
  const a={...initial(),d:20}
  for(const [k,pp,qq] of [['oldGap',[8],[60,80]],['oldMoveS',[8,9],[60,70]],['qd@4',[4],[120]]] as const){
    const g=graph(pen,282,131,a,'',selection(a,k))
    expect(g.prices.map(({v}:{v:number})=>v).sort()).toEqual(pp)
    expect(g.quantities.map(({v}:{v:number})=>v).sort((x:number,y:number)=>x-y)).toEqual(qq)
    for(const mark of g.quantities)expect(traceHit(g,a,mark.at,g.b+19,k)).toBe(mark.target)
    expect(a.p).toBe(7)
  }
})

test('a control with no transactions has no actual price, even at its graph endpoint',()=>{
  for(const [law,p,d,s] of [['ceiling',4,0,-20],['floor',12,-20,0]] as const){
    const a={...initial('welfare'),law,p,d,s}
    const g=extraGraph(pen,346,220,a,'total')
    expect(traceHit(g,a,g.x(0),g.y(p))).toBe('limit')
    for(const key of ['limit','pb','ps'])expect(traceLabel(a,selection(a,key))).toContain('沒有成交')
  }
})

test('equal prices still give two valid revenue readings and zero change in TR',()=>{
  const a={...initial('elasticity'),first:4,second:4}
  expect(traceLabel(a,selection(a,'revenue'))).toBe('TR A = TR B = 400 · ΔTR = 0')
  expect(cells(a,'revenue')).toContain('tr@1')
})
