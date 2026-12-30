import {unit,value as v,choice as c,plot,line,mark,fill,columns,claim as say,prompt as ask,yesNo,sheet,bars,compare,format as f,sum} from './lesson-tools.js'
const compareBars=(t,rows)=>bars(t('價格比較（元）','Price comparison ($)'),rows.slice(0,2).flatMap(([name,p,z],i)=>[
  [name+' A',p,'A'+(i+1)+' A3',0],[name+' B',z,'B'+(i+1)+' B3',1]]))
const demandCases=[
  ['代替品加價|Substitute dearer',1,'咖啡加價，部分顧客改買奶茶。|When coffee costs more, some people switch to milk tea.'],
  ['輔助品加價|Complement dearer',-1,'常與奶茶一併購買的餐包加價，減少對奶茶的需求。|More expensive buns reduce demand for milk tea consumed with them.'],
  ['收入升，優等物品|Income up, normal',1,'若奶茶是優等物品，收入增加會提高需求。|If milk tea is a normal good, higher income raises demand.'],
  ['收入升，劣等物品|Income up, inferior',-1,'若奶茶是劣等物品，收入增加會減少需求。|If it is inferior, higher income reduces demand.'],
  ['預期加價|Expect a rise',1,'可預購的飲品券預期加價，買家提早購買。|An expected price rise brings purchases of prepaid drink vouchers forward.'],
  ['天氣轉熱|Hotter weather',1,'天氣轉熱，對凍奶茶的需求上升。|Hotter weather raises demand for iced tea.'],
  ['顧客減少|Fewer buyers',-1,'校內人數減少，市場需求下降。|A smaller school population reduces market demand.']
]
const supplyCases=[
  ['聯合供應|Joint supply',1,'牛肉加價鼓勵增產。牛皮是聯合產品，供應隨之增加。|Dearer beef encourages output, increasing the joint supply of hides.'],
  ['競爭性供應|Competitive supply',-1,'咖啡加價吸引店員轉做咖啡，可用於調製奶茶的資源減少。|Dearer coffee draws staff away from making tea.'],
  ['成本上升|Higher cost',-1,'原料價格上升令邊際成本上升，供應減少。|Dearer inputs raise marginal cost and reduce supply.'],
  ['技術進步|Better technology',1,'技術進步降低生產成本，供應增加。|Better technology reduces cost and increases supply.'],
  ['預期加價|Expect a rise',-1,'若物品可儲存，預期加價可令賣家保留存貨，減少現時供應。|For storable goods, expected price rises encourage sellers to hold back stock.'],
  ['天氣欠佳|Bad weather',-1,'風暴破壞農作物，供應減少。|Storm damage reduces crop supply.'],
  ['賣家增加|More sellers',1,'新廠商進入，市場供應增加。|Entry of new sellers increases market supply.']
]
function shiftLab(d){
  const cases=d?demandCases:supplyCases
  const which=d?'D':'S'
  return unit(d?'demand':'supply','C',d?'需求還是需求量？|Demand or quantity demanded?':'供應還是供應量？|Supply or quantity supplied?',[
    c('driver','其他因素|Other factor',cases.map(row=>row[0])),
    v('p','本身價格 $|Own price $',3,9,1,7),v('size','橫移幅度|Shift size',0,12,1,8)
  ],({driver,p,size},t)=>{
    const [,sign,why]=cases[driver],n=sign*size
    const q=x=>d?70-5*x:10+5*x
    const rows=[3,5,7,9].map(z=>[z,q(z),q(z)+n])
    if(!rows.some(r=>r[0]===p)){rows[p<6?1:2]=[p,q(p),q(p)+n]}
    const j=rows.findIndex(r=>r[0]===p)+1
    const lineData=s=>[[q(3)+s,3],[q(9)+s,9]]
    const active=q(p)+n
    const figure=plot('Q','P ($)',[line(which+'₀',lineData(0),'A*',{dashed:true,tone:3}),line(which+'₁',lineData(n),'B*',{tone:d?0:1}),
      line('',[[q(p),p],[active,p]],'*'+j,{tone:2})],[mark('A',q(p),p,'A'+j),mark('B',active,p,'B'+j,{key:'p',axis:'y'})],[],{xMax:72,yMax:11})
    return sheet(['P',which+'₀',which+'₁'],rows,figure,[
      say(size?t(why):t('其他因素不變，曲線沒有移動。','Other factors are unchanged. The curve stays put.'),'A* B*'),
      say(q(p)===active?t(`價格為 ${p} 元，${d?'需求量':'供應量'}維持 ${active}。`,`At $${p}, quantity ${d?'demanded':'supplied'} remains ${active}.`):t(`價格同為 ${p} 元，${d?'需求量':'供應量'}由 ${q(p)} 變為 ${active}。`,`At the same price of $${p}, quantity ${d?'demanded':'supplied'} changes from ${q(p)} to ${active}.`),'*'+j),
      say(d?t('其他因素不變，本身價格上升只令需求量沿同一需求曲線減少。','Other things equal, a higher own price reduces quantity demanded along the same curve.'):
        t('其他因素不變，本身價格上升只令供應量沿同一供應曲線增加。','Other things equal, a higher own price raises quantity supplied along the same curve.'),'B*')],
      ask(t('在新曲線上，若價格為 6 元，數量是多少？','At $6 on the new curve, what is the quantity?'),q(6)+n,
        `${which}₁ · Q = ${d?'70 − 5P':'10 + 5P'} ${n>=0?'+':'−'} ${Math.abs(n)}`),
      t('每個情境單獨比較。直線代表同一物品在其他因素改變前後的兩個價量關係，橫移幅度是假設。聯合供應和競爭性供應須區分。','Each case compares one good before and after a change in an outside factor. The shift size is assumed. Distinguish joint supply from competing uses of the same resources.'),{key:'size',from:0})
  },cases.map(row=>row[0]).join(' ')+' 替代品 需求定律 供應定律 related goods')
}
export const markets=[
unit('relative','C','同加運費，哪一款相對便宜？|A common delivery charge',[
  v('fee','每件運費 $|Charge per item $',0,30,1,10),v('minutes','每件等候分鐘|Wait per item (min)',0,30,5,10),
  v('hour','時間價值 $/h|Time value $/h',0,120,12,60)
],({fee,minutes,hour},t)=>{
  const cost=fee+minutes*hour/60,a=10+cost,b=20+cost
  const rows=[[t('普通','Basic'),10,a],[t('優質','Premium'),20,b],[t('比率','Ratio'),2,b/a]]
  return sheet([t('貨品','Type'),t('標價','List'),t('全價','Full')],rows,compareBars(t,rows),[
    say(t(`每件另付 ${fee} 元，等候時間成本 ${minutes*hour/60} 元。兩款全價格為 ${a} 元和 ${b} 元。`,
      `Add $${fee} plus $${minutes*hour/60} in waiting time per item. Full prices are $${a} and $${b}.`),'*1 *2'),
    say(t(`優質貨相對普通貨的價格由 2 倍變為約 ${f(b/a)} 倍。`,`The premium-to-basic price ratio moves from 2 to about ${f(b/a)}. `)+
      (cost?t('優質貨相對便宜，其他因素不變，消費者傾向提高其購買比例。','The premium good is relatively cheaper. Other things equal, buyers tend to increase its share.'):
        t('相對價格不變。','The relative price is unchanged.')),'*3')],
    ask(t('若只收每件 10 元運費，不計時間成本，比率是多少？','With a $10 delivery charge per item and no time cost, what is the ratio?'),1.5,'(20 + 10) ÷ (10 + 10) = 1.5'),
    t('A 是標價，B 是全價格。相對價格下降，並不表示優質貨的絕對購買量必定增加。','A denotes list price and B full price. A lower relative price does not guarantee a rise in the absolute quantity bought.'))
},'相對價格 全價格 需求定律 relative full price time'),
shiftLab(true),shiftLab(false),

unit('horizontal','C','把個別數表橫向相加|Add individual schedules',[
  c('side','曲線|Curve',['需求|Demand','供應|Supply']),v('p','價格 $|Price $',2,8,1,4),v('count','B 類人數|Number like B',1,4,1,2)
],({side,p,count},t)=>{
  const qa=x=>Math.max(0,side?2*x-4:14-2*x),qb=x=>Math.max(0,side?x-3:10-x)
  const total=x=>qa(x)+count*qb(x)
  const prices=[2,4,6,8]
  if(!prices.includes(p))prices[p<5?1:2]=p
  const rows=prices.map(x=>[x,qa(x),qb(x),total(x)])
  const plotLine=(name,fn,k,i)=>line(name,Array.from({length:7},(_,i)=>[fn(i+2),i+2]),k,{tone:i})
  const sideName=side?'S':'D'
  return sheet(['P','A','B',sideName],rows,plot('Q','P ($)',[plotLine('A',qa,'A*',1),plotLine('B',qb,'B*',3),plotLine(sideName,total,'C*',0)],
    [mark('M',total(p),p,'*'+(prices.indexOf(p)+1),{key:'p',axis:'y'})],[],{xMax:side?34:45,yMax:9}),[
    say(t(`在每個相同價格下，把一名 A 類和 ${count} 名 B 類的${side?'供應量':'需求量'}相加。`,`At each price add the quantities ${side?'supplied':'demanded'} by one A and ${count} like B.`),'A* B*'),
    say(t(`售價 ${p} 元，市場數量為 ${qa(p)} + ${count} × ${qb(p)} = ${total(p)}。不會把價格相加。`,
      `At $${p}, the market quantity is ${qa(p)} + ${count} × ${qb(p)} = ${total(p)}. Prices are not added.`),'C*')],
    ask(t('按目前價格，若多一名 B 類參與者，市場數量是多少？','At this price, what is the market quantity with one extra B?'),total(p)+qb(p),`${total(p)} + ${qb(p)}`),
    t('假設是私用品。A 和 B 欄各表示一人的數量，最低為零。','A private good. A and B each show the quantity for one person, bounded below by zero.'))
},'市場需求 市場供應 橫向總和 horizontal sum market demand supply'),

unit('ration','C','四張門票怎樣配給？|Who gets the tickets?',[
  c('rule','方法|Rule',['按出價|Highest bids','按輪候|Queue']),
  v('stock','現有門票|Tickets available',1,4,1,2),v('c','增產成本 $|Extra unit cost $',5,60,5,20)
],({stock,rule,c},t)=>{
  const bids=[60,45,30,15],order=rule?[3,0,2,1]:[0,1,2,3]
  const chosen=order.slice(0,stock)
  const rows=bids.map((n,i)=>['ABCD'[i],n,chosen.includes(i)?1:0])
  const mb=bids[stock]||0
  return sheet([t('人','User'),'MB',t('取得','Gets')],rows,
    bars(t('願意付出的代價（元），綠色表示獲票','Willingness to pay ($), green = ticket'),
      bids.map((n,i)=>[rows[i][0]+(chosen.includes(i)?' ✓':''),n,'*'+(i+1),chosen.includes(i)?5:3])),[
    say(t(`現有 ${stock} 張票。在所選規則下，獲票者願付總額為 ${sum(chosen.map(i=>bids[i]))} 元。按出價配給可把票交給估值最高的人。`,
      `With ${stock} tickets the recipients value them at $${sum(chosen.map(i=>bids[i]))} in total. Price rationing assigns stock to the highest bidders.`),'B* A*'),
    say(t(`若按估值高低配給，下一張的邊際利益為 ${mb} 元。與邊際成本 ${c} 元比較，${mb>c?'增產可增加總盈餘。':mb===c?'增產不改變總盈餘。':'不宜增產。'}`,
      `Under highest-value allocation the next ticket has MB $${mb} and MC $${c}. ${mb>c?'Produce it to raise surplus.':mb===c?'Surplus would not change.':'Do not expand.'}`),'A*')],
    ask(t('若按最高估值配給，現有門票的總利益最高是多少元？','Under highest-value allocation, what is the maximum total benefit from current stock?'),sum(bids.slice(0,stock)),
      bids.slice(0,stock).join(' + ')),
    t('每人最多買一張，按願意付出的代價出價。輪候次序為 D、A、C、B。配給決定誰可取得現有門票。其他因素不變，若演出票價相對其他活動的價格上升，主辦者便有誘因把場地和人手調往演出，增加場次和門票供應量。','Each bids their valuation for at most one ticket. Queue order D, A, C, B. Rationing assigns existing tickets. Other things equal, a rise in ticket prices relative to prices of other events encourages organisers to shift venues and staff towards shows, increasing performances and the quantity of tickets supplied.'))
},'價格功能 配給 資源配置 邊際利益 rationing allocation'),

unit('quality','C','限量會否改變品質？|Can a quota change quality?',[
  v('cap','件數配額|Unit quota',20,100,5,40),v('premium','優質貨每件差價 $|Extra price $',0,8,1,5),
  v('extra','升級成本 $|Upgrade cost $',0,6,1,3)
],({cap,premium,extra},t)=>{
  const high=cap*(4+premium-extra),normal=4*cap
  const rows=[[t('普通','Basic'),10,6,normal],[t('優質','High'),10+premium,6+extra,high]]
  return sheet([t('品質','Grade'),'P','AC',t('淨額','Net')],rows,
    bars(t('用盡配額的淨收入（元）','Net receipts using the quota ($)'),rows.map((r,i)=>[r[0],r[3],'*'+(i+1)])),[
    say(t(`兩款每件同佔一個名額。若售出全部 ${cap} 件，普通貨淨收入 ${normal} 元，優質貨 ${high} 元。`,
      `Both use one quota unit each. With ${cap} sales, net receipts are $${normal} for basic and $${high} for high quality.`),'C*'),
    say(t(`每件差價 ${premium} 元，額外成本 ${extra} 元。`,`The premium is $${premium} and extra cost $${extra}. `)+
      (premium>extra?t('若配額有效，而提升品質可增加每個名額的回報，賣家有升級誘因。','A binding quota encourages upgrading when it raises returns per slot.'):
      t('提升品質不會提高每個名額的回報。','Upgrading does not improve the return per slot.')),'A* B*')],
    ask(t('若每件額外成本再升 1 元，全部升級相對普通貨多賺多少？可填負數。','If upgrading costs $1 more per unit, what is the change in net receipts relative to basic goods?'),cap*(premium-extra-1),`${cap} × (${premium} − ${extra} − 1)`),
    t('原有配額圖假定同質物品。本例另許品質改變，假設兩款均可按所列價格售罄。須比較有無配額時的誘因，不能單憑數量上限斷定品質必然提升。','The original quota graph assumes a homogeneous good. Here quality can vary and every unit sells at the listed price. Compare incentives with and without a quota before predicting a change.'))
},'質素 配額 quota quality'),

unit('structure','D','有多少定價空間？|Who can set a price?',[
 c('type','市場結構|Structure',['完全競爭|Perfect competition','壟斷性競爭|Monopolistic competition','寡頭壟斷|Oligopoly','壟斷|Monopoly']),
 v('p','嘗試售價 $|Trial price $',8,14,1,11)
],({type:k,p},t)=>{
  const firms=[1000,60,3,1][k],labels=[t('大批相同農產品','A crop with many growers'),t('特色咖啡店','Differentiated cafés'),t('幾家電訊商','A few mobile networks'),t('獨家管道供水','One piped-water supplier')]
  const d=x=>k===0?(x>10?0:100):Math.max(0,100-[0,18,12,8][k]*(x-10))
  const rows=[[t('賣家','Sellers'),firms],[t('原銷量','Initial'),100],[t('新銷量','New'),d(p)],[t('收入','Sales'),d(p)*p]]
  const details=[t('同質產品、資訊完全，進出自由。單一小廠商是受價者，高於市價便失去買家。','Identical products, perfect information and free entry and exit. A small price taker loses its customers above market price.'),
    t('產品有差異、進入較容易。尋價者加價時未必失去所有顧客。','Products differ and entry is relatively easy. A price searcher may retain buyers after a rise.'),
    t('少數賣家互相依賴，進入有障礙。此圖假設其他賣家不跟隨改價。','A few interdependent sellers face barriers to entry. Rivals are assumed to hold prices fixed.'),
    t('只有一家供應，沒有相近代替品，進入障礙高。壟斷者仍受市場需求限制。','One supplier, no close substitute and strong barriers. A monopolist is still constrained by demand.')]
  return sheet([t('情境','Case'),'n'],rows,plot('Q','P ($)',[
    line('D',k?[[d(14),14],[d(8),8]]:[[0,10],[150,10]],'A1 A2 A3',{tone:0})],
    [mark('P',d(p),p,'A3 A4',{key:'p',axis:'y'})],[],{xMax:155,yMax:16}),[
    say(labels[k]+' · '+details[k],'A1 A2'),
    say(t(`試以 ${p} 元出售，銷量 ${d(p)}，總收入 ${p*d(p)} 元。`,
      `At $${p}, trial sales are ${d(p)} units and revenue is $${p*d(p)}.`),'A3 A4')],
    yesNo(t,t('只要市場上有多家賣方，便是完全競爭嗎？','Do several sellers necessarily imply perfect competition?'),false,
      t('還須看產品、買賣雙方數目、資訊、進出條件及定價能力。','Check the product, number of buyers and sellers, information, entry and pricing power.')),
    t('市場是促成交易的安排。四類均為理論模型，例子只是近似。前三類以眾多買家為例。完全競爭的水平線表示市價，試售點只示本廠最多能售出的 100 件。其他例子用假設銷量，不表示所有廠商的反應相同。','Markets are arrangements for exchange. These examples approximate ideal types with many buyers. In perfect competition the horizontal line marks market price. Trial sales are capped at the firm’s 100 units of capacity. Other sales responses are illustrative.'),{key:'p',from:10})
},'競爭 完全競爭 壟斷性競爭 寡頭 壟斷 市場結構 price taker price searcher oligopoly monopolistic'),

unit('barriers','D','為何只有一家網絡？|Why a single network?',[
  c('reason','進入障礙|Barrier',['自然壟斷|Natural monopoly','成立成本|Start-up cost','法例限制|Legal restriction','公有制|Public ownership']),
  v('fixed','每個網絡固定費 $|Fixed cost $',100,900,50,500),v('q','用戶數|Users',20,200,10,100)
],({reason:k,fixed,q},t)=>{
  const ac=j=>j*fixed/q+2
  const rows=[1,2,3].map(n=>[n,n*fixed+q*2,ac(n)])
  const why=[t('一個網絡可用較低總成本服務整個市場，形成自然壟斷的條件。','One network serves the market at lower total cost than several. This favours natural monopoly.'),
    t('高昂且難以收回的成立成本可阻嚇新廠商。','Large, hard-to-recover start-up costs may deter entrants.'),
    t('法例只准一名持牌人經營，限制進入。','An exclusive statutory licence restricts entry.'),
    t('若政府保留獨家供應權，私人廠商不能進入。','If government reserves exclusive provision, private entrants are excluded.')]
  return sheet([t('網絡','N'),'TC','AC'],rows,bars(t('平均成本（元）','Average cost ($)'),rows.map(([n,,x],i)=>[String(n),x,'*'+(i+1)])),[
    say(t(`用戶共 ${q} 人。一個網絡的平均成本為 ${f(ac(1))} 元，兩個網絡則為 ${f(ac(2))} 元。`,
      `For ${q} users, average cost is $${f(ac(1))} with one network and $${f(ac(2))} with two.`),'B*'),
    say(why[k],'A*')],
    ask(t('保持總用戶數，多建一個相同網絡使總成本增加多少？','With fixed total users, what extra cost does another network add?'),fixed,
      t('只有固定成本重複支付。','Only fixed cost is duplicated.')),
    t('每名用戶的可變成本為 2 元。公有制本身並不等於壟斷。即使同為一家供應，原因也可不同。','Variable cost is $2 per user. Public ownership alone need not imply monopoly. A single supplier can arise for different reasons.'))
},'壟斷力 來源 自然壟斷 法律限制 monopoly power barriers')
]
