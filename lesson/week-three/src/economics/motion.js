// These are comparative statics. The order of the demonstrations is useful,
// their duration is not an estimate of how fast a real market clears.
import { outcome, nearest } from './model.js'
import { advanced, allocation, arc, clean, rangeFor, snap } from './policy.js'
import { effects, measures } from './evidence.js'

export function sequence(model,key='play'){
  const list=[]
  const scene=(id,a,k,b=a)=>list.push({id,a,b,k,key,ms:a===b?2450:2850})
  const a={...model}
  if(!advanced(a.mode)){
    const law=a.mode!=='market'
    const market={...a,mode:'market'}
    const z=outcome(a)
    const equilibrium={...market,p:z.eqP}
    const change=a.d!==0||a.s!==0
    const old={...market,p:8}
    const base={...old,d:0,s:0}
    const cause=change&&(/^(?:shift|old|new|curve)/.test(key)||key==='play'||key==='eq')
    const gap=(m,k='gap')=>{
      const r=outcome(m)
      if(r.gap){
        scene(k==='oldGap'?'oldGap':'gap',m,k)
        const motion=/[DS]$/.test(key)&&/move/i.test(key)?'move'+key.slice(-1):'move'
        scene(r.qd>r.qs?'rise':'fall',m,motion,equilibrium)
      }
      scene('cleared',equilibrium,'eq')
    }
    const history=change&&(law||cause||a.p===8||a.p===z.eqP)
    if(history){
      scene('original',base,'eq')
      scene('shift',base,a.d&&a.s?'shifts':a.d?'shiftD':'shiftS',old)
      gap(old,'oldGap')
    }
    if(!law){
      if(!history){
        if(!change&&!z.gap)scene('point',market,key==='play'?'qd':key)
        if(z.gap)scene('quoted',market,['qd','qs','trade','curveD','curveS'].includes(key)?key:'price')
        if(key==='trade'&&z.gap){
          scene('gap',market,'gap');scene('rationed',market,'trade')
          scene(z.qd>z.qs?'rise':'fall',market,'move',equilibrium);scene('cleared',equilibrium,'eq')
        }else gap(market)
      }
    }else{
      // First establish the no-control benchmark. Moving the legal limit
      // towards the chosen value never forces an illegal transaction.
      if(!change)scene('free',equilibrium,'eq')
      const at={...a,p:z.eqP}
      if(a.p!==z.eqP)scene('control',at,'limit',a)
      if(z.gap){
        scene('blocked',a,'gap')
        scene('rationed',a,'trade')
      }else scene(z.status==='slack'?'slack':'boundary',a,'eq')
    }
  }else if(a.mode==='elasticity'){
    const start={...a,second:a.first}
    const r=arc(a)
    scene('pointA',start,r.demand?'trA':'a')
    if(r.valid){
      scene('movingB',start,'b',a)
      scene('rates',a,key==='priceRate'||key==='qtyRate'?key:'rates')
      if(r.demand){
        scene('priceEffect',a,'priceEffect')
        scene('quantityEffect',a,'quantityEffect')
        scene('revenue',a,'revenue')
      }
    }else scene('same',a,r.demand?'revenue':'rates')
  }else{
    const z=allocation(a)
    const w=a.mode==='welfare'
    const basis=z.quota?{cap:z.q0}:z.limit?{p:z.p0}:{unit:0}
    const start={...a,...basis}
    const what=measures.includes(key)?key:a.measure
    scene('benchmark',start,w?what+'0':'baseline')
    if(z.wedge?z.rate:z.quota?z.legal!==z.q0:z.legal!==z.p0)
      scene('instrument',start,w?what:z.wedge?'supply':z.quota?'cap':'limit',a)
    scene('amount',a,w?what:z.quota?'rent':z.wedge?'allocation':'q')
    if(w){
      if(what!=='total')scene('measure',a,what)
      scene('total',a,'total')
      scene('loss',a,'loss')
    }else if(z.wedge){
      scene('pay',a,key==='buyer'||key==='seller'?key:'allocation')
      scene('budget',a,'gov')
    }else if(z.quota)scene('rent',a,'rent')
  }
  return list
}

