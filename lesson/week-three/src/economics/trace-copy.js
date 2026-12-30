import { tx, esc, $, $$ } from '../shared/ui.js'
import { effects, measured, measures, linked, percent } from './evidence.js'
import { number, clean } from './policy.js'

export function part(key,body){
  if(!body)return ''
  // Each independently worded sentence receives a keyboard stop. Decimal
  // points and an English abbreviation inside a formula are not delimiters.
  const pieces=body.match(/.*?(?:[。！？]|[.!?](?=\s|$)|$)/gu)||[]
  return pieces.map(s=>{
    const token=s.trim()
    if(!token)return s
    const before=s.slice(0,s.indexOf(token))
    const after=s.slice(before.length+token.length)
    return before+`<span class="ec-part" role="button" aria-pressed="false" tabindex="0" data-link="${esc(key)}">${esc(token)}</span>`+after
  }).join('')
}
export function rich(id,html){
  const el=$(id)
  if(el.dataset.rendered!==html){el.innerHTML=html;el.dataset.rendered=html}
}
export const signed=n=>(n>0?'+':'')+clean(n)
const eq=(n,q)=>'$'+n+' · Q '+q
const label={cs:'CS',psGain:'PS',total:'TSS',loss:'DWL',gov:'G'}
export function traceLabel(a,s){
  const {key,k,p,z,r}=s
  if(s.kind==='market'){
    const at='$'+p+' · '
    const both=at+'Qd '+s.qd+' · Qs '+s.qs
    const from=k.startsWith('old')?8:p
    const relation=p===z.eqP?' = ':p<z.eqP?' < ':' > '
    const market=tx('均衡','Equilibrium')+' '+eq(z.eqP,z.eqQ)
    if(k==='qd'||k==='qs')return at+(k==='qd'?tx('需求量','Quantity demanded')+' '+s.qd:tx('供應量','Quantity supplied')+' '+s.qs)
    if(k==='price'||k==='limit')return (k==='limit'?tx('限價','Limit')+' ':'P ')+'$'+p+relation+'Pₑ $'+z.eqP
    if(k==='eq')return market
    if(k==='trade')return z.trade?'$'+z.actualP+' · '+tx('交易量','Trade')+' = '+(z.qd===z.qs?'Qd = Qs':z.qd<z.qs?'Qd':'Qs')+' = '+z.trade:tx('交易量為零，沒有成交價。','No trade or transaction price.')
    if(k==='gap'||k==='oldGap')return s.qd===s.qs?both:at+(s.qd>s.qs?tx('短缺','Shortage'):tx('過剩','Surplus'))+' '+Math.max(s.qd,s.qs)+' − '+Math.min(s.qd,s.qs)+' = '+Math.abs(s.qd-s.qs)
    if(k==='quote')return both
    if(k==='pressure'||k==='oldPressure'){
      if(z.status==='binding'&&k==='pressure')return at+(s.qd>s.qs?tx('上限阻止加價','Ceiling prevents a rise'):tx('下限阻止減價','Floor prevents a fall'))
      return tx('價格調整','Adjustment')+' $'+from+' → $'+z.eqP
    }
    if(k==='newEq')return 'E₀ '+eq(8,60)+' → E₁ '+eq(z.eqP,z.eqQ)
    if(k==='shiftD'||k==='shiftS'||k==='shifts'){
      const field=n=>n+' 60 → '+(60+a[n.toLowerCase()])
      return '$8 · '+(k==='shifts'?field('D')+' · '+field('S'):field(k.slice(-1)))
    }
    if(k==='curveD'||k==='curveS')return k==='curveD'?tx('需求表與需求曲線 D','Demand schedule and D'):tx('供應表與供應曲線 S','Supply schedule and S')
    if(k.endsWith('D')||k.endsWith('S'))return tx('沿 ','Along ')+k.slice(-1)+' · '+(k.endsWith('D')?s.qd:s.qs)+' → '+z.eqQ
    return both+' → '+z.eqQ
  }
  if(s.kind==='arc'){
    const {A,B}=r,fx=effects(r)
    if(['a','b','trA','trB','qtyA','qtyB'].includes(k)){
      const pt=(k==='a'||k.endsWith('A'))?A:B
      return (pt===A?'A ':'B ')+eq(pt.p,pt.q)+(r.demand?' · TR '+pt.tr:'')
    }
    if(k==='revenue'&&!r.valid&&fx)return 'TR A = TR B = '+A.tr+' · ΔTR = 0'
    if(!r.valid)return tx('同價，未能計算弧彈性。','Equal prices. Arc elasticity undefined.')
    if(k==='priceRate')return 'P '+A.p+' → '+B.p+' · ΔP/P̄ '+percent(r,r.pctP)
    if(k==='qtyRate')return 'Q '+A.q+' → '+B.q+' · ΔQ/Q̄ '+percent(r,r.pctQ)
    if(fx&&k==='revenue')return 'ΔTR = ('+signed(fx.priceEffect)+') + ('+signed(fx.quantityEffect)+') = '+signed(r.deltaTR)
    if(fx&&k==='priceEffect')return tx('價格效應 ','Price effect ')+r.dp+' × '+fx.sold+' = '+signed(fx.priceEffect)
    if(fx&&k==='quantityEffect')return tx('數量效應 ','Quantity effect ')+r.dq+' × '+fx.price+' = '+signed(fx.quantityEffect)
    return '|ΔQ%| '+percent(r,Math.abs(r.pctQ))+' '+(r.kind==='unitary'?'=':r.kind==='elastic'?'>':'<')+' |ΔP%| '+percent(r,Math.abs(r.pctP))
  }
  if(k==='baseline')return 'E₀ '+eq(r.p0,r.q0)
  if(s.kind==='welfare'){
    if(k==='delta')return 'Δ'+label[a.measure]+' · '+number(measured(r,a.measure,true))+' → '+number(measured(r,a.measure))+' ('+number(clean(measured(r,a.measure)-measured(r,a.measure,true)))+')'
    if(measures.includes(k)){
      const value=measured(r,k,s.before)
      const zero=k==='gov'&&!value?' · '+tx('沒有政府收支','No fiscal flow'):''
      return tx(s.before?'無干預':'干預後',s.before?'Without policy':'With policy')+' · '+label[k]+' '+number(value)+zero
    }
    if(k==='efficiency')return 'Q '+r.q+' · MB '+r.mb+(r.mb===r.mc?' = ':r.mb>r.mc?' > ':' < ')+'MC '+r.mc
    if(k==='overlap')return tx('重疊部分已扣除津貼支出','Deduct the subsidy once')+' · G '+r.gov
    if(k==='limit')return tx('限價','Limit')+' $'+r.legal+' · '+(r.q?tx('成交價','Price paid')+' $'+r.pb:tx('沒有成交','No trade'))
  }
  if(s.before)return 'E₀ '+eq(r.p0,r.q0)+' · '+({pb:'Pb',ps:'Ps',q:'Q',rent:'R',gov:'G'})[k]+' '+(k==='pb'||k==='ps'?r.p0:k==='q'?r.q0:0)
  if(!r.q&&(k==='pb'||k==='ps'))return tx('沒有成交，故沒有成交價。','No trade or transaction price.')
  if(k==='pb'||k==='ps')return k==='pb'?tx('買方支付','Buyers pay')+' $'+r.pb:tx('賣方實收','Sellers receive')+' $'+r.ps
  if(k==='q'||k==='qChange'||k==='cap')return tx('交易量 ','Trade ')+r.q0+' → '+r.q+(r.quota?' · '+tx('配額 ','Quota ')+r.legal:'')
  if(k==='buyer'||k==='seller'){
    const rate=k==='buyer'?r.buyer:r.seller
    return (k==='buyer'?tx('買方','Buyers'):tx('賣方','Sellers'))+' '+rate+' × '+r.q+' = '+r[k+'Sum']+(r.rate?' · '+Math.round(rate*100/Math.abs(r.rate))+'%':'')
  }
  if(k==='allocation')return !r.rate?tx('金額為零，比重不適用。','Zero rate. No shares.'):
    tx('買方 ','Buyers ')+Math.round(r.buyer*100/Math.abs(r.rate))+'% · '+tx('賣方 ','Sellers ')+Math.round(r.seller*100/Math.abs(r.rate))+'%'
  if(k==='rent'||k==='mc')return 'R = ('+r.pb+' − '+r.mc+') × '+r.q+' = '+r.rent
  if(k==='gov')return 'G = ('+r.rate+') × '+r.q+' = '+r.gov
  if(k==='wedge')return r.rate<0?'Ps − Pb = '+r.ps+' − '+r.pb+' = '+(-r.rate):'Pb − Ps = '+r.pb+' − '+r.ps+' = '+r.rate
  if(k==='supply')return r.wedge&&!r.rate?tx('金額為零，供應曲線不變。','Zero rate. Supply is unchanged.'):'S → '+(r.quota?'Sq':r.rate<0?'S−s':'S+t')+' · Q '+r.q0+' → '+r.q
  return r.q?'Pb '+r.pb+' · Ps '+r.ps+' · Q '+r.q:tx('交易量為零，沒有成交價。','No trade or transaction price.')
}

