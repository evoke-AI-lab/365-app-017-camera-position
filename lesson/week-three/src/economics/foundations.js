import {unit,value as v,choice as c,plot,line,mark,claim as say,prompt as ask,yesNo,sheet,bars,compare,flow,format as f} from './lesson-tools.js'

export const foundations=[
unit('scarcity','A','免費入場就不稀少？|Free admission, scarce seats',[
  c('rule','分配準則|Allocation',['排隊|Queue','抽籤|Ballot','出價|Bids']),
  v('p','入場費 $|Ticket $',0,15,1,5),v('n','座位|Seats',4,14,1,8)
],({p,n,rule},t)=>{
  const q=16-p,gap=Math.max(0,q-n),e=16-n
  const rows=[['P',p,e],['Qd',q,n],['Qs',n,n],[t('短缺','Shortage'),gap,0]]
  const ration=[t('先到者獲座位，輪候時間是代價。','Those arriving first get seats. Waiting takes time.'),
    t('抽籤以運氣決定誰人入場。','A ballot selects entrants by chance.'),
    t('若改用競價，願付較高價格的人較易取得座位。','If seats are auctioned, those willing to pay more are more likely to win.')][rule]
  return sheet([t('門票','Ticket'),t('現價','Quote'),'E'],rows,plot('Q','P ($)',[
    line('D',[[0,16],[16,0]],'*2'),line('S',[[n,0],[n,16]],'*3'),
    line('',[[q,p],[n,p]],'A4',{tone:2})],[mark('E',n,e,'B*'),mark('D',q,p,'A2 A1',{key:'p',axis:'y'}),mark('S',n,p,'A3',{key:'n',axis:'x'})]),[
    say(t(`零價格下有 16 人想入場，但只有 ${n} 個座位，須作選擇。即使免費入場，座位仍是經濟物品。`,`At zero price, 16 people want ${n} seats. A seat is an economic good even with free admission.`),'*3'),
    say(t(`票價 ${p} 元時，需求量 ${q}，${gap?'短缺 '+gap+' 個座位':'沒有短缺'}。`,`At $${p}, ${q} want seats. ${gap?'The shortage is '+gap+'.':'There is no shortage.'}`),'A*'),
    say(gap?ration:t(`均衡票價為 ${e} 元。消除短缺不能消除稀少性。`,`The market clears at $${e}. Removing a shortage does not remove scarcity.`),'B* A4')],
    ask(t('保持座位數不變，哪個票價令市場達至均衡？','At what price would this market clear?'),e,`16 − P = ${n}`),
    t('相對於慾望，資源有限。競爭需要一項分配準則，按該準則作取捨即涉及歧視。免費物品在零價格下的可用數量足以滿足所有需求，例如特定環境下的普通空氣。','Resources are limited relative to wants. Competition requires a criterion that discriminates between users. A free good, such as ordinary air in some settings, is abundant enough at a zero price.'),
    {key:'p',from:e})
},'稀少性 競爭 歧視 免費物品 經濟物品 配給 scarcity discrimination rationing competition'),

unit('opportunity','A','義賣的一天值多少？|What does the fair cost?',[
  v('sales','售貨收入 $|Takings $',100,450,10,250),v('fee','材料費 $|Supplies $',0,140,10,60),
  v('wage','兼職收入 $|Shift pay $',0,300,10,160),v('ticket','已付訂金 $|Lost deposit $',0,100,10,50)
],({sales,fee,wage,ticket},t)=>{
  const alt=Math.max(wage,100),total=fee+alt
  const rows=[[t('收入','Sales'),sales],[t('顯性','Explicit'),fee],[t('隱含','Implicit'),alt],[t('成本','Cost'),total],[t('淨利益','Net'),sales-total]]
  return sheet([t('義賣','Fair'),'HK$'],rows,compare(t('辦義賣或改做其他活動','Fair versus alternatives'),rows),[
    say(t(`不辦義賣可賺 ${wage} 元或享受價值 100 元的閒暇。兩者不能兼得，最高放棄價值是 ${alt} 元。`,`Instead, work for $${wage} or enjoy leisure worth $100. Only the better option counts, $${alt}.`),'A3'),
    say(t(`顯性成本 ${fee} 元加隱含成本 ${alt} 元，機會成本共 ${total} 元。不可取回的 ${ticket} 元訂金無論如何已付。`,`Explicit cost $${fee} plus implicit cost $${alt} gives $${total}. The $${ticket} deposit is lost either way.`),'A2 A3 A4'),
    say(t(`淨利益為 ${sales-total} 元。${sales>total?'義賣較有利。':sales===total?'兩者同樣有利。':'其他活動較有利。'}`,`Net benefit is $${sales-total}. ${sales>total?'Choose the fair.':sales===total?'The choices tie.':'Prefer the alternative.'}`),'A1 A4 A5')],
    ask(t('若材料費再增加 20 元，舉辦義賣的機會成本是多少？','If supplies cost $20 more, what is the opportunity cost?'),total+20,`${fee} + 20 + ${alt} = ${total+20}`),
    t('假設學生以一日時間為限制，選擇能帶來最大淨利益的用途。經濟學研究人在局限下如何作出選擇。','The student maximises net benefit subject to a one-day time constraint. Economics studies choices under constraints.'))
},'機會成本 局限 既往 隱含 顯性 選擇 sunk implicit explicit opportunity cost'),

unit('interest','A','今天消費，明天要付多少？|Spend now or later?',[
  c('borrow','決定|Decision',['儲蓄|Save','借款|Borrow']),v('sum','金額 $|Amount $',100,1000,50,500),v('rate','年利率 %|Annual rate %',0,12,1,5)
],({sum,rate,borrow},t)=>{
  const i=sum*rate/100
  const rows=[[t('本金','Principal'),sum],[t('利息','Interest'),i],[t('本利和','Total'),sum+i]]
  return sheet([t('一年','Year'),'HK$'],rows,plot(t('利率 %','Rate %'),'$',[
    line('I',[[0,0],[12,sum*.12]],'A1 A2')],[mark('i',rate,i,'A2 A3',{key:'rate',axis:'x'})],[],{xMax:13,yMax:sum*.14}),[
    say(t(`本金 ${sum} 元，按年利率 ${rate}%，一年利息為 ${i} 元。`,`At ${rate}% a year, interest on $${sum} is $${i}.`),'A1 A2'),
    say(borrow?t(`今天提早使用資源，明年須償還 ${sum+i} 元。利息是提早取得資源的代價。`,`Using resources early means repaying $${sum+i} next year. Interest is the cost of early access.`):
      t(`現在少消費 ${sum} 元，一年後可得 ${sum+i} 元。利率上升使現時消費的機會成本上升。`,`Forgo $${sum} now for $${sum+i} in a year. A higher rate raises the opportunity cost of consuming now.`),'A1 A3')],
    ask(t('若年利率上升一個百分點，一年利息增加多少元？','If the annual rate rises one percentage point, how much more interest accrues?'),sum/100,`${sum} × 1% = ${sum/100}`),
    t('一年期，不計費用和通脹。其他因素不變，利率上升會增加儲蓄的誘因，個別家庭的儲蓄額未必增加。','One year, no fees or inflation. Other things equal, a higher rate strengthens the incentive to save. Actual household saving need not rise.'))
},'利息 利率 儲蓄 跨時期 borrowing interest saving'),

unit('coordination','A','午膳由誰決定？|Who decides lunch?',[
  c('rule','協調|Coordination',['慣例|Custom','指令|Command','市場|Market']),
  v('staff','工時|Hours',2,12,1,6),v('price','飯盒價格 $|Rice price $',10,40,1,18)
],({rule,staff,price},t)=>{
  const trays=staff*10,rice=Math.round(trays*(rule===0?.6:rule===1?.4:price>20?.8:price<20?.2:.5))
  const rows=[[t('飯盒','Rice'),rice],[t('麵盒','Noodles'),trays-rice],[t('總數','Total'),trays]]
  const method=[t('沿用慣例，每十盒有六盒飯。','Custom sets six rice boxes in every ten.'),
    t('管理者下令每十盒製作四盒飯。','A directive sets four rice boxes per ten.'),
    t(`麵盒售 20 元。按此供應規則，飯盒售價較高時廠商多製飯盒。`,`Noodles sell for $20. Under this supply rule, firms make more rice boxes when their price is higher.`)][rule]
  return sheet([t('食品','Food'),t('盒','Boxes')],rows,compare(t('用工與產量','Lunch production'),rows),[
    say(method,'A1 A2'),
    say(t(`生產甚麼？飯盒 ${rice} 盒，麵盒 ${trays-rice} 盒。怎樣生產？按每小時十盒，投入 ${staff} 個工時。`,`What? ${rice} rice and ${trays-rice} noodle boxes. How? Use ${staff} hours at ten boxes per hour.`),'*'),
    say(t('為誰生產？','For whom? ')+[t('按慣例讓年幼學生先取餐。','Younger pupils first by custom.'),t('按名冊派餐。','Recipients on an official list.'),t('願意且有能力付費的顧客。','Customers willing and able to pay.')][rule],'A3')],
    ask(t('保持生產方法不變，增加兩個工時後共可生產多少盒？','At the same productivity, how many boxes can be made with two extra hours?'),trays+20,`(${staff} + 2) × 10`),
    t('這是三種協調方式的例子。市場供應比例按飯盒價格高於、等於或低於麵盒，分別設為八成、五成或兩成。','These are illustrative arrangements. In the market case the rice share is 80%, 50% or 20% when its price is above, equal to or below that of noodles.'))
},'三個基本經濟問題 傳統 風俗 經濟制度 what how for whom economic systems'),

unit('property','A','攤位可否轉讓？|Who may transfer a stall?',[
  c('right','權利|Rights',['三權齊備|Full rights','禁止轉讓|No transfer','租金上繳|No rental income','共用攤位|Shared use']),
  v('bid','乙的估值 $|B values it at $',40,240,10,160),v('cost','交易費 $|Transfer cost $',0,80,10,10)
],({right,bid,cost},t)=>{
  const gains=bid-cost-100,ok=right===0&&gains>0
  const rows=[[t('甲使用','Use A'),100],[t('乙使用','Use B'),bid],[t('費用','Cost'),cost],[t('可增值','Gain'),Math.max(0,gains)]]
  const rule=[t('甲可獨自使用、收取租金和轉讓攤位。','A can exclude others, keep rents and transfer the stall.'),
    t('甲可使用和收租，但沒有轉讓權。','A can use the stall and retain rent but lacks transfer rights.'),
    t('租金須全部上繳，甲沒有收入專屬權。','All rents must be remitted. A lacks the exclusive right to income.'),
    t('甲無權排除他人，缺乏專享的使用權。','A cannot exclude others and lacks exclusive use.')][right]
  return sheet([t('估值','Value'),'HK$'],rows,compare(t('使用價值與交易費','Use values and transaction cost'),rows),[
    say(rule,'A1 A2'),
    say(t(`若可轉讓，乙的估值扣除費用後為 ${bid-cost} 元。比甲自用最多可多得 ${Math.max(0,gains)} 元。`,`If transferable, B’s net value is $${bid-cost}. A deal can add up to $${Math.max(0,gains)}.`),'A2 A3 A4'),
    say(ok?t('雙方可議價分享這項得益。','The parties can bargain to share that gain.'):right===0?t('沒有正的轉讓淨得益。','A transfer yields no positive net gain.'):
      t('權利受限時，不能據此假定雙方必能完成有利交易。','With restricted rights a beneficial trade is not assured.'),'A1 A4')],
    ask(t('若三項權利齊備，扣除交易費後，轉讓可帶來多少正淨得益？若沒有則填 0。','With all three rights, what positive net gain is possible after fees? Enter 0 if none.'),Math.max(0,gains),`max(0, ${bid} − ${cost} − 100)`),
    t('攤位的使用權、收入專屬權和轉讓權是不同的權利。界定產權有助價格機制把資源分配給估值較高的人。','Exclusive use, exclusive receipt of income and transfer are separate rights. Clearly defined rights facilitate allocation through prices.'))
},'私有產權 收入專屬權 專享 轉讓 rights ownership'),

unit('specialise','A','三明治換果汁|Sandwiches for juice',[
  c('open','安排|Arrangement',['各自生產|Self-sufficiency','專門化後交易|Specialise, trade'],1),
  v('trade','交換份數|Units exchanged',0,8,1,4)
],({open,trade},t)=>{
  const a=open?[10-trade,trade]:[5,2],b=open?[trade,10-trade]:[2,5]
  const both=a[0]>=5&&a[1]>=2&&b[0]>=2&&b[1]>=5
  return sheet([t('份','Units'),t('餐','Food'),t('汁','Juice')],[['A',...a],['B',...b],[t('合計','Total'),a[0]+b[0],a[1]+b[1]]],
    flow('A','B',[[t(`三明治 ${open?trade:0}`,`Meals ${open?trade:0}`),1,'A1 A2 A3'],[t(`果汁 ${open?trade:0}`,`Juices ${open?trade:0}`),-1,'B1 B2 B3']]),[
    say(t('各用一半時間生產兩種物品時，合共製作七份餐及七杯果汁。專門化可各製十份。','Splitting time equally yields seven of each good in total. Specialising yields ten of each.'),'*3'),
    say(t(`A 可享用 ${a[0]} 份餐和 ${a[1]} 杯果汁，B 則有 ${b[0]} 份餐和 ${b[1]} 杯。`,`A consumes ${a[0]} meals and ${a[1]} juices. B has ${b[0]} meals and ${b[1]} juices.`),'*1 *2'),
    say(open&&both?t('交易令兩人都能維持原有組合，還可享用更多。','Trade lets both retain their old bundles and enjoy more.'):
      t('專門化後仍須以合適條件交易，才能取得所需的另一物品。','After specialisation, suitable trades are needed to obtain the other good.'),'*')],
    ask(t('各自專門化後，以一換一，最少互換多少份，才可各自保留原有組合？','After specialisation, how many one-for-one exchanges are needed at minimum to preserve both original bundles?'),2,
      t('兩人都要取得至少兩份自己不再生產的物品。','Each needs at least two of the good no longer produced.')),
    t('同一時間內，A 可做十份餐或四杯果汁，B 相反。按一換一交易，不計交易費。','A can make ten meals or four juices. B has the reverse possibilities. One-for-one exchange, no trading costs.'))
},'專門化 交易 specialisation barter trade'),

unit('circular','A','一百元如何流回住戶？|Follow income around the economy',[
  v('p','每份售價 $|Unit price $',5,20,1,10),v('q','每日份數|Units per day',5,40,1,10),
  v('w','工資佔比 %|Wage share %',20,90,5,60)
],({p,q,w},t)=>{
  const y=p*q,wages=y*w/100
  return sheet([t('流量','Flow'),'HK$'],[[t('消費','Spending'),y],[t('工資','Wages'),wages],[t('利潤','Profit'),y-wages],[t('產值','Output'),y]],
    flow(t('住戶','Households'),t('廠商','Firms'),[[t('勞動等生產要素','Factor services'),1,'A2 A3'],[t(`收入 $${y}`,`Income $${y}`),-1,'A2 A3'],
      [t(`消費 $${y}`,`Spending $${y}`),1,'A1'],[t(`物品 ${q} 份`,`Goods × ${q}`),-1,'A4']]),[
    say(t(`住戶購買 ${q} 份最終物品，每份 ${p} 元。消費開支和產值同為 ${y} 元。`,`Households buy ${q} final goods at $${p} each. Spending and output both equal $${y}.`),'A1 A4'),
    say(t(`廠商把 ${wages} 元工資和 ${f(y-wages)} 元利潤分給住戶。貨幣流和實物流方向相反。`,`Firms pay households $${wages} in wages and $${f(y-wages)} in profit. Money and real flows run in opposite directions.`),'A2 A3')],
    ask(t('在這個循環中，住戶合共收到多少收入？','What is total household income?'),y,`${wages} + ${f(y-wages)} = ${y}`),
    t('兩部門封閉經濟。沒有政府、儲蓄、投資、中間投入或折舊，住戶擁有廠商，所有利潤全數分派。','A closed two-sector economy with no government, saving, investment, intermediate inputs or depreciation. Households own the firms and receive all profits.'))
},'封閉經濟 循環流程 收入 生產 支出 circular flow production income expenditure'),

unit('statements','A','數據可以判斷甚麼？|Can data settle the claim?',[
  c('claim','陳述|Claim',['票價上升|Fare rose','票價過高|Too expensive','車費應減|Cut the fare','人次下降|Trips fell']),
  v('fare','新票價 $|New fare $',4,12,1,10),v('trips','新人次|New trips',50,150,5,85)
],({claim,fare,trips},t)=>{
  const normative=[1,2].includes(claim),truth=claim===0?fare>8:trips<100
  const sentence=[t('票價上升了。','The fare rose.'),t('新票價太高。','The new fare is too high.'),t('公司應該減價。','The operator should cut fares.'),t('乘車人次下降了。','The number of trips fell.')][claim]
  return sheet([t('期間','Period'),t('前','Old'),t('後','New')],[[t('票價','Fare'),8,fare],[t('人次','Trips'),100,trips],[t('票款','Receipts'),800,fare*trips]],
    bars(t('以前期為 100 的指數','Index, previous period = 100'),[[t('票價','Fare'),fare/8*100,'*1'],[t('人次','Trips'),trips,'*2'],[t('票款','Receipts'),fare*trips/8,'*3']],{guide:100,max:110}),[
      say(sentence+' '+(normative?t('這是規範性陳述，涉及價值判斷。','This is normative. It involves a value judgement.'):
        t(`這是實證性陳述，可由事實檢驗。數據${truth?'支持':'推翻'}這句話。`,`It is positive and testable. The data ${truth?'support':'refute'} it.`)),claim===3?'*2':'*1'),
      say(t(`票款由 800 元變為 ${fare*trips} 元。單憑兩期數據，不能斷定人次變動全由票價引致。`,`Receipts change from $800 to $${fare*trips}. A two-period comparison cannot isolate the effect of fares on trips.`),'*')],
    yesNo(t,t('若實證性陳述被數據推翻，會否變成規範性陳述？','Does refuting a positive statement make it normative?'),false,
      t('是否可由事實推翻，與它實際上是否正確是兩回事。','Testability and truth are separate questions.')),
    t('圖以各項前期數值為 100。你支持減價嗎？請說明你重視的目標和需要檢驗的效果。','Each previous value is 100. Would you support a fare cut? State your objective and an effect to test.'))
},'實證性 規範性 價值判斷 positive normative')
]
