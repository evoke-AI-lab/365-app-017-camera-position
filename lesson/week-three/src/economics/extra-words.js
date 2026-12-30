import { tx, en } from '../shared/ui.js'
import { effects, measured, percent as rateText } from './evidence.js'
const plain=(_,body)=>body
import { allocation, arc, advancedExercise, advancedSolution, isWedge, number, concise, clean, approximate } from './policy.js'

const keyPairs={
  market:['市場供求','Market'],elasticity:['價格彈性','Elasticity'],intervention:['政府干預','Intervention'],
  welfare:['社會盈餘','Welfare'],tax:['從量稅','Unit tax'],subsidy:['從量津貼','Unit subsidy'],quota:['配額','Quota'],
  floor:['價格下限','Price floor'],ceiling:['價格上限','Price ceiling'],d:['需求','Demand'],s:['供應','Supply'],
  cs:['消費者盈餘','Consumer surplus'],psGain:['生產者盈餘','Producer surplus'],
  total:['總社會盈餘','Total social surplus'],loss:['效率損失','Deadweight loss'],
  pb:['買方支付的價格','Buyer price'],ps:['賣方實收價格','Seller receipt'],gov:['政府淨收入','Net government revenue'],
  rent:['配額租','Quota rent'],q:['交易量','Quantity transacted'],tr:['總收入','Total revenue'],
  eq:['無干預','No policy'],now:['干預後','With policy'],measure:['量度項目','Measure'],
  buyer:['買方','Buyers'],seller:['賣方','Sellers'],steepD:['需求彈性較低','Demand less elastic'],
  steepS:['供應彈性較低','Supply less elastic'],equal:['彈性相同','Equal elasticities'],
  perUnit:['每個','Per bun'],money:['每日金額（港元）','Daily amounts (HK$)'],
  policy:['干預措施','Policy'],inspect:['點選讀數追蹤圖中位置','Trace a value'],
  efficient:['有效率','Efficient'],upper:['需求價格彈性','Price elasticity of demand'],
  lower:['供應價格彈性','Price elasticity of supply'],undefined:['未能計算','Undefined'],
  elastic:['有彈性','Elastic'],inelastic:['低彈性','Inelastic'],unitary:['單一彈性','Unit elastic'],
  step:['驗算','Working'],why:['經濟推論','Economic reasoning'],condition:['模型假設','Assumptions'],
  rate:['每個金額','Amount per bun'],arc:['弧彈性','Arc elasticity'],unknown:['沒有成交','No trade'],
  binding:['有效','Binding'],slack:['無約束力','Non-binding'],edge:['沒有影響','No effect']
}
export function label(k){return tx(...keyPairs[k])}
export const demandLabel=a=>label(a.side==='d'?'upper':'lower')
export function shortNav(k){
  return ({market:tx('市場','Market'),elasticity:tx('彈性','Elasticity'),intervention:tx('干預','Policy'),welfare:tx('盈餘','Welfare')})[k]
}
const cash=x=>tx(number(x)+' 元',(approximate(x)?'≈':'')+'$'+concise(x))
const actualCash=x=>tx(clean(x)+' 元','$'+clean(x))
export const fixed=x=>clean(x)
const result=(x,n)=>x+(approximate(n)?' ≈ ':' = ')+concise(n)
export const marketInstrument=a=>a.law==='quota'?label(a.law):isWedge(a.law)?tx(a.law==='tax'?'每個稅額':'每個津貼額',a.law==='tax'?'Tax per bun':'Subsidy per bun'):label(a.law)
export const caseTitle=a=>a.mode==='elasticity'?demandLabel(a):a.mode==='welfare'?label('welfare')+' · '+label(a.law):label(a.law)

