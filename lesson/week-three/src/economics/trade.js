import {unit,value as v,choice as c,plot,line,mark,columns,fill,bars,flow,compare,claim as say,prompt as ask,yesNo,sheet,format as f,signed as sign,sum} from './lesson-tools.js'

const territories=['甲與乙|A and B','甲兩者佔優|A stronger in both','相同成本|Equal costs','乙擅長生產 X|B leads in X']
const tradePattern=[ [10,10,5,15],[20,20,5,15],[10,20,8,16],[10,30,8,8] ]
export function advantage({caseId,ratio,qty}){
  const [x1,y1,x2,y2]=tradePattern[caseId],a=y1/x1,b=y2/x2
  const sell=a<=b?0:1
  const A=(sell?a-ratio:ratio-a)*qty,B=(sell?ratio-b:b-ratio)*qty
  return {x1,y1,x2,y2,a,b,sell,A,B,mutual:A>0&&B>0}
}
const barriers=['從量關稅|Unit tariff','進口配額|Import quota','進口附加稅|Surcharge','禁運|Embargo']
export function smallEconomy({type,tariff,quota,world}){
  const p=type===1?Math.max(world,10-quota/10):type===3?10:Math.min(10,world+tariff)
  const qd=100-5*p,qs=5*p,m=qd-qs,spread=p-world
  const rent=type===1?spread*m:0,gov=type%2===0?tariff*m:0
  return {p,qd,qs,m,rent,gov}
}
const projects=['展覽推廣|Trade fair','協議減稅|Tariff deal','配額放寬|Quota eased','海外禁運|Foreign ban']
const items=['貨物出口|Goods exports','服務進口|Services bought','利息收入|Interest received','匯款往外地|Remittance sent','貨物進口|Goods imports','旅客訪港消費|Visitor spends','股息付予外地|Dividends paid','外來餽贈|Gift received','購入外地證券|Securities bought']
const transfers=['外來直接投資|FDI inflow','購入外國債券|Buy foreign bonds','外地貸款給本地|Inward loan','資本轉移收入|Capital transfer','償還外債本金|Repay principal']
const fxModes=['浮動匯率|Floating','固定匯率調整|New official parity']
const currency=(rate,fixed,t)=>rate>8?(fixed?t('本幣法定貶值','a devaluation'):t('本幣貶值','a depreciation')):rate<8?(fixed?t('本幣法定升值','a revaluation'):t('本幣升值','an appreciation')):t('匯價不變','no change in the exchange rate')
const status=(z,t)=>z===0?t('平衡','balance'):z>0?t('盈餘','surplus'):t('赤字','deficit')
const dcDate=t=>t('資料來自政府統計處《香港統計數字一覽》2026 年版。金額為當時市價，以十億港元計，經四捨五入，可作修訂。','Source — Hong Kong in Figures, 2026 edition. Figures in current HK$ billions are rounded and subject to revision.')
export const trade=[
unit('advantages','J','誰應專門生產哪種物品？|Absolute or comparative advantage?',[
 c('caseId','生產能力|Technology',territories,1),v('ratio','每 1 X 換取 Y|Y received for 1 X',.5,3.5,.25,2),v('qty','交易的 X|X traded',1,4,1,3)
],(params,t)=>{
  const {x1,y1,x2,y2,a,b,sell,A,B,mutual}=advantage(params)
  const {ratio:r,qty:q}=params
  const lead=(x,y)=>x>y?t('甲','A'):x<y?t('乙','B'):t('兩地相同','tie')
  const rows=[[t('甲','A'),x1,y1,a],[t('乙','B'),x2,y2,b],[t('交換','Trade'),q,q*r,r]]
  return sheet([t('地方','Place'),'X','Y','Y/X'],rows,
    bars(t('生產 1 X 的機會成本及貿易比率（Y）','Cost of 1 X and exchange ratio (Y)'),[
      ['A',a,'*1'],['B',b,'*2'],[t('比率','Terms'),r,'*3',2,{key:'ratio',axis:'x'}]
    ],{max:4}),[
    say(t(`相同資源下，可生產較多 X 的是${lead(x1,x2)}，Y 則是${lead(y1,y2)}。這反映絕對優勢。`,
      `With equal inputs, compare maximum output for absolute advantage. The leader in X is ${lead(x1,x2)}, in Y ${lead(y1,y2)}.`),'A1 B1 A2 B2'),
    say(a===b?t('兩地生產 1 X 放棄的 Y 相同，這個模型沒有比較成本差異，不能使雙方同時獲益。','Both forgo the same amount of Y per X. Equal opportunity costs leave no scope for mutual gains here.'):
      t(`${sell?'乙':'甲'}生產 X 的機會成本較低，具有比較優勢。貿易比率須介乎 ${Math.min(a,b)} 與 ${Math.max(a,b)} Y 之間，雙方才同時得益。`,
      `${sell?'B':'A'} has the lower opportunity cost of X and the comparative advantage. For both to gain, the terms must lie strictly between ${Math.min(a,b)} and ${Math.max(a,b)} Y per X.`),'C1 C2 C3'),
    say(t(`若${sell?'乙':'甲'}輸出 ${q} X 換 ${f(r*q)} Y，以 Y 量度，甲淨得 ${sign(A)}，乙淨得 ${sign(B)}。${mutual?'雙方均得益。':'這個比率未能令雙方均得益。'}`,
      `If ${sell?'B':'A'} exports ${q} X for ${f(r*q)} Y, A gains ${sign(A)} Y and B gains ${sign(B)} Y. ${mutual?'Both gain.':'The terms do not benefit both.'}`),'C1 C2 *3')],
    ask(t('按此交易，相對自行生產，甲可多得多少 Y？損失填負數。','How much Y does A gain over self-production? Enter a loss as negative.'),A,sell?`(${a} − ${r}) × ${q}`:`(${r} − ${a}) × ${q}`),
    t('每地可把同一批資源全投放於 X 或 Y，首兩列是兩個產量上限，最後一列是交易建議。假設成本固定、沒有運輸成本，以輸出方生產這批 X 的代價和輸入方節省的 Y 比較。','Each economy can devote the same resources to X or Y. The first two rows show alternative maxima. The last row proposes a trade. Compare Y forgone by the exporter and Y saved by the importer. Constant costs and no transport costs.'),{key:'ratio',from:a})
},'絕對優勢 比較優勢 互利貿易 機會成本 比較成本原理 trade gains absolute comparative advantage terms of trade'),

unit('hktrade','J','香港出口可大於 GDP 嗎？|How can exports exceed GDP?',[
 c('year','統計年份|Data year',['2024','2025'],1),c('scope','比較|Compare',['貨物與服務|Goods + services','只計貨物|Goods only','只計服務|Services only'])
],({year,scope},t)=>{
 const [goods,service,imports,serviceIn,gdp]=[[4952.6,835.5,4967.1,698.1,3186.8],[5758.8,896.7,5832,727.9,3331.8]][year]
 const x=[goods+service,goods,service][scope],m=[imports+serviceIn,imports,serviceIn][scope]
 const rows=[['X',x,100*x/gdp],['M',m,100*m/gdp],['X−M',x-m,100*(x-m)/gdp],['GDP',gdp,100]]
 return sheet([t('項目','Item'),t('十億','bn'),'% GDP'],rows,
   bars(t('相對 GDP 的百分比','As a percentage of GDP'),rows.map(([k,n,p],i)=>[k,p,'*'+(i+1)]),{max:210,guide:100}),[
     say(t(`${2024+year} 年，所選出口額為 ${f(x)} 十億港元，相當於 GDP 的 ${f(100*x/gdp)}%。出口是交易總值，GDP 量度本地增加價值，兩者口徑不同。`,
       `In ${2024+year} the selected exports were HK$${f(x)}bn, or ${f(100*x/gdp)}% of GDP. Exports are gross flows, while GDP measures domestic value added.`),'*1 *4'),
     say(t(`所選進口額 ${f(m)}，差額 ${sign(x-m)}。${scope===1?'課程以貨物差額為貿易差額。':'有形貿易差額只計貨物。'}`,
       `Selected imports were ${f(m)}, giving a balance of ${sign(x-m)}. The syllabus trade balance covers goods only.`),'*2 *3')],
   ask(t('按本題，貨物出口與進口分別為 '+goods+' 及 '+imports+' 十億元。貿易差額是多少十億元？','Goods exports are '+goods+' and imports '+imports+' billion. What is the trade balance in billions?'),goods-imports,`${goods} − ${imports}`),
   dcDate(t)+t(' 依 GDP 開支組成數據。香港利用運輸、商貿和金融服務的相對優勢為跨境交易提供支援。單憑出口佔比不能確定比較優勢。',' GDP expenditure components. Transport, trading and finance can support cross-border trade where Hong Kong has a relative cost advantage. Export shares alone cannot establish comparative advantage.'))
},'香港貿易模式 出口比重 貿易差額 轉口 Hong Kong exports GDP trade balance'),

unit('imports','J','關稅與進口配額|Tariff or import quota?',[
 c('type','貿易障礙|Barrier',barriers),v('world','世界價格 Pw|World price Pw',4,9,.5,6),
 {...v('tariff','每件稅款|Duty per unit',0,8,.5,2),when:a=>a.type%2===0},
 {...v('quota','最多進口|Import limit',0,65,5,20),when:a=>a.type===1}
],(a,t)=>{
 const {type,world:w,tariff,quota}=a
 const {p,qd,qs,m,rent,gov}=smallEconomy(a)
 const free=100-10*w
 const rows=[['P',w,p],[t('本地產量','Output'),5*w,qs],[t('消費','Use'),100-5*w,qd],[t('進口','Imports'),free,m],[type===1?t('配額租','Rent'):t('關稅','Duty'),0,gov+rent]]
 const clip=type===1?{key:'quota',axis:'y',map:y=>100-y*10}:type===3?null:{key:'tariff',axis:'y',map:y=>y-w}
 const lines=[line('D',[[20,16],[90,2]],'*3'),line('S',[[10,2],[80,16]],'*2'),
   line('Pw',[[0,w],[94,w]],'A*',{tone:3,dashed:true}),line('P',[[0,p],[94,p]],'B*',{tone:2})]
 const markers=[mark('S₁',qs,p,'B2 B4',clip,{tone:1})]
 if(m>0)markers.push(mark('D₁',qd,p,'B3 B4',clip))
 const areas=m&&p>w?[fill(type===1?'R':'T',columns(qs,qd,p,w),'B5',{tone:2})]:[]
 return sheet([t('指標','Item'),t('自由','Free'),t('干預','Policy')],rows,
   plot('Q','P',lines,markers,areas,{xMax:100,yMax:17}),[
     say(t(`自由貿易時世界價格為 ${w} 元，進口 ${free} 件。${t(barriers[type])}下，本地價格${p===w?'維持 '+p:'升至 '+p} 元。`,
       `At the world price of $${w}, free-trade imports are ${free}. Under this policy the domestic price ${p===w?'stays at':'rises to'} $${p}.`),'*1 A4'),
     say(t(`本地消費 ${qd} 減去本地產量 ${qs}，進口量為 ${m}。`,
       `Consumption of ${qd} less domestic production of ${qs} gives imports of ${m}.`),'*2 *3 B4'),
     say(type===1?t(`配額 ${quota} 件${quota<free?'限制進口':'沒有減少進口'}。配額租為 (${p} − ${w}) × ${m} = ${rent} 元，歸免費獲發配額的進口商。`,
        `The quota of ${quota} ${quota<free?'restricts':'does not cut'} imports. Rent of (${p} − ${w}) × ${m} = $${rent} goes to importers with free licences.`):
       type===3?t('禁運下沒有進口，價格回到自給自足時的 10 元，沒有關稅收入。','An embargo eliminates imports and tariff revenue. The price returns to the autarky level of $10.'):
       t(`關稅收入為 ${tariff} × ${m} = ${gov} 元。${m?'':'稅款已足以阻止進口。'}`,`Duty revenue is ${tariff} × ${m} = $${gov}.${m?'':' The duty prevents imports.'}`),'B1 B4 *5')],
   ask(t('若完全禁止進口，均衡時的本地產量是多少？','If imports are banned, what is equilibrium domestic output?'),50,'100 − 5P = 5P, P = 10'),
   t('假設小型開放經濟不能影響世界價格，物品同質，需求量 = 100 − 5P，供應量 = 5P。附加稅用額外的從量稅示範。香港是自由港，本例不是香港現行的措施。','A small open economy takes the world price as given. Goods are homogeneous. Qd = 100 − 5P and Qs = 5P. A surcharge is modelled as an extra specific duty. Hong Kong is a free port. This economy is hypothetical.'),
   type===1?{key:'quota',from:65}:type===3?{key:'type',from:1}:{key:'tariff',from:0})
},'小型開放經濟 關稅收入 進口限制 自由貿易 tariff quota small open economy embargo'),


unit('access','J','出口商如何面對貿易障礙？|Reaching overseas buyers',[
 c('policy','情況|Action',projects,1),v('cost','每件出口價|Export price',10,30,1,20),v('size','推廣或協議幅度|Scale of change',0,10,1,5)
],({policy:k,cost:p,size:n},t)=>{
 const rate=k===1?10-n:10
 const pref=k===0?3*n:0
 const cap=k===3?0:k===2?50+3*n:70
 const oldCap=k===2?50:70
 const base=Math.min(oldCap,120-2*(p+10))
 const interest=120+pref-2*(p+rate)
 const sales=Math.min(cap,interest)
 const rows=[[t('到岸含稅價','Landed $'),p+10,p+rate],[t('需求量','Demanded'),120-2*(p+10),interest],[t('限額','Limit'),oldCap,cap],[t('出口量','Exports'),base,sales],[t('貨值','Value'),p*base,p*sales]]
 const label=[
  t('展覽或推廣可讓海外買家認識產品，提高同價下的需求量。','Trade fairs can introduce products to buyers, increasing demand at a given price.'),
  t('政府可磋商自由貿易協定，爭取降低關稅。','Governments can negotiate free trade agreements to lower tariffs.'),
  t('輸入地放寬配額，只有原先受限的貨品才可藉此擴大銷量。','A larger quota permits extra sales only if the earlier cap constrained them.'),
  t('輸入地全面禁運，即使有買家，亦不能出口到該地。','An embargo bars sales to that destination despite potential demand.')]
 return sheet([t('市場','Market'),t('原有','Old'),t('現時','Now')],rows,
   bars(t('海外銷量（件）','Overseas sales (units)'),[[t('原銷量','Old sales'),base,'A*'],[t('需求量','Demanded'),interest,'B1 B2'],[t('配額','Quota'),cap,'B3'],[t('出口','Exports'),sales,'B4 B5']],{max:120}),[
    say(label[k],'*1 *2 *3'),
    say(t(`海外需求量 ${interest} 和進口限額 ${cap} 中取較小者，出口 ${sales} 件。出口價 ${p} 元，總貨值 ${p*sales} 元。`,
      `Take the smaller of quantity demanded (${interest}) and the limit (${cap}). At $${p} each, ${sales} exports are worth $${p*sales}.`),'*4 *5')],
   yesNo(t,t('只要海外需求量增加，出口量必定增加嗎？','Does more demand abroad always raise exports?'),false,t('有效的配額可限制出口量。','A binding quota may cap sales.')),
   t('假設海外需求量為 120 − 2 × 含稅價 ＋ 推廣效果。推廣每級加 3 件，減稅每級減 1 元，放寬配額每級由 50 加 3 件。香港透過推廣和協議開拓市場，世界貿易組織提供多邊磋商和處理爭端的框架。','Foreign demand = 120 − 2 × landed price + promotion. Each step adds three units of demand, cuts duty by $1 or adds three units to a quota starting at 50. Hong Kong promotes trade and negotiates access. The WTO provides a framework for negotiations and dispute settlement.'),{key:'size',from:0})
},'世界貿易組織 WTO 貿易推廣 貿易協定 香港出口 trade barriers multilateral'),
 
unit('current','J','這宗交易記入經常帳嗎？|Current account credits and debits',[
 c('item','交易|Transaction',items),v('n','交易金額（百萬元）|Transaction ($m)',10,100,5,50)
],({item:k,n},t)=>{
 const labels=[t('貨物','Goods'),t('服務','Services'),t('初次收入','Primary'),t('二次收入','Transfers')]
 const i=k%4
 const incoming=[0,2,5,7].includes(k)
 const data=[[160,180],[90,50],[40,30],[20,35]]
 if(k!==8)data[i][incoming?0:1]+=n
 const rows=data.map(([a,b],j)=>[labels[j],a,b,a-b])
 const credits=sum(data.map(r=>r[0])),debits=sum(data.map(r=>r[1]))
 const balance=credits-debits
 rows.push([t('經常帳','Current'),credits,debits,balance])
 return sheet([t('百萬','Million'),t('貸方','Credit'),t('借方','Debit'),t('淨額','Net')],rows,
   bars(t('分項差額與經常帳（百萬元）','Net credits by item ($m)'),rows.map((r,j)=>[r[0],r[3],'*'+(j+1)]),{min:-130,max:140}),[
    say(k===8?t('購買外地證券是取得金融資產，記入金融帳，這一步本身不影響經常帳。','Purchasing overseas securities acquires a financial asset. The purchase itself enters the financial account and leaves the current account unchanged.'):
      t(`${t(items[k])}記入${labels[i]}的${incoming?'貸':'借'}方 ${n}，使經常帳差額${incoming?'增加':'減少'} ${n}。`,
        `${t(items[k])} enters ${labels[i].toLowerCase()} as a ${incoming?'credit':'debit'} of ${n}. The current balance ${incoming?'rises':'falls'} by ${n}.`),k===8?'*5':'*'+(i+1)),
    say(t(`貿易差額只計貨物，為 ${sign(rows[0][3])}。經常帳還包括服務、初次收入和二次收入，合計 ${sign(balance)}，屬${status(balance,t)}。`,
      `The trade balance covers only goods (${sign(rows[0][3])}). Add services and primary and secondary income to get the current account balance of ${sign(balance)} (${status(balance,t)}).`),'*')],
   ask(t('現時貨物及服務出口淨值是多少百萬元？','What are net exports of goods and services in millions?'),rows[0][3]+rows[1][3],`${rows[0][3]} + (${rows[1][3]})`),
   t('例中貨物交易按居民與非居民的所有權轉移入帳。收益屬初次收入，經常轉移如日常匯款則屬二次收入。貸方及借方均列正金額，差額為貸方減借方。','Goods enter on a change of ownership between a resident and a non-resident. Earnings are primary income. Current transfers such as family remittances enter secondary income. Both columns show positive amounts. Balance equals credits minus debits.'))
},'國際收支平衡表 經常帳 貸方 借方 收益 經常轉移 有形貿易 資本金融帳 current account balance of payments visible trade'),

unit('balances','J','國際收支赤字為何仍可平衡？|Why do the accounts balance?',[
 c('type','資金項目|Transaction',transfers,1),v('n','交易額|Flow',0,80,5,30),v('ca','經常帳差額|Current balance',-60,60,5,20)
],({type:k,n,ca},t)=>{
 const capital=k===3?n:0
 const fin=k===3?0:[1,4].includes(k)?-n:n
 const b=ca+capital+fin
 const rows=[[t('經常帳','Current'),ca],[t('資本帳','Capital'),capital],[t('金融淨流入','Financial'),fin],[t('整體差額','Overall'),b],[t('儲備分錄','Reserve entry'),-b]]
 return sheet([t('項目','Account'),t('淨額 $m','Net $m')],rows,
   compare(t('流入為正，流出為負（百萬元）','Inflows +, outflows − ($m)'),rows),[
     say(t(`${t(transfers[k])}計入${k===3?'資本帳':'非儲備金融帳'}，淨流入為 ${sign(fin+capital)}。經常帳差額為 ${sign(ca)}。`,
       `The selected transaction enters the ${k===3?'capital':'non-reserve financial'} account, a net inflow of ${sign(fin+capital)}. The current balance is ${sign(ca)}.`),'A1 A2 A3'),
     say(t(`整體國際收支差額為 ${sign(b)}（${status(b,t)}）。官方儲備資產${b>0?'增加 '+b:b<0?'減少 '+(-b):'不變'}，相應分錄為 ${sign(-b)}，各帳合計為零。`,
       `Overall balance = ${sign(b)} (${status(b,t)}). Official reserve assets ${b>0?'rise by '+b:b<0?'fall by '+(-b):'are unchanged'}. Their entry is ${sign(-b)}, leaving a zero accounting sum.`),'A4 A5')],
   ask(t('目前官方儲備資產變動是多少？減少用負數。','Find the change in reserve assets. Use a negative sign for a fall.'),b,`${ca} + (${capital}) + (${fin})`),
   t('數字為百萬元，淨誤差與遺漏為零。採用淨流入為正的課堂記法。增持外匯儲備屬取得對外資產，記作借方。金融帳官方統計若採用淨取得資產減淨承擔負債，符號相反。整體差額是小計，不再相加。','Assume zero net errors and omissions. In this classroom convention net inflows are positive. Acquiring reserve assets is a debit. Official tables using net acquisition less net incurrence give the opposite financial sign. Overall balance is a subtotal.'))
},'資本及金融帳 國際收支平衡盈餘 國際收支赤字 外匯儲備 overall balance reserve assets capital financial account'),

unit('hkcurrent','J','香港的貨物赤字與經常帳盈餘|Hong Kong’s external accounts',[
 c('year','年份|Year',['2024','2025'],1),c('focus','累加至|Include through',['貨物|Goods','服務|Services','初次收入|Primary income','二次收入|Secondary income'],3)
],({focus:i,year},t)=>{
 const amounts=year?[-73.2,168.9,334.4,-23.5]:[-14.4,137.4,317,-21.4]
 const labels=[t('貨物','Goods'),t('服務','Services'),t('初次','Primary'),t('二次','Secondary')]
 const rows=amounts.map((x,j)=>[labels[j],x,sum(amounts.slice(0,j+1))])
 const total=rows[i][2]
 return sheet([String(2024+year),t('差額','Net'),t('累計','Running')],rows,
   bars(t('累計差額（十億港元）','Cumulative balance (HK$bn)'),rows.map(([k,x,n],j)=>[k,n,'*'+(j+1),i===j?1:0]),{max:450,min:-85}),[
     say(t(`${2024+year} 年，貨物差額為 ${amounts[0]}。累加至${labels[i]}${i>=2?'收入':''}，小計為 ${sign(total)} 十億港元。`,
       `The ${2024+year} goods balance was ${amounts[0]}. Including items through ${labels[i].toLowerCase()}${i>=2?' income':''} gives HK$${sign(total)}bn.`),Array.from({length:i+1},(_,j)=>'*'+(j+1)).join(' ')),
     say(t(`服務及初次收入的盈餘足以抵銷其餘兩項赤字，經常帳仍錄得 ${f(sum(amounts))} 十億港元盈餘。`,`The services and primary income surpluses more than offset the other deficits. The current account shows a surplus of HK$${f(sum(amounts))}bn.`),'*')],
   ask(t('除去初次及二次收入，餘下的差額為多少十億港元？','Excluding primary and secondary income, what balance remains in HK$ billions?'),amounts[0]+amounts[1],`${amounts[0]} + ${amounts[1]}`),
   dcDate(t)+t(' 採用國際收支表的淨項目。逐項四捨五入的進出口總額相減，可有尾數差異。',' Net items from the balance of payments table. Subtracting separately rounded gross flows may give a small discrepancy.'))
},'香港統計 經常賬 經常帳 貿易 差額 secondary income current transfers balance'),


unit('exchange','J','一元外幣值多少本幣？|Is the domestic currency stronger?',[
 c('mode','匯率制度|Regime',fxModes),v('rate','每元外幣值本幣|Local per foreign unit',6,10,.25,7),
 v('usd','進口標價（外幣）|Import quote abroad',5,20,1,10),v('local','出口標價（本幣）|Export quote at home',40,160,5,80)
],({mode,rate:r,usd:u,local:l},t)=>{
 const rows=[[t('進口','Import'),u,u*r],[t('出口','Export'),l/r,l],[t('原進口','Old M'),u,u*8],[t('原出口','Old X'),l/8,l]]
 return sheet([t('每件','Unit'),t('外幣','Foreign'),t('本幣','Local')],rows,
   bars(t('以原價 = 100 比較','Relative to original prices = 100'),[[t('進口本幣','Import, L'),100*r/8,'*1 *3'],[t('出口外幣','Export, F'),800/r,'*2 *4'],[t('原價','Original'),100,'A3 B4']],{guide:100,max:140}),[
     say(t(`原來 1 元外幣兌 8 元本幣，現兌 ${r} 元本幣，表示${currency(r,mode,t)}。`,
       `One foreign unit originally cost 8 local units. The quote is now ${r}. This represents ${currency(r,mode,t)} of the domestic currency.`),'*1 *3'),
     say(t(`進口品的本幣價格為 ${u} × ${r} = ${f(u*r)}。出口品的外幣價格為 ${l} ÷ ${r}，約 ${f(l/r)}。`,
       `Imports cost ${u} × ${r} = ${f(u*r)} locally. Exports cost ${l} ÷ ${r}, about ${f(l/r)} in foreign currency.`),'*1 *2 *4')],
   ask(t('若要在外地支付 25 元外幣，需要多少元本幣？','How much domestic currency buys 25 foreign units?'),25*r,`25 × ${r}`),
   t('假設出口商保持以本國貨幣計算的標價。浮動匯率由供求決定。固定匯率下的變動是當局更改法定比價。','Exporters keep prices fixed in their own currency. Market forces determine a floating rate. In the fixed-rate case the authorities revise the official parity.'),{key:'rate',from:8})
},'匯率 貨幣升值 貶值 浮動 固定 appreciation depreciation revaluation devaluation exchange rate'),

unit('fxvalue','J','出口量增加，出口值一定上升嗎？|Trade prices, quantities and values',[
 c('side','交易|Flow',['出口|Exports','進口|Imports']),v('rate','每元外幣值本幣|Local per foreign unit',6,10,.25,9),
 v('elasticity','需求反應 ε|Demand response ε',.5,2,.25,1.5)
],({side,rate:r,elasticity:e},t)=>{
 const rel=side?r/8:8/r
 const q=100*rel**(-e)
 const home=side?r*10:80,abroad=home/r
 const rows=[[t('價格','Price'),home,abroad],[t('數量','Quantity'),q,q],[t('貨值','Value'),q*home,q*abroad]]
 const changes=(x)=>x>100.00001?t('上升','rises'):x<99.99999?t('下跌','falls'):t('不變','is unchanged')
 const market=side?t('本幣','local currency'):t('外幣','foreign currency')
 return sheet([t('交易','Trade'),t('本幣','Local'),t('外幣','Foreign')],rows,
   bars(t('相對匯率為 8 時的指數（基期 100）','Index relative to exchange rate 8 = 100'),[
     [t('買方價','Buyer price'),rel*100,'*1'],['Q',q,'*2'],[t('本幣值','Local'),q*home/80,'A3'],[t('外幣值','Foreign'),q*abroad/10,'B3']
   ],{max:185,guide:100}),[
    say(t(`${currency(r,0,t)}，買方面對的${market}價格${changes(rel*100)}，需求量${changes(q)}，現為約 ${f(q)} 件。`,
      `Compared with the initial quote, there is ${currency(r,0,t)}. The buyer price in ${market} ${changes(rel*100)}. Quantity ${changes(q)} and is about ${f(q)}.`),'*1 *2'),
    say(t(`原貨值為本幣 8,000 或外幣 1,000。現時本幣貨值約 ${f(q*home)}，外幣貨值約 ${f(q*abroad)}。數量和換算價格須一併比較。`,
      `Originally worth 8,000 local or 1,000 foreign units, trade is now worth about ${f(q*home)} locally and ${f(q*abroad)} abroad. Compare both price and quantity.`),'*3')],
   ask(t('若本幣貨值為 800 元，按新匯率計，外幣貨值為何？','At the new quote, how much foreign currency is a domestic value of 800 worth?'),800/r,`800 ÷ ${r}`),
   t('原匯率為每元外幣兌 8 元本幣。出口商以本幣標價 80，海外供應商以外幣標價 10。假設供應充足，Q = 100 × (新買方價格 ÷ 原價) 的 −ε 次方，僅用於示範不同反應。','Original quote 8 domestic per foreign unit. Domestic exports are priced at 80 local units and imports at 10 foreign units. With ample supply, Q = 100 × (new buyer price ÷ old price) raised to −ε, illustrating alternative responses.'),{key:'rate',from:8})
},'出口值 進口值 貨值 價量 彈性 貨幣匯率 trade quantity export revenue exchange value elasticity'),

unit('lers','J','7.75、7.80 和 7.85|Three rates in the linked system',[
 c('caseId','操作|Operation',['發行鈔票|Note issue','強方兌換保證|Strong side','弱方兌換保證|Weak side','贖回鈔票|Redemption']),
 v('usd','美元（百萬）|US$ million',1,20,1,10)
],({caseId:k,usd:u},t)=>{
 const price=[7.8,7.75,7.85,7.8][k]
 const gain=k<2?1:-1
 const ci=k===0||k===3
 const delta=gain*u*price
 const rows=[[t('美元資產','USD'),u*gain],[t('負債證明書','CI'),ci?delta:0],[t('總結餘','AB'),ci?0:delta],[t('貨幣基礎','Base'),delta]]
 const change=ci?(gain>0?t('發鈔銀行交出美元，取得負債證明書作為發行紙幣的支持。','A note-issuing bank delivers US dollars for Certificates of Indebtedness backing the issue.'):
 t('發鈔銀行交回負債證明書並取回美元，減少發鈔。','A note-issuing bank returns Certificates of Indebtedness for US dollars and reduces its note issue.')):
 gain>0?t('銀行向金管局出售美元、買入港元。銀行體系總結餘增加，港元利率有下調壓力。','Banks sell US dollars to the HKMA for Hong Kong dollars. The Aggregate Balance rises, putting downward pressure on HK dollar rates.'):
 t('銀行向金管局出售港元、買入美元。銀行體系總結餘減少，港元利率有上調壓力。','Banks sell Hong Kong dollars to the HKMA for US dollars. The Aggregate Balance falls, putting upward pressure on HK dollar rates.')
 return sheet([t('變動','Δ'),t('百萬','$m')],rows,
   flow(t('銀行','Bank'),t('外匯基金','Exchange Fund'),[[`US$ ${u}m`,gain,'A1'],[`${ci?'CI':'HK$'} ${f(u*price)}m`,-gain,'A2 A3 A4']]),[
     say(change,'A1 A2 A3'),
     say(t(`匯率為每美元兌 ${price.toFixed(2)} 港元。美元資產變動 ${sign(gain*u)} 百萬美元，貨幣基礎變動 ${sign(delta)} 百萬港元。`,
        `At HK$${price.toFixed(2)} per US dollar, the change in US dollar assets is US$${sign(gain*u)}m. The monetary base changes by HK$${sign(delta)}m.`),'A1 A4')],
    ask(t('若發鈔銀行按發鈔匯率發行 78 百萬港元紙幣，須交多少百萬美元？','At the note issue rate, how many US$ million back HK$78m of new notes?'),10,'78 ÷ 7.80'),
    t('聯繫匯率制度於 1983 年 10 月 17 日實施。貨幣發行局制度以美元資產十足支持貨幣基礎。發鈔及贖回按 7.80。7.75 和 7.85 是銀行可按兌換保證交易的強、弱方界線。首列以美元計，其餘以港元計。','The linked system began on 17 October 1983. Under the currency board US dollar assets fully back the monetary base. Note issue and redemption use 7.80. Banks have strong- and weak-side convertibility undertakings at 7.75 and 7.85. First row USD, other rows HKD.'))
},'香港聯繫匯率制度 聯匯 貨幣發行局 金管局 強方 弱方 兌換保證 總結餘 LERS HKMA currency board convertibility')
]