// If the linked statement is below the fold or in a closed disclosure, a
// brief, self-contained version sits beside the current market analysis.
const benefits={
  cs:['消費者盈餘','consumer surplus'],psGain:['生產者盈餘','producer surplus'],
  gov:['政府淨收入','net government revenue'],total:['總社會盈餘','total social surplus'],loss:['效率損失','deadweight loss']
}
function counterpart(a,s){
  const {k,r,z,p,qd,qs}=s
  if(s.kind==='market'){
    if(k==='qd'||k==='qs')return tx(`按每個 ${p} 元計算，${k==='qd'?'需求量':'供應量'}為 ${k==='qd'?qd:qs} 個。`,
      `At $${p}, quantity ${k==='qd'?'demanded':'supplied'} is ${k==='qd'?qd:qs} buns.`)
    if(k==='price'||k==='limit')return tx(`${k==='price'?'所選價格':'限價'}為 ${p} 元，均衡價格為 ${z.eqP} 元。`,
      `The ${k==='price'?'selected price':'limit'} is $${p}. Equilibrium price is $${z.eqP}.`)
    if(k==='eq')return tx(`均衡價格為 ${z.eqP} 元，均衡數量為 ${z.eqQ} 個。`,`Equilibrium is at $${z.eqP} and ${z.eqQ} buns.`)
    if(k==='quote')return tx(`按限價讀表，需求量為 ${qd} 個，供應量為 ${qs} 個。`,`At the limit, Qd is ${qd} and Qs is ${qs}.`)
    if(k==='move')return tx('沿同一曲線改價，需求量及供應量隨之調整。','A change in price moves both quantities along their curves.')
    if(k==='curveD'||k==='curveS')return tx(k==='curveD'?'需求曲線連結各價格下的需求量。':'供應曲線連結各價格下的供應量。',k==='curveD'?'D shows the quantity demanded at each price.':'S shows the quantity supplied at each price.')
    if(k==='newEq')return tx(`均衡由 8 元、60 個變為 ${z.eqP} 元、${z.eqQ} 個。`,`Equilibrium moves from $8 and 60 to $${z.eqP} and ${z.eqQ}.`)
    if(k.startsWith('shift')&&k!=='shifts'){
      const d=k==='shiftD',field=d?'D':'S',n=d?a.d:a.s
      return tx(`${field} 向${n>0?'右':'左'}移。原價 8 元下，${d?'需求量':'供應量'}由 60 變為 ${60+n} 個。`,`${field} shifts ${n>0?'right':'left'}. At $8, ${d?'Qd':'Qs'} changes from 60 to ${60+n}.`)
    }
    if(k==='oldGap')return tx(`在原價 8 元下，需求量為 ${qd} 個，供應量為 ${qs} 個。`,`At the original $8, Qd is ${qd} and Qs is ${qs}.`)
    if(k==='oldPressure')return tx(`若可自由調整，價格會由 8 元變為 ${z.eqP} 元。`,`With free adjustment, price moves from $8 to $${z.eqP}.`)
    if(k.startsWith('move')||k.startsWith('oldMove')){
      const d=k.endsWith('D')
      return tx(`沿${d?'需求':'供應'}曲線，${d?'需求量':'供應量'}由 ${d?qd:qs} 變為 ${z.eqQ} 個。`,`Along ${d?'D':'S'}, ${d?'Qd':'Qs'} changes from ${d?qd:qs} to ${z.eqQ}.`)
    }
  }
  if(s.kind==='arc'){
    const {A,B}=r
    if(['a','b','qtyA','qtyB','trA','trB'].includes(k)){
      const ap=k==='a'||k.endsWith('A'),pt=ap?A:B,n=ap?'A':'B'
      if(k.startsWith('tr'))return tx(`${n} 點的總收入為 ${pt.p} × ${pt.q} = ${pt.tr} 元。`,`At ${n}, TR is $${pt.p} × ${pt.q} = $${pt.tr}.`)
      return tx(`${n} 點的價格為 ${pt.p} 元，${r.demand?'需求量':'供應量'}為 ${pt.q} 個。`,`At ${n}, price is $${pt.p} and ${r.demand?'Qd':'Qs'} is ${pt.q}.`)
    }
    if(k==='revenue'&&r.demand&&!r.valid)return tx(`兩點的總收入同為 ${A.tr} 元，變動為零。`,`Both points give total revenue of $${A.tr}. The change is zero.`)
    if(k==='priceRate'||k==='qtyRate')return k==='priceRate'?
      tx(`價格由 ${A.p} 元變為 ${B.p} 元，平均價格為 ${r.meanP} 元。`,`Price moves from $${A.p} to $${B.p}. Its mean is $${r.meanP}.`):
      tx(`數量由 ${A.q} 個變為 ${B.q} 個，平均數量為 ${r.meanQ} 個。`,`Quantity moves from ${A.q} to ${B.q}. Its mean is ${r.meanQ}.`)
    if(k==='priceEffect'||k==='quantityEffect'){
      const price=k==='priceEffect',v=effects(r)[k]
      return tx(`${price?'價格':'數量'}效應使總收入${v===0?'不變':(v>0?'增加':'減少')+' '+Math.abs(v)+' 元'}。`,
        `The ${price?'price':'quantity'} effect ${!v?'leaves TR unchanged':(v>0?'adds $':'removes $')+Math.abs(v)}.`)
    }
  }
  if(s.kind==='welfare'){
    if(measures.includes(k)){
      const n=measured(r,k,s.before)
      return tx(`${s.before?'無干預時':'干預後'}，${benefits[k][0]}為 ${number(n)} 元。`,`${s.before?'Without intervention':'With the policy'}, ${benefits[k][1]} is ${number(n)} HKD.`)
    }
    if(k==='delta'){
      const d=clean(measured(r,a.measure)-measured(r,a.measure,true)),[zh,en]=benefits[a.measure]
      return tx(`${zh}${d===0?'維持不變':(d>0?'增加':'減少')+' '+number(Math.abs(d))+' 元'}。`,
        `The change in ${en} is ${number(d)} HKD.`)
    }
    if(k==='overlap')return tx('津貼使兩種盈餘的面積重疊。計算 TSS 時要扣除政府支出。','The areas overlap. Deduct the subsidy once when finding TSS.')
    if(k==='limit')return tx(`限價為 ${a.p} 元，交易量為 ${r.q} 個。`,`With a limit of $${a.p}, ${r.q} buns are traded.`)
  }
  if(r&&s.kind!=='arc'){
    if(s.before&&k!=='q'&&['rent','gov'].includes(k))return tx('無干預時，沒有配額租或政府收支。','Without intervention there is no rent or fiscal flow.')
    if(k==='baseline'||s.before)return tx(`無干預時，市場在 ${r.p0} 元、${r.q0} 個達至均衡。`,`Without intervention, equilibrium is at $${r.p0} and ${r.q0} buns.`)
    if(['pb','ps','q','qChange'].includes(k)){
      if(!r.q)return tx('沒有成交，故沒有實際成交價。','There is no trade or transaction price.')
      if(k==='q'||k==='qChange')return tx(`交易量由 ${r.q0} 個變為 ${r.q} 個。`,`Trade changes from ${r.q0} to ${r.q} buns.`)
      return k==='pb'?tx(`買方每個支付 ${r.pb} 元。`,`Buyers pay $${r.pb} per bun.`):tx(`賣方每個實收 ${r.ps} 元。`,`Sellers receive $${r.ps} per bun.`)
    }
    if(k==='supply'&&!r.rate)return tx('每個金額為零，供應曲線不變。','A zero rate leaves supply unchanged.')
    if(k==='supply')return tx(`按買價表示的供應曲線向${r.rate<0?'下':'上'}移 ${Math.abs(r.rate)} 元。`,`Supply in buyer prices shifts ${r.rate<0?'down':'up'} by $${Math.abs(r.rate)}.`)
    if(k==='cap')return tx(`配額為 ${r.legal} 個，交易量為 ${r.q} 個。`,`With a quota of ${r.legal} buns, ${r.q} buns are traded.`)
    if(k==='wedge')return tx(`買價與賣方實收價格相差 ${Math.abs(r.rate)} 元。`,`The gap between the two prices is $${Math.abs(r.rate)}.`)
    if(k==='allocation')return r.rate?
      tx(`買、賣雙方每個分別${r.rate>0?'負擔':'獲得'} ${r.buyer} 元和 ${r.seller} 元。`,`Buyers and sellers ${r.rate>0?'bear':'gain'} $${r.buyer} and $${r.seller} per unit respectively.`):
      tx('每個金額為零，雙方價格不變。','At a zero rate, both prices are unchanged.')
    if(k==='gov')return tx(`政府${r.rate<0?'支出':'收入'}為 ${Math.abs(r.gov)} 元。`,`Government ${r.rate<0?'outlay':'revenue'} is $${Math.abs(r.gov)}.`)
    if(k==='mc')return tx(`交易量為 ${r.q} 個時，邊際成本為 ${r.mc} 元。`,`At ${r.q} buns, marginal cost is $${r.mc}.`)
    if(k==='rent')return tx(`配額租 ${r.rent} 元已計入生產者盈餘。`,`Producer surplus includes the quota rent of $${r.rent}.`)
    if(k==='buyer'||k==='seller'){
      const n=k==='buyer'?r.buyer:r.seller
      return tx(`${k==='buyer'?'買方':'賣方'}每個${r.rate>0?'負擔':'獲得'} ${n} 元。`,`${k==='buyer'?'Buyers':'Sellers'} ${r.rate>0?'bear':'gain'} $${n} per bun.`)
    }
  }
  return ''
}