export function sheetRows(a) {
  if(a.mode==='elasticity'){
    const {A,B,demand}=arc(a)
    return [['price','P',tx('價格','Price'),A.p,B.p],['qty',demand?'Qd':'Qs',tx(demand?'需求量':'供應量',demand?'Quantity demanded':'Quantity supplied'),A.q,B.q],
      ...(demand?[['tr','TR',label('tr'),A.tr,B.tr]]:[])]
  }
  const r=allocation(a)
  const v=(k,code,base,n)=>[k,code,label(k),base,n]
  if(a.mode==='welfare')return [
    v('cs','CS',r.cs0,r.cs),v('psGain','PS',r.ps0,r.psGain),v('gov','G',0,r.gov),
    v('total','TSS',r.benchmark,r.total),v('loss','DWL',0,r.loss)]
  return [v('pb','Pb',r.p0,r.pb),v('ps','Ps',r.p0,r.ps),v('q','Q',r.q0,r.q),
    r.quota?v('rent','R',0,r.rent):v('gov','G',0,r.gov)]
}
export function arcText(a,mark=plain){
  const z=arc(a)
  const {A,B,dp,dq,meanP,meanQ,e,kind,valid,demand}=z
  const name=demandLabel(a),curve=demand?'D':'S'
  const reading=mark('priceRate',tx(`沿 ${curve}，價格由 ${A.p} 元變為 ${B.p} 元，`,
    `Along the same ${demand?'demand':'supply'} curve, price changes from $${A.p} to $${B.p}. `))+
    mark('qtyRate',tx(`${demand?'需求量':'供應量'}由 ${A.q} 個變為 ${B.q} 個。`,`Quantity ${demand?'demanded':'supplied'} changes from ${A.q} to ${B.q}. `))
  const condition=tx('其他因素不變。弧彈性以兩點的平均價格及平均數量為基數，取絕對值。以未經四捨五入的數值判斷彈性。',
    'Hold other factors constant. Arc elasticity uses the mean price and mean quantity as bases. Compare the unrounded absolute value with one.')
  if(!valid){
    const why=tx('兩點價格相同，價格變動百分比為零，未能計算弧彈性。請移動 A 或 B。',
      'Prices are equal. The percentage change in price is zero, so arc elasticity is undefined. Move A or B.')
    return {main:mark('arc',why),short:mark('arc',why),heading:label('undefined'),reading,proof:mark('arc','ΔP = 0 · ΔQ = 0'),why:mark('arc',why),condition:mark('arc',condition)}
  }
  const kindName=tx(({elastic:'有彈性',inelastic:'低彈性',unitary:'單一彈性'})[kind]+(demand?'需求':'供應'),
    kind==='unitary'?(demand?'Demand':'Supply')+' is unit elastic':(demand?'Demand':'Supply')+' is '+label(kind).toLowerCase())
  const compare=tx(`${name}${kind==='unitary'?'等於':kind==='elastic'?'大於':'小於'} 1，屬${kindName}。`,`${kindName} because its arc elasticity is ${kind==='unitary'?'equal to':kind==='elastic'?'greater than':'less than'} one. `)
  const proof=result(`(|${dq}| ÷ ${meanQ}) ÷ (|${dp}| ÷ ${meanP})`,e)
  const percent=mark('qtyRate',tx(`數量變動百分比為 ${rateText(z,z.pctQ)}，`,`Quantity changes by ${rateText(z,z.pctQ)} `))+
    mark('priceRate',tx(`價格變動百分比為 ${rateText(z,z.pctP)}。`,`and price by ${rateText(z,z.pctP)}. `))
  const ratio=tx(`${demand?'需求量':'供應量'}變動百分比的絕對值${kind==='unitary'?'等於':kind==='elastic'?'大於':'小於'}價格變動百分比的絕對值。`,
    `In absolute terms, the percentage change in quantity ${kind==='unitary'?'equals':kind==='elastic'?'exceeds':'is smaller than'} the percentage change in price. `)
  const tr=demand?tx(`假設按需求量全部售出，價格${dp>0?'上升':'下降'}，總收入${B.tr===A.tr?'維持在 '+actualCash(B.tr):'由 '+actualCash(A.tr)+(B.tr>A.tr?'增至 ':'減至 ')+actualCash(B.tr)}。`,
    `Assuming all units demanded are sold, price ${dp>0?'rises':'falls'} and total revenue ${B.tr===A.tr?'stays at '+actualCash(B.tr):(B.tr>A.tr?'rises':'falls')+' from '+actualCash(A.tr)+' to '+actualCash(B.tr)}.`):
    tx('這是沿供應曲線的變動。只知道供應量，不能確定實際交易量或總收入。','This is a movement along the supply curve. Quantity supplied alone cannot establish actual sales or total revenue.')
  const special=tx('本例供應曲線的價格軸截距為正或零，故供應屬有彈性或單一彈性。其他供應曲線可以是低彈性的。','The supply curve here has a positive or zero price intercept. It is therefore elastic or unit elastic. Other supply curves can be inelastic.')
  const money=demand?mark('revenue',tx('按需求量全部售出，總收入 TR = P × Qd。','With all units demanded sold, total revenue TR = P × Qd. '))+
    mark('trA',tx(`A 為 ${A.p} × ${A.q} = ${fixed(A.tr)} 元，`,`At A, ${A.p} × ${A.q} = $${fixed(A.tr)}. `))+
    mark('trB',tx(`B 為 ${B.p} × ${B.q} = ${fixed(B.tr)} 元。`,`At B, ${B.p} × ${B.q} = $${fixed(B.tr)}. `))+
    mark('revenue',tx('若供應量限制了銷量，實際收入會較低。','If supply limits sales, actual revenue is lower.')):mark('qtyRate',special)
  const fx=effects(z)
  const consequence=demand?'revenue':'qtyRate'
  const short=mark('arc',tx(`${kindName}。`,`${kindName}. `))+mark(consequence,tx(demand?'按需求量售出，總收入 '+clean(A.tr)+' → '+clean(B.tr)+' 元。':'供應量不能確定實際銷量。',
    demand?'At Qd, TR moves from '+actualCash(A.tr)+' to '+actualCash(B.tr)+'.':'Qs alone cannot determine sales.'))
  const impact=fx?mark('priceEffect',tx(`價格效應為 ${dp} × ${fx.sold} = ${fx.priceEffect} 元，`,
      `Price effect = (${dp}) × ${fx.sold} = $${fx.priceEffect}. `))+
    mark('quantityEffect',tx(`數量效應為 ${dq} × ${fx.price} = ${fx.quantityEffect} 元。`,
      `Quantity effect = (${dq}) × ${fx.price} = $${fx.quantityEffect}. `))+
    mark('revenue',tx(`兩者相加，總收入${z.deltaTR===0?'不變':(z.deltaTR>0?'增加':'減少')+' '+Math.abs(z.deltaTR)+' 元'}。`,
      `Together these leave a change of $${z.deltaTR} in total revenue.`)):''
  return {heading:label(kind),main:mark('arc',compare)+mark(consequence,tr),short,reading,proof:mark('arc',proof),percent,
    why:mark('arc',ratio)+impact,condition:mark('arc',condition)+' '+money}
}
const qty=q=>tx(q+' 個',q+' buns')
function taxText(a,r,mark){
  const tax=a.law==='tax',t=a.unit
  const term=tax?tx('稅款','tax'):tx('津貼','subsidy')
  const cost=tax?tx('負擔','bear'):tx('獲得','gain')
  const side=r.b<r.c?'d':'s'
  const burden=tax?tx('稅負','tax burden'):tx('津貼得益','subsidy benefit')
  const share=r.b===r.c?tx(`供求彈性相同，買賣雙方平均${tax?'分擔':'分享'}${term}。`,
    `Demand and supply are equally elastic. Buyers and sellers share the ${burden} equally.`):
    tx(`${label(side)}的價格彈性相對較低，故${side==='d'?'買方':'賣方'}${tax?'承擔較多稅款':'獲得較多津貼'}。`,
      `${label(side)} is relatively less price elastic. ${side==='d'?'Buyers':'Sellers'} therefore ${tax?'bear more of the tax':'gain more of the subsidy'}.`)
  const zero=tx('每個金額為零，均衡價格和數量不變，分配比重不適用。','At a zero rate, equilibrium is unchanged. Percentage shares are undefined.')
  const split=!t?'':mark('buyer',tx(`買方每個${cost} ${r.buyer} 元（${Math.round(r.buyer/t*100)}%），合共 ${actualCash(r.buyerSum)}。`,
    `Buyers ${cost} $${r.buyer} per bun (${Math.round(r.buyer/t*100)}%, ${actualCash(r.buyerSum)} in total). `))+
    mark('seller',tx(`賣方每個${cost} ${r.seller} 元（${Math.round(r.seller/t*100)}%），合共 ${actualCash(r.sellerSum)}。`,
    `Sellers ${cost} $${r.seller} per bun (${Math.round(r.seller/t*100)}%, ${actualCash(r.sellerSum)} in total). `))
  const fiscal=tx(`政府${tax?'稅收':'津貼支出'}為 ${t} × ${r.q} = ${Math.abs(r.gov)} 元。`,
    `Government ${tax?'tax revenue':'subsidy expenditure'} is $${t} × ${r.q} = $${Math.abs(r.gov)}. `)
  const cause=tx(`其他因素不變，政府按每個菠蘿包向賣方${tax?'徵收 '+t+' 元稅款':'發放 '+t+' 元津貼'}。按買方價格表示的供應曲線向${tax?'上':'下'}平移 ${t} 元。`,
    `Other things equal, a ${tax?'tax charged to':'subsidy paid to'} sellers shifts supply, measured in buyer prices, ${tax?'up':'down'} by $${t} per bun. `)
  const reading=mark('baseline',tx(`原均衡價格為 ${r.p0} 元，均衡數量為 ${r.q0} 個。`,
    `Initially, the equilibrium price is $${r.p0} and the equilibrium quantity is ${r.q0} buns. `))+
    mark('pb',tx(`買方每個支付 ${r.pb} 元，`,`Buyers pay $${r.pb}, `))+
    mark('ps',tx(`賣方每個實收 ${r.ps} 元，`,`sellers receive $${r.ps} net `))+
    mark('q',tx(`交易量為 ${r.q} 個。`,`and ${r.q} buns are traded. `))
  const main=t?mark('allocation',share)+' '+mark('buyer',tx(`買方每個${cost} ${r.buyer} 元，`,`Buyers ${cost} $${r.buyer} `))+
    mark('seller',tx(`賣方每個${cost} ${r.seller} 元。`,`and sellers ${cost} $${r.seller} per bun. `)):mark('allocation',zero)
  const short=t?mark('allocation',tx(`買、賣雙方每個分別${cost} ${r.buyer}、${r.seller} 元。`,
    `Buyers ${cost} $${r.buyer}, sellers $${r.seller} per bun. `))+mark('gov',tx(`政府${tax?'稅收':'支出'} ${Math.abs(r.gov)} 元。`,`Government ${tax?'collects':'spends'} $${Math.abs(r.gov)}.`)):mark('allocation',zero)
  const compare=tx(`保持無干預均衡不變。每變動 1 元，需求量與供應量分別變動 ${r.b} 及 ${r.c} 個。這兩個數值是數量對價格的反應，並非彈性系數。`,
    `Keep the initial equilibrium fixed. For a $1 price change, quantities demanded and supplied change by ${r.b} and ${r.c} buns respectively. These are quantity responses, not elasticity coefficients. `)
  return {heading:tax?tx('稅項負擔','Tax incidence'):tx('津貼分配','Subsidy benefits'),reading,main,short,why:t?mark('supply',cause)+split+mark('allocation',share):mark('allocation',zero),
    proof:mark('wedge',(tax?`Pb − Ps = ${r.pb} − ${r.ps}`:`Ps − Pb = ${r.ps} − ${r.pb}`)+` = ${t}. `)+mark('gov',fiscal),
    condition:mark('allocation',compare+tx('分配總額按每個價差乘以政策後的交易量計算，不等於盈餘的改變。','The total on each side equals its price change times the new quantity. It differs from the change in surplus.'))}
}
function quotaText(a,r,mark=plain){
  const state=r.binding?tx('配額低於原均衡數量，限制了供應。','The quota restricts supply below the initial equilibrium quantity. '):
    tx(`配額${r.status==='edge'?'等於':'高於'}均衡數量，市場維持原均衡。`,`The quota is ${r.status==='edge'?'equal to':'above'} the equilibrium quantity, so equilibrium is unchanged. `)
  const rent=tx(`每個配額租為 ${r.pb} − ${r.mc} = ${r.unitRent} 元，租值合共 ${cash(r.rent)}。`,
    `Quota rent is $${r.pb} − $${r.mc} = $${r.unitRent} per bun, or ${cash(r.rent)} in total.`)
  const main=mark('cap',state)+mark('rent',rent)
  const reading=mark('baseline',tx(`原均衡價格為 ${r.p0} 元，均衡數量為 ${r.q0} 個。`,
    `The initial equilibrium is $${r.p0} and ${r.q0} buns. `))+
    mark('cap',tx(`配額為 ${r.legal} 個時，`,`With a quota of ${r.legal} buns, `))+
    mark('pb',tx(`成交價為 ${r.pb} 元，`,`the market price is $${r.pb} `))+
    mark('q',tx(`交易量為 ${r.q} 個。`,`and ${r.q} buns are traded. `))
  const why=mark('cap',tx('其他因素不變，供應曲線在配額數量處向上折曲。','Other things equal, the supply curve bends vertically upwards at the quota. '))+
    (r.binding?mark('pb',tx('需求曲線決定受限數量的價格。','Demand determines the price at the restricted quantity. '))+
      mark('mc',tx(`最後一個菠蘿包的邊際成本為 ${r.mc} 元，`,`Marginal cost is $${r.mc}. `))+
      mark('rent',tx('價格與邊際成本的差額是每個配額租。','Price minus marginal cost is the rent per unit.')):
      mark('rent',tx('沒有稀缺的配額權，配額租為零。','Quota rights are not scarce, so no rent arises.')))
  return {heading:label(r.status),reading,main,short:mark('cap',state)+mark('rent',tx(`配額租為 ${r.unitRent} × ${r.q} = ${r.rent} 元。`,`Rent = $${r.unitRent} × ${r.q} = $${r.rent}.`)),why,
    proof:mark('rent',tx(`總租值 = ${r.unitRent} × ${r.q} = ${r.rent} 元。`,`Total rent = $${r.unitRent} × ${r.q} = $${r.rent}.`)),
    condition:mark('rent',tx('假設菠蘿包同質，政府把配額免費分配給成本最低的生產者。配額租已包括在生產者盈餘內，不能另加。政府沒有配額收入。',
      'Assume identical buns and free licences for the lowest-cost producers. Producer surplus includes the rent once. The government receives no licence revenue.'))}
}
export function welfareText(a,r=allocation(a),mark=plain){
  const key=a.measure
  const head=label(key)
  const cs=key==='cs', ps=key==='psGain'
  let detail='',proof=''
  if(cs||ps){
    const price=cs?r.pb:r.ps
    const term=cs?'CS':'PS'
    const net=cs?r.cs:r.psGain
    const base=cs?r.b:r.c
    const extra=clean(cs?r.mb-price:price-r.mc)
    proof=result(`${term} = ½ × ${r.q} × (${r.q} ÷ ${base})`+(extra?` + ${extra} × ${r.q}`:''),net)
    detail=cs?tx(`消費者盈餘是買方為各成交單位願意付出的代價總和，減去實付總額。圖中為需求曲線下、買價線以上至交易量的面積。`,
      'Consumer surplus equals total willingness to pay for the units traded less actual expenditure. It is the area under demand and above the buyer price up to the quantity traded. '):
      tx('生產者盈餘是賣方總實收減去各成交單位最低供應價格的總和。圖中為實收價格線下、原供應曲線以上至交易量的面積。',
        'Producer surplus equals total seller receipts less the sum of the minimum supply-prices of all units traded. It is the area above original supply and below the seller price up to the quantity traded. ')
    if(extra)detail+=tx(`面積包括三角形及闊 ${r.q}、高 ${extra} 的長方形。`,`The area includes a triangle and a rectangle of width ${r.q} and height ${extra}. `)
  }else if(key==='gov'){
    detail=r.wedge?tx('政府淨收入為稅收減津貼支出。金色長方形的高是每個稅額或津貼額，闊是交易量。',
      'Net government revenue equals taxes collected less subsidies paid. The rectangle has height equal to the rate and width equal to the quantity transacted.'):
      tx('假設政府沒有收取配額費，也沒有收購過剩的菠蘿包，故政府淨收入為零。','The government neither sells licences nor buys excess output. Its net revenue is zero.')
    proof=`G = (${r.rate}) × ${r.q} = ${r.gov}`
  }else if(key==='loss'){
    detail=tx('效率損失（淨損失，又稱無謂損失）是政策下總社會盈餘相對於同一供求下最高總社會盈餘的減幅。',
      'Deadweight loss is the fall in total social surplus relative to its maximum under the same demand and supply conditions.')
    proof=result(`DWL = ½ × |${r.q} − ${r.q0}| × |${r.mb} − ${r.mc}|`,r.loss)
  }else{
    detail=tx('總社會盈餘是消費者盈餘與生產者盈餘之和，加上政府稅收，再減去政府津貼支出。',
      'Total social surplus is consumer surplus plus producer surplus, plus government tax revenue less subsidy expenditure.')
    const at=approximate(r.cs)||approximate(r.psGain)||approximate(r.total)
    proof=`TSS = CS + PS + G ${at?'≈':'='} ${concise(r.cs)} + ${concise(r.psGain)} ${r.gov<0?'−':'+'} ${concise(Math.abs(r.gov))} ${at?'≈':'='} ${concise(r.total)}`
  }
  const under=r.q<r.q0,over=r.q>r.q0
  const reason=under?tx('交易量低於無干預時具效率的數量。邊際利益大於邊際成本，部分互惠交易未能進行。',
    'Trade is below the efficient no-policy quantity. Marginal benefit exceeds marginal cost, so some mutually beneficial trades are forgone.'):
    over?tx('交易量高於無干預時具效率的數量。邊際成本大於邊際利益，額外生產耗用的資源價值高於所得利益。',
      'Trade exceeds the efficient no-policy quantity. Marginal cost exceeds marginal benefit, so the extra output costs more than it is worth.'):
      tx('邊際利益等於邊際成本，總社會盈餘達到最大，資源運用具效率。','Marginal benefit equals marginal cost. Total social surplus is maximised and resources are allocated efficiently.')
  const main=mark(key,tx(`${head}為 ${cash(r[key])}。`,`${head} is ${cash(r[key])}. `))+mark('efficiency',reason)
  const short=mark(key,tx(`${head} ${cash(r[key])}。`,`${head} ${cash(r[key])}. `))+
    mark('efficiency',tx(`MB ${under?'>':over?'<':'='} MC，${under?'交易量不足':over?'交易量過多':'資源運用具效率'}。`,
      `MB ${under?'>':over?'<':'='} MC. ${under?'Too few units are traded.':over?'Too many units are traded.':'Output is efficient.'}`))
  const traded=r.q?mark('pb',tx(`買價 ${cash(r.pb)}，`,`Buyers pay $${r.pb}, `))+
    mark('ps',tx(`賣方每個實收 ${cash(r.ps)}，`,`sellers receive $${r.ps} `))+
    mark('q',tx(`交易量為 ${r.q} 個。`,`and ${r.q} buns are traded. `)):
    mark('q',tx('交易量為零，沒有實際成交價。','No units are traded, so there is no transaction price. '))
  const bound=r.limit?mark('limit',tx(`${label(r.law)}${r.binding?'有效':r.status==='edge'?'等於均衡價格':'無約束力'}。`,
    `The ${label(r.law).toLowerCase()} ${r.binding?'binds':r.status==='edge'?'equals the equilibrium price':'does not bind'}. `)):''
  const before=measured(r,key,true),delta=clean(r[key]-before)
  const change=mark(key+'0',tx(`無干預時，${head}為 ${cash(before)}。`,`Without intervention, ${head.toLowerCase()} is ${cash(before)}. `))+
    mark('delta',tx(`政策令這項金額${delta>0?'增加 '+cash(delta):delta<0?'減少 '+cash(-delta):'維持不變'}。`,
      `The policy ${delta?'changes this amount by '+cash(delta):'leaves this amount unchanged'}. `))
  const reading=mark('baseline',tx(`無干預時，市場在 ${r.p0} 元、${r.q0} 個達至均衡。`,`Without intervention, equilibrium is at $${r.p0} and ${r.q0} buns. `))+bound+traded+
    mark('total',tx(`總社會盈餘為 ${cash(r.total)}，`,`Total social surplus is ${cash(r.total)} `))+
    mark('loss',tx(`效率損失為 ${cash(r.loss)}。`,`and deadweight loss is ${cash(r.loss)}. `))+change
  const policy=r.limit?tx('假設限價下由願付價格最高的買家及成本最低的賣家優先成交，沒有黑市、政府收購或配給損耗。沒有分配資料，不能單憑交易量確定盈餘。','Assume the highest-value buyers and lowest-cost sellers trade first. No black market, government purchases or rationing losses. Quantity alone cannot identify surplus without an allocation rule.'):
    r.quota?quotaText(a,r).condition:!r.rate?tx('每個金額為零，供應曲線不變，政府沒有相關收支。','A zero rate leaves supply unchanged. No tax or subsidy changes hands.'):r.rate<0?tx('津貼使消費者和生產者盈餘的面積有重疊。逐項查閱，再減去政府支出。總圖以綠色表示原有盈餘，紅色斜線表示效率損失。','With a subsidy, the CS and PS regions overlap. Inspect them separately and deduct the government outlay. Green represents the initial gain from trade and the red hatching shows the loss.'):
      tx('稅款由買賣雙方轉到政府，計入總社會盈餘一次，並非效率損失。','Tax revenue is a transfer. Include it once in total social surplus.')
  const condition=mark('efficiency',tx('假設市場具競爭性，沒有界外效應。需求曲線反映邊際利益 MB，供應曲線反映邊際成本 MC。','Assume competition and no externalities. Demand shows marginal benefit (MB) and supply shows marginal cost (MC). '))+mark(r.limit?'limit':r.quota?'rent':r.rate<0?'overlap':'gov',policy)
  const why=mark(key,detail)+' '+mark('efficiency',tx(`在交易量 ${r.q} 個時，MB = ${r.mb}，MC = ${r.mc}。`,`At ${r.q} units, MB = $${r.mb} and MC = $${r.mc}. `)+reason)
  return {heading:head,main,short,proof:mark(key,proof),reading,why,condition}
}
export function explain(a,mark=plain){
  if(a.mode==='elasticity')return arcText(a,mark)
  const r=allocation(a)
  return a.mode==='welfare'?welfareText(a,r,mark):r.quota?quotaText(a,r,mark):taxText(a,r,mark)
}

