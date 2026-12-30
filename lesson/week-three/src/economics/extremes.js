import {unit,choice,value,plot,line,mark,fill,columns,between,claim,prompt,sheet,format} from './lesson-tools.js'

export const kinds=['完全無彈性|Perfectly inelastic','低彈性|Inelastic','單一彈性|Unit elastic','有彈性|Elastic','完全彈性|Perfectly elastic']
const pointSetting=(key,name,horizontal,min,max,step,n)=>({
  ...value(key,name,min,max,step,n),when:a=>(a.shape===4)===horizontal
})
export function extremum(a){
  const {side,shape,p1,p2,x1,x2}=a
  const demand=side===0,flat=shape===4,vertical=shape===0
  const quantity=p=>shape===0?60:shape===1?60+(demand?-3:3)*(p-8):
    shape===2?demand?480/p:7.5*p:demand?3840/(p*p):60*(p/8)**2
  const at=(p,x)=>flat?{p:8,q:x}:{p,q:quantity(p)}
  const A=at(p1,x1),B=at(p2,x2)
  const rate=(x,y)=>200*Math.abs(x-y)/(x+y)
  const dp=rate(A.p,B.p),dq=rate(A.q,B.q)
  const same=!dp&&!dq
  const e=same?null:!dp?Infinity:dq/dp
  const revenue=o=>shape===2&&demand?480:o.q*o.p
  return {A,B,dp,dq,e,same,demand,flat,vertical,quantity,revenue}
}

