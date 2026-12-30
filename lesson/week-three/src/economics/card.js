import { poster, line, box, text } from '../shared/art.js'
import { tx } from '../shared/ui.js'
import { graph, ink, demand, supply, violet } from './chart.js'
import { schedule, amounts, outcome, inTask } from './model.js'
import { word, priceLabel, equilibrium, narrative, shifts, question, answerText, signal, mechanism } from './words.js'
import { advanced, number, allocation, isWedge } from './policy.js'
import { extraGraph } from './extra-graph.js'
import { label, sheetRows, caseTitle, explain, marketInstrument, fields } from './extra-words.js'

function renderSchedule(c,w,h,a){
  const z=outcome(a)
  const x=[82,198,314],colors=[violet,demand,supply]
  for(const [i,k] of ['P','Qd','Qs'].entries())text(c,k,x[i],60,28,colors[i],780,'center')
  for(const [i,p] of schedule(a).entries()){
    const y=130+i*77,q=amounts(a,p)
    if(p===a.p)box(c,23,y-33,350,66,14,'#f1eafa')
    else if(p===z.eqP)box(c,23,y-33,350,66,14,'#eaf2f7')
    else line(c,[[28,y-38],[370,y-38]],'#e0e7ed',1.5)
    for(const [j,n] of [p,q.qd,q.qs].entries())text(c,n,x[j],y,29,colors[j],720,'center')
  }
  line(c,[[395,32],[395,h-32]],'#dbe4e9',2)
  c.save();c.translate(414,20);c.scale(1.65,1.65)
  graph(c,(w-432)/1.65,(h-40)/1.65,a)
  c.restore()
}
function renderPolicy(c,w,h,a,focus){
  const elastic=a.mode==='elasticity'
  const rows=sheetRows(a)
  const color={pb:demand,ps:supply,cs:demand,psGain:supply,gov:'#865410',loss:'#aa2546',total:ink,price:violet,qty:a.side==='d'?demand:supply}
  const names=elastic?[tx('點','Point'),'A','B']:[tx('項目','Item'),label('eq'),label('now')]
  const columns=[76,212,346]
  names.forEach((k,i)=>text(c,k,columns[i],48,22,ink,720,'center',127))
  const hh=(h-112)/rows.length
  for(const [i,[key,code,,p,q]] of rows.entries()){
    const y=80+hh*(i+.5)
    const col=color[key]||violet
    if(key===focus)box(c,17,y-hh*.43,392,hh*.86,13,'#eef3f7')
    else line(c,[[24,y-hh*.5],[406,y-hh*.5]],'#dbe4e9',1.5)
    const show=key==='tr'?String:number
    for(const [j,n] of [code,show(p),show(q)].entries()){
      text(c,n,columns[j],y,27,j===1?ink:col,720,'center',121)
    }
  }
  line(c,[[426,25],[426,h-25]],'#dbe4e9',2)
  c.save();c.translate(440,20);c.scale(1.56,1.56)
  extraGraph(c,(w-457)/1.56,(h-40)/1.56,a,focus)
  c.restore()
}
function extraRows(a,rows,notes) {
  const ed=a.mode==='elasticity',w=a.mode==='welfare'
  const e=explain(a)
  const r=ed?null:allocation(a)
  const name=ed?label('arc'):marketInstrument(a)+' '+r.legal+(r.quota?tx(' 個',' buns'):tx(' 元',' HKD'))
  rows.push([name,e.reading])
  rows.push([ed?e.heading:label('step'),(e.percent||'')+' '+e.proof])
  if(w){
    rows.push([e.heading,e.why])
    if(r.quota)rows.push([label('rent'),tx(`配額租為 ${r.unitRent} × ${r.q} = ${r.rent} 元。生產者盈餘已包括這項租值。`,
      `Rent is $${r.unitRent} × ${r.q} = $${r.rent}. It is already included in producer surplus.`)])
    if(isWedge(a.law))rows.push([label('gov'),tx(`按每個金額乘以交易量，政府淨收入為 (${r.rate}) × ${r.q} = ${r.gov} 元。`,
      `Net government revenue is the signed rate times the quantity traded, (${r.rate}) × ${r.q} = $${r.gov}.`)])
    if(a.measure!=='loss')rows.push([label('loss'),tx(`沒有干預時的最大總社會盈餘為 ${number(r.benchmark)} 元。效率損失等於未實現或多餘交易的三角形面積，即 ½ × |${r.q} − ${r.q0}| × |${r.mb} − ${r.mc}| = ${r.loss} 元。`,
      `The maximum total social surplus without intervention is ${number(r.benchmark)} HKD. The triangle of forgone or excessive trade measures the loss, ½ × |${r.q} − ${r.q0}| × |${r.mb} − ${r.mc}| = $${r.loss}.`)])
  }else rows.push([label('why'),e.why])
  if(!ed&&r.wedge)rows.push([tx('相對彈性','Relative elasticities'),tx(`保持原均衡。價格每變動 1 元，需求量與供應量分別變動 ${r.b} 和 ${r.c} 個。`,
    `At the same initial equilibrium, a $1 price change alters quantities demanded and supplied by ${r.b} and ${r.c} buns respectively.`)])
  if(w&&r.wedge&&r.rate)notes.push(r.rate>0?tx('紫色虛線 S+t 表示徵稅後按買價計算的供應曲線。','The dashed purple S+t is supply after tax, measured in buyer prices.'):tx('紫色虛線 S−s 表示發放津貼後按買價計算的供應曲線。','The dashed purple S−s is supply after the subsidy, measured in buyer prices.'))
  if(!ed)notes.push(w?tx('CS 消費者盈餘，PS 生產者盈餘，G 政府淨收入，TSS 總社會盈餘，DWL 效率損失。金額以每日港元計。','CS is consumer surplus, PS producer surplus, G net government revenue, TSS total social surplus and DWL deadweight loss. Amounts are HK$ per day.'):
    tx('Pb 為買方支付的價格，Ps 為賣方實收價格，Q 為交易量，G 為政府淨收入，R 為配額租總額。','Pb is the buyer price, Ps the net seller receipt, Q the quantity transacted, G net government revenue and R total quota rent.'))
  notes.push(e.condition)
}
export function card(a,focus='') {
  const adv=advanced(a.mode),t=a.work[a.mode]
  const rows=[],notes=[]
  if(adv)extraRows(a,rows,notes)
  else{
    const z=outcome(a)
    rows.push([priceLabel(a)+' $'+a.p+' · '+signal(z),narrative(a).join(' ')],[equilibrium(a),shifts(a)])
    if((a.d||a.s)&&a.mode!=='market')rows.push([tx('限價的作用','Effect of the limit'),mechanism(a)])
    notes.push(tx('紫色為指定價格，藍黑色為均衡。','Purple marks the selected price. Navy marks equilibrium.')+' '+word('a3'))
  }
  if(t.price||t.quantity||t.note){
    rows.push([word('practice'),question(a.mode,t)])
    const labels=adv?fields(a.mode,t):['$','Q']
    rows.push([word('yourGuess'),labels[0]+' '+(t.price||'—')+' · '+labels[1]+' '+(t.quantity||'—')])
    if(t.note)rows.push([word('why'),t.note])
    if(t.checked)rows.push([word('modelAnswer'),answerText(a.mode,t)+(inTask(a,t)?'':' '+word('notSame'))])
  }
  return poster({
    heading:word('title')+' · '+(adv?caseTitle(a):word(a.mode)),
    tag:word('units')+'   /   '+(adv?tx('金額以港元計 · ≈ 表示約數','Money in HK$ · ≈ denotes rounding'):'Qd '+word('qd')+' · Qs '+word('qs')),
    color:'#155b72',back:'#f4f6f5',ink,height:512,
    art(c,w,h) {
      if(adv)renderPolicy(c,w,h,a,a.mode==='welfare'?a.measure:focus)
      else renderSchedule(c,w,h,a)
    },rows,notes,credit:word('limit')
  })
}
