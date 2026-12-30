// A selection describes evidence in the current model. It is deliberately
// separate from both the editable project and the teacher response.
import { amounts, outcome } from './model.js'
import { advanced, allocation, arc, clean } from './policy.js'

export const measures=['cs','psGain','gov','total','loss']
export function effects(r) {
  if(!r.demand)return null
  const {A,B}=r
  const sold=Math.min(A.q,B.q),price=Math.min(A.p,B.p)
  return {sold,price,priceEffect:clean(sold*r.dp),quantityEffect:clean(price*r.dq)}
}
export function measured(r,k,before=false){
  return before?({cs:r.cs0,psGain:r.ps0,total:r.benchmark,gov:0,loss:0})[k]:r[k]
}
export function selection(a,key) {
  if(!key)return null
  // Table addresses identify quantities, never a rendered row index.
  const cells=new Set(),aliases=new Set([key])
  const add=(price,...fields)=>fields.forEach(k=>cells.add(k+'@'+price))
  const advance=(field,...indexes)=>indexes.forEach(j=>cells.add(field+'@'+j))
  const out={key,cells,aliases,kind:'market'}
  if(!advanced(a.mode)){
    const z=outcome(a)
    const [k,sample]=key.split('@')
    const index=sample!==undefined?+sample:a.p
    const p=k.startsWith('old')?8:k==='trade'?z.actualP:k==='eq'?z.eqP:index
    const {qd,qs}=amounts(a,p)
    const both=v=>add(v,'p','qd','qs')
    Object.assign(out,{k,p,z,qd,qs})
    if(['qd','qs'].includes(k)){
      add(p,'p',k)
      if(p===a.p)aliases.add(k)
      else if(p===z.eqP)aliases.add('eq')
      else if(p===8)aliases.add('oldGap')
    }else if(k==='price'||k==='limit'){
      add(p,'p');add(z.eqP,'p')
    }else if(k==='trade'){
      add(p,'p')
      if(qd<=qs)add(p,'qd')
      if(qs<=qd)add(p,'qs')
      if(z.status==='slack')aliases.add('eq')
    }else if(k==='pressure'||k==='oldPressure'){
      both(p);add(z.eqP,'p')
    }else if(k==='shiftD'||k==='shiftS'||k==='shifts'){
      for(const field of ['d','s'])if(k==='shifts'?a[field]:k==='shift'+field.toUpperCase())add(8,'p','q'+field)
    }else if(k==='oldMove'||k==='move'||/^(oldMove|move)[DS]$/.test(k)){
      const fields=k.endsWith('D')?['qd']:k.endsWith('S')?['qs']:['qd','qs']
      add(p,'p',...fields);add(z.eqP,'p',...fields)
    }else if(k==='newEq'){
      add(8,'p');both(z.eqP)
    }else if(k==='curveD'||k==='curveS'){
      cells.add(k==='curveD'?'qd@*':'qs@*')
      aliases.add(k==='curveD'?'qd':'qs')
    }else both(p)
    return out
  }
  if(a.mode==='elasticity'){
    const r=arc(a)
    const k=key
    if(['a','b','trA','trB','qtyA','qtyB'].includes(k)){
      const j=k==='a'||k.endsWith('A')?0:1
      advance('price',j);advance('qty',j)
      if(k.startsWith('tr')&&r.demand)advance('tr',j)
      aliases.add(j?'b':'a')
    }else if(r.demand&&(k==='priceEffect'||k==='quantityEffect')){
      // A price effect values only units sold at both prices. The quantity
      // effect is valued at the lower price. The two strips never overlap.
      if(k==='priceEffect'){
        advance('price',0,1)
        advance('qty',r.A.q<=r.B.q?0:1)
      }else{
        advance('qty',0,1)
        advance('price',r.A.p<=r.B.p?0:1)
      }
      advance('tr',0,1)
    }else{
      if(k!=='qtyRate')advance('price',0,1)
      if(k!=='priceRate')advance('qty',0,1)
      if(['revenue','priceEffect','quantityEffect'].includes(k)&&r.demand)advance('tr',0,1)
    }
    return Object.assign(out,{kind:'arc',k,r})
  }
  const r=allocation(a)
  const w=a.mode==='welfare'
  const before=key.endsWith('0')&&key!=='noPolicy0'
  const k=before?key.slice(0,-1):key
  const col=before?0:1
  const both=(...keys)=>keys.forEach(n=>advance(n,0,1))
  const now=(...keys)=>keys.forEach(n=>advance(n,1))
  if(w){
    if(measures.includes(k)){
      advance(k,col)
      if(k==='total')for(const n of ['cs','psGain','gov'])advance(n,col)
      if(k==='loss'&&!before)both('total')
    }else if(k==='delta')both(a.measure)
    else if(k==='rent')now('psGain','gov')
    else if(k==='baseline')for(const n of ['cs','psGain','total'])advance(n,0)
    else if(k==='overlap')now('cs','psGain','gov')
    else if(k==='pb')now('cs')
    else if(k==='ps')now('psGain')
    else if(['efficiency','q','qChange','cap'].includes(k))both('total','loss')
    else if(k==='supply')now('psGain','gov')
    else now('cs','psGain','total')
  }else{
    if(['pb','ps','q','gov','rent'].includes(k)){
      advance(k,col)
      if(k==='gov'&&!before)now('pb','ps','q')
      if(k==='rent'&&!before)now('pb','q')
    }else if(k==='baseline')for(const n of ['pb','ps','q'])advance(n,0)
    else if(k==='buyer'||k==='seller'){
      both(k==='buyer'?'pb':'ps');now('q')
    }else if(k==='allocation')both('pb','ps')
    else if(k==='wedge')now('pb','ps')
    else if(k==='supply'||k==='outcome')both('pb','ps','q')
    else if(k==='cap')both('q')
    else if(k==='mc')now('q','rent')
    else if(k==='qChange')both('q')
    else now('pb','ps','q')
  }
  if(before)aliases.add('baseline')
  return Object.assign(out,{kind:w?'welfare':'policy',k,r,before})
}
export const linked=(s,address)=>!!s&&(s.cells.has(address)||s.cells.has(address.split('@')[0]+'@*'))
export function displayMeasure(a,s){
  if(a.mode!=='welfare'||s?.kind!=='welfare')return a.measure
  return measures.includes(s.k)?s.k:a.measure
}


// Do not show equal rounded percentage changes beside a strict inequality.
export function percent(r,n) {
  const close=r.kind!=='unitary'&&Math.round(Math.abs(r.pctQ)*100)===Math.round(Math.abs(r.pctP)*100)
  const scale=close?1000:100
  const v=Math.round((Math.abs(n)+1e-10)*scale)/scale
  return (Math.abs(v-Math.abs(n))>1e-7?'≈':'')+(n<0?'−':'')+v+'%'
}