const lerp=(x,y,t)=>x+(y-x)*t
export function frameAt(scene,progress){
  const {a,b,id}=scene
  const t=Math.min(1,Math.max(0,progress))
  let model=a
  if(t===1)model=b
  else if(a!==b){
    const horizontal=x=>Math.sign(x)*Math.round(Math.abs(x)*t)||0
    if(id==='shift')model={...a,d:horizontal(b.d),s:horizontal(b.s)}
    else if(id==='movingB')model={...a,second:nearest(lerp(a.second,b.second,t))}
    else if(id==='instrument'){
      const r=rangeFor(a.law)
      model={...a,[r.key]:snap(r,lerp(a[r.key],b[r.key],t))}
    }else model={...a,p:nearest(lerp(a.p,b.p,t))}
  }
  const key=id==='shift'&&!model.d&&!model.s?'eq':scene.k
  const r=model.mode==='elasticity'?arc(model):advanced(model.mode)?allocation(model):outcome(model)
  return {id,key,model,r,t,scene}
}

export function subtitle({id,model:a,r,scene},tx){
  if(!advanced(a.mode)){
    const price='$'+a.p
    const rank=r.qd===r.qs?'=':r.qd>r.qs?'>':'<'
    const pair=`Qd ${r.qd} ${rank} Qs ${r.qs}`
    const gap=r.qd===r.qs?tx('均衡','Balance'):r.qd>r.qs?tx('短缺 ','Shortage ')+r.gap:tx('過剩 ','Surplus ')+r.gap
    const limit=a.mode==='ceiling'?tx('上限','Ceiling'):tx('下限','Floor')
    if(id==='shift'){
      const changes=['d','s'].filter(k=>a[k]).map(k=>k.toUpperCase()+(scene.b[k]>0?' → ':' ← ')+Math.abs(a[k])).join(' · ')
      return tx('原價 $8 不變','Hold P at $8')+ (changes?' · '+changes:'')+' · '+pair
    }
    if(id==='oldGap'||id==='gap')return (id==='oldGap'?tx('原價 ','Original '):'')+price+' · '+pair+' · '+gap
    if(id==='rise'||id==='fall'){
      if(a.p===scene.a.p)return price+' · '+pair+' · '+gap
      const up=id==='rise'
      return `P${up?'↑':'↓'} ${price} · Qd${up?'↓':'↑'} ${r.qd} · Qs${up?'↑':'↓'} ${r.qs} · ${gap}`
    }
    if(id==='control'||id==='boundary'||id==='slack'){
      const effect=r.status==='slack'?tx('無約束力','Not binding'):r.status==='edge'?tx('恰等於均衡價','At equilibrium'):tx('有效','Binding')
      return `${limit} ${price} · ${effect} · ${r.trade?'P $'+r.actualP+' · Q '+r.trade:tx('沒有成交','No trade')}`
    }
    if(id==='blocked')return gap+' · '+tx(r.qd>r.qs?'上限阻止價格上升':'下限阻止價格下降',r.qd>r.qs?'Ceiling prevents a rise':'Floor prevents a fall')
    if(id==='rationed')return `${pair} · ${r.trade?tx('交易量 ','Traded ')+r.trade:tx('沒有成交','No trade')}`
    const label=id==='quoted'?tx('指定價','Quoted'):id==='original'?tx('原均衡','Initial E'):id==='free'?tx('沒有管制','No controls'):id==='point'?tx('讀取兩點','Read both points'):
      a.d===0&&a.s===0?tx('均衡','Equilibrium'):tx('新均衡','New E')
    return label+' '+price+' · '+pair
  }
  if(a.mode==='elasticity'){
    const ef=effects(r)
    const plus=x=>(x>0?'+':'')+x
    if(id==='same')return tx('兩點相同，不能計算弧彈性。','Same point. Arc elasticity cannot be calculated.')
    if(id==='rates')return `|ΔQ %| ${fmt(Math.abs(r.pctQ),3)} ${r.kind==='unitary'?'=':r.e>1?'>':'<'} |ΔP %| ${fmt(Math.abs(r.pctP),3)} · |E| ${fmt(r.e,3)}`
    if(id==='priceEffect')return tx('價格效應 ','Price effect ')+`${ef.sold} × (${r.dp}) = ${plus(ef.priceEffect)}`
    if(id==='quantityEffect')return tx('數量效應 ','Quantity effect ')+`${ef.price} × (${r.dq}) = ${plus(ef.quantityEffect)}`
    if(id==='revenue')return `TR $${r.A.tr} → $${r.B.tr} · ΔTR ${plus(r.deltaTR)}`
    return (id==='pointA'?'A':'A → B')+` · P $${r.B.p} · Q ${r.B.q}${r.demand?' · TR $'+r.B.tr:''}`
  }
  if(id==='benchmark')return tx('無干預 ','Free market ')+`P $${r.p0} · Q ${r.q0}`+(a.mode==='welfare'?` · TSS ${dollars(r.benchmark)}`:'')
  if(id==='instrument'||id==='amount'){
    const term=r.quota?tx('配額 ','Quota '):r.limit?tx('限價 $','Limit $'):a.law==='tax'?tx('稅 $','Tax $'):tx('津貼 $','Subsidy $')
    return term+r.legal+' · '+(r.q?`Pb $${r.pb} · Ps $${r.ps} · Q ${r.q}`:tx('沒有成交','No trade'))
  }
  if(id==='pay')return (a.law==='subsidy'?tx('每個得益','Gain per bun'):tx('每個稅負','Tax per bun'))+tx(` · 買方 $${r.buyer} · 賣方 $${r.seller}`,` · Buyer $${r.buyer} · Seller $${r.seller}`)
  if(id==='budget')return tx('政府淨收入','Net revenue')+` · G = ${r.rate} × ${r.q} = ${r.gov}`
  if(id==='rent')return tx('配額租 ','Quota rent ')+`${r.unitRent} × ${r.q} = ${r.rent}`
  if(id==='loss')return `DWL = ½ × ${clean(Math.abs(r.q0-r.q))} × ${clean(Math.abs(r.mb-r.mc))} = ${fmt(r.loss)}`
  if(id==='measure'){
    const f=scene.k,old=f==='cs'?r.cs0:f==='psGain'?r.ps0:0
    return ({cs:'CS',psGain:'PS',gov:'G',loss:'DWL'})[f]+` · ${dollars(old)} → ${dollars(r[f])}`
  }
  return `TSS = CS + PS + G · ${dollars(r.total)}`
}
const dollars=n=>fmt(n).replace(/^(≈?)/,symbol=>symbol+"$")
const fmt=(n,k=3)=>(Math.abs(n-+n.toFixed(k))>1e-8?'≈':'')+String(+n.toFixed(k))

