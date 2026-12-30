import {unit,value as v,choice as c,plot,line,mark,fill,columns,claim as say,prompt as ask,yesNo,sheet,bars,compare,format as f,sum} from './lesson-tools.js'

const practices=[
  ['操縱價格|Price fixing','競爭者共同訂價，削弱價格競爭。|Rivals agree prices, weakening price competition.'],
  ['串通投標|Bid rigging','競爭者安排誰人中標，買方可能面對較少真正報價。|Rivals arrange the winner. The buyer may receive fewer genuine bids.'],
  ['分配市場或顧客|Market sharing','競爭者瓜分地區或顧客，顧客可選的供應商減少。|Rivals divide territories or customers, reducing choice.'],
  ['限制產量|Output limits','競爭者協議限制產量或銷售，價格可能上升。|Competitors limit production or sales, potentially raising prices.'],
  ['控制轉售價格|Resale prices','供應商與零售商協議最低轉售價格，可能妨礙減價。|A supplier and retailer agree a minimum resale price, potentially limiting discounts.'],
  ['搭賣|Tying','購買甲品須同時購入乙品，可能排擠乙品的其他供應商。|Requiring B with A can foreclose competing suppliers of B.'],
  ['獨家交易|Exclusive dealing','買方只可向一個供應商入貨，可能令對手難以進入市場。|An exclusive sourcing requirement may impede entry.'],
  ['橫向合併|Horizontal merger','同一階段的競爭者合併，獨立賣家數目減少。|Rivals at the same stage merge, leaving fewer independent sellers.'],
  ['縱向合併|Vertical merger','買方和上游供應商合併，其他廠商取得投入的條件可能改變。|A supplier merges with a buyer, possibly changing rivals’ access to inputs.'],
  ['潛在競爭者合併|Potential entrant','收購準備進入市場的廠商，可能失去日後的競爭壓力。|Buying a potential entrant may remove future competitive pressure.']
]
export const competition=[
unit('monopoly','X','壟斷者先選產量還是價格？|Single-price monopoly',[
  c('show','比較|Compare',['價格與產量|Price and output','消費者盈餘|Consumer surplus','生產者盈餘|Producer surplus','效率損失|Deadweight loss']),
  v('a','需求截距 $|Demand intercept $',16,26,2,20),v('mc','邊際成本 $|Marginal cost $',2,12,1,4)
],({a,mc,show},t)=>{
  const qm=a-mc,qc=2*qm,pm=a-qm/2
  const cs=qm*(a-pm)/2,ps=qm*(pm-mc),full=qc*(a-mc)/2,loss=full-cs-ps
  const rows=[['Q',qc,qm],['P',mc,pm],['CS',full,cs],['PS',0,ps],['DWL',0,loss]]
  const regions=[fill('CS',[[0,pm],[qm,pm],[0,a]],'*3',{tone:0}),fill('PS',columns(0,qm,pm,mc),'*4',{tone:1}),
    fill('DWL',[[qm,mc],[qm,pm],[qc,mc]],'*5',{tone:4})]
  return sheet([t('情境','Case'),t('競爭','PC'),t('壟斷','M')],rows,plot('Q','$',[
    line('D',[[0,a],[a*2,0]],'*2 *3'),line('MR',[[0,a],[a,0]],'B1 B4',{dashed:true,tone:2}),
    line('MC',[[0,mc],[2*a,mc]],'*1 *2 *4 *5',{tone:1}),
    line('',[[qm,mc],[qm,pm]],'B1 B2',{dashed:true,tone:3})],
    [mark('C',qc,mc,'A*'),mark('M',qm,pm,'B*'),mark('R',qm,mc,'B1',{key:'mc',axis:'y'})],
    show?[regions[show-1]]:regions,{xMax:a*2+2,yMax:a+3}),[
    say(t(`單一定價下，多售一件須降低所有單位的價格，故 MR < P。在 R 點 MR = MC = ${mc} 元，壟斷產量為 ${qm}。`,
      `Selling more at a single price lowers the price on all units. MR is below price. At R, MR = MC = $${mc} and output is ${qm}.`),'B1 B2'),
    say(t(`沿需求曲線讀取壟斷價格 ${pm} 元。完全競爭下 P = MC，價格為 ${mc} 元，產量為 ${qc}。`,
      `Read $${pm} from demand at M. Under perfect competition P = MC at $${mc} and Q = ${qc}.`),'*1 *2'),
    say(t(`壟斷下 CS 為 ${cs} 元，PS 為 ${ps} 元。部分 MB 大於 MC 的交易沒有進行，效率損失為 ${loss} 元。`,
      `Monopoly gives CS $${cs} and PS $${ps}. Trades with MB above MC are lost. Deadweight loss is $${loss}.`),'*3 *4 *5')],
    ask(t('單一壟斷價格比競爭價格高多少元？','How much higher is the monopoly price than the competitive price?'),pm-mc,`${pm} − ${mc} = ${pm-mc}`),
    t(`D 為 P = ${a} − Q/2，MR = ${a} − Q。邊際成本固定，無固定成本或界外效應。圖中顏色顯示壟斷下的面積。`,
      `Demand is P = ${a} − Q/2. MR = ${a} − Q. MC is constant. No fixed cost or externalities. Shading shows the monopoly outcome.`))
},'簡單壟斷 定價 邊際收入 價格 效率 競爭 MR marginal revenue monopoly pricing'),

unit('discrimination','X','同一服務，為何收費不同？|Price discrimination',[
  c('kind','方式|Type',['一級|First degree','二級|Second degree','三級|Third degree']),
  v('cut','價差 $|Price difference $',1,6,1,3)
],({kind:k,cut},t)=>{
  const high=10+cut
  const rows=[[k===1?t('首件','First'):k===0?'A':t('成人','Adult'),high,1,high],
    [k===1?t('次件','Next'):k===0?'B':t('學生','Student'),10,1,10]]
  const names=[t('掌握每位買家的最高願付價格，逐一向 A、B 收取該金額，屬一級價格分歧。','Charging A and B their individual maximum willingness to pay requires that information. This is first degree.'),
    t('按購買量分段收費，每人面對相同的價目表並自行選量，屬二級價格分歧。','The unit price varies across quantity blocks. Everyone faces the same menu and chooses a quantity. This is second degree.'),
    t('能區分成人與學生兩組顧客，按組別收取不同價格，屬三級價格分歧。','An identifiable student group receives a different price from adults. This is third degree.')]
  return sheet([t('單位','Unit'),'P','Q','TR'],rows,bars(t('相同邊際成本下的售價','Prices at the same marginal cost'),rows.map((r,i)=>[r[0],r[1],'*'+(i+1)])),[
    say(names[k],'A* B*'),
    say(t(`相同服務兩個單位，價格相差 ${cut} 元，合計收取 ${high+10} 元。價差並非由成本差異引致。`,
      `Two units of the same service differ by $${cut}. Together they bring $${high+10}. Costs do not account for the difference.`),'A* C*')],
    ask(t('若所有人都可按相同分段價目表多買多折，屬哪一級？','All buyers can choose the same quantity discounts. Which degree is this?'),1,names[1],
      [t('一級','First'),t('二級','Second'),t('三級','Third')]),
    t('假定賣方有定價能力，可限制轉售，且每個單位的供應成本相同。只作分類，不推算最適價格。','Assume market power, limited resale and equal unit cost. This is a classification exercise without optimal price calculations.'))
},'價格分歧 一級 二級 三級 差別定價 discrimination quantity discounts'),

unit('agreements','X','哪些安排可能削弱競爭？|Which arrangements can harm rivalry?',[
  c('kind','安排|Practice',practices.map(r=>r[0])),v('p','假設新價格 $|Assumed new price $',8,14,1,12)
],({kind:k,p},t)=>{
  const q=200-10*p
  const rows=[['P',10,p],['Q',100,q],['TR',1000,p*q]]
  const type=k<=3?0:k<=6?1:2
  const kind=[t('橫向協議','Horizontal agreement'),t('縱向協議','Vertical agreement'),t('合併','Merger')]
  return sheet([t('情境','Case'),t('前','Old'),t('後','New')],rows,plot('Q','P ($)',[
    line('D',[[0,20],[200,0]],'*1 *2 *3')],[mark('A',100,10,'A*'),mark('B',q,p,'B*',{key:'p',axis:'y'})]),[
    say(kind[type]+' · '+t(practices[k][1]),'*1 *2'),
    say(p===10?t('價格維持 10 元，銷量維持 100，銷售收入為 1,000 元。不能只憑價格判定是否違法。','Price stays at $10 and sales at 100. Revenue is $1,000. Price alone cannot establish an infringement.'):t(`若價格由 10 元變為 ${p} 元，按假設需求，銷量由 100 變為 ${q}。銷售收入為 ${p*q} 元。單憑價格變動不能斷定違法。`,
      `If price changes from $10 to $${p}, sales change from 100 to ${q}, giving $${p*q} in revenue. A price change alone does not prove a breach.`),'*')],
    ask(t('選取的安排應歸入哪一類？','Which category fits this arrangement?'),type,t(practices[k][1]),kind),
    t('價格路徑只作條件分析，不是對個案的預測。合併也可帶來效率得益。','The price path is an assumption for comparison. Mergers can also produce efficiency gains.'))
},'反競爭 操縱價格 串通投標 橫向 縱向 分配市場 搭賣 獨家交易 competition bid rigging price fixing resale tying'),

unit('ordinance','X','香港競爭條例與證據|Hong Kong competition rules',[
  c('test','情境|Scenario',['競爭者協議|Agreement','濫用市場權勢|Abuse','合併|Merger','經濟效率豁除|Efficiency exclusion','命令豁免|Exemption order']),
  v('n','原有報價數|Initial bids',3,10,1,6),v('lost','不再獨立的比例 %|Non-independent %',0,100,10,50)
],({test:k,n,lost},t)=>{
  const rest=n-Math.round(n*lost/100)
  const rows=[[t('原有','Initial'),n],[t('失去','Lost'),n-rest],[t('獨立','Independent'),rest]]
  const why=[
    t('第一行為守則涵蓋以妨礙、限制或扭曲香港競爭為目的或有此效果的協議、經協調做法及業務實體組織決定。','The First Conduct Rule covers agreements, concerted practices and association decisions that have the object or effect of harming competition in Hong Kong.'),
    t('第二行為守則針對具相當程度市場權勢的業務實體濫用權勢，目的或效果是損害香港競爭。擁有權勢本身不等於濫用。','The Second Conduct Rule addresses abuse of substantial market power with the object or effect of harming Hong Kong competition. Power alone is not abuse.'),
    t('香港合併守則目前限於涉及傳送者牌照持有人的合併，須考慮會否大幅減弱競爭。','The Merger Rule currently concerns mergers involving a carrier licence holder. Assess substantial lessening of competition.'),
    t('提升整體經濟效率的協議要符合全部條件才獲豁除。單憑聲稱節省成本並不足夠。','An agreement improving economic efficiency needs to meet all exclusion conditions. Claimed savings alone are insufficient.'),
    t('行政長官會同行政會議可因特殊且有力的公共政策理由，或為避免抵觸國際義務，以命令作出豁免。','The Chief Executive in Council may order exemptions on exceptional and compelling public policy grounds or to avoid conflict with international obligations.')]
  return sheet([t('報價','Bids'),'n'],rows,compare(t('獨立報價數變化','Independent bids'),rows),[
    say(t(`原有 ${n} 份報價，假設 ${n-rest} 份不再獨立，獨立選擇剩下 ${rest} 份。這只是檢視競爭的一項線索。`,
      `Suppose ${n-rest} of ${n} bids cease to be independent. ${rest} independent choices remain. This is only one clue to rivalry.`),'*'),
    say(why[k],'A1 A3')],
    yesNo(t,t('只要剩下一個獨立供應商，便足以證明其濫用市場權勢嗎？','Does a single remaining independent supplier prove abuse of market power?'),false,why[1]),
    t('《競爭條例》保障競爭。經濟效率豁除須有生產、分銷、技術或經濟效益，讓消費者公平分享，只施加不可或缺的限制，且不可令市場中相當部分的競爭消失。比例換算至最接近整數。自編課堂情境，不作個案裁斷。','The Ordinance protects competition. Efficiency exclusion requires efficiency gains, a fair consumer share, indispensable restrictions only and no elimination of competition in a substantial part of the market. The bid count rounds to the nearest integer. This classroom illustration makes no ruling on any case.'))
},'第一行為守則 第二行為守則 豁除 豁免 競爭條例 conduct rule exclusions exemptions competition ordinance')
]
