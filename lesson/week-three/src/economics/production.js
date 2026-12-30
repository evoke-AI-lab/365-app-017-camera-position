import {unit,value as v,choice as c,plot,line,mark,claim as say,prompt as ask,yesNo,sheet,bars,compare,flow,format as f,sum} from './lesson-tools.js'

const list=n=>Array.from({length:n},(_,i)=>i+1)
const firms=['獨資|Sole proprietor','普通合夥|Partnership','私人有限公司|Private company','公眾有限公司|Public company','公有制|Public ownership']
const divisions=['簡單分工|Simple','複雜分工|Complex','區域分工|Regional']
const mergers=['另一餅店|Another bakery','麵粉廠|Flour mill','餅店分銷商|Distributor','糖果廠|Sweet maker','旅館|Hotel']
export const production=[
unit('ownership','B','誰要償還店舖的債務？|Who pays the firm’s debts?',[
  c('kind','所有權|Ownership',firms),v('debt','負債（千元）|Debt ($000)',20,200,10,120),
  v('assets','資產（千元）|Assets ($000)',10,150,10,80)
],({kind:k,debt,assets},t)=>{
  const lack=Math.max(0,debt-assets),due=k<2?lack:0
  const rows=[[t('負債','Debt'),debt],[t('資產','Assets'),assets],[t('不足','Gap'),lack],[t('私人承擔','Personal'),due]]
  const feature=[
    t('只有一名東主，能自行決策，須負無限責任。','One proprietor makes decisions and bears unlimited liability.'),
    t('兩名合夥人可分工和合資，但一般均須為商號債務負無限責任。','Two partners pool funds and skills. Each bears unlimited liability for the firm’s debts.'),
    t('本例有三名股東。私人有限公司限制股份轉讓，不能公開招股。','Three shareholders here. A private company restricts share transfers and cannot invite public subscriptions.'),
    t('本例有一百名私人股東。公眾有限公司可向公眾集資，並非必然由政府擁有。','Here 100 private shareholders own a public company. It can raise funds from the public. This does not imply state ownership.'),
    t('本例由政府擁有，沒有私人東主。香港郵政是本地公營例子。','The operation belongs to government. There is no private proprietor. Hongkong Post illustrates public provision.')
  ]
  return sheet([t('千元','$000'),'HK$'],rows,compare(t('清償後的差額（千元）','Debt and assets ($000)'),rows),[
    say(feature[k],'A1 A2'),
    say(t(`資產不足額為 ${lack} 千元。`,`The asset shortfall is $${lack*1000}. `)+(k<2?
      t(`東主或合夥人合共須另付 ${due} 千元。`,`The owners must cover a total of $${due*1000}.`):
      k===4?t('如何處理由公營安排決定。','Public arrangements determine how it is covered.'):
      t('公司有獨立法人地位。股款已繳足，股東毋須另付。','The company is a separate legal person. Shares are fully paid, so shareholders owe no further contribution.')),'A3 A4')],
    ask(t('若改由一名獨資東主經營，須以私人資產另付多少千元？','For a sole proprietor, how much personal liability remains, in $000?'),lack,`max(0, ${debt} − ${assets})`),
    t('廠商決定生產及聘用要素。例中無私人擔保。股份有限公司股東一般以未繳股款為限。私人公司的成員人數一般以 50 為限，法定例外另計。','Firms make production and hiring decisions. No personal guarantees. Shareholder liability is normally limited to unpaid share capital. Private companies generally have at most 50 members, subject to statutory exceptions.'))
},'所有制 私有制 公有制 獨資 合夥 有限責任 法律地位 shares ownership unlimited liability'),

unit('finance','B','發股票還是債券？|Shares or bonds?',[
  c('fund','集資|Finance',['發債|Bonds','發股|Shares']),v('surplus','可分配前盈餘 $|Surplus $',0,300,10,120),
  v('rate','票面年息 %|Coupon %',1,12,1,6)
],({fund,surplus,rate},t)=>{
  const interest=10*rate,pay=fund?surplus/2:interest
  const rows=[[t('可用','Available'),surplus],[t('利息','Interest'),fund?0:interest],[t('新股息','Dividend'),fund?pay:0],[t('原股東餘額','Residual'),surplus-pay]]
  return sheet([t('年度','Year'),'HK$'],rows,compare(t('集資 1,000 元後的分配','After raising $1,000'),rows),[
    say(fund?t('發股令新股東取得一半擁有權。假定本例把全部盈餘按股權分派。','New shares give investors half of the ownership. Assume all available surplus is distributed.'):
      t(`發債不改變擁有權。債權人按約收取每年 ${interest} 元利息，到期獲償還本金。`,`Bonds leave ownership unchanged. Creditors are owed $${interest} yearly and principal at maturity.`),'A1 A2 A3'),
    say(t(`新投資者本年應得 ${pay} 元，原股東餘額為 ${surplus-pay} 元。`,`New investors are due $${pay} this year. The residual is $${surplus-pay}.`)+
      (pay>surplus?t('公司須另覓資金付息。',' The firm must find other funds to meet interest.'):''),'A1 A4')],
    ask(t('按所選票息，若發債而非發股，公司每年須付多少利息？','At this coupon, what annual interest is due if the firm issues bonds?'),interest,`1,000 × ${rate}%`),
    t('只比較兩個假設方案。股息沒有保證，股東可分享增長並可能有投票權。債券有合約付款和優先申索權，仍有違約風險。','Two assumed contracts. Dividends are uncertain, with scope for growth and voting rights. Bondholders have contractual claims and priority over shareholders but face default risk.'))
},'股票 債券 集資 股息 股東 bonds shares capital'),

unit('sectors','B','從番茄田到餐桌|From farm to table',[
  c('use','買家|Buyer',['家庭|Household','餐廳|Restaurant']),
  v('farm','農場售價 $|Farm sale $',2,10,1,6),v('factory','加工增值 $|Processing $',1,10,1,4),v('service','零售增值 $|Retail $',1,8,1,3)
],({farm,factory,service,use},t)=>{
  const total=farm+factory+service
  const rows=[[t('初級','Primary'),farm,farm],[t('二級','Second.'),farm+factory,factory],[t('三級','Tertiary'),total,service]]
  return sheet([t('階段','Stage'),t('售價','Sale'),t('增值','VA')],rows,
    flow(t('供應者','Seller'),t('買家','Buyer'),[[t(`番茄 $${farm}`,`Tomatoes $${farm}`),1,'*1'],[t(`製醬 $${farm+factory}`,`Sauce $${farm+factory}`),1,'*2'],[t(`零售 $${total}`,`Shop $${total}`),1,'*3']]),[
    say(t(`農場採收、工廠製醬、商店零售，分別屬初級、二級及三級生產。增值合共 ${total} 元。`,`Harvesting is primary, processing secondary and retailing tertiary. Value added totals $${total}.`),'B*'),
    say(use?t('餐廳買醬製作餐點，這瓶醬是生產者物品。','The restaurant uses the sauce in meals. It is a producer good.'):
      t('家庭買醬自用，這瓶醬是消費品。','The household buys the sauce for direct use. It is a consumer good.'),'A*')],
    ask(t('本例中把三個售價相加，會把增值多計多少元？','How much would adding the three sales overstate value added here?'),2*farm+factory,`${farm} + ${farm+factory}`),
    t('假設農場沒有中間投入。香港 2023 年按當時基本價格計算的本地生產總值中，服務業佔 93.5%，製造業佔 1.0%。資料來自《香港統計數字一覽》2026 年版。','Assume no intermediate farm inputs. In Hong Kong in 2023, services made up 93.5% of GDP at current basic prices and manufacturing 1.0%. Source: Hong Kong in Figures 2026.'))
},'初級 二級 三級 生產者物品 消費品 producer consumer goods production stages'),

unit('publicgoods','B','同一盞燈能否共用？|Can everyone share the light?',[
  c('good','物品|Good',['街燈|Street light','麵包|Bread']),v('people','使用人數|Users',2,30,1,8)
],({good,people},t)=>{
  const need=good?people:1
  const rows=[[t('人數','Users'),people],[t('所需件數','Units'),need],[t('新增一人','Extra unit'),good]]
  return sheet([t('項目','Item'),'n'],rows,compare(t('照明或每人一個麵包','Lighting or one bun per person'),rows),[
    say(good?t('一個麵包被吃掉，別人便不能再吃。可把沒有付款的人排除，麵包是私用品。','Once a bun is eaten nobody else can eat it. Non-payers can be excluded. It is a private good.'):
      t('在照明範圍內，一人受惠不會減少別人的照明，也難以排除他人。這裏的街道照明是共用品。','Within the lit area, one person’s use leaves others’ light intact and exclusion is impractical. This lighting is a public good.'),'A1 A2'),
    say(t(`多一名使用者，所需數量增加 ${good} 件。是否由政府供應並非分類準則。`,`An extra user needs ${good} additional units. The provider does not determine the classification.`),'A3')],
    yesNo(t,t('由政府免費派發的麵包是共用品嗎？','Is a bun given away by government a public good?'),false,
      t('消費仍具競爭性，亦可排除他人。','Consumption remains rival and excludable.')),
    t('共用品同時具非競爭性及非排他性。假設街燈覆蓋整個場地，沒有擠迫。','A public good is both non-rival and non-excludable. The lamp covers the whole site with no congestion.'))
},'私用品 共用品 非競爭 非排他 public private excludable rival'),

unit('division','B','分工一定划算嗎？|When does specialisation pay?',[
  c('kind','分工|Division',divisions,1),v('orders','訂單量|Orders',10,100,10,60),
  v('delay','協調耗時|Coordination min',0,90,5,30)
],({kind,orders,delay},t)=>{
  const minute=[5,4,3][kind],fixed=[10,20,35][kind]
  const total=orders*minute+fixed+delay
  const rows=[[t('各自完成','Alone'),orders*6],[t('分工製作','Tasks'),orders*minute],[t('協調準備','Setup'),fixed+delay],[t('合共','Together'),total]]
  const cases=[t('師傅各自專做一款完整麵包，是簡單分工。','Each baker specialises in a whole product. This is simple division.'),
    t('揉麵、烤焗、包裝由不同人負責，是複雜分工。','Separate workers knead, bake and pack. This is complex division.'),
    t('不同地區分別專門生產麵粉和麵包，是區域分工。','Different regions specialise in flour and buns. This is regional division.')]
  return sheet([t('時間','Time'),'min'],rows,compare(t('同一批訂單所需總工時（分鐘）','Total labour time in minutes'),rows),[
    say(cases[kind]+' '+t(`熟練後每份只需 ${minute} 分鐘。`,`Practice cuts processing time to ${minute} minutes per unit.`),'A1 A2'),
    say(t(`計入準備和協調後，分工合共需 ${total} 分鐘，與各自完成相差 ${Math.abs(total-orders*6)} 分鐘。`,`Including setup, division takes ${total} minutes. The difference is ${Math.abs(total-orders*6)} minutes.`),'A1 A3 A4')],
    yesNo(t,t('若訂單減半，分工仍比各自完成省時嗎？','With half the orders, would division save time?'),orders/2*minute+fixed+delay<orders*3,
      t('比較減半後的工時，固定準備時間不變。','Compare times with half the output and unchanged setup time.')),
    t('分工可減少轉換工序的時間，卻可能使工作單調及增加互相依賴。市場規模、工序可分程度及運輸條件會限制分工。','Division can reduce changeover time but increase monotony and dependence. Market size, task divisibility and transport constrain it.'))
},'分工 簡單 複雜 區域 specialisation division labour'),

unit('labour','B','工時、效率與工資|Hours, productivity and pay',[
  c('method','支薪|Pay',['計時|Time rate','計件|Piece rate','底薪加佣金|Salary + commission']),
  v('workers','工人|Workers',1,8,1,3),v('hours','每人工時|Hours each',2,8,1,6),
  v('speed','每工時件數|Units per hour',2,10,1,5)
],({workers,hours,speed,method},t)=>{
  const h=workers*hours,q=h*speed
  const wages=[h*60,q*12,h*40+q*4]
  const rows=[[t('總工時','Hours'),h],[t('總產量','Output'),q],[t('每工時','Per hr'),speed],[t('工資 $','Pay $'),wages[method]]]
  return sheet([t('本日','Daily'),'n'],rows,bars(t('三種支薪方法的工資總額（元）','Daily payroll ($)'),[[t('計時','Time'),wages[0],'A1 A4'],[t('計件','Piece'),wages[1],'A2 A3 A4'],[t('混合','Mixed'),wages[2],'*']]),[
    say(t(`每日勞力供應為 ${workers} × ${hours} = ${h} 工時。平均勞動生產力為 ${q} ÷ ${h} = ${speed} 件。`,`Daily labour supply is ${workers} × ${hours} = ${h} worker-hours. Output per worker-hour equals ${q} ÷ ${h} = ${speed}.`),'A1 A2 A3'),
    say([t('計時收入較穩定，但增產誘因較弱。','Time rates provide stability but weaker output incentives.'),t('計件鼓勵增產，也可能忽略品質。','Piece rates reward output, possibly at the expense of quality.'),t('底薪提供保障，佣金保留銷售誘因。','A basic salary provides security. Commission rewards sales.')][method],'A4')],
    ask(t('同樣工時下，若每工時多做一件，總產量是多少？','With the same hours but one more unit per worker-hour, what is output?'),h*(speed+1),`${h} × ${speed+1}`),
    t('每小時 60 元、每件 12 元，或每小時 40 元加售出每件 4 元，假設全數售出。人口結構及工資影響勞力供應，培訓及人均資本影響生產力。','Rates are $60/hour, $12/unit or $40/hour plus $4 per sale. All output sells. Demographics and wages affect labour supply. Training and capital per worker affect productivity.'))
},'勞力 勞動生產力 工資 計時 計件 labour productivity wages'),

unit('mobility','B','轉工還是搬遷？|Change occupation or location?',[
  c('kind','轉變|Move',['跨區工作|New district','轉換職業|New occupation']),
  v('gain','每月增薪 $|Monthly raise $',100,1200,100,600),v('months','工作月數|Months',1,12,1,6),v('barrier','一次成本 $|Upfront cost $',0,5000,250,1500)
],({kind,gain,months,barrier},t)=>{
  const change=months*(gain-(kind?0:200))-barrier
  const rows=[[t('增薪','Raise'),gain*months],[t('交通','Travel'),kind?0:months*200],[t('轉換費','Switch'),barrier],[t('淨增','Net'),change]]
  return sheet([t('轉職','Job'),'HK$'],rows,compare(t('在選定期間增加的收入及成本','Income and costs over the period'),rows),[
    say(kind?t('轉職反映職業流動性，培訓及認可資格影響轉職成本。','A career change tests occupational mobility. Training and credentials affect switching costs.'):
      t('跨區工作反映地域流動性。交通、住屋及家庭因素影響流動。','A new district tests geographical mobility. Transport, housing and family ties matter.'),'A2 A3'),
    say(t(`${months} 個月內增薪共 ${months*gain} 元，扣除轉換及額外交通費後，淨收入改變 ${change} 元。`,`The raise totals $${months*gain} over ${months} months. Net income changes by $${change} after switching and travel costs.`),'*')],
    ask(t('若有人全數支付一次成本，淨收入會改變多少元？','What is the net change if someone pays all upfront costs?'),change+barrier,`${gain*months} − ${kind?0:months*200}`),
    t('跨區工作每月另付 200 元交通費。比較金錢因素，其他條件不變。','Working in another district costs $200 extra a month. Compare money values, other things equal.'))
},'地域流動性 職業流動性 mobility'),

unit('capital','B','工場能否擴充？|Can the workshop grow?',[
  v('buy','添置機器|New machines',0,15,1,8),v('wear','折舊等值|Wear in units',0,10,1,5),
  v('rate','年利率 %|Rate %',0,12,1,5)
],({buy,wear,rate},t)=>{
  const end=50+buy-wear,interest=buy*rate*10
  const rows=[[t('期初','Start'),50],[t('投資','Gross I'),buy],[t('折舊','Wear'),wear],[t('期末','End'),end]]
  return sheet([t('資本','Capital'),t('部','Units')],rows,compare(t('資本存量與流量','Capital stock and flows'),rows),[
    say(t(`淨投資為 ${buy} − ${wear} = ${buy-wear} 部。期末資本存量為 ${end} 部。`,`Net investment is ${buy} − ${wear} = ${buy-wear} machines. Closing stock is ${end}.`),'*'),
    say(t(`每部借款 1,000 元，一年利息共 ${interest} 元。利率上升會削弱借款投資的誘因。`,`Borrowing $1,000 per machine costs $${interest} in annual interest. Higher rates discourage investment financed by borrowing.`),'A2')],
    ask(t('若要資本存量不變，須添置多少部機器？','How many machines keep the stock constant?'),wear,t('總投資等於折舊。','Gross investment equals depreciation.')),
    t('資本由人製造，累積資本要犧牲現時消費。折舊源於磨損及過時。天然資源屬土地，天然稟賦不能靠人製造。香港天然資源較少，依靠人力和基建。企業家負責決策及承擔風險。','Capital is made by people. Accumulation sacrifices present consumption. Wear and obsolescence cause depreciation. Land is the natural endowment. Hong Kong relies on labour and infrastructure with limited natural resources. Entrepreneurs decide and bear risk.'))
},'生產要素 土地 企業家 資本 折舊 累積 capital depreciation land entrepreneur'),


unit('marginal','B','多一名工人，多做多少？|What does the next worker add?',[
  c('read','由哪一欄推算？|Start with',['總產量 TP|Total TP','平均產量 AP|Average AP','邊際產量 MP|Marginal MP']),
  v('n','第幾名工人|Worker number',1,5,1,3),v('tools','生產效率倍數|Productivity factor',1,3,1,1)
],({n,tools,read},t)=>{
  const mp=[8,12,10,6,4].map(x=>x*tools)
  const tp=[0,...list(5).map(j=>sum(mp.slice(0,j)))],ap=list(5).map(i=>tp[i]/i)
  const rows=list(5).map(i=>[String(i),tp[i],ap[i-1],mp[i-1]])
  const labels=['TP','AP','MP'],v=read===0?tp[n]:read===1?ap[n-1]:mp[n-1]
  const group='ABC'[read]
  const refs='*'+n
  return sheet(['L',...labels],rows,plot('L',t('產量','Units'),labels.map((k,i)=>line(k,rows.map((r,j)=>[j+1,r[i+1]]),'ABC'[i]+'*')),
    [mark('L'+n,n,v,refs,{key:'n',axis:'x'})],[],{xMax:5.5,yMax:42*tools}),[
    say(t(`僱用 ${n} 人，總產量 ${tp[n]}。平均產量為 ${tp[n]} ÷ ${n}，約 ${f(ap[n-1])}。`,`With ${n} workers, TP is ${tp[n]}. AP is ${tp[n]} ÷ ${n}, about ${f(ap[n-1])}.`),`A${n} B${n}`),
    say(t(`第 ${n} 人的邊際產量為 ${tp[n]} − ${tp[n-1]} = ${mp[n-1]}。各人的邊際產量相加可得總產量。`,`Worker ${n} adds ${tp[n]} − ${tp[n-1]} = ${mp[n-1]}. Summing the marginal products yields TP.`),'A* C*'),
    say(t('工場固定。從第三名工人起，邊際產量下降，總產量仍上升。','Workshop size is fixed. From the third worker, MP falls even as TP rises.'),'*')],
    ask([t('第 4 名工人的邊際產量是多少？','Find the fourth worker’s MP.'),t('按第三人的 AP 推算三人的 TP。','Use AP at three workers to find TP.'),t('由 MP 推算五人的 AP。','Use MP to find AP at five workers.')][read],[mp[3],tp[3],ap[4]][read],['MP₄ = TP₄ − TP₃','TP₃ = AP₃ × 3','AP₅ = ΣMP ÷ 5'][read]),
    t('短期至少有一項固定要素，長期所有要素可變。技術及其他要素不變，持續加入相同單位的可變要素，其邊際產量最終會遞減。零名工人的產量是零。','At least one factor is fixed in the short run. All can vary in the long run. With technology and other inputs fixed, successive identical units of a variable input eventually yield diminishing marginal product. TP at zero workers is zero.'),
    {key:'n',from:1})
},'邊際回報遞減 短期 長期 固定要素 邊際產量 TP AP MP diminishing returns variable fixed'),

unit('costs','B','租金增加會改變邊際成本嗎？|Does rent affect marginal cost?',[
  c('read','推算|Find',['平均成本 AC|Average cost','總成本 TC|Total cost','邊際成本 MC|Marginal cost']),
  v('rent','固定成本 $|Fixed cost $',0,50,5,20),v('price','每件材料加價 $|Extra cost per unit $',0,10,1,0),
  v('n','產量 Q|Output Q',1,5,1,4)
],({rent,price,n,read},t)=>{
  const mc=[8,10,12,16,24].map(x=>x+price)
  const total=i=>rent+sum(mc.slice(0,i))
  const rows=list(5).map(i=>[i,total(i),total(i)/i,mc[i-1]])
  const series=['TC','AC','MC']
  return sheet(['Q',...series],rows,plot('Q','$',series.map((k,i)=>line(k,(i?[]:[[0,rent]]).concat(rows.map(r=>[r[0],r[i+1]])),'ABC'[i]+'*')),
    [mark('Q'+n,n,rows[n-1][[2,1,3][read]],'*'+n,{key:'n',axis:'x'})],[],{xMax:5.5,yMax:183}),[
    say(t(`生產 ${n} 件，固定成本 ${rent} 元加可變成本 ${total(n)-rent} 元，總成本為 ${total(n)} 元。`,
      `At ${n} units, fixed cost $${rent} plus variable cost $${total(n)-rent} gives total cost $${total(n)}.`),'A*'),
    say(t(`平均成本為 TC ÷ Q，約 ${f(total(n)/n)} 元。第 ${n} 件的邊際成本為 ${total(n)} − ${total(n-1)} = ${mc[n-1]} 元。`,
      `AC is TC ÷ Q, about $${f(total(n)/n)}. MC for unit ${n} is ${total(n)} − ${total(n-1)} = $${mc[n-1]}.`),'B* C*'),
    say(t('租金不隨產量改變，故只調高租金不影響 MC。','Rent does not vary with output. Higher rent alone leaves MC unchanged.'),'A* C*')],
    ask([t('已知 TC，求第 5 件時的 AC。','From TC, find AC at five units.'),t('用 MC 和固定成本推算生產三件的 TC。','Use MC and fixed cost to find TC at three units.'),t('按 AC 還原 TC，求第 4 件的 MC。','Recover TC from AC and find MC for the fourth unit.')][read],[total(5)/5,total(3),mc[3]][read],['TC₅ ÷ 5','FC + MC₁ + MC₂ + MC₃','4 × AC₄ − 3 × AC₃'][read]),
    t('全部金額以元計。即使零產量仍須支付租金，材料費隨產量變動。','All amounts in dollars. Rent is due even at zero output. Material costs vary with output.'),{key:'rent',from:0})
},'生產成本 平均成本 總成本 邊際成本 TC AC MC FC VC'),

unit('scale','B','誰的規模擴大了？|Whose scale has changed?',[
  c('type','成因|Cause',['專用設備|Specialised plant','管理複雜|Coordination','供應網絡|Supplier network','爭用土地|Land competition']),
  v('factor','規模倍數|Scale factor',1,4,1,2)
],({type,factor},t)=>{
  const external=type>1,down=type%2===0
  const ac=20+(down?-1:1)*(factor-1)*3
  const qty=external?100:100*factor
  const rows=[['Q',100,qty],['TC',2000,ac*qty],['AC',20,ac]]
  const name=[t('內部規模經濟','internal economies of scale'),t('內部規模負經濟','internal diseconomies of scale'),t('外部規模經濟','external economies of scale'),t('外部規模負經濟','external diseconomies of scale')][type]
  return sheet([t('工場','Firm'),t('原有','Before'),t('現時','Now')],rows,
    bars(t('平均成本（元）','Average cost ($)'),[[t('原有','Before'),20,'A*'],[t('現時','Now'),ac,'B*']],{max:30}),[
    say(external?t(`行業規模是原來的 ${factor} 倍，本廠產量維持 100。`,`Industry scale is ${factor} times its initial size. This firm still produces 100 units.`):
      t(`本廠擴張至原來的 ${factor} 倍，長期產量為 ${qty}。`,`The firm operates at ${factor} times its original scale and produces ${qty} units in the long run.`),'*1'),
    say(t(`AC = ${ac*qty} ÷ ${qty} = ${ac} 元。`,`AC = ${ac*qty} ÷ ${qty} = $${ac}. `)+(factor===1?t('規模未變。','Scale is unchanged.'):t(`這是${name}。`,`This illustrates ${name}.`)),'*2 *3')],
    yesNo(t,t('只要總成本上升，便可斷定出現規模負經濟嗎？','Is a higher total cost enough to prove diseconomies?'),false,
      t('要比較平均成本，並辨認是廠商還是行業規模改變。','Compare average cost and identify whose scale changed.')),
    t('專用設備可節省單位成本，層級增加可使協調困難。行業擴張可吸引專門供應商，也可推高地租。','Specialised plant can cut unit cost. More layers can hinder coordination. Industry growth may attract specialist suppliers or raise rents.'),{key:'factor',from:1})
},'內部 外部 規模經濟 規模負經濟 economies diseconomies scale'),

unit('integration','B','餅店與誰結合？|Whom should the bakery join?',[
  c('partner','伙伴|Partner',mergers),v('savings','每月節省 $|Monthly saving $',0,1000,50,500),
  v('extra','協調成本 $|Coordination $',0,800,50,250)
],({partner:k,savings,extra},t)=>{
  const description=[t('同一行業、同一階段，屬橫向結合，可擴大市場佔有率。','Same product and stage. Horizontal integration can expand market share.'),
    t('結合上游供應商，是向後縱向結合，可穩定麵粉供應。','Backward vertical integration may secure flour supplies.'),
    t('結合下游分銷商，是向前縱向結合，可控制銷售渠道。','Forward vertical integration can secure distribution.'),
    t('兩廠產品不同，卻可共用零售網絡，是側向結合。','Related products share a retail network. This is lateral integration.'),
    t('兩者業務無關，是集團結合，可分散業務風險。','These unrelated activities form a conglomerate, potentially spreading risk.')]
  const rows=[[t('原成本','Before'),2000],[t('節省','Saving'),savings],[t('新增','Extra'),extra],[t('結合後','After'),2000-savings+extra]]
  return sheet([t('每月','Month'),'HK$'],rows,compare(t('合計營運成本（元）','Combined operating costs ($)'),rows),[
    say(description[k],'A1 A4'),say(t(`每月節省 ${savings} 元，另付 ${extra} 元，淨節省為 ${savings-extra} 元。`,
      `Monthly savings of $${savings} less $${extra} in new costs give a net saving of $${savings-extra}.`),'A2 A3 A4')],
    ask(t('餅店收購直接供貨的麵粉廠，屬哪種結合？','How would you classify buying the bakery’s flour supplier?'),1,description[1],
      [t('橫向','Horizontal'),t('向後縱向','Backward vertical'),t('向前縱向','Forward vertical'),t('側向','Lateral')]),
    t('假設產量不變。成本收益只是可能動機之一，市場競爭的影響須分開分析。','Output is held fixed. Cost savings are one possible motive. Effects on competition are a separate issue.'))
},'擴張 橫向 縱向 側向 集團 合併 integration lateral vertical horizontal conglomerate'),

unit('firm','B','最後一件還要生產嗎？|Should we make one more?',[
  c('target','目標|Objective',['利潤極大|Profit','市場佔有率|Market share','社會責任|Responsibility','非牟利服務|Service']),
  v('p','市場價格 $|Market price $',10,21,1,15),v('n','試產件數|Trial output',1,5,1,4)
],({target,p,n},t)=>{
  const mc=[5,8,11,14,17],cost=q=>4+sum(mc.slice(0,q)),profit=q=>p*q-cost(q)
  const q=mc.filter(x=>x<=p).length
  const rows=list(5).map(j=>[j,mc[j-1],cost(j),profit(j)])
  const options=[t('利潤是總收入減總成本。','Profit equals total revenue less total cost.'),
    t('若追求市場佔有率，廠商或願多售一件，接受較低利潤。','Aiming for market share, a firm may accept a lower profit to sell more.'),
    t('採用環保包裝可實踐社會責任，即使利潤減少。','Greener packaging may serve social goals even at a cost to profit.'),
    t('非牟利機構可重視服務人次多於剩餘收入。','A non-profit may value people served more than its surplus.')]
  return sheet(['Q','MC','TC','π'],rows,plot('Q','$',[line('MC',rows.map(row=>[row[0],row[1]]),'A* B*'),line('P',[[0,p],[5.35,p]],'A* C*',{tone:2})],
    [mark('Q',n,mc[n-1],'*'+n,{key:'n',axis:'x'}),mark('P',.8,p,'C*',{key:'p',axis:'y'})],[],{xMax:5.6,yMax:23}),[
    say(t(`生產 ${n} 件，利潤為 ${p} × ${n} − ${cost(n)} = ${profit(n)} 元。`,`At ${n} units, profit is ${p} × ${n} − ${cost(n)} = $${profit(n)}.`),'B* C*'),
    say(t(`受價廠商每多售一件增加收入 ${p} 元。${mc.includes(p)?`生產 ${q-1} 或 ${q} 件同樣`:`生產 ${q} 件`}可賺取最高利潤 ${profit(q)} 元。`,
      `Each unit adds $${p} to revenue for this price taker. ${mc.includes(p)?`${q-1} or ${q}`:q} units maximise profit at $${profit(q)}.`),'A* C*'),
    say(options[target],'*')],
    ask(t('最高利潤相同時選較高產量。會供應多少件？','If tied, choose the higher output. How many units will be supplied?'),q,
      t('從小至大計入邊際成本不高於價格的各件產品。','Include successive units with MC no higher than price.')),
    t('固定成本 4 元，最多生產五件。比較賺取正利潤的方案。每件產品的邊際成本給出增產所需的最低價格，故可由 MC 表找出供應量。','Fixed cost is $4, capacity five. Compare positive-profit optima. Each MC is the minimum price for adding that unit, so the MC schedule identifies quantity supplied.'),{key:'p',from:10})
},'受價廠商 邊際成本表 利潤極大化 其他目標 市場佔有率 price taker profit objectives')
]
