import {unit,value as v,choice as c,plot,line,mark,bars,compare,claim as say,prompt as ask,yesNo,sheet,format as f,signed as sign} from './lesson-tools.js'

const phases=['復蘇與擴張|Expansion','高峰|Peak','收縮|Contraction','谷底|Trough']
const definitions=['實質產出回升，企業增聘人手，失業率通常下降。|Real output recovers. Firms hire and unemployment tends to fall.',
  '實質產出由升轉跌，資源運用較緊張。|Real output turns down after rising. Resources are under strain.',
  '實質產出回落，企業縮減生產，就業機會減少。|Real output falls. Firms cut production and employment opportunities shrink.',
  '實質產出由跌轉升，閒置資源較多。|Real output turns up after falling. More resources lie idle.']
const direction=(x,t)=>x>0?t('增加','rises'):x<0?t('減少','falls'):t('不變','is unchanged')
const balance=(b,t)=>b>0?t('盈餘預算','a surplus budget'):b<0?t('赤字預算','a deficit budget'):t('平衡預算','a balanced budget')
const principles=['管理成本|Collection cost','負擔能力|Ability to pay','稅則清晰|Clear rules','繳稅時間|Timing','利潤來源|Profit source']
const tenets=['經濟|Economy','公平|Equity','明確|Certainty','方便|Convenience','地域來源|Territorial source']
const examples=[
 '網上申報降低政府徵收成本。|Online filing lowers administrative cost.',
 '相同情況下按同一準則課稅，並考慮納稅人的負擔能力。|Use consistent rules in like situations and consider ability to pay.',
 '稅款、繳付方式和期限應事先明確。|The amount, method and due date should be clear in advance.',
 '容許在收到收入後以便利方法繳稅。|Offer an easy way to pay when income is received.',
 '按在香港經營的業務利潤的來源地判斷，不單憑業主國籍。|For a business carried on in Hong Kong, consider the source of profits, not just the owner’s nationality.'
]
const instruments=['買入債券|Buy bonds','賣出債券|Sell bonds','調低貼現率|Cut discount rate','調高貼現率|Raise discount rate','調低儲備率|Cut reserve ratio','調高儲備率|Raise reserve ratio']
const cause=['中央銀行買入債券，向銀行體系注入儲備。|Central-bank bond purchases inject bank reserves.',
  '中央銀行出售債券，抽走銀行體系的儲備。|Central-bank bond sales drain bank reserves.',
  '銀行向中央銀行借款的成本下降，較願意借入儲備。|A lower cost of borrowing from the central bank encourages banks to borrow reserves.',
  '銀行向中央銀行借款的成本上升，較少借入儲備。|Costlier central-bank credit discourages borrowing of reserves.',
  '若銀行把額外可用的儲備借出，存款可擴張。|If banks lend against the newly available reserves, deposits can expand.',
  '銀行須保留更多儲備，信貸擴張受限制。|Banks must hold more reserves. This constrains credit expansion.']
const categories=['增購公共服務|More purchases','削減公共開支|Spending cut','減稅|Tax cut','加稅|Tax increase','稅支同增|Equal rises','稅支同減|Equal cuts','自訂|Custom']
const effect=t=>t('以實質產出 Y 和物價水平 P 的指數示範。AD 為 P = 200 + ΔAD − Y，SRAS 為 P = Y。其他因素及短期總供應不變，反應大小為教學假設。','Real output Y and price level P are indices. AD is P = 200 + ΔAD − Y. SRAS is P = Y. Hold short-run supply and other factors fixed. Responses are illustrative.')
function compareAD(delta,refs){
  const y=100+delta/2
  return plot('Y','P',[
    line('AD₀',[[60,140],[140,60]],'A*',{dashed:true,tone:3}),
    line('AD₁',[[60+delta,140],[140+delta,60]],refs),
    line('SRAS',[[58,58],[145,145]],'*4 *5',{tone:1})
  ],[mark('E₀',100,100,'A*'),mark('E₁',y,y,'B4 B5')],[],{xMin:20,xMax:180,yMin:40,yMax:160})
}
const interpretation=(delta,t)=>delta?t(`政策屬${delta>0?'擴張':'緊縮'}性，AD ${delta>0?'右移':'左移'}，短期均衡實質產出與物價水平都${delta>0?'升':'跌'}至 ${f(100+delta/2)}。`,
  `Policy is ${delta>0?'expansionary':'contractionary'}. AD shifts ${delta>0?'right':'left'}. Both short-run real output and the price level ${delta>0?'rise':'fall'} to ${f(100+delta/2)}.`):
  t('其他因素不變，總需求沒有淨變動，短期均衡產出和物價仍是 100。','There is no net shift in AD. Short-run equilibrium output and prices remain at 100.')
