// One competitive market. Prices are HKD per bun. Quantities are daily
// averages, so a half-unit is meaningful. All calculations use exact
// twentieth-dollar price ticks and half-unit quantities.
import { exact, integer } from '../../../work.mjs'
import { topics, laws, comparisons, advanced, advancedExercise, advancedSolution } from './policy.js'
export const modes=['market','ceiling','floor']
export const baseline={p:8,d:0,s:0}
export const empty=(id=0)=>({id,price:'',quantity:'',note:'',checked:false})
export function initial(mode='market') {
  return {kind:'school-market-2',mode,p:mode==='floor'?10:mode==='ceiling'?6:7,d:0,s:0,
    law:laws.includes(mode)?mode:'tax',unit:2,cap:40,comparison:'equal',measure:'total',side:'d',first:8,second:10,
    work:Object.fromEntries(topics.map(m=>[m,empty()])),
    other:Object.fromEntries(topics.map(m=>[m,empty(1)]))}
}
export function switchQuestion(a) {
  const {mode,work,other}=a
  return {...a,work:{...work,[mode]:other[mode]},other:{...other,[mode]:work[mode]}}
}
export const priceOK=p=>Number.isFinite(p)&&p>=4&&p<=12&&Math.round(p*20)/20===p
export const shiftOK=n=>integer(n,-20,20)
export const nearest=p=>Math.max(4,Math.min(12,Math.round(p*20)/20))
export const shift=n=>Math.max(-20,Math.min(20,Math.round(n)))
export function amounts(a,p=a.p) {
  const x=Math.round(p*20)/2
  return {qd:140+a.d-x,qs:x-20+a.s}
}
export function outcome(a) {
  const {mode,p,d,s}=a
  const eqP=(160+d-s)/20, eqQ=(120+d+s)/2
  const status=mode==='market'?'free':p===eqP?'edge':
    (mode==='ceiling'?p<eqP:p>eqP)?'binding':'slack'
  // At a non-binding price control the quantities in the law's table
  // row are hypothetical. Evaluate the actual exchange at equilibrium.
  const actualP=status==='slack'?eqP:p
  const {qd,qs}=amounts(a,actualP)
  return {mode,p,d,s,eqP,eqQ,status,actualP,qd,qs,trade:Math.min(qd,qs),
    gap:Math.abs(qd-qs),sign:qd===qs?'balance':qd>qs?'shortage':'surplus'}
}
export function edit(a,key,p,value) {
  if(!priceOK(p)||!['d','s'].includes(key)||!Number.isFinite(value))return null
  const n=value-amounts(baseline,p)['q'+key]
  return shiftOK(n)?{...a,p,[key]:n}:null
}
// Five comparison rows fit a phone without scrolling sideways. Always
// include the inspected price and equilibrium, even between standard rows.
export function schedule(a) {
  const {eqP}=outcome(a)
  const fixed=[a.p,eqP,baseline.p]
  const prices=[12,10,8,6,4]
  for(const p of fixed){
    if(prices.includes(p))continue
    const remove=prices.filter(v=>!fixed.includes(v)).sort((x,y)=>Math.abs(x-p)-Math.abs(y-p))[0]
    prices[prices.indexOf(remove)]=p
  }
  return prices.sort((a,b)=>b-a)
}
export function exercise(mode,id) {
  if(advanced(mode))return advancedExercise(mode,id)
  if(mode==='market')return {p:8,d:id?0:20,s:id?-20:0}
  return {p:mode==='ceiling'?(id?10:7):(id?6:11),d:0,s:0}
}
export function answer(v) {
  if(typeof v!=='string'||!/^(?:\d{1,3})(?:\.\d{1,2})?$/.test(v.trim()))return null
  return Number(v.trim())
}
export function grade(mode,t) {
  const sample=exercise(mode,t.id)
  if(advanced(mode)){
    const [price,quantity]=advancedSolution(mode,sample)
    const priceOK=answer(t.price)===price,quantityOK=answer(t.quantity)===quantity
    return {r:sample,price,quantity,priceOK,quantityOK,correct:priceOK&&quantityOK}
  }
  const r=outcome({mode,...sample})
  const price=mode==='market'?r.eqP:r.actualP
  const quantity=mode==='market'?r.eqQ:r.trade
  const priceOK=answer(t.price)===price
  const quantityOK=answer(t.quantity)===quantity
  return {r,price,quantity,priceOK,quantityOK,correct:priceOK&&quantityOK}
}
export function inTask(a,t) {
  const t0=exercise(a.mode,t.id)
  if(advanced(a.mode))return Object.entries(t0).every(([k,n])=>a[k]===n)
  return a.d===t0.d && a.s===t0.s && (a.mode==='market'||a.p===t0.p)
}
const rootFields=['kind','mode','p','d','s','work','other']
export function validate(a) {
  const legacy=a?.kind==='school-market-1'
  const codes=legacy?modes:topics
  if(!exact(a,legacy?rootFields:[...rootFields,'law','unit','cap','comparison','measure','side','first','second'])||
    (!legacy&&a.kind!=='school-market-2')||!codes.includes(a.mode)||!priceOK(a.p)||
    !shiftOK(a.d)||!shiftOK(a.s)||!exact(a.work,codes)||!exact(a.other,codes))return null
  if(!legacy&&(!laws.includes(a.law)||(laws.includes(a.mode)&&a.law!==a.mode)||
    !comparisons.includes(a.comparison)||!['cs','psGain','gov','total','loss'].includes(a.measure)||typeof a.unit!=='number'||Math.round(a.unit*5)/5!==a.unit||a.unit<0||a.unit>4||
    typeof a.cap!=='number'||!integer(a.cap*2,2,200)||!['d','s'].includes(a.side)||
    !priceOK(a.first)||!priceOK(a.second)))return null
  for(const v of [...Object.values(a.work),...Object.values(a.other)]){
    if(!exact(v,['id','price','quantity','note','checked'])||!integer(v.id,0,1)||
      typeof v.checked!=='boolean'||typeof v.note!=='string'||v.note.length>220||(v.checked&&!v.note.trim())||
      ![v.price,v.quantity].every(n=>typeof n==='string'&&n.length<=8&&(!v.checked||answer(n)!==null)))return null
  }
  if(codes.some(k=>a.work[k].id===a.other[k].id))return null
  if(!legacy)return structuredClone(a)
  // Preserve all six answers and the current row of the first economics edition.
  const fresh=initial(a.mode)
  return structuredClone({...fresh,p:a.p,d:a.d,s:a.s,work:{...fresh.work,...a.work},other:{...fresh.other,...a.other}})
}