export const extremes=unit('extremes','C','五類價格彈性|Five cases of elasticity',[
  choice('side','曲線|Curve',['需求 D|Demand D','供應 S|Supply S']),
  choice('shape','彈性|Elasticity',kinds),
  pointSetting('p1','A 價格 $|A price $',false,4,12,.25,6),
  pointSetting('p2','B 價格 $|B price $',false,4,12,.25,10),
  pointSetting('x1','A 數量|A quantity',true,20,100,5,40),
  pointSetting('x2','B 數量|B quantity',true,20,100,5,80),
],(a,t)=>{
  const r=extremum(a)
  const {A,B,dp,dq,e,same,demand,flat,vertical,quantity,revenue}=r
  const side=demand?'D':'S',symbol=demand?'|Ed|':'Es',shape=a.shape
  const drag=i=>({key:(flat?'x':'p')+i,axis:flat?'x':'y'})
  const points=[mark('A',A.q,A.p,'A1 A2',drag(1)),mark('B',B.q,B.p,'B1 B2',drag(2))]
  const color=demand?0:1
  const curve=flat?[[0,8],[110,8]]:vertical?[[60,0],[60,13]]:
    between(demand&&shape>=2?4:0,12,quantity,96).map(([p,q])=>[q,p])
  const area=(pt,k,i)=>fill('TR '+k,columns(0,pt.q,pt.p),k+'3',{tone:i,selectOnly:true})
  const figure=plot('Q','P ($)',[line(side,curve,'A1 B1 A2 B2',{tone:color})],points,
    demand?[area(A,'A',0),area(B,'B',2)]:[],{yMax:14,xMax:shape===3&&demand?255:shape===3&&!demand?148:128})
  const src=flat?'x1':'p1',dest=flat?'x2':'p2'
  const eq=vertical?'Q = 60':flat?'P = 8':shape===1?(demand?'Q = 84 − 3P':'Q = 36 + 3P'):shape===2?(demand?'PQ = 480':'Q = 7.5P'):(demand?'Q = 3840 / P²':'Q = 60(P / 8)²')
  const desc=vertical?t('垂直線上，價格改變，數量仍是 60。','On the vertical curve, quantity stays at 60 as price varies.'):
    flat?t('水平線上，不同數量對應同一價格 8 元。','On the horizontal curve, different quantities correspond to the same price of $8.'):
      t(`比較 A、B，以兩點的平均價格和平均數量為基數。`,'Compare A with B using the mean price and mean quantity.')
  const relation=shape===2?'':e>1?' > 1':' < 1'
  const proof=same?t('兩點重合，沒有可供量度的弧。','A and B coincide. There is no arc to measure.'):
    flat?t('價格變動率為零，不能作除數。這是完全彈性，慣以 ∞ 表示。','The percentage price change is zero, so division is impossible. The curve is perfectly elastic, denoted by ∞.'):
    t(`數量與價格的百分比變動幅度分別為 ${format(dq)}% 及 ${format(dp)}%。${symbol} ${Math.abs(e-Number(format(e)))>.00001?'≈':'='} ${format(e)}${relation}。`,
      `Quantity changes by ${format(dq)}% and price by ${format(dp)}% in absolute terms. ${symbol} ${Math.abs(e-Number(format(e)))>.00001?'≈':'='} ${format(e)}${relation}.`)
  const claims=[claim(desc,vertical?'*2':flat?'*1':'*1 *2'),claim(proof,'*1 *2')]
  const rows=[['P ($)',A.p,B.p],[demand?'Qd':'Qs',A.q,B.q]]
  if(demand){
    rows.push(['TR ($)',revenue(A),revenue(B)])
    const note=shape===2?t('單一彈性需求的總收入不隨價格改變。','Total revenue stays constant along this unit-elastic demand curve.'):
      flat?t('同價售出較多，總收入較高。','Selling more at the same price raises total revenue.'):
      t('假設按需求量售出，總收入等於價格乘以需求量。','If all units demanded are sold, total revenue is price times quantity demanded.')
    claims.push(claim(`TR $${format(revenue(A))} → $${format(revenue(B))}. ${note}`,'*3'))
  }
  const shapeText=flat||vertical?t('切換需求與供應。完全無彈性時直線垂直，完全彈性時直線水平。','Switch between D and S. Perfectly inelastic curves are vertical. Perfectly elastic curves are horizontal.'):
    t('低彈性、有彈性及單一彈性以相同兩點比較百分比變動的幅度。','Compare the magnitudes of the two percentage changes over the same arc.')
  const q=flat?prompt(t('在同一價格下，數量由 40 增至 60。以平均數量為基數，數量增加百分之幾？','At the same price, quantity rises from 40 to 60. What is the percentage increase using the midpoint?'),40,'(60 − 40) ÷ 50 × 100% = 40%'):
    demand?prompt(t('假設所有需求量均售出。價格由 6 元升至 10 元，總收入會如何改變？','If the entire quantity demanded is sold, how does revenue change when price rises from $6 to $10?'),shape===2?1:shape===3?2:0,
      'TR = P × Qd · $'+format(6*quantity(6))+' → $'+format(10*quantity(10)),[t('增加','Rises'),t('不變','Unchanged'),t('減少','Falls')]):
    prompt(t('沿這條供應曲線，價格升至 10 元時的供應量是多少？','On this supply curve, what quantity is supplied at $10?'),quantity(10),eq+' · Qs = '+format(quantity(10)))
  const facts=demand?t('代替品較多、支出佔收入比重較大或調整時間較長，需求往往較有彈性。還要考慮價格範圍、必需程度、耐用性及用途。','Closer substitutes, a larger budget share or more time tend to raise demand elasticity. Consider the price range, necessity, durability and uses too.'):
    t('生產期較短、剩餘產能較多、存貨較易調動、生產要素流動性較高或生產較易調整，供應往往較有彈性。','Shorter production times, spare capacity, accessible stocks, mobile factors and flexible production tend to raise supply elasticity.')
  const exercise=sheet([side,'A','B'],rows,figure,claims,q,eq+' · '+shapeText+' '+facts+' '+t('例子使用自訂曲線。變動百分比及金額以未取近似值的數據計算。','These are illustrative curves. Calculations use unrounded quantities and prices.'),{key:dest,from:a[src]})
  return {...exercise,edit:flat?{A2:'x1',B2:'x2'}:{A1:'p1',B1:'p2'}}
},'完全彈性 弧彈性 總收入 橫線 垂直線 unit elastic perfectly inelastic revenue horizontal vertical')