export const stabilisation=[
unit('cycle','I','產出波動的四個階段|Four stages of a business cycle',[
  c('part','階段|Stage',phases,2),v('size','波幅|Amplitude',4,14,1,8)
],({part,size},t)=>{
  const potential=i=>94+2*i
  const y=i=>potential(i)+[0,size,0,-size][(i+3)%4]
  const series=Array.from({length:7},(_,i)=>[i,y(i)])
  const rows=phases.map((s,i)=>[t(s),potential(i+1),y(i+1),y(i+1)-potential(i+1)])
  return sheet([t('階段','Stage'),'Yf','Y','Y−Yf'],rows,
    plot(t('期','Time'),'Y',[line('Yf',[[0,94],[6,106]],'A*',{dashed:true,tone:3}),line('Y',series,'B* C*')],
      [mark(t('現在','Now'),part+1,y(part+1),'*'+(part+1),{key:'part',axis:'x',map:x=>x-1})],[],{xMax:6.2,yMin:75,yMax:125}),[
      say(t(phases[part])+t('。','. ')+t(definitions[part]),'*'+(part+1)),
      say(t(`高峰產出 ${y(2)}，谷底產出 ${y(4)}，相差 ${y(2)-y(4)}。經濟周期是實質本地生產總值圍繞長期趨勢的短期波動。`,
        `Output differs by ${y(2)-y(4)} between the peak (${y(2)}) and trough (${y(4)}). The cycle describes short-run fluctuations of real GDP about its long-run trend.`),'*')],
    ask(t('圖中谷底的產出低於趨勢多少？','At the trough, how far below trend is output?'),size,`${potential(4)} − ${y(4)}`),
    t('橫軸為示意時期，表列第 1 至 4 期。假設趨勢代表充分就業產出 Yf。實際周期的長短和波幅各異。','Illustrative periods. The table covers periods 1 to 4. Trend represents full-employment output Yf here. Actual cycles vary in length and size.'))
},'經濟周期 景氣 繁榮 衰退 復甦 低谷 繁榮 高峰 economic cycle recession recovery boom'),

unit('gap','I','失業與產出差距|Unemployment and output gaps',[
  v('output','實質產出 Y|Real output Y',80,120,1,92),v('labour','勞動人口（千）|Labour force (000)',40,100,5,50)
],({output:y,labour:l},t)=>{
  const d=y-100
  const jobs=l*(.95+d/500)
  const unemployed=l-jobs
  const rows=[['Y',100,y],[t('就業','Employed'),l*.95,jobs],[t('失業','Jobless'),l*.05,unemployed],[t('失業率 %','Rate %'),5,100*unemployed/l]]
  return sheet([t('指標','Item'),'Yf','Y'],rows,
    plot('Y','P',[line('AD',[[45+2*d,155],[155+2*d,45]],'B*'),
      line('SRAS',[[45,45],[155,155]],'*'),line('Yf',[[100,26],[100,168]],'A*',{tone:2,dashed:true})],
      [mark('E',y,y,'B*',{key:'output',axis:'x'})],[],{xMax:200,yMax:180}),[
    say(d<0?t(`均衡產出比充分就業產出少 ${-d}，出現通縮差距，勞工供過於求。`,`Output falls ${-d} below full employment. This deflationary gap accompanies excess labour supply.`):
      d>0?t(`均衡產出超出充分就業產出 ${d}，出現通脹差距，勞工供不應求。`,`An inflationary gap of ${d} above full-employment output accompanies excess demand for labour.`):
      t('產出等於充分就業水平。充分就業仍可有摩擦性失業。','Output is at full employment. Frictional unemployment can remain.'),'*1'),
    say(t(`失業人數為 ${f(unemployed)} 千，失業率 ${f(100*unemployed/l)}%。失業可令個人失去收入及技能，社會則放棄可生產的產出。`,
      `There are ${f(unemployed)} thousand unemployed, a rate of ${f(100*unemployed/l)}%. Individuals risk losing income and skills. Society forgoes potential production.`),'*2 *3 *4')],
    ask(t('充分就業產出為 100，現時 Y − Yf 是多少？低於時填負數。','With full-employment output of 100, find Y − Yf. Use a negative number for a shortfall.'),d,`${y} − 100`),
    t('示意數列。每增加一個產出單位，假設失業率減少 0.2 個百分點。充分就業時的 5% 只是假設。失業者有意工作卻未能找到工作，就業不足者則已有工作。','Illustrative data. Assume 5% unemployment at full employment and a fall of 0.2 percentage points per extra unit of output. Unemployed people want but cannot find work. Underemployed people already have jobs.'),{key:'output',from:100})
},'通脹差距 通縮差距 通貨緊縮 產出差距 失業的代價 就業不足 inflationary deflationary recessionary output gap'),

unit('fisher','I','預期通脹與實質利率|Who gains from unexpected inflation?',[
 v('expected','預期通脹率 %|Expected inflation %',-5,12,1,2),v('actual','實際通脹率 %|Actual inflation %',-8,20,1,7),
 v('r','預期實質利率 %|Expected real rate %',0,8,1,3)
],({expected:e,actual:a,r},t)=>{
  const i=r+e
  const rows=[[t('通脹 %','Inflation %'),e,a],[t('名義 %','Nominal %'),i,i],[t('實質 %','Real %'),r,i-a],[t('購買力','Purch. power'),10000/(100+e),10000/(100+a)]]
  return sheet([t('項目','Item'),t('預期','Expected'),t('實際','Actual')],rows,
    bars(t('利率及通脹率（%）','Interest and inflation rates (%)'),[
      ['πᵉ',e,'A1 A4'],['π',a,'B1 B4',1,{key:'actual',axis:'x'}],['i',i,'*2'],['rᵉ',r,'A3'],['r',i-a,'B3']
    ],{min:-21,max:30}),[
      say(t(`按課程近似關係，名義利率 = 預期實質利率 + 預期通脹率，即 ${i}%。固定名義利率下，實際實質利率約 ${i-a}%。`,
        `By the syllabus approximation, nominal interest is the expected real rate plus expected inflation, ${i}%. The realised real rate is about ${i-a}%.`),'*1 *2 *3'),
      say(a>e?t('通脹高於預期，實質還款負擔比預期輕，借方得益，貸方受損。','Inflation exceeds expectations. Repayment is lighter in real terms. Borrowers gain at lenders’ expense.'):
        a<e?t('通脹低於預期，實質還款負擔比預期重，貸方得益，借方受損。','Inflation falls short of expectations. Real repayment costs are higher. Lenders gain at borrowers’ expense.'):
        t('實現的物價變動符合預期，沒有非預期通脹引起的再分配。','Inflation is as expected, with no surprise redistribution.'),'*1 *3'),
      say(t(`一年後 100 元現金的購買力相當於今天約 ${f(10000/(100+a))} 元。實物資產如跟隨物價升值，可保存購買力。`,
        `After a year, $100 in cash buys about $${f(10000/(100+a))} in today’s terms. Real assets preserve purchasing power if their value tracks prices.`),'*4')],
    ask(t('按課程近似關係，若實際通脹率為 −2%，實際實質利率是多少百分比？','Using the approximation, what is the realised real rate in percent if inflation is −2%?'),i+2,`${i} − (−2)`),
    t('一年期固定名義利率合約。物價水平持續上升是通貨膨脹，持續下跌是通貨緊縮。購買力直接按 100 ÷ (1 + 實際通脹率) 計算。','One-year fixed nominal contract. Inflation and deflation are sustained rises and falls in the price level. Purchasing power uses 100 divided by one plus the realised inflation rate.'),{key:'actual',from:e})
},'名義利率 實質利率 通脹 通縮 借貸 再分配 inflation deflation nominal real interest rate purchasing power'),

unit('quantity','I','貨幣增加，物價一定上升？|Does more money mean inflation?',[
 v('m','貨幣增長 %|Money growth %',-20,40,1,20),v('y','實質產出增長 %|Output growth %',-20,40,1,10),v('velocity','流通速度 V|Velocity V',1,6,1,2)
],({m,y,velocity:s},t)=>{
  const p=100*(100+m)/(100+y)
  const rows=[['M',100/s,(100+m)/s],['V',s,s],['Y',100,100+y],['PY',100,100+m],['P',100,p]]
  return sheet([t('變數','Item'),t('原有','Old'),t('現時','Now')],rows,
    bars(t('指數（基期 = 100）','Indices, base = 100'),[['MV',100+m,'*1 *2'],['PY',100+m,'*4'],['Y',100+y,'*3'],['P',p,'*5',3]],{max:180,guide:100}),[
    say(t(`交易方程式 MV ≡ PY。貨幣每期平均流通 ${s} 次。V 不變，名義收入隨貨幣量變動 ${sign(m)}%。`,
      `MV ≡ PY. Each unit of money circulates ${s} times per period on average. With V fixed, nominal income changes by ${sign(m)}%, matching money growth.`),'*1 *2 *4'),
    say(t(`實質產出變動 ${sign(y)}%。按兩期比率計算，物價指數約 ${f(p)}，通脹率約 ${f(p-100)}%。`,
      `Real output changes by ${sign(y)}%. Taking the ratio gives a price index of about ${f(p)} and inflation of about ${f(p-100)}%.`),'*3 *4 *5')],
    ask(t('保持貨幣的設定，若 Y 也固定在 100，通脹率是多少百分比？','Keep this money growth. If Y stays at 100, what is inflation in percent?'),m,'V, Y '+t('固定，P 與 M 按相同比例變動。','fixed, so P and M change in the same proportion.')),
    t('以 P = 1 為基期，表中把 P 換算成基期為 100 的指數，PY 則為名義收入。通脹率 = (1 + 貨幣增長率) ÷ (1 + 實質產出增長率) − 1。','The base price level is 1. P is displayed as an index with base 100. PY is nominal income. Inflation equals (1 + money growth) ÷ (1 + output growth) − 1.'),{key:'m',from:0})
},'貨幣數量論 MV=PY 交易方程式 通脹率 貨幣流通速度 quantity theory of money equation of exchange velocity'),


unit('budget','I','政府預算與公共開支|Budgets and the public sector',[
 v('tax','稅收|Tax receipts',100,360,5,200),v('edu','教育|Education',20,120,5,80),
 v('social','福利|Welfare',20,120,5,70),v('health','醫療衞生|Health',20,120,5,50)
],({tax,edu,social,health},t)=>{
  const g=edu+social+health+40,b=tax+20-g
  const rows=[[t('教育','Education'),edu],[t('福利醫療','Welfare + health'),social+health],[t('總開支','Spending'),g],[t('收入','Revenue'),tax+20],[t('結餘','Balance'),b]].map(([k,n])=>[k,n,n/10])
  return sheet([t('項目','Item'),t('金額','Value'),'% GDP'],rows,
    bars(t('公共開支及預算（十億元）','Spending and budget ($bn)'),rows.map(([k,n],i)=>[k,n,'*'+(i+1),i===4?(b<0?4:5):i]),{min:-280,max:400}),[
    say(t(`本年度預計收入為稅收 ${tax} 加其他收入 20，共 ${tax+20}。預算開支為 ${g}，結餘 ${sign(b)}，屬${balance(b,t)}。`,
      `Projected revenue is ${tax+20}, including ${tax} in taxes. Planned outlays are ${g}. The balance is ${sign(b)}, giving ${balance(b,t)}.`),'*3 *4 *5'),
    say(t(`教育 ${edu}、福利 ${social}、醫療 ${health} 和其他開支 40，合共佔本地生產總值 ${f(g/10)}%，可用來量度公營部門的相對規模。`,`Education (${edu}), welfare (${social}), health (${health}) and other spending (40) sum to ${f(g/10)}% of GDP, a measure of public sector size.`),'*1 *2 *3')],
    ask(t('假設其他收入不變，平衡預算所需的稅收是多少十億元？','Other revenue fixed, how much tax revenue in billions would balance the budget?'),g-20,`${g} − 20`),
    t('假設經濟的 GDP 為 1,000 十億元，公共開支均納入預算。教育有助培養人力資本，福利能改善收入分配。轉移支付不直接計入 GDP 的政府購買。','Assume GDP of $1,000bn and all public spending on budget. Education builds human capital. Welfare can redistribute income. Transfer payments are not government purchases in GDP.'))
},'盈餘預算 赤字預算 平衡預算 公共開支 政府收入 公營部門 budget deficit surplus public expenditure'),

unit('principles','I','怎樣評價一項稅制？|Principles of taxation',[
 c('issue','評價準則|Issue',principles),v('local','本地利潤|Local profits',20,100,5,60),
 v('foreign','境外利潤|Offshore profits',10,100,5,40),v('cost','徵收成本|Collection cost',0,4,.5,1)
],({issue,local,foreign,cost},t)=>{
 const payable=local*.2
 const rows=[[t('總利潤','Profits'),local+foreign],[t('本地利潤','Local'),local],[t('稅款','Tax'),payable],[t('徵收成本','Cost'),cost],[t('淨收入','Net'),payable-cost]]
 return sheet([t('項目','Item'),' $'],rows,compare(t('課稅及徵收（示例金額）','Illustrative amounts ($)'),rows),[
    say(t(tenets[issue])+t('。','. ')+t(examples[issue]),issue===0?'A3 A4 A5':'A1 A2 A3'),
    say(t(`假設在港經營的商戶只有 ${local} 元利潤源自香港，另 ${foreign} 元在境外產生。按假設稅率 20% 計算，稅款 ${f(payable)} 元。`,
      `A business carried on in Hong Kong earns $${local} locally and $${foreign} offshore. At an assumed 20% rate the local profits yield $${f(payable)} in tax.`),'A1 A2 A3'),
    say(t(`扣除徵收成本 ${cost} 元後，淨收入 ${f(payable-cost)} 元。`,`Net receipts after collection costs of $${cost} are $${f(payable-cost)}.`),'A3 A4 A5')],
    ask(t('所選的評價準則對應哪一項原則？','Which principle does the selected issue illustrate?'),issue,t(examples[issue]),tenets.map(x=>t(x))),
    t('亞當史密斯提出經濟、公平、明確和方便四原則。地域來源是香港課稅的原則。本例利潤來源已確認，不涉及豁免、視作應課稅等法定規則，20% 並非實際稅率。','Smith’s canons are economy, equity, certainty and convenience. Hong Kong applies territorial sourcing. The example fixes profit sources and excludes exemptions and deeming rules. The 20% rate is fictional.'))
},'徵稅原則 地域來源徵稅原則 亞當史密斯 Adam Smith canons territorial profits tax'),

unit('taxrates','I','稅率相同，稅負比例一樣嗎？|Compare average tax rates',[
 c('system','徵稅方式|Tax design',['分段入息稅|Tax brackets','劃一入息稅|Flat income rate','固定稅額|Fixed amount','消費稅|Sales tax']),
 v('rich','乙的收入|Income B',150,400,10,300),{...v('spend','乙的消費佔比 %|B consumes %',20,100,5,50),when:a=>a.system===3}
],({system:s,rich:r,spend},t)=>{
 const levy=(y,share)=>[10+(y-100)*.3,y*.15,15,y*share*.001][s]
 const x=levy(100,80),y=levy(r,spend)
 const rate=100*y/r,d=+(rate-x).toFixed(8)
 const kinds=[t('累進稅','Progressive'),t('比例稅','Proportional'),t('累退稅','Regressive')]
 const rows=[[t('甲','A'),100,x,x],[t('乙','B'),r,y,rate]]
 const policy=[t('首 100 元收入按 10% 課稅，其餘按 30%。','Tax is 10% on the first $100 and 30% on the rest.'),
    t('每人繳交收入的 15%。','Everyone pays 15% of income.'),t('每人繳交 15 元。','Each pays $15.'),
    t(`消費稅率劃一為 10%。甲及乙分別消費收入的 80% 及 ${spend}%。`,`Sales tax is 10%. A spends 80% of income and B spends ${spend}%.`)]
 return sheet([t('人士','Person'),t('收入','Income'),t('稅款','Tax'),t('均率 %','Avg %')],rows,
   bars(t('平均稅率（稅款 ÷ 收入，%）','Average rate (tax ÷ income, %)'),[['A',x,'*1'],['B',rate,'*2']],{max:30}),[
     say(policy[s]+' '+(s===3?t('這是間接稅。','This is an indirect tax.'):t('這是直接稅。','This is a direct tax.')),'A* B*'),
     say(t(`收入由 100 元增至 ${r} 元，平均稅率${d?'由 '+f(x)+'% '+(d>0?'升':'降')+'至 '+f(rate)+'%':'維持 '+f(x)+'%'}。就這兩人而言，屬${kinds[d>0?0:d<0?2:1]}。`,
       `As income rises from $100 to $${r}, the average rate ${d?(d>0?'rises':'falls')+' from '+f(x)+'% to '+f(rate)+'%':'stays at '+f(x)+'%'}. The tax is ${kinds[d>0?0:d<0?2:1].toLowerCase()} for this pair.`),'C*'),
     say(t(`稅後乙的收入約為甲的 ${f((r-y)/(100-x))} 倍，稅前是 ${f(r/100)} 倍。`,
       `B’s income is about ${f((r-y)/(100-x))} times A’s after tax, compared with ${f(r/100)} times before tax.`),'A* B*')],
    ask(t('乙的稅後收入是多少元？','What is B’s after-tax income?'),r-y,`${r} − ${f(y)}`),
    t('直接稅如薪俸稅，間接稅如商品稅。假設例中消費稅全由消費者負擔。須比較平均稅率隨收入的變化，不能單看商品的稅率。','Salaries tax is direct. A commodity tax is indirect. Assume consumers bear the entire sales tax. Classification by progressivity depends on average rates across incomes, not the statutory sales tax rate alone.'))
},'累進稅 比例稅 累退稅 平均稅率 直接稅 間接稅 所得稅 progressive proportional regressive direct indirect tax average'),

unit('fiscal','I','稅收和開支同增會怎樣？|When taxes and spending rise together',[
 c('type','財政措施|Action',categories,4),{...v('size','變動額|Change',0,20,1,10),when:a=>a.type!==6},
 {...v('g','政府購買變動 ΔG|Purchases ΔG',-20,20,1,8),when:a=>a.type===6},
 {...v('t','稅款變動 ΔT|Taxes ΔT',-20,20,1,12),when:a=>a.type===6}
],({type,size:x,g,t:tax},t)=>{
 const [G,T]=[[x,0],[-x,0],[0,-x],[0,x],[x,x],[-x,-x],[g,tax]][type]
 const delta=+(G-.6*T).toFixed(6)
 const rows=[['G',30,30+G],['T',30,30+T],['C',50,50-.6*T],['Y',100,100+delta/2],['P',100,100+delta/2]]
 return sheet([t('變數','Item'),t('原有','Old'),t('現時','Now')],rows,compareAD(delta,'B*'),[
    say(t(`政府購買變動 ${sign(G)}，稅款變動 ${sign(T)}，形成${balance(T-G,t)}。可支配收入變動 ${sign(-T)}，消費變動 ${sign(-.6*T)}。`,
      `Purchases change by ${sign(G)} and taxes by ${sign(T)}, producing ${balance(T-G,t)}. Disposable income changes by ${sign(-T)} and consumption by ${sign(-.6*T)}.`),'*1 *2 *3'),
    say(t(`在同一物價下，計劃開支淨變動為 ${sign(delta)}。`,`At a given price level, planned spending changes by ${sign(delta)}. `)+interpretation(delta,t),'*4 *5')],
   ask(t('由原狀開始，政府購買和稅款同增 10，同一物價下的總需求量增加多少？','From the original position, G and T each rise by 10. At a fixed price level, how much does desired spending increase?'),4,'10 − 0.6 × 10 = 4'),
   effect(t)+t(' 原預算平衡。每增加一元稅款，家庭消費少六角。另如企業稅影響稅後回報，投資意欲亦可改變。',' Start from a balanced budget. Each extra tax dollar cuts household consumption by $0.60. Separately, business taxation may affect investment via after-tax returns.'),{key:'size',from:0})
},'財政政策 擴張性 緊縮性 同額同時 稅收支出 預算 fiscal policy government spending balanced budget'),

unit('monetary','I','利率如何傳到產出和物價？|From central-bank action to output',[
 c('instrument','政策工具|Instrument',instruments),
 v('size','假設貨幣變動量|Assumed money change',0,20,1,10)
],({instrument:i,size:x},t)=>{
 const m=i%2?-x:x
 const rate=5-m/5,spending=30+m/2
 const rows=[['Ms',100,100+m],['i %',5,rate],['C + I',30,spending],['Y',100,100+m/4],['P',100,100+m/4]]
 return sheet([t('變數','Item'),t('原有','Old'),t('現時','Now')],rows,compareAD(m/2,'B*'),[
   say(x?t(cause[i]):t('假設貨幣供應沒有變動。','Assume no change in money supply.'),'*1'),
   say(t(`貨幣需求不變，利率為 ${f(rate)}%。利率敏感的消費及投資${m>0?'增加':m<0?'減少':'不變'}。`,
     `Money demand held fixed, the interest rate is ${f(rate)}%. Interest-sensitive spending ${direction(m,t)}.`),'*2 *3'),
   say(interpretation(m/2,t),'*4 *5')],
   ask(t('按此例的關係，貨幣供應為 105 時利率是多少百分比？','In this example, what rate in percent corresponds to money supply of 105?'),4,'5 − (105 − 100) ÷ 5'),
   effect(t)+t(' 假設貨幣量每增加 5，利率降一個百分點，消費與投資共增 2.5。這是一般央行示例，香港則以聯繫匯率制度維持港元匯價穩定。',' Every 5 extra money units lowers the rate by one percentage point and adds 2.5 to spending. This general central-bank model differs from Hong Kong’s exchange-rate stability objective under the linked system.'),{key:'size',from:0})
},'貨幣政策 擴張貨幣 緊縮 央行 公開市場操作 貼現率 法定儲備率 聯繫匯率 monetary policy open market operations discount reserve ratio')
]

