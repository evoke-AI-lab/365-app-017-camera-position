import { tx, en, btn } from '../shared/ui.js'
import { outcome, amounts, grade, exercise } from './model.js'

import {advanced} from './policy.js'
import {exerciseText,exerciseResult,extraHelp} from './extra-words.js'
export const word=key=>tx('ec'+key[0].toUpperCase()+key.slice(1))
export const delta=value=>value>0?'+'+value:String(value).replace('-', '−')
export const events={base:[0,0],moreD:[20,0],lessD:[-20,0],moreS:[0,20],lessS:[0,-20]}
export const condition=a=>Object.keys(events).find(k=>events[k][0]===a.d && events[k][1]===a.s)||'custom'
export const priceLabel=a=>word(a.mode==='market'?'price':a.mode)
export const eqLabel=a=>a.d||a.s?'E₁':'E'

export const lead=a=>tx('當'+priceLabel(a)+'為',a.mode==='market'?'At':'With a '+word(a.mode).toLowerCase()+' of')
export const formula=z=>`${Math.max(z.qd,z.qs)} − ${Math.min(z.qd,z.qs)} = ${z.gap}`
export const signal=z=>{
  if(!z.gap)return tx('市場均衡','Market equilibrium')
  return z.sign==='shortage'?tx('短缺 Shortage','Shortage'):tx('過剩 Surplus','Surplus')
}
const plain=(_,body)=>body
export function narrative(a,links=false,short=false,mark=plain) {
  const z=outcome(a),q=amounts(a),slack=z.status==='slack'
  const value=(key,n)=>links?btn('trace:'+key,String(n),'','ec-word '+key,`aria-label="${word(key)} ${n}" data-link="${key}"`):n
  const d=value('qd',q.qd),s=value('qs',q.qs)
  const responsive=(full,brief)=>links?`<span class="ec-long">${full}</span><span class="ec-short">${brief}</span>`:full
  const first=slack?tx('按此限價讀表，需求量為 ',links?'the schedule gives Qd of ':'The schedule at that limit gives Qd of '):
    links?tx('需求量為 ','quantity demanded is '):tx('需求量為 ','Quantity demanded is ')
  const second=slack?tx('，供應量為 ',' and Qs of '):tx('，供應量為 ',' and quantity supplied is ')
  const small=k=>`<span class="ec-abbr">${mark(k,k==='qd'?'Qd':'Qs')}</span><span class="ec-term">${mark(k,word(k))}</span>`
  const read=responsive(mark('qd',first),' '+small('qd')+' ')+d+responsive(tx(' 個','')+mark('qs',second),(q.qd===q.qs?' = ':q.qd>q.qs?' > ':' < ')+small('qs')+' ')+s+responsive(tx(' 個。','.'),'')
  if(slack)return [read,
    mark('limit',tx('此限價無約束力。','The limit does not bind. '))+
    mark('eq',short?tx(`市場均衡價格 ${z.actualP} 元，交易 ${z.trade} 個。`,
      `Equilibrium is at $${z.actualP}. Trade stays at ${z.trade} buns.`):
      tx(`市場在 ${z.actualP} 元達至均衡，需求量與供應量相等，交易量為 ${z.trade} 個。`,
        `At the equilibrium price of $${z.actualP}, quantity demanded equals quantity supplied. The quantity transacted remains ${z.trade} buns.`))]
  if(!z.gap){
    const at=z.status==='edge'?mark('limit',tx('限價等於均衡價格。','The limit equals the equilibrium price. ')):
      mark('eq',tx('需求量等於供應量，市場達至均衡。','Quantity demanded equals quantity supplied. The market is in equilibrium. '))
    return [read,short?mark('eq',tx(`市場均衡，交易量為 ${z.trade} 個。價格沒有變動壓力。`,`Market equilibrium. ${z.trade} buns are traded. There is no pressure on price.`)):
      at+mark('trade',tx(`交易量為 ${z.trade} 個，`,`The quantity transacted is ${z.trade} buns. `))+mark('eq',tx('價格沒有變動壓力。','There is no pressure for price to change.'))]
  }
  const shortage=z.sign==='shortage',side=word(shortage?'qs':'qd')
  const binding=z.status==='binding'
  const pressure=word(binding?shortage?'upBlocked':'downBlocked':shortage?'pressureUp':'pressureDown')
  const sideCode=shortage?'Qs':'Qd',direction=shortage?'rise':'fall'
  const gapTerm=shortage?tx('短缺（超額需求）','Shortage (excess demand)'):tx('過剩（超額供應）','Surplus (excess supply)')
  if(short){
    const pressure=tx(binding?(shortage?'上限阻止加價。':'下限阻止減價。'):(shortage?'價格有上升壓力。':'價格有下降壓力。'),
      binding?'The '+a.mode+' prevents a '+direction+'.':'Price tends to '+direction+'.')
    return [read,mark('gap',tx(`${gapTerm}為 ${formula(z)} 個。`,`${gapTerm} = ${formula(z)}. `))+
      mark('trade',z.trade?tx(`交易量受${side}限制，為 ${z.trade} 個。`,`${sideCode} limits trade to ${z.trade}. `):tx('沒有成交。','No trade. '))+mark('pressure',pressure)]
  }
  const term=binding?word(a.mode):tx('售價','price')
  const applies=tx(`${term} ${a.p} 元${shortage?'低':'高'}於均衡價格 ${z.eqP} 元${binding?'，故限價有效':''}。`,
    `The ${term.toLowerCase()} of $${a.p} is ${shortage?'below':'above'} the equilibrium price of $${z.eqP}${binding?', so the limit binds':''}. `)
  const gap=tx(`需求量${shortage?'大':'小'}於供應量，出現${gapTerm}，數量為 ${formula(z)} 個。`,
    `${shortage?'Quantity demanded exceeds quantity supplied':'Quantity supplied exceeds quantity demanded'}, creating a ${gapTerm.toLowerCase()} of ${formula(z)} buns. `)
  const trade=z.trade?tx(`交易量受${side}限制，為 ${z.trade} 個。`,`The smaller ${side.toLowerCase()} limits the quantity transacted to ${z.trade} buns. `):
    tx(`${side}為 0，沒有成交。`,`${side} is 0, so there is no trade. `)
  return [read,mark(binding?'limit':'price',applies)+mark('gap',gap)+mark('trade',trade)+mark('pressure',pressure)]
}
export function equilibrium(a) {
  const z=outcome(a)
  return tx(`${eqLabel(a)}　${z.eqP} 元，${z.eqQ} 個`,`${eqLabel(a)} · $${z.eqP}, ${z.eqQ} buns`)
}
export function mechanism(a,mark=plain) {
  const z=outcome(a)
  if(z.status==='slack'||z.status==='edge'){
    return mark('limit',tx(`${word(a.mode)}${z.status==='edge'?'等於':a.mode==='ceiling'?'高於':'低於'}均衡價格。`,
      `The ${word(a.mode).toLowerCase()} is ${z.status==='edge'?'equal to':a.mode==='ceiling'?'above':'below'} the equilibrium price. `))+
      mark('eq',tx('法例容許買賣雙方按均衡價格交易。','Trade at equilibrium is legal. '))+
      mark('quote',tx('按限價讀取的數量，不能用來推斷市場實際出現短缺或過剩。','Quantities read at the limit do not imply a market shortage or surplus.'))
  }
  if(!z.gap)return mark('eq',tx(`在其他因素不變下，買家願意購買的數量正好等於賣家願意供應的數量，市場在每個 ${z.eqP} 元、每日 ${z.eqQ} 個達至均衡。`,
    `Other things equal, the amount buyers want to buy equals the amount sellers offer. Market equilibrium is at $${z.eqP} and ${z.eqQ} buns per day.`))
  const up=z.sign==='shortage'
  const start=mark('pressure',up?tx('買家競相出價，令價格有上升壓力。','Competition among buyers puts upward pressure on price. '):
    tx('賣家為售出剩餘的貨品而競相減價，令價格有下降壓力。','Sellers compete to sell unsold stock, putting downward pressure on price. '))
  if(z.status==='binding'){
    return start+mark('limit',tx(`但有效的${word(a.mode)}不容許價格${up?'上升':'下降'}至均衡價格 ${z.eqP} 元，`,
      `The binding ${word(a.mode).toLowerCase()} prevents price from ${up?'rising':'falling'} to the equilibrium price of $${z.eqP}, `))+
      mark('gap',tx(`故${word(z.sign)}持續。`,`so the ${word(z.sign).toLowerCase()} persists. `))+
      mark('trade',tx('假設沒有黑市或政府收購。','Assume no black market or government purchases.'))
  }
  return start+mark('pressure',tx(`其他因素不變，隨着價格${up?'上升':'下降'}，`,`Other things equal, as price ${up?'rises':'falls'}, `))+
    mark('moveD',tx(`需求量沿需求曲線${up?'減少':'增加'}，`,`quantity demanded ${up?'falls':'rises'} along the demand curve `))+
    mark('moveS',tx(`供應量沿供應曲線${up?'增加':'減少'}，`,`and quantity supplied ${up?'rises':'falls'} along the supply curve. `))+
    mark('eq',tx(`直至每個 ${z.eqP} 元、每日 ${z.eqQ} 個時，市場達至均衡。`,
      `Equilibrium is reached at $${z.eqP} and ${z.eqQ} buns per day.`))
}
export function shifts(a,mark=plain) {
  if(!a.d&&!a.s)return mechanism(a,mark)
  const z=outcome(a)
  const q=amounts(a,8),gap=Math.abs(q.qd-q.qs),up=q.qd>q.qs
  const changeKey=a.d&&a.s?'shifts':a.d?'shiftD':'shiftS'
  const causes={
    moreD:tx('顧客增加，需求上升。','More buyers increase demand. '),
    lessD:tx('顧客減少，需求下降。','Fewer buyers reduce demand. '),
    moreS:tx('麵粉成本下降，供應增加。','Lower flour costs increase supply. '),
    lessS:tx('麵粉成本上升，供應減少。','Higher flour costs reduce supply. ')
  }
  const event=causes[condition(a)]||''
  const prefix=tx(a.mode==='market'?'其他因素不變，':'若沒有價格管制，其他因素不變，',
    a.mode==='market'?'Other things equal, ':'Without price controls, other things equal, ')
  const reason=['d','s'].filter(k=>a[k]).map((k,i)=>{
    const n=a[k]
    return mark(k==='d'?'shiftD':'shiftS',tx(`在每個價格下，${word('q'+k)}${n>0?'增加':'減少'} ${Math.abs(n)} 個，${k.toUpperCase()} 向${n>0?'右':'左'}移。`,
      `${event||i?'At':'at'} each price, ${k==='d'?'quantity demanded':'quantity supplied'} ${n>0?'rises':'falls'} by ${Math.abs(n)} and ${k.toUpperCase()} shifts ${n>0?'right':'left'}. `))
  }).join('')
  const change=(n,base,unit)=>n===base?`維持在 ${n} ${unit}`:`由 ${base} ${unit}${n>base?'升':'降'}至 ${n} ${unit}`
  const moved=(n,base,unit)=>n===base?`stays at ${unit}${n}`:`${n>base?'rises':'falls'} from ${unit}${base} to ${unit}${n}`
  const pressure=up?tx('短缺','shortage'):tx('過剩','surplus')
  const movement=k=>{
    const start=k==='d'?q.qd:q.qs,up=z.eqQ>start
    const old=(k==='d'?!a.d:!a.s)
    return mark(k==='d'?'oldMoveD':'oldMoveS',tx(`${word('q'+k)}沿${old?'原有':'新的'}${word(k)}曲線由 ${start} 個${up?'增':'減'}至 ${z.eqQ} 個。`,
      `Quantity ${k==='d'?'demanded':'supplied'} ${up?'rises':'falls'} from ${start} to ${z.eqQ} along the ${old?'unchanged':'new'} ${k==='d'?'demand':'supply'} curve. `))
  }
  const path=gap?mark('oldGap',tx(`在原價 8 元下，需求量為 ${q.qd} 個，供應量為 ${q.qs} 個，出現 ${gap} 個的${pressure}。`,
    `At the original price of $8, Qd is ${q.qd} and Qs is ${q.qs}, giving a ${pressure} of ${gap} buns. `))+
    mark('oldPressure',tx(`價格因而${up?'上升':'下降'}。`,`Price therefore ${up?'rises':'falls'}. `))+movement('d')+movement('s'):
    mark('oldGap',tx(`在原價 8 元下，需求量及供應量同為 ${q.qd} 個，沒有調整價格的壓力。`,
      `At $8, quantity demanded and quantity supplied both equal ${q.qd}, so there is no pressure for price to change. `))
  return mark(changeKey,prefix+(en()?event.charAt(0).toLowerCase()+event.slice(1):event))+reason+path+
    mark('newEq',tx(`均衡價格${change(z.eqP,8,'元')}，均衡數量${change(z.eqQ,60,'個')}。`,
      `Equilibrium price ${moved(z.eqP,8,'$')} and equilibrium quantity ${moved(z.eqQ,60,'')}.`))
}
export function question(mode,t) {
  if(advanced(mode))return exerciseText(mode,t)
  const p=exercise(mode,t.id).p
  return mode==='market'?word('scenario'+t.id)+' '+word('forecastE'):
    tx(`按原有供求，政府規定${word(mode)}為 ${p} 元。`,`With the original schedules, the government sets the ${word(mode).toLowerCase()} at $${p}. `)+word('forecastLaw')
}
export function answerText(mode,t) {
  if(advanced(mode))return exerciseResult(mode,t)
  const {r,price,quantity}=grade(mode,t)
  const result=tx(`${price} 元，${quantity} 個。`,`$${price} and ${quantity} buns. `)
  if(mode==='market'){
    const {qd,qs}=amounts(r,8)
    return result+tx(`原價 8 元時，需求量為 ${qd} 個，供應量為 ${qs} 個。短缺使價格有上升壓力。`,
      `At $8, quantity demanded is ${qd} and quantity supplied is ${qs}. The shortage puts upward pressure on price. `)
      +tx(t.id?'價格上升，需求量沿原有需求曲線減少。':'價格上升，供應量沿原有供應曲線增加。',
        t.id?'As price rises, quantity demanded falls along the original demand curve.':'As price rises, quantity supplied rises along the original supply curve.')
  }
  if(r.status==='slack')return result+tx(`${word(mode)}無約束力，交易在均衡點進行。`,`The ${word(mode).toLowerCase()} does not bind. Trade remains at equilibrium.`)
  const side=word(r.qd<r.qs?'qd':'qs')
  return result+tx(`${word(mode)}有效。${side}較少，限制了交易量。`,`The ${word(mode).toLowerCase()} binds. The lower figure, ${side.toLowerCase()}, limits trade.`)
}
export function description(a) {
  return [word(a.mode),a.mode==='market'?priceLabel(a)+' $'+a.p:'$'+a.p,equilibrium(a),...narrative(a),shifts(a)].join(' ')
}
// The classroom's optional evidence field accepts 240 characters. Its
// reading contains measurements only and never copies a learner's draft.
export function reading(a) {
  const z=outcome(a),q=amounts(a)
  const law=a.mode==='market'?'':' · '+word(z.status)
  const change=a.d||a.s?`D ${delta(a.d)}, S ${delta(a.s)} · `:''
  const gap=z.gap?word(z.sign)+' '+formula(z):tx('均衡 ','Equilibrium ')+'Qd = Qs = '+z.trade
  const actual=z.trade?word('actual')+' $'+z.actualP:tx('沒有成交','No trade')
  return `${change}${word(a.mode)} $${a.p} (Qd ${q.qd}, Qs ${q.qs})${law} · ${equilibrium(a)} · ${actual} · ${gap} · ${word('trade')} ${z.trade}`
}
export function help() {
  return {
    intro:word('help'),steps:[['schedule','step1'],['diagram','step2'],['practice','step3']].map(r=>r.map(word)),
    extra:`<h3>${word('model')}</h3>${[1,2,3,4].map(i=>'<p>'+word('a'+i)+'</p>').join('')}<p>${word('graphAlt')}</p>${extraHelp().map(t=>'<p>'+t+'</p>').join('')}`,
    limit:word('limit'),credit:word('credit'),
    sources:[[word('edB'),tx(
      'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/pshe/2.Econ_supplementary_doc_Chi_20151130_clean.pdf#page=14',
      'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/pshe/1.Econ_supplementary_doc_Eng_20151130_clean.pdf#page=16')],
      [word('exam'),'https://www.hkeaa.edu.hk/DocLibrary/HKDSE/Subject_Information/econ/2027hkdse-e-econ.pdf']]
  }
}