export function explanation({id,model:a,r,scene},tx){
  if(!advanced(a.mode)){
    const high=r.qd>r.qs
    const why=high?tx('買家競相出價，價格有上升壓力。','Buyers bid against one another, putting upward pressure on price.'):
      tx('賣家競相減價，價格有下降壓力。','Sellers compete to clear stocks, putting downward pressure on price.')
    if(id==='shift'){
      if(!a.d&&!a.s)return tx('先固定原價 8 元，比較改變前後的數量。','Hold the initial price at $8 to compare quantities.')
      const text=['d','s'].filter(k=>a[k]).map(k=>tx(
        `${k==='d'?'需求':'供應'}曲線向${scene.b[k]>0?'右':'左'}移動 ${Math.abs(a[k])} 個單位`,
        `${k.toUpperCase()} moves ${Math.abs(a[k])} units ${scene.b[k]>0?'right':'left'}`))
      return (scene.demo?tx('顧客增加，','More buyers enter. '):'')+tx('原價維持在 8 元，','At an unchanged $8, ')+text.join(tx('，',', '))+tx('。','.')
    }
    if(id==='gap'||id==='oldGap')return tx(`在${id==='oldGap'?'原價 ': ' '}${r.actualP} 元，${high?'需求量大於供應量':'供應量大於需求量'}，${high?'短缺':'過剩'} ${r.gap} 個。`,
      `At ${id==='oldGap'?'the original ':''}$${r.actualP}, ${high?'Qd exceeds Qs':'Qs exceeds Qd'} by ${r.gap}. `)+why
    if(id==='rise'||id==='fall'){
      if(a.p===scene.a.p)return why
      const up=id==='rise'
      return tx(`價格由 ${scene.a.p} 元${up?'升':'降'}至 ${a.p} 元。需求量沿需求曲線${up?'減少':'增加'}至 ${r.qd}，供應量沿供應曲線${up?'增加':'減少'}至 ${r.qs}。`,
        `Price moves from $${scene.a.p} to $${a.p}. Along D, quantity demanded ${up?'falls':'rises'} to ${r.qd}. Along S, quantity supplied ${up?'rises':'falls'} to ${r.qs}.`)
    }
    if(id==='control'||id==='slack'||id==='boundary'||id==='blocked'){
      const ceiling=a.mode==='ceiling'
      if(r.status!=='binding')return tx(`限價沒有阻礙市場在 ${r.eqP} 元達至均衡。交易量維持 ${r.trade} 個。`,
        `The market can still clear at $${r.eqP}. The quantity transacted stays at ${r.trade}.`)
      return why+tx(`可是，${ceiling?'價格上限':'價格下限'} ${a.p} 元阻止價格回到 ${r.eqP} 元，${ceiling?'短缺':'過剩'}持續。`,
        ` The $${a.p} ${a.mode} prevents adjustment to $${r.eqP}, so the ${ceiling?'shortage':'surplus'} persists.`)
    }
    if(id==='rationed')return r.trade?tx(`交易須同時有買方和賣方。較少的${high?'供應量':'需求量'}限制交易量，每日成交 ${r.trade} 個。`,
      `Each trade needs a buyer and a seller. The smaller quantity ${high?'supplied':'demanded'} limits trade to ${r.trade} per day.`):tx('其中一方的數量是零，故沒有成交。','One side offers zero units, so no trade takes place.')
    if(id==='quoted')return tx(`在指定價格 ${a.p} 元，買家願意購買 ${r.qd} 個，賣家願意供應 ${r.qs} 個。`,
      `At the quoted $${a.p}, buyers want ${r.qd} buns and sellers offer ${r.qs}.`)
    return tx(`${id==='original'?'顧客數目或成本改變前，':id==='free'?'若沒有價格管制，':''}在每個 ${r.actualP} 元，需求量和供應量同為每日 ${r.trade} 個。市場達至均衡，價格沒有變動壓力。`,
      `${id==='original'?'Before the change, ':id==='free'?'Without controls, ':''}at $${r.actualP} buyers and sellers agree on ${r.trade} buns per day. The market clears with no pressure on price.`).replace(/^at /,'At ')
  }
  if(a.mode==='elasticity'){
    const dir=r.B.p>r.A.p
    if(id==='pointA')return tx(`以 A 為起點。在 ${r.A.p} 元，${r.demand?'需求量':'供應量'}為 ${r.A.q} 個。`,`At A, a price of $${r.A.p} corresponds to ${r.A.q} units.`)
    if(id==='movingB')return tx(`其他因素不變，B 沿${r.demand?'需求':'供應'}曲線移動至 ${r.B.p} 元和 ${r.B.q} 個。`,
      `Other things equal, B moves along ${r.demand?'demand':'supply'} to $${r.B.p} and ${r.B.q} units.`)
    if(id==='rates')return tx('比較兩個百分比變動的絕對值，分別以平均數量和平均價格為基數。','Compare absolute percentage changes relative to mean quantity and mean price.')
    if(id==='priceEffect')return tx(`兩個價格下都售出的 ${effects(r).sold} 個，每個收入${dir?'增加':'減少'} ${Math.abs(r.dp)} 元。`,`${effects(r).sold} units sell at both prices. Each earns $${Math.abs(r.dp)} ${dir?'more':'less'}.`)
    if(id==='quantityEffect')return tx(`以較低價 ${effects(r).price} 元計算${dir?'少售':'多售'} ${Math.abs(r.dq)} 個所帶來的收入變動。`,
      `Value the ${Math.abs(r.dq)} ${dir?'lost':'extra'} units at the lower price of $${effects(r).price}.`)
    return id==='same'?tx('兩點重合，分母為零。請選兩個不同價格。','The points coincide. Choose two different prices to avoid a zero denominator.'):
      tx('把價格效應和數量效應相加，即得總收入的淨變動。','Adding the price and quantity effects gives the change in total revenue.')
  }
  if(id==='benchmark')return tx(`先固定同一組需求和供應。在無干預均衡，MB = MC，交易量為 ${r.q0} 個。`,
    `Hold demand and supply fixed. At the free-market equilibrium MB = MC and ${r.q0} units are traded.`)
  if(id==='pay'&&!r.rate)return tx('每單位金額為零，買賣雙方的價格相同，無須計算分擔或得益比率。','With the amount set to zero, both prices coincide. Incidence shares do not apply.')
  if(id==='pay')return tx('較低彈性的一方較難調整數量，因而承擔較多稅款或獲得較多津貼。彈性相同則平均分配。','The less elastic side bears more of a tax or gains more from a subsidy. Equal elasticities give equal shares.')
  if(id==='budget')return tx('每個稅額或津貼額乘以交易量，得出政府收入或支出。','Multiply the per-unit tax or subsidy by the quantity traded to find revenue or spending.')
  if(id==='rent')return tx('每件配額租等於售價減邊際成本。牌照免費發給生產者，總租值已計入生產者盈餘。','Quota rent per unit is price less marginal cost. With free licences for producers, rent is already in PS.')
  if(id==='total')return tx('把消費者和生產者盈餘相加，再加稅收或扣除津貼開支。','Add consumer and producer surplus, then add tax revenue or subtract subsidy expenditure.')
  if(id==='measure')return tx('比較這一項在政策前後的面積。盈餘變動不一定等於效率損失。','Compare this area before and after intervention. A surplus change need not equal the deadweight loss.')
  if(id==='loss')return !r.loss?tx('交易量仍然有效率，沒有淨損失。','The efficient quantity is still traded. There is no net loss.'):
    r.q<r.q0?tx('交易量不足，未能實現的淨利益構成效率損失。','Too few units are traded. Forgone net gains are the deadweight loss.'):
      tx('過量交易中，邊際成本超出邊際利益，差額構成效率損失。','For excess trades, marginal cost exceeds marginal benefit. The difference is a loss.')
  if(!r.binding)return tx('這項設定沒有改變無干預均衡的價格和數量。','This setting leaves the free-market price and quantity unchanged.')
  if(r.wedge)return r.rate>0?tx('從量稅使買方支付較高價格，賣方實收較少，交易量下降。','A unit tax raises the buyer price, reduces seller receipts per unit and cuts trade.'):
    tx('從量津貼使買方支付較低價格，賣方每件實收增加，交易量上升。','A subsidy lowers the buyer price, raises receipts per unit and increases trade.')
  if(!r.q)return tx('在此限制下沒有成交。','There is no trade under this restriction.')
  return tx(`政策將交易量由 ${r.q0} 個限制至 ${r.q} 個。`,`The restriction reduces trade from ${r.q0} to ${r.q} units.`)
}
