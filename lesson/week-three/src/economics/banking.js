import {unit,value as v,choice as c,plot,line,mark,claim as say,prompt as ask,yesNo,sheet,bars,compare,flow,format as f,sum} from './lesson-tools.js'

const methods=['交易媒介|Medium of exchange','記帳單位|Unit of account','價值儲藏|Store of value','延期支付標準|Deferred payment']
const stocks=['存入現金|Cash deposited','提取現金|Cash withdrawn','央行注入儲備|Reserves injected','央行抽走儲備|Reserves drained']
export function credit(a){
  const flow=a.n*(a.source%2?-1:1)
  const cash=a.source<2?-flow:0
  const at=r=>({r,k:100/r,deposits:flow*100/r,loans:flow*(100-r)/r,money:flow*100/r+cash})
  return {flow,cash,base:flow+cash,limit:at(a.required),actual:at(a.required+a.extra)}
}
export const banking=[
unit('money','H','不用貨幣，怎樣標價？|Why use money?',[
 c('use','功能|Function',methods),v('n','物品種類|Goods',3,20,1,8)
],({n,use},t)=>{
  const pairs=n*(n-1)/2
  const rows=[[t('物品','Goods'),n],[t('以物易物','Barter'),pairs],[t('貨幣標價','Money'),n]]
  const functions=[t('貨幣可普遍用作交易媒介，毋須雙方同時想要對方的貨品。','General acceptance as a medium of exchange removes the need for double coincidence of wants.'),
    t('統一記帳單位方便比較價格。','A common unit of account makes prices comparable.'),
    t('貨幣可把購買力留待將來使用，但通脹會削弱其實質購買力。','Money stores purchasing power for later use, though inflation erodes it.'),
    t('合約可用貨幣訂明將來須支付的款額。','Contracts can specify future repayments in money.')]
  return sheet([t('比較','Case'),t('數目','Count')],rows,compare(t('需要列出多少個報價？','How many quotations?'),rows),[
    say(functions[use],'A1 A3'),
    say(t(`${n} 種貨品兩兩列出一個交換比率，共 ${pairs} 個。另用貨幣標價只需 ${n} 個。`,
      `Listing one exchange rate for each pair of ${n} goods needs ${pairs} quotations. A separate money unit needs ${n}.`),'A2 A3')],
    ask(t('若多一種貨品，以物易物表要增加多少個交換比率？','With one extra good, how many new bilateral barter quotations are needed?'),n,
      t('新物品分別與每一種原有物品配對。','Pair the new good with each old one.')),
    t('貨幣須廣泛接受。耐用、可分割、便攜、容易辨認、質地均一及價值較穩定都有助充當貨幣。本例不重複計算倒數。','Money is generally accepted. Durability, divisibility, portability, recognisability, uniformity and stable value help. Reverse quotations are not counted again.'))
},'貨幣 功能 性質 以物易物 barter money functions deferred payments'),

unit('banks','H','存款如何支持投資？|From deposits to investment',[
 c('service','服務|Service',['商業銀行|Commercial bank','中央銀行|Central bank','香港金管局|HKMA']),
 v('deposit','存款 $|Deposits $',100,900,50,500),v('ratio','保留比例 %|Reserve share %',10,60,5,20)
],({service,deposit,ratio},t)=>{
  const reserve=deposit*ratio/100,loan=deposit-reserve
  const rows=[[t('存款','Deposits'),deposit],[t('儲備','Reserves'),reserve],[t('貸款','Loans'),loan]]
  const facts=[t('商業銀行接受存款、提供支付和匯款服務，並評估借款風險，把資金引向投資。','Commercial banks accept deposits, arrange payments and screen borrowers, channelling funds to investment.'),
    t('中央銀行可作銀行的銀行和政府的銀行，執行貨幣政策及維護金融穩定。','A central bank can serve banks and government, implement monetary policy and support financial stability.'),
    t('香港金管局維持貨幣及銀行體系穩定，監管銀行，並協助管理外匯基金。商業銀行負責一般存貸服務。','The HKMA maintains monetary and banking stability, supervises banks and helps manage the Exchange Fund. Commercial banks handle retail deposits and lending.')]
  return sheet([t('項目','Item'),'HK$'],rows,flow(t('客戶','Clients'),t('銀行','Bank'),[
    [t(`存款 $${deposit}`,`Deposit $${deposit}`),1,'A1'],[t(`貸款上限 $${loan}`,`Can lend $${loan}`),-1,'A2 A3']]),[
    say(facts[service],'A1 A3'),
    say(t(`本例單一商業銀行收到 ${deposit} 元存款，保留 ${reserve} 元儲備，餘下 ${loan} 元可供貸出。`,
      `This commercial bank takes a $${deposit} deposit, holds $${reserve} in reserves and can lend the remaining $${loan}.`),'*')],
    ask(t('若保留比例提高 5 個百分點，可貸金額減少多少？','If the reserve share rises by five percentage points, how much less can this bank lend?'),deposit*.05,`${deposit} × 5%`),
    t('圖左包括儲戶及借款者。這是單一銀行的簡化例子，不是整個銀行體系創造的存款總額。儲備比率為假設。','The left side includes savers and borrowers. A single-bank illustration with an assumed reserve share. It does not show total deposits created by the banking system.'))
},'銀行 中央銀行 商業銀行 金管局 HKMA commercial central functions credit'),

unit('institutions','H','按本屆課程比較認可機構|Deposit institutions in the syllabus',[
 v('amount','金額（萬元）|Amount ($10k)',1,100,1,20),v('term','原定月數|Original term (months)',1,12,1,3)
],({amount,term},t)=>{
  const cases=[true,amount>=50,amount>=10&&term>=3]
  const rows=[['LB',0,0,1],['RLB',50,0,+cases[1]],['DTC',10,3,+cases[2]]]
  return sheet([t('類別','Type'),t('萬元','$10k'),t('月','Mo.'),t('符合','Fits')],rows,
    bars(t('最低金額（萬元） · ✓ 表示符合條件','Minimum ($10k) · ✓ meets both tests'),rows.map((r,i)=>[r[0]+(cases[i]?' ✓':' ×'),r[1],'*'+(i+1)])),[
    say(t('持牌銀行可開立往來及儲蓄戶口。有限制牌照銀行一般接受至少 50 萬元存款，期限不限。','Licensed banks offer current and savings accounts. Restricted licence banks may take at least HK$500,000 for any term.'),'*1 *2'),
    say(t(`接受存款公司一般須至少 10 萬元，原定期限最少三個月。本例共 ${cases.filter(Boolean).length} 類符合。`,
      `Deposit-taking companies generally require HK$100,000 and at least three months. ${cases.filter(Boolean).length} categories meet the tests.`),'*3 C*')],
    ask(t('按本屆三級分類，存款 50 萬元、原定兩個月，共有多少類符合？','Under this three-tier syllabus, how many categories meet both tests for HK$500,000 for two months?'),2,'LB + RLB'),
    t('按 2027 文憑試課程分類。0 表示此項沒有指定下限，符合欄 1 表示符合。簡化為二級的修訂自 2027 年 1 月起分階段實施，現有接受存款公司享有五年過渡期。','2027 exam classification. Zero denotes no such minimum. A 1 means the conditions are met. Amendments introducing two tiers take effect in phases from January 2027. Existing DTCs have a five-year transition.'))
},'接受存款公司 持牌銀行 有限制牌照銀行 認可機構 deposit taking company RLB DTC three tier'),

unit('aggregates','H','一筆轉帳會增加 M3 嗎？|Moving between M1, M2 and M3',[
 c('type','資金轉移|Move funds',['現金轉活期|Cash to demand','活期轉定期|Demand to time','定期轉其他機構|Time to RLB','現金轉其他機構|Cash to DTC']),
 v('n','轉移量（百萬元）|Transfer ($m)',0,20,1,10)
],({type,n},t)=>{
  const cash=20-([0,3].includes(type)?n:0)
  const demand=40+(type===0?n:type===1?-n:0)
  const term=50+(type===1?n:type===2?-n:0)
  const other=30+(type>=2?n:0)
  const m1=cash+demand,m2=m1+term+10,m3=m2+other+5
  const names=[t('現金','Cash'),t('活期','Demand'),t('儲蓄定期','Term'),t('其他','Other')]
  const pieces=[cash,demand,term,other],old=[20,40,50,30]
  const from=[0,1,2,0][type],to=[1,2,3,3][type]
  const linked=k=>[from,to].map((part,i)=>part===k?' *'+(i+4):'').join('')
  const rows=[['M1',60,m1],['M2',120,m2],['M3',155,m3],...[from,to].map(k=>[names[k],old[k],pieces[k]])]
  return sheet([t('貨幣','Money'),t('原有','Old'),t('現時','Now')],rows,
    bars(t('貨幣供應（百萬元）','Money supply ($m)'),rows.map((r,i)=>[r[0],r[2],'*'+(i+1)]),{max:160}),[
    say(t(`公眾持有現金 ${cash} 加持牌銀行客戶活期存款 ${demand}，M1 = ${m1}。`,
      `Public cash ${cash} plus demand deposits ${demand} at licensed banks gives M1 of ${m1}.`),'*1'+linked(0)+linked(1)),
    say(t(`再加持牌銀行儲蓄及定期存款 ${term} 和存款證 10，M2 = ${m2}。`,
      `Add savings and time deposits ${term} and CDs 10 at licensed banks. M2 = ${m2}.`),'*2'+linked(2)),
    say(t(`另兩類機構的客戶存款 ${other} 和存款證 5 計入 M3。只轉移存款，M3 仍是 ${m3}。`,
      `Other institutions add deposits ${other} and CDs 5. M3 stays at ${m3} after this transfer.`),'*3'+linked(3))],
    ask(t('若再把 5 百萬元持牌銀行活期存款轉為同一銀行的定期存款，新 M1 是多少？','Move another $5m from demand to time deposits at the same licensed bank. Find M1 in millions.'),m1-5,`${m1} − 5`),
    t('本屆分類。存款證指由該類機構發行並由非銀行持有的可轉讓存款證。另兩類指有限制牌照銀行及接受存款公司。假設轉移有合適期限，不計其後的信貸創造。','CDs are negotiable certificates issued by the institutions and held by non-banks. The other two tiers are RLBs and DTCs in the exam classification. Assume eligible maturities and no subsequent credit creation.'))
},'香港貨幣供應 money supply monetary aggregates M1 M2 M3'),

unit('base','H','貨幣基礎等於貨幣供應嗎？|Monetary base versus money supply',[
 c('model','口徑|Definition',['課堂簡化|Classroom','香港組成|Hong Kong']),
 v('cash','公眾現金／負債證明書|Cash / certificates',100,300,10,200),
 v('reserves','儲備／總結餘|Reserves / balance',20,120,10,60),
 v('extra','存款／外匯基金票據及債券|Deposits / EF paper',200,700,20,500)
],({model,cash,reserves,extra},t)=>{
  const base=cash+reserves+(model?extra+10:0)
  const rows=model?[['CI',cash],['GC',10],['AB',reserves],['EFBN',extra],['MB',base]]:
    [['C',cash],['R',reserves],['D',extra],['MB',base],['M',cash+extra]]
  return sheet([t('項目','Item'),'$m'],rows,compare(t('模擬存量（百萬元）','Illustrative stocks ($m)'),rows),[
    say(model?t(`香港貨幣基礎包括負債證明書 ${cash}、政府發行的流通貨幣 10、銀行體系總結餘 ${reserves}，以及外匯基金票據及債券 ${extra}。`,
      `Hong Kong’s base includes certificates of indebtedness ${cash}, government currency 10, the Aggregate Balance ${reserves} and Exchange Fund Bills and Notes ${extra}.`):
      t(`公眾持有現金 ${cash} 加銀行儲備 ${reserves}，簡化貨幣基礎為 ${base}。`,
        `Public cash ${cash} plus bank reserves ${reserves} gives a simplified monetary base of ${base}.`),'A1 A2 A3 A4'),
    say(model?t(`合計 ${base}。負債證明書已用作支持發鈔，不再加一次相應鈔票。`,
      `Total ${base}. Do not add the banknotes backed by certificates a second time.`):
      t(`貨幣供應用公眾現金加存款，即 ${cash+extra}。銀行儲備不列入公眾持有的貨幣。`,
        `Money supply is public cash plus deposits, ${cash+extra}. Bank reserves are not public money holdings.`),'A5')],
    ask(t('若其餘不變，儲備或總結餘增加 20，新的貨幣基礎是多少？','If reserves or the Aggregate Balance rise by 20, other things equal, what is the new base?'),base+20,`${base} + 20`),
    t('兩個口徑獨立使用假設數字。香港四項分別簡稱 CI、GC、AB、EFBN。','Separate illustrative figures for each definition. CI, GC, AB and EFBN denote the four Hong Kong components.'))
},'貨幣基礎 總結餘 負債證明書 香港 monetary base reserves aggregate balance'),

unit('credit','H','存入現金和注入儲備有何不同？|Bank multipliers and credit',[
 c('source','起點|Source',stocks),v('n','改變額 $|Amount $',10,100,10,40),
 v('required','假設法定儲備比率 %|Required ratio %',10,50,5,20),
 v('extra','超額儲備百分點|Excess, percentage points',0,40,5,5)
],(a,t)=>{
  const {limit:l,actual:r,base,cash,flow}=credit(a)
  const rows=[['r %',l.r,r.r],['k',l.k,r.k],['ΔD',l.deposits,r.deposits],['ΔL',l.loans,r.loans],['ΔM',l.money,r.money]]
  return sheet([t('比較','Case'),t('上限','Max'),t('實際','Actual')],rows,
    bars(t('體系存款、貸款和貨幣變動（元）','System changes ($)'),[
      [t('最多 ΔD','Max ΔD'),l.deposits,'A*'],['ΔD',r.deposits,'B1 B2 B3'],['ΔL',r.loans,'B3 B4'],['ΔM',r.money,'B3 B5']]),[
    say(t(`儲備改變 ${flow} 元，公眾現金改變 ${cash} 元。貨幣基礎改變 ${base} 元。`,
      `Reserves change by $${flow} and public cash by $${cash}. The monetary base changes by $${base}.`),'*3 *5'),
    say(t(`法定比率 ${l.r}%，最大銀行乘數約 ${f(l.k)}。實際儲備比率 ${r.r}%，實際乘數約 ${f(r.k)}。`,
      `At ${l.r}% required reserves, the maximum bank multiplier is about ${f(l.k)}. The actual ${r.r}% ratio gives about ${f(r.k)}.`),'*1 *2'),
    say(t(`實際存款變動約 ${f(r.deposits)}，扣除儲備變動得到貸款變動約 ${f(r.loans)}。ΔM = ΔD + ΔC，約 ${f(r.money)}。`,
      `Actual ΔD is about ${f(r.deposits)}. Subtract the reserve change for ΔL of about ${f(r.loans)}. ΔM = ΔD + ΔC, about ${f(r.money)}.`),'*3 *4 *5')],
    ask(t('只按法定比率計算，整個銀行體系的存款最多改變多少元？減少請填負數。','At the required ratio only, what is the maximum change in deposits? Give decreases a minus sign.'),l.deposits,
      `ΔD = ${flow} ÷ (${l.r} ÷ 100)`),
    t('兩個獨立情境均假設起初已達所列比率，存款足夠，之後貸款全數存回，無進一步現金流失。最大變動另假設不留超額儲備並有足夠借貸需求，收縮時可收回貸款。比率為教學假設，並非香港法定要求。','Each scenario starts at its stated ratio with sufficient deposits. Loans are redeposited without further cash leakage. Maximum changes assume no excess reserves, sufficient loan demand and callable loans for contraction. The assumed ratios are not Hong Kong statutory requirements.'))
},'最大銀行乘數 實際銀行乘數 法定儲備比率 信貸創造 收縮 credit creation contraction lending'),

unit('rounds','H','一筆存款經過四家銀行|Follow a deposit across banks',[
 v('cash','首筆現金 $|Initial cash $',100,500,50,100),v('ratio','儲備比率 %|Reserve ratio %',10,50,5,20),
 v('round','觀察第幾家|Bank number',1,4,1,2),c('action','流向|Direction',['存入|Deposit','提取|Withdrawal'])
],({cash,ratio,round,action},t)=>{
  const r=ratio/100
  const rows=Array.from({length:4},(_,i)=>{
    const d=cash*(1-r)**i
    return [i+1,d,d*r,d*(1-r)]
  })
  const [n,d,res,loan]=rows[round-1]
  return sheet([t('銀行','Bank'),...(action?['−ΔD','−ΔR','−ΔL']:['ΔD','ΔR','ΔL'])],rows,plot(t('輪','Round'),'$',[
    line('D',rows.map(row=>[row[0],row[1]]),'A*'),line('L',rows.map(row=>[row[0],row[3]]),'C*'),
    line('R',rows.map(row=>[row[0],row[2]]),'B*')],[mark(String(round),round,d,'*'+n,{key:'round',axis:'x'})],[],{xMax:4.5,yMax:cash*1.15}),[
    say(action?t(`第 ${n} 家的存款減少約 ${f(d)} 元，儲備減少約 ${f(res)} 元，須收回貸款約 ${f(loan)} 元。`,`Bank ${n} loses $${f(d)} in deposits, releases $${f(res)} of reserves and must call in about $${f(loan)} in loans.`):t(`第 ${n} 家收到存款約 ${f(d)} 元，保留約 ${f(res)} 元，貸出約 ${f(loan)} 元。`,`Bank ${n} receives about $${f(d)}, retains $${f(res)} and lends $${f(loan)}.`),'*'+n),
    say(action?t(`借款人從下一家提取存款來還款。四家存款合共減少約 ${f(sum(rows.map(row=>row[1])))} 元。`,`Borrowers repay by drawing down deposits at the next bank. Total deposits fall by about $${f(sum(rows.map(row=>row[1])))} across four banks.`):t(`每筆貸款全數成為下一家的存款。前四家存款共約 ${f(sum(rows.map(row=>row[1])))} 元，未達整個體系的極限。`,
      `Each loan becomes the next deposit. The first four deposits total about $${f(sum(rows.map(row=>row[1])))}. This is short of the system limit.`),'*')],
    ask(action?t('按此收縮過程，整個銀行體系存款最終減少多少元？','How much will total deposits fall across the system?'):t('無現金流失和超額儲備，存款總額最終最多增加多少元？','With no cash leakage or excess reserves, what is the eventual maximum deposit increase?'),cash/r,`${cash} ÷ (${ratio} ÷ 100)`),
    action?t('只列減少額的正值。假設原先銀行沒有超額儲備，儲備比率固定，可即時收回貸款，而且除首筆提款外，資金不流出銀行體系。','Values are the magnitudes of reductions. Assume a fixed reserve ratio, no excess reserves, immediate loan recalls and no currency drain beyond the initial withdrawal.'):t('表中列出每一輪新增存款 D、保留儲備 R 和新增貸款 L。初始存款是市民持有的現金，貨幣供應淨增額須扣回這筆現金。','Each round shows the new deposit D, reserves R and loan L. The first deposit comes from public cash. Deduct it when finding the net increase in money supply.'),{key:'round',from:1})
},'銀行乘數 存款 貸款 chain redeposit credit'),

unit('liquidity','H','貨幣市場如何決定利率？|Interest in the money market',[
 v('Y','收入指數|Income index',80,150,10,120),v('M','貨幣供應|Money supply',80,130,5,100),
 v('i','試用名義利率 %|Trial nominal rate %',0,10,.5,4)
],({Y,M,i},t)=>{
  const transaction=Y/2,asset=100-10*i,d=transaction+asset,rate=(100+transaction-M)/10
  const rows=[[t('交易','Trans.'),transaction],[t('資產','Asset'),asset],['Md',d],['Ms',M],['i* %',rate]]
  return sheet([t('項目','Item'),'n'],rows,plot('M','i (%)',[
    line('Md',[[transaction,10],[100+transaction,0]],'A1 A2 A3'),line('Ms',[[M,0],[M,11]],'A4 A5',{tone:1}),
    line('',[[d,i],[M,i]],'A3 A4',{tone:2})],
    [mark('E',M,rate,'A5',{key:'M',axis:'x'}),mark('i',d,i,'A3',{key:'i',axis:'y'})],[],{xMax:195,yMax:12}),[
    say(t(`收入增加會提高交易性貨幣需求。在 ${i}% 名義利率，交易性需求 ${transaction}，資產性需求 ${asset}，合共 ${d}。`,
      `Higher income raises transactions demand. At ${i}%, transaction balances ${transaction} and asset balances ${asset} total ${d}.`),'A1 A2 A3'),
    say(t(`貨幣供應 ${M}。`,`Money supply is ${M}. `)+(d>M?t('貨幣有超額需求，利率有上升壓力。','Excess money demand puts upward pressure on interest rates.'):d<M?t('貨幣有超額供應，利率有下降壓力。','Excess money supply puts downward pressure on rates.'):t('貨幣市場已均衡。','The money market clears.')),'A3 A4'),
    say(t(`均衡名義利率為 ${rate}%。持有不生息貨幣會放棄利息收入，卻有流動性。`,`The equilibrium nominal rate is ${rate}%. Non-interest-bearing money sacrifices interest but provides liquidity.`),'A4 A5')],
    ask(t('若收入指數增加 10，而貨幣供應不變，均衡利率上升多少個百分點？','If income rises by ten index points with supply fixed, how many percentage points does the rate rise?'),.5,'10 ÷ 2 ÷ 10 = 0.5'),
    t('數例為 Md = Y/2 + 100 − 10i，i 以百分數表示。假設貨幣供應由外在因素決定。','Illustration with Md = Y/2 + 100 − 10i, where i is in percent. Money supply is exogenous.'))
},'交易性 資產性貨幣需求 貨幣市場 流動性 名義利率 money demand supply nominal interest'),

unit('centre','H','金融中心提供甚麼服務？|A financial centre at work',[
 c('context','業務|Service',['跨境付款|Payments','融資|Finance','資產管理|Asset management']),
 v('volume','交易額（百萬元）|Volume ($m)',100,900,50,500),v('fee','收費率 %|Fee %',.5,3,.5,2),
 v('foreign','非居民客戶佔比 %|Non-resident share %',10,90,10,60)
],({context:k,volume,fee,foreign},t)=>{
  const receipts=volume*fee/100,exports=receipts*foreign/100
  const rows=[[t('總收費','Fees'),receipts],[t('本地','Local'),receipts-exports],[t('輸出','Export'),exports]]
  const facts=[t('穩健的結算系統和時區位置方便跨境支付。','Reliable settlement and time-zone connections support cross-border payments.'),
    t('深厚資本市場、資訊流通和專業人才便利集資。','Deep capital markets, information flows and skilled labour facilitate fundraising.'),
    t('法治、監管和金融專業服務有助建立投資者信心。','The rule of law, regulation and professional services support investor confidence.')]
  return sheet([t('服務','Fees'),'$m'],rows,compare(t('金融服務收入（百萬元）','Financial service fees ($m)'),rows),[
    say(facts[k],'A1 A2'),
    say(t(`本地機構收費 ${f(receipts)} 百萬元，其中向非居民提供服務所得 ${f(exports)} 百萬元屬服務輸出。交易本金不列作服務產值。`,
      `A local firm earns $${f(receipts)}m. Services to non-residents generate $${f(exports)}m in exports. Transaction principal is not service output.`),'*')],
    ask(t('若非居民客戶佔比改為 50%，服務輸出是多少百萬元？','If non-residents account for 50%, find service exports in millions.'),receipts/2,`${f(receipts)} × 50%`),
    t('假設業務一律按所列比例收費。金融中心可創造職位及帶動專業服務，也容易受外來金融波動影響。','Assume a uniform fee. A financial centre supports employment and related services but is exposed to financial shocks abroad.'))
},'香港金融中心 服務輸出 financial centre')
]
