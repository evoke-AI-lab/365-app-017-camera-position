import {unit,value as v,choice as c,plot,line,mark,claim as say,prompt as ask,yesNo,sheet,bars,compare,flow,format as f,sum} from './lesson-tools.js'

const scope=[
 ['新製本地傢具|New local desk','C','本地新製的最終消費品按市值計入。|A newly made local final good counts as consumption.'],
 ['新進口傢具|Imported desk','M','外地製造的物品雖計入消費，也要扣回進口。|An imported purchase enters C and is offset in M.'],
 ['二手貨|Used desk','fee','二手貨已在生產時記錄，本期只計本地中介新提供的服務。|A resale is not new production. Only the current domestic brokerage service counts.'],
 ['購買股票|Share purchase','fee','股票轉手是金融交易。新提供的本地經紀服務才是當期產出。|Shares change hands in a financial transaction. Newly supplied local brokerage services count.'],
 ['政府現金津貼|Cash transfer','none','沒有用付款換取當期物品或服務，轉移本身不計入 G。|The transfer purchases no current output. The transfer itself is not G.'],
 ['自住居所|Owner-occupied home','C','自住業主提供的住屋服務以設算租值計入。|Housing services of owner-occupiers enter at imputed rent.'],
 ['無薪家務|Unpaid housework','none','家人為自己家庭提供的無薪家務服務通常不計入。|Unpaid housekeeping for one’s own family is normally excluded.'],
 ['新製機器|New local machine','I','本地新製機器供企業生產，屬本地固定資本形成。|A new local machine for production is fixed capital formation.'],
 ['本地未售存貨|Unsold local output','I','本期生產未售出的製成品列作存貨增加。|New local goods not yet sold enter as an increase in inventories.'],
 ['外資本地廠|Local foreign-owned firm','C','外資持有的本地居民廠商在本地生產，售予本地家庭，仍計入本地生產總值。|Production here by a foreign-owned resident firm for local households counts in GDP.'],
 ['境外分廠|Overseas affiliate','none','本地企業在外地設立的非本地居民生產單位，其當地生產不計入本地 GDP。|Production by a non-resident affiliate abroad is outside local GDP.'],
 ['政府購入服務|Public purchase','G','政府購買本地居民單位的當期服務，計入政府消費開支。|Government purchases of current domestic services count as public consumption.']
]
export const income=[
unit('coverage','F','這筆交易計入 GDP 嗎？|Does this count in GDP?',[
 c('item','交易|Transaction',scope.map(s=>s[0])),v('price','款額 $|Value $',100,1000,50,500)
],({item,price},t)=>{
  const [,kind,why]=scope[item],paid=kind==='fee'?price*.04:0
  const spending=['C','M','G','I'].includes(kind)?price:paid,imports=kind==='M'?price:0
  const rows=[[t('款額','Value'),price],[t('中介','Fee'),paid],[t('開支','Final'),spending],[t('進口','Import'),imports],['GDP',spending-imports]]
  return sheet([t('項目','Item'),'HK$'],rows,compare(t('本期本地產出的貢獻','Current contribution ($)'),rows),[
    say(t(why),'A1 A2 A3'),
    say(t(`本例計入最終開支 ${spending} 元，扣除進口 ${imports} 元，對本地生產總值的貢獻為 ${spending-imports} 元。`,
      `Final spending of $${spending} less $${imports} in imports contributes $${spending-imports} to GDP.`),'A3 A4 A5')],
    ask(t('若只把這筆款額加倍，對本期 GDP 的貢獻是多少？','If this transaction doubles, what is its contribution to current GDP?'),2*(spending-imports),t(why)),
    t('GDP 是一段時間內一個經濟領域的居民生產單位所生產的最終物品和服務的市值。看主要經濟利益中心，不能只看國籍。二手貨和股票另付 4% 本地中介費。進口貨無本地加價。','GDP values final output by resident producing units in an economic territory over a period. Residence reflects the centre of economic interest, not nationality. Resales and shares incur a separate 4% local fee. Imported goods have no local margin.'))
},'居民生產單位 本地生產總值 包括 排除 coverage resident transfer payment'),

unit('expenditure','F','開支如何構成 GDP？|GDP by expenditure',[
 v('cons','私人消費 C|Consumption C',40,90,5,60),v('fixed','固定資本形成|Fixed investment',15,40,5,20),
 v('inv','存貨增減|Inventory change',-10,10,1,0),v('g','政府消費 G|Government G',10,40,5,15),
 v('x','出口 X|Exports X',10,60,5,35),v('m','進口 M|Imports M',5,60,5,30)
],({cons,fixed,inv,g,x,m},t)=>{
  const i=fixed+inv,nx=x-m,y=cons+i+g+nx
  const rows=[['C',cons],['I',i],['G',g],['NX',nx],['GDP',y]]
  return sheet([t('項目','Item'),'$m'],rows,compare(t('支出面（百萬元）','Expenditure ($m)'),rows),[
    say(t(`本地資本形成總額 I 包括固定資本形成 ${fixed} 及存貨增減 ${inv}，合共 ${i}。`,
      `Investment combines fixed capital formation of ${fixed} and an inventory change of ${inv}, giving ${i}.`),'A2'),
    say(t(`出口淨值為 ${x} − ${m} = ${nx}。扣除進口可剔除其他開支項目中的外地產出。`,
      `Net exports are ${x} − ${m} = ${nx}. Subtracting imports strips foreign output out of spending.`),'A4'),
    say(`GDP ≡ C + I + G + NX = ${cons} + ${i} + ${g} + (${nx}) = ${y}.`,'*')],
    ask(t('若存貨增減變為零，其他開支不變，GDP 是多少？','Set inventory change to zero. What is GDP if other spending is unchanged?'),y-inv,`${y} − (${inv})`),
    t('單位為百萬元。假設沒有統計差額。政府消費不含現金轉移，公私營固定資本形成均列在 I。','Figures in millions. No statistical discrepancy. Cash transfers are outside G. Public and private fixed capital formation both enter I.'))
},'國民收入 開支法 存貨 expenditure C I G NX imports exports investment'),

unit('valueadded','F','一條供應鏈，三種算法|Three measures of output',[
 v('r','進口原料 $|Imported input $',0,40,2,20),v('a','工場增值 $|Factory VA $',10,60,5,30),
 v('b','商店增值 $|Shop VA $',10,50,5,20)
],({r,a,b},t)=>{
  const rows=[[t('工場','Factory'),r+a,r,a],[t('商店','Shop'),r+a+b,r+a,b],[t('合計','Total'),2*r+2*a+b,2*r+a,a+b]]
  return sheet([t('部門','Unit'),t('產值','Sales'),t('中間','Inputs'),'VA'],rows,
    flow(t('住戶','Households'),t('廠商','Firms'),[[t(`最終開支 $${r+a+b}`,`Spend $${r+a+b}`),1,'A2 A3'],
      [t(`收入 $${a+b}`,`Income $${a+b}`),-1,'C3'],[t(`要素服務 $${a+b}`,`Factors $${a+b}`),1,'C1 C2'],
      [t(`最終產品 $${r+a+b}`,`Goods $${r+a+b}`),-1,'A1 A2 B*']]),[
      say(t(`產出價值減中間消費，工場增加價值 ${a} 元，商店 ${b} 元。中間產品不重複計算。`,
        `Subtract intermediate consumption from output. The factory adds $${a} and the shop adds $${b}. No intermediate product is counted twice.`),'*1 *2'),
      say(t(`生產面與收入面同為 ${a+b} 元。支出面扣除進口後也得 ${r+a+b} − ${r} = ${a+b} 元。`,
        `Value added and income both equal $${a+b}. Final spending less imports gives ${r+a+b} − ${r} = $${a+b} too.`),'*3 A2 B1')],
    ask(t('若把兩個本地售價相加，會高估 GDP 多少元？','How much does summing both domestic sales overstate GDP?'),2*r+a,`${2*r+2*a+b} − ${a+b}`),
    t('假設只有兩個居民生產單位，沒有間接稅、津貼、折舊或存貨增減。進口原料由境外供應，圖只畫住戶和廠商之間的流程。','Two resident firms. No indirect taxes, subsidies, depreciation or inventory change. The input is imported. Only household–firm flows are drawn.'))
},'增加價值法 增值 生產面 收入面 中間消費 value added income production approach'),

unit('gni','F','本地生產與居民收入|GDP, factor cost and GNI',[
 v('tax','間接稅|Indirect tax',0,50,5,30),v('sub','津貼|Subsidy',0,30,5,10),
 v('inflow','初次收入流入|Primary inflow',0,100,5,65),v('outflow','初次收入流出|Primary outflow',0,100,5,35)
],({tax,sub,inflow,outflow},t)=>{
  const market=400+tax-sub,net=inflow-outflow
  const rows=[['GDPfc',400],[t('稅淨額','Net tax'),tax-sub],['GDPmp',market],[t('初次淨額','Net PI'),net],['GNI',market+net]]
  return sheet([t('項目','Item'),'$m'],rows,compare(t('由要素成本到居民收入','From factor cost to GNI ($m)'),rows),[
    say(t(`以市價計算的 GDP = 要素成本 400 + 間接稅 ${tax} − 津貼 ${sub} = ${market}。`,
      `GDP at market prices equals factor cost 400 plus indirect tax ${tax} less subsidy ${sub}, giving ${market}.`),'A1 A2 A3'),
    say(t(`對外初次收入流量淨值為 ${inflow} − ${outflow} = ${net}。本地居民總收入 GNI = ${market} + (${net}) = ${market+net}。`,
      `Net external primary income is ${inflow} − ${outflow} = ${net}. Gross national income is ${market} + (${net}) = ${market+net}.`),'A3 A4 A5')],
    ask(t('若另收到境外親友匯款 50 作禮物，GNI 是多少？','If relatives abroad send a further gift of 50, what is GNI?'),market+net,
      t('禮物不是初次收入，GNI 不變。','A gift is a transfer. It does not change GNI.')),
    t('單位百萬元。居民從境外投資賺取股息為流入，非居民從本地投資賺取股息為流出。','Millions. Dividends residents earn abroad are inflows. Those earned locally by non-residents are outflows.'))
},'本地居民總收入 初次收入 GDP factor cost market prices GNI net factor income'),

unit('real','F','產值增加，生活改善？|Real growth per person',[
 v('p','平減物價指數|Deflator',80,140,1,110),v('q','實質 GDP 指數|Real GDP index',80,140,1,105),
 v('n','人口指數|Population index',80,130,1,102)
],({p,q,n},t)=>{
  const nominal=p*q/100
  const rows=[[t('名義','Nom.'),nominal,nominal-100],[t('實質','Real'),q,q-100],
    [t('人均名義','Nom./n'),nominal*100/n,nominal*100/n-100],[t('人均實質','Real/n'),q*100/n,q*100/n-100]]
  return sheet([t('GDP','GDP'),t('指數','Index'),'Δ%'],rows,
    bars(t('相對基期的增長率 %','Growth from base (%)'),rows.map((r,i)=>[r[0],r[2],'*'+(i+1)])),[
      say(t(`基期為 100。名義 GDP 指數 ${f(nominal)} 同時反映價格和產量，剔除價格影響後實質 GDP 增長 ${q-100}%。`,
        `Base 100. The nominal GDP index of ${f(nominal)} includes price and volume changes. Real GDP growth is ${q-100}%.`),'*1 *2'),
      say(t(`人口指數為 ${n}，人均實質 GDP 變動約 ${f(100*q/n-100)}%。平均數未能反映收入分布。`,
        `With population at ${n}, real GDP per person changes by about ${f(100*q/n-100)}%. An average conceals distribution.`),'*3 *4')],
    ask(t('若人口指數與實質 GDP 指數相同，人均實質 GDP 增長百分之幾？','If population and real GDP have identical indices, what is the percentage growth per person?'),0,
      t('總量和人口以相同比率變動，商數不變。','The same factor changes numerator and denominator. Their ratio is unchanged.')),
    t('本例用指數作簡化。國際比較還要考慮購買力、匯率、未記錄活動、閒暇和環境質素。香港實質 GDP 以環比物量計算。','An index example. International comparisons also face differences in purchasing power, exchange rates, unrecorded activity, leisure and environmental quality. Hong Kong uses chain volume measures for real GDP.'))
},'名義 實質 人均 GDP 增長率 經濟福利 international comparisons real nominal per capita growth'),

unit('indices','F','兩個物價指數為何不同？|CPI versus the GDP deflator',[
 c('shock','價格來源|Price change',['進口消費品|Consumer import','本地出口品|Domestic export','本地消費品|Local consumer good']),
 v('change','該項價格變動 %|Price change %',-20,30,1,10)
],({shock,change},t)=>{
  const cpi=100+[.4,0,.6][shock]*change,def=100+[0,.5,.5][shock]*change
  const rows=[['CPI',100,cpi],[t('平減','Deflator'),100,def]]
  return sheet([t('指數','Index'),t('基期','Base'),t('當期','Now')],rows,
    bars(t('指數變動 %','Index change (%)'),rows.map((r,i)=>[r[0],r[2]-100,'*'+(i+1)])),[
      say(t(`消費物價指數涵蓋住戶購買的消費品和服務，包括進口品。本例 CPI 變動 ${f(cpi-100)}%。`,
        `CPI covers household consumption including imports. Here it changes by ${f(cpi-100)}%.`),'*1'),
      say(t(`GDP 內含平減物價指數反映本地產出價格，包括出口品，變動 ${f(def-100)}%。進口貨本身不是本地產出。`,
        `The GDP deflator covers domestic output including exports. It changes by ${f(def-100)}%. Imports themselves are not domestic output.`),'*2')],
    ask(t('若上期 CPI 改為 102，當期指數不變，通脹率是多少百分比？','If the previous CPI were 102, what would inflation be at the same current index, in percent?'),100*(cpi/102-1),`(${f(cpi)} − 102) ÷ 102 × 100%`),
    t('只作覆蓋面及比重示意。假設進口消費品佔固定消費籃子 40%，出口佔本地產出 50%，其餘均為本地消費品。實際 GDP 產出組合可隨時間改變。','Illustrative coverage and weights. Imported consumer goods are 40% of a fixed basket and exports 50% of output. The rest is domestic consumption. Actual output weights can vary.'))
},'CPI 內含平減物價指數 消費物價指數 通脹 通縮 inflation price level'),

unit('employment','F','就業不足算失業嗎？|Underemployment and unemployment',[
 v('full','其他就業者|Other employed',40,150,5,90),v('under','就業不足|Underemployed',0,40,1,6),
 v('jobless','失業|Unemployed',0,40,1,4),v('outside','非勞動人口|Outside labour force',0,100,5,30)
],({full,under,jobless,outside},t)=>{
  const employed=full+under,L=employed+jobless
  const rows=[[t('就業','Empl.'),employed],[t('其中不足','Under'),under],[t('失業','Unempl.'),jobless],[t('勞動人口','Labour'),L],[t('非勞動','Outside'),outside]]
  return sheet([t('分類','Status'),t('人','People')],rows,compare(t('就業不足者已包括在就業者內','Underemployment is part of employment'),rows),[
    say(t(`勞動人口為 ${employed} + ${jobless} = ${L} 人，不包括 ${outside} 名非勞動人口。失業率約 ${f(100*jobless/L)}%。`,
      `Labour force = ${employed} + ${jobless} = ${L}, excluding ${outside} outside it. Unemployment is about ${f(100*jobless/L)}%.`),'A1 A3 A4 A5'),
    say(t(`非自願工作少於指定工時的 ${under} 人仍屬就業者。就業不足率約 ${f(100*under/L)}%。`,
      `The ${under} people working involuntarily short hours are employed. Underemployment is about ${f(100*under/L)}%.`),'A1 A2 A4')],
    ask(t('一名新遷入居民加入求職而未找到工作，新的失業率是多少百分比？','A new resident starts looking for work and finds none. What is the new unemployment rate, in percent?'),100*(jobless+1)/(L+1),`(${jobless} + 1) ÷ (${L} + 1) × 100%`),
    t('假設失業者有意工作而找不到工作。兩個比率均以勞動人口為分母，按經濟學概念簡化。','Unemployed people want work and cannot find it. Both rates use the labour force as denominator. Definitions are simplified.'))
},'失業率 就業不足率 就業人數 勞動人口 unemployment rate labour force'),

unit('hkdata','F','香港的通脹放緩了嗎？|Hong Kong in the figures',[
 c('year','比較|Years',['2024 → 2025','2020 → 2024','2020 → 2025']),
 c('metric','焦點|Focus',['實質 GDP 增長|Real growth','綜合 CPI 變動|CPI change','失業率|Unemployment'],1)
],({year,metric},t)=>{
  const stats=[[2020,-6.5,.3,5.8],[2024,2.6,1.7,3],[2025,3.5,1.4,3.7]]
  const [A,B]=[[1,2],[0,1],[0,2]][year].map(i=>stats[i])
  const labels=[t('增長','Growth'),'CPI',t('失業','Jobless')]
  const rows=labels.map((k,i)=>[k,A[i+1],B[i+1]])
  const d=B[metric+1]-A[metric+1]
  return sheet(['%',A[0],B[0]],rows,bars(t('比率變化（百分點）','Change (percentage points)'),
    rows.map(([k,a,b],i)=>[k,b-a,'*'+(i+1),i===metric?2:0]),{min:-4,max:11}),[
    say(t(`${A[0]} 至 ${B[0]} 年，所選比率由 ${A[metric+1]}% 變為 ${B[metric+1]}%，相差 ${f(Math.abs(d))} 個百分點。`,
      `From ${A[0]} to ${B[0]} the rate moves from ${A[metric+1]}% to ${B[metric+1]}%, a difference of ${f(Math.abs(d))} percentage points.`),'*'+(metric+1)),
    say(year===0?t('實質 GDP 增長率與失業率同時上升。通脹放緩，但指數仍上升，並非通縮。','Growth and unemployment both rose. Inflation eased but prices still increased. This was not deflation.'):
      t('兩年綜合 CPI 變動率均為正。比較全年增長率並不能告訴我們兩年間的累積增長。','Both CPI rates are positive. Two annual growth rates cannot give cumulative growth over the interval.'),'*')],
    ask(t('綜合消費物價指數的全年變動率相差多少個百分點？取正值。','How far apart are the two annual CPI changes in percentage points?'),Math.abs(B[2]-A[2]),`${f(Math.abs(B[2]-A[2]))} pp`),
    t('資料為政府統計處《香港統計數字一覽》2026 年版第 6、15、20 頁的全年數據，部分為可修訂數字。首列指實質 GDP 按年增長率。圖用後期減前期，以百分點計。','Annual data from Hong Kong in Figures 2026, pp. 6, 15 and 20. Some figures were provisional. Growth is real GDP growth. Bars show later minus earlier in percentage points.'))
},'香港統計數字 GDP CPI 失業 通脹 香港數據 Hong Kong data growth inflation')
]