export function illuminate(a,s,node){
  const root=$('.ec')
  root.dataset.trace=s?.key||''
  for(const cell of $$('[data-evidence]',root)){
    const related=linked(s,cell.dataset.evidence)
    cell.classList.toggle('ec-match',related)
    if(s&&cell.matches('.metric-value'))cell.setAttribute('aria-pressed',String(related))
  }
  for(const link of $$('[data-link]',root)){
    const exact=s?.aliases.has(link.dataset.link)
    const on=!!exact&&(!node||node===link||!node.isConnected||!!node.closest('#summary,.ec-header'))
    link.classList.toggle('ec-matched',on)
    if(link.matches('.ec-part'))link.setAttribute('aria-pressed',String(on))
  }
  const echo=$('#traceSentence')
  const picked=$$('#conclusion .ec-matched,#working .ec-matched,.ec-text>.ec-word.ec-matched',root).some(t=>t.getClientRects().length)
  const auxiliary=s&&!picked&&(node?.closest('.ec-why,.ec-advanced-notes')||!node||node.closest('#traceSentence,.ec-header,#summary'))
  const infoText=auxiliary?(counterpart(a,s)||node?.textContent||
    $$('.ec-part',root).find(t=>t.dataset.link===s.key&&t.closest('.ec-why,.ec-advanced-notes,#working'))?.textContent||''):''
  echo.hidden=!infoText
  if(infoText){
    rich('#traceSentence',part(s.key,infoText))
    for(const t of $$('.ec-part',echo)){
      t.classList.add('ec-matched');t.setAttribute('aria-pressed','true')
    }
  }
  if(!infoText)rich('#traceSentence','')
  const cue=$('#evidence')
  cue.hidden=false
  const info=s?traceLabel(a,s):a.mode==='market'&&!a.d&&!a.s?tx('示例 · 顧客增加後會怎樣？','Demo · What if demand rises?'):tx('點選分析句播放，或按此逐步看。','Tap a sentence or play here.')
  if(cue.textContent!==info)cue.textContent=info
}