// A full surplus integral has no finite intercept on a vertical schedule.
// Only incidence, traded quantity and the price wedge are inferred here.
export const incidence=unit('incidence','C','極端彈性下誰負擔稅款？|Incidence at the extremes',[
  choice('law','政策|Policy',['從量稅|Unit tax','從量津貼|Subsidy']),
  choice('edge','曲線|Curve',['垂直 D|Vertical D','水平 D|Horizontal D','垂直 S|Vertical S','水平 S|Horizontal S']),
  value('z','每單位金額 $|Amount per unit $',0,4,.25,2)
],({law,edge,z},t)=>{
  const tax=!law,amount=tax?z:-z,vertical=edge%2===0
  const buyer=edge===0||edge===3
  const pb=8+(buyer?amount:0),ps=8-(buyer?0:amount)
  const q=vertical?60:60-10*amount
  const v=[[60,0],[60,15]],h=[[0,8],[120,8]]
  const d=edge===0?v:edge===1?h:[[0,14],[120,2]]
  const s=edge===2?v:edge===3?h:[[0,2],[120,14]]
  const policy=edge===3?[[0,8+amount],[120,8+amount]]:[[Math.max(0,-20-10*amount),Math.max(0,2+amount)],[110,13+amount]]
  const extra=amount&&edge!==2?[line(tax?'S+t':'S−s',policy,'B1 B2 B3',{tone:2,dashed:true})]:[]
  const rows=[['Pb',8,pb],['Ps',8,ps],['Q',60,q],[t('買方','Buyer'),0,buyer?z:0],[t('賣方','Seller'),0,buyer?0:z]]
  const name=edge<2?t('需求','Demand'):t('供應','Supply')
  const other=buyer?t('買方','buyers'):t('賣方','sellers')
  return sheet([t('比較','Case'),t('原有','Free'),t('現時','Now')],rows,
    plot('Q','P ($)',[line('D',d,'*1 *3 *4'),line('S',s,'*2 *3 *5'),...extra,line('',[[q,pb],[q,ps]],'B4 B5',{tone:4})],
      [mark('E',60,8,'A*'),mark('Pb',q,pb,'B1 B4',buyer?{key:'z',axis:'y',map:n=>Math.abs(n-8)}:null),
       mark('Ps',q,ps,'B2 B5',buyer?null:{key:'z',axis:'y',map:n=>Math.abs(n-8)})],[],{xMax:124,yMax:18}),[
    claim(name+t(vertical?'完全無彈性，這一方的數量不隨價格改變。':'完全彈性，這一方面對的價格固定。',vertical?' is perfectly inelastic. Quantity on that side is fixed.':' is perfectly elastic. The price on that side is fixed.'),'*1 *2 *3'),
    claim(z?t(`買方付 ${pb} 元，賣方實收 ${ps} 元。${other}${tax?'承擔全部稅款':'獲得全部津貼'}，每單位 ${z} 元。`,
      `Buyers pay $${pb}. Sellers receive $${ps}. The entire $${z} ${tax?'tax falls on':'subsidy goes to'} ${other}.`):
      t('政策額為零，買賣雙方的價格相同，不計分擔比率。','The amount is zero. Prices coincide and incidence shares do not apply.'),'*4 *5 B1 B2'),
    claim((q===60?t('交易量維持 60。','Quantity stays at 60. '):t(`交易量由 60 變為 ${q}。`,`Quantity goes from 60 to ${q}. `))+t(`政府${tax?'收入':'支出'}為 ${format(z*q,3)} 元。`,
      `Government ${tax?'revenue':'spending'} is $${format(z*q,3)}.`),'*3 B4 B5')],
    prompt(t('若每單位金額改為 3 元，交易量是多少？','At $3 per unit, what is the quantity traded?'),vertical?60:tax?30:90,
      vertical?t('垂直線令數量固定。','The vertical schedule fixes quantity.'):t('另一方每元改變 10 個單位。','The other side responds by ten units per dollar.')),
    t('起點為 P = 8、Q = 60。另一條線每元改變 10 個單位。表中買賣雙方數字表示每單位稅項負擔或津貼得益。垂直線不提供有限的價格截距，本例只推算價格、交易量及歸宿。','Start at P = 8 and Q = 60. The other curve changes by ten units per dollar. Buyer and seller rows show tax burdens or subsidy gains per unit. A vertical curve has no finite price intercept. No total surplus is inferred.'),
    {key:'z',from:z?0:2})
},'稅負 稅收承擔 稅項負擔 完全彈性 完全無彈性 tax burden subsidy incidence elasticity')