export function fields(mode,t){
  if(mode==='elasticity')return [label('arc'),t.id?tx('B 的供應量','Qs at B'):tx('B 的總收入','TR at B')]
  if(mode==='quota')return [label('pb'),tx('配額租總額','Total quota rent')]
  if(mode==='welfare')return [label('total'),label('loss')]
  return [label('pb'),label('ps')]
}
export function exerciseText(mode,t){
  const a=advancedExercise(mode,t.id)
  const start=tx('按原有供求，','Start with the original schedules. ')
  const pair=fields(mode,t)
  const english={
    elasticity:t.id?'Predict arc elasticity and quantity supplied at B.':'Predict arc elasticity and total revenue at B.',
    quota:'Predict the buyer price and total quota rent.',
    welfare:'Predict total social surplus and deadweight loss.'
  }
  const question=tx(`預測${pair[0]}及${pair[1]}。`,english[mode]||'Predict what buyers pay and what sellers receive per bun.')
  const law=label(a.law||mode)
  if(mode==='elasticity')return start+tx(`沿${label(a.side)}曲線，A 為 ${a.first} 元，B 為 ${a.second} 元。`,`On the ${label(a.side).toLowerCase()} curve, A is $${a.first} and B is $${a.second}. `)+question+tx('如有需要，答案取兩位小數。',' Round to two decimal places if needed.')
  if(mode==='quota')return start+tx(`政府免費分配每日 ${a.cap} 個的配額，配額租歸生產者。`,`Producers receive free licences for a quota of ${a.cap} buns a day. `)+question
  const curve=a.comparison==='steepD'?tx('保持原均衡。每變動 1 元，需求量變動 10 個，供應量變動 30 個。','Keep the original equilibrium. For a $1 change, Qd responds by 10 and Qs by 30. '):''
  return start+curve+tx(`政府${a.law==='tax'?'徵收':'發放'}每個 ${a.unit} 元的${law}。`,`The government applies a $${a.unit} ${a.law==='tax'?'tax':'subsidy'} per bun. `)+question
}
export function exerciseResult(mode,t){
  const sample=advancedExercise(mode,t.id)
  const a={...sample,mode,measure:'total'}
  const r=explain(a)
  const vals=advancedSolution(mode,sample)
  const keys=fields(mode,t)
  return keys[0]+' '+vals[0]+' · '+keys[1]+' '+vals[1]+tx('。','. ')+(mode==='elasticity'?r.proof+tx('。','. ')+r.main:mode==='welfare'?r.proof+tx('。','. ')+r.main:r.main)
}
export function extraReading(a){
  const initial=caseTitle(a)+' · '
  if(a.mode==='elasticity'){
    const z=arc(a)
    const numbers=`A ($${z.A.p}, ${z.A.q}), B ($${z.B.p}, ${z.B.q}) · `
    return initial+numbers+(z.valid?'|E| '+(approximate(z.e)?'':'= ')+number(z.e)+' · '+label(z.kind):label('undefined'))+
      (z.demand?` · TR ${clean(z.A.tr)} → ${clean(z.B.tr)}`:'')
  }
  const r=allocation(a)
  const pair=r.q?`Pb ${r.pb}, Ps ${r.ps}`:label('unknown')
  const end=a.mode==='welfare'?`CS ${number(r.cs)}, PS ${number(r.psGain)}, G ${number(r.gov)}, TSS ${number(r.total)}, DWL ${number(r.loss)}`:
    r.quota?'R '+number(r.rent):`G ${number(r.gov)}, ΔPb ${clean(r.pb-r.p0)}, ΔPs ${clean(r.ps-r.p0)}`
  return initial+(r.quota?r.legal+tx(' 個',' buns'):'$'+r.legal)+` · E₀ ($${r.p0}, ${r.q0}) · ${pair}, Q ${r.q} · `+end
}
export const extraHelp=()=>[
  tx('點選分析句會標示數表及圖中證據，亦可由數表或圖像反查。總收入的正、負面積表示增加和減少。重複點選津貼重疊區，可逐項檢視政府支出、消費者盈餘及生產者盈餘。','Select a claim, a table value or a diagram feature to trace its evidence across the three views. The + and − areas show gains and losses in revenue. Tap the subsidy overlap repeatedly to inspect government outlay, consumer surplus and producer surplus.'),
  tx('彈性用弧彈性平均數法。可拖動 A、B，或按 A 或 B，再按上、下鍵。價格相同時未能計算。總收入 TR = P × Qd 假設能售出全部需求量。供應量不能單獨決定總收入。',
    'Use midpoint arc elasticity. Drag A and B, or press A or B and the up and down keys. Equal prices give no arc elasticity. TR = P × Qd assumes all units demanded are sold. Quantity supplied alone cannot determine revenue.'),
  tx('在政府干預或社會盈餘中選擇政策，拖動圖上箭嘴，或按方向鍵改變數值。從量稅和從量津貼每個 0 至 4 元，每次 0.2 元。可固定原均衡，比較相對彈性。配額是每日平均 1 至 100 個，每次 0.5 個。',
    'Choose a policy in Intervention or Welfare. Drag the arrow or use the arrow keys. Taxes and subsidies range from $0 to $4 per bun in $0.20 steps. Hold equilibrium fixed and compare relative elasticities. Daily quotas range from 1 to 100 in half-unit steps.'),
  tx('Pb 是買方支付的價格，Ps 是賣方實收價格，G 是政府淨收入，R 是配額租。假設沒有界外效應，沒有配給損耗，願付價格最高的買家和生產成本最低的賣家優先交易，配額免費分配給生產者。改變分配假設，盈餘也可能改變。',
    'Pb is the buyer price, Ps the net seller receipt, G net government revenue and R quota rent. Assume no externalities or rationing losses, priority for the highest-value buyers and lowest-cost sellers, and free licences for producers. Other allocation rules can change surplus.'),
  tx('選擇盈餘表中不同項目來看面積。總社會盈餘 TSS = 消費者盈餘 CS + 生產者盈餘 PS + G。無謂損失 DWL 是相對於同一供求下無干預均衡的效率損失。≈ 表示約數。所有比較採用未經四捨五入的數值。',
    'Choose a row of the welfare table to see its area. Total social surplus TSS = consumer surplus CS + producer surplus PS + G. Deadweight loss DWL is measured against the no-policy equilibrium for the same curves. ≈ denotes rounding. Comparisons use unrounded values.')
]
