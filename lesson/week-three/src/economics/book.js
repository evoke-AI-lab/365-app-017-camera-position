import {exact} from '../../../work.mjs'
import {initial,validate} from './model.js'
import {laws} from './policy.js'
import {inputs,preset,calculate} from './lesson-tools.js'
import {extremes,incidence} from './extremes.js'
import {factors} from './factors.js'

import {foundations} from './foundations.js'
import {production} from './production.js'
import {markets} from './markets.js'
import {equity} from './equity.js'
import {competition} from './competition.js'
import {income} from './income.js'
import {aggregate} from './aggregate.js'
import {banking} from './banking.js'
import {stabilisation} from './stabilisation.js'
import {trade} from './trade.js'
import {development} from './development.js'
export const units=[...foundations,...production,extremes,incidence,factors,...markets,...equity,...competition,...income,...aggregate,...banking,...stabilisation,...trade,...development]
export const findUnit=id=>units.find(d=>d.id===id)
export const chapters={
  A:'基本經濟概念|Basic concepts',B:'廠商與生產|Firms and production',
  C:'市場與價格|Markets and prices',D:'市場結構|Market structure',E:'效率與公平|Efficiency and equity',
  F:'經濟表現|Economic performance',G:'總需求與總供應|Aggregate demand and supply',
  H:'貨幣與銀行|Money and banking',I:'宏觀問題及政策|Macroeconomic problems and policies',
  J:'國際貿易和金融|International trade and finance',
  X:'壟斷與競爭政策|Monopoly and competition policy',Y:'貿易、全球化與發展|Trade, globalisation and development'
}
export const paths={micro:'ABCDE',macro:'FGHIJ',electives:'XY'}
export const samples=[
  ['market','C','市場供求、短缺與過剩|Demand, supply, shortages and surpluses'],
  ['elasticity','C','弧彈性及總收入|Arc elasticity and revenue'],
  ['ceiling','C','價格上限|Price ceiling'],['floor','C','價格下限|Price floor'],
  ['tax','C','從量稅|Unit tax'],['subsidy','C','從量津貼|Unit subsidy'],
  ['quota','C','配額與配額租|Quotas and quota rents'],
  ['welfare','E','消費者盈餘、總社會盈餘及效率損失|CS, PS, TSS and deadweight loss']
].map(([id,chapter,title])=>({id,chapter,title}))
export const catalog=[...samples,...units]
export const active=a=>findUnit(a.book?.active)
export const entry=a=>a.book.entries[a.book.active]
export const prepared=(a,en)=>calculate(active(a),entry(a).params,en)
export function revise(a,patch){
  const {book}=a
  return {...a,book:{...book,entries:{...book.entries,[book.active]:{...entry(a),...patch}}}}
}
export function core(a,mode){
  return {...a,mode,...(laws.includes(mode)?{law:mode}:{}),...(a.book?{book:{...a.book,active:''}}:{})}
}
export function travel(a,id,params={}){
  const unit=findUnit(id)
  if(!unit)return samples.some(item=>item.id===id)?core(a,id):a
  const entries=a.book?.entries||{}
  const before=entries[id]||{params:preset(unit),reply:'',note:'',checked:false}
  const row=Object.keys(params).length?{...before,params:{...before.params,...params},checked:false}:before
  return {...a,mode:['extremes','factors'].includes(id)?'elasticity':'market',book:{active:id,entries:{...entries,[id]:row}}}
}
export function openStudy(query,hash){
  const params=new URLSearchParams(query)
  const id=params.get('study')
  if(findUnit(id))return travel(initial(),id)
  return initial(samples.find(t=>t.id===hash)?.id)
}
// A strict, optional extension keeps both older economics editions readable.
// A topic id or arbitrary file cannot inject executable data or HTML.
export function readBook(input){
  if(!input||typeof input!=='object'||!Object.hasOwn(input,'book'))return validate(input)
  const {book,...base}=input
  const a=validate(base)
  if(!a||input.kind!=='school-market-2'||!exact(book,['active','entries'])||typeof book.active!=='string')return null
  const {entries,active:id}=book
  if(!entries||typeof entries!=='object'||Array.isArray(entries))return null
  if(id&&(!findUnit(id)||!Object.hasOwn(entries,id)||a.mode!==(['extremes','factors'].includes(id)?'elasticity':'market')))return null
  for(const [key,row] of Object.entries(entries)){
    const unit=findUnit(key)
    if(!unit||!exact(row,['params','reply','note','checked'])||!exact(row.params,unit.controls.map(c=>c.key))||!inputs(unit,row.params)||
      typeof row.checked!=='boolean'||typeof row.note!=='string'||row.note.length>220||typeof row.reply!=='string'||row.reply.length>20)return null
    if(row.checked){
      const q=calculate(unit,row.params).question
      if(q.options?!q.options.some((_,i)=>String(i)===row.reply):!/^[-+−]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(row.reply.trim()))return null
    }
  }
  return {...a,book:structuredClone(book)}
}
