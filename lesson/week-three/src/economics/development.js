import {unit,value as v,choice as c,plot,line,mark,fill,bars,claim as say,prompt as ask,yesNo,sheet,format as f,signed as sign} from './lesson-tools.js'

const technologies=['甲，成本較低|A, lower cost','乙，成本較高|B, higher cost','成本遞增|Rising MC']
export function frontier({technology:k,terms:r,share}){
  // X = 0, 2, 4, …, 10. The vertical loss on each segment is 2 × MC.
  const mc=[[1,1,1,1,1],[3,3,3,3,3],[.5,1,1.5,2,3]][k]
  const frontier=[[0,30]]
  for(const n of mc)frontier.push([frontier.length*2,frontier.at(-1)[1]-2*n])
  const income=frontier.map(([x,y])=>x*r+y)
  const max=Math.max(...income)
  const i=income.indexOf(max)
  const [x,y]=frontier[i]
  const c=10*share/100,d=max-c*r
  const j=Math.min(4,Math.floor(c/2))
  const autarky=frontier[j][1]-(c-2*j)*mc[j]
  return {mc,frontier,i,x,y,max,c,d,autarky,gain:d-autarky}
}
const inputs=['設計|Design','零件製造|Components','裝配|Assembly']
const tools=['儲蓄與投資|Saving','外來直接投資|FDI','貿易|Trade','教育與培訓|Education','人口及勞動力|Population','保障產權|Property rights','研究與發展|Research','資源保育|Conservation']
const mechanism=[
 '把部分當期收入儲起，若轉化為投資，可增加實物資本。|Saving can finance investment and add to physical capital.',
 '外來直接投資可帶來設備、技術及管理知識。|Foreign direct investment may bring equipment, skills and management know-how.',
 '對外貿易讓本地廠商專門生產比較成本較低的產品，並採用外來技術。|Trade can encourage specialisation by comparative cost and access to technology.',
 '教育培訓增加人力資本，有助提高每小時產量。|Education and training build human capital and can raise output per hour.',
 '勞動人口增加可提高總產量，但人口增長也會影響人均產出。|A larger workforce may expand production. Population growth also affects output per head.',
 '保障資產的使用權及收益權有助提高投資意欲。|Securing rights to use assets and keep returns can strengthen incentives to invest.',
 '研究與發展有助改進技術，相同投入可以有較多產出。|Research may improve technology, permitting more output from the same inputs.',
 '保育有助維持天然資源存量，減少未來生產受限制的風險。|Conservation can preserve natural resources and protect future production.'
]
const dims=['健康|Health','預期受教育年期|Expected school','平均受教育年期|Mean school','人均總收入|GNI per head','人類發展指數|HDI']
const hdi=[
 ['香港|Hong Kong',85.8,18.7,12.4,74846,.970],
 ['新加坡|Singapore',84,16.8,12.1,115117,.949],
 ['日本|Japan',85,15.4,13,48994,.930]
]
const labels=['壽命（年）|Life expectancy (years)','預期年期|Expected schooling (years)','平均年期|Mean schooling (years)','人均 GNI（2021 年購買力平價美元）|GNI per head (2021 PPP dollars)','人類發展指數 × 1000|HDI × 1000']
const indices=['健康|Health','教育|Education','生活水平|Living standard']
export const development=[
unit('ppc','Y','如何在生產可能曲線外消費？|Consuming beyond the PPC',[
 c('technology','技術|Technology',technologies,2),v('terms','每 1 X 可換 Y|Y per X',.5,3,.25,2.5),
 v('share','期望消費 X 的比例 %|X as % of capacity',0,100,5,30)
],(a,t)=>{
 const {frontier:b,i,x,y,max,c,d,autarky,gain,mc}=frontier(a)
 const r=a.terms
 const rows=[[t('生產','Produce'),x,y],[t('消費','Use'),c,d],[t('自給','Alone'),c,autarky],[t('淨進口','Net M'),c-x,d-y]]
 const origin=i>0?i-1:i
 const edge=mc[origin]
 const label=x>c?t(`輸出 ${f(x-c)} X 換取 ${f(d-y)} Y。`,`Export ${f(x-c)} X for ${f(d-y)} Y. `):
   x<c?t(`輸入 ${f(c-x)} X，付出 ${f(y-d)} Y。`,`Import ${f(c-x)} X for ${f(y-d)} Y. `):t('消費與生產相同，沒有貿易。','Production equals consumption, so there is no trade. ')
 return sheet([t('組合','Set'),'X','Y'],rows,
   plot('X','Y',[line('PPC',b,'*1 *3'),line(t('貿易線','Trade'),[[0,max],[10,max-10*r]],'*1 *2 *4',{tone:1}),
      line('MC',b.slice(origin,origin+2),'*1',{tone:2}),...(gain?[line('ΔY',[[c,autarky],[c,d]],'*2 *3',{tone:4})]:[])],
     [mark('P',x,y,'*1'),mark('C',c,d,'*2 *4',{key:'share',axis:'x',map:v=>v*10},{tone:1}),
      mark('A',c,autarky,'*3')],[],
     {xMax:11,yMax:54,xticks:[0,2,4,6,8,10],yticks:[0,10,20,30,40,50]}),[
   say(t(`生產可能曲線斜率的絕對值是生產 X 的邊際成本。紫色一段每多 1 X，須放棄 ${edge} Y。`,
     `The absolute slope of the PPC is the marginal cost of X. Each additional X along the purple segment costs ${edge} Y.`),'*1'),
   say(t(`以每 X 換 ${r} Y 計，生產點 P (${x}, ${y}) 的產值達上限 ${max} Y。`,`At ${r} Y per X, production at P (${x}, ${y}) maximises value at ${max} Y. `)+label,'*1 *4'),
   say(t(`同樣消費 ${f(c)} X，貿易後能消費 ${f(d)} Y，比自給時多 ${f(gain)} Y。`,
     `With ${f(c)} X, trade permits ${f(d)} Y, a gain of ${f(gain)} Y over self-sufficiency.`),'*2 *3')],
   ask(t('按此比率，若把全部產值換成 Y，最多有多少 Y？','How much Y could all current production buy at these terms?'),max,`${x} × ${r} + ${y}`),
   t('生產點 P 令貿易線的縱截距最大。如多個組合並列，示例取 X 較少的一端。A 是相同 X 下自給的上限，C 是選擇的消費組合。兩地 X 產量上限均為 10。比較甲乙生產每單位 X 不變的邊際成本 1 Y 和 3 Y。假設外地願按所選比率交易，不計運輸成本。','P maximises the trade line’s intercept. Ties use the endpoint with less X. A is the self-sufficient limit at the chosen X and C is the selected consumption bundle. Output of X is capped at 10. Compare A and B’s constant marginal opportunity costs of 1 Y and 3 Y per X. Assume willing trading partners and no transport cost.'),{key:'share',from:x*10})
},'生產可能曲線 貿易比率 斜率 邊際成本 比較優勢 貿易獲益 PPC production possibilities curve frontier slope trade gains'),

unit('global','Y','一件產品，三個工序|Where should each stage be done?',[
 c('stage','環節|Stage',inputs,2),v('friction','跨境額外成本|Cross-border cost',0,20,1,3),
 v('productivity','外地裝配節省額|Assembly saving',0,12,1,8)
],({stage:i,friction:f0,productivity:p},t)=>{
 const local=[8,18,24],away=[20,12,24-p]
 const rows=inputs.map((s,j)=>[t(s),local[j],away[j]+f0,Math.min(local[j],away[j]+f0)])
 const saving=rows.reduce((s,r)=>s+r[1]-r[3],0)
 const difference=rows[i][1]-rows[i][2]
 const answer=difference>0?t('跨境生產成本較低','offshore cost is lower'):difference<0?t('本地生產成本較低','local cost is lower'):t('兩者成本相同','the costs are equal')
 return sheet([t('工序','Step'),t('本地','Local'),t('跨境','Overseas'),t('選用','Chosen')],rows,
   bars(t('每件產品的工序成本（元）','Stage cost per product ($)'),[
     [t('本地','Local'),local[i],'A'+(i+1)],[t('外地生產','Offshore'),away[i],'B'+(i+1)],
     [t('跨境費用','Trade cost'),f0,'B'+(i+1)],...[0,1,2].map(j=>[t(inputs[j]),rows[j][3],'*'+(j+1)])
   ],{max:42}),[
    say(t(`${t(inputs[i])}在本地需 ${local[i]} 元，在外地需 ${away[i]} 元，另加跨境費用 ${f0} 元。${answer}。`,
      `${t(inputs[i])} costs $${local[i]} at home and $${away[i]} abroad plus $${f0} in trade costs. Here ${answer}.`),'*'+(i+1)),
    say(!saving?t('在本例中，全在本地生產的 50 元成本最低，沒有跨境節省。','Making everything at home minimises cost at $50. There are no savings from moving stages abroad.'):t(`各環節按較低成本安排，總成本由全在本地的 50 元減至 ${50-saving} 元，節省 ${saving} 元。`,
      `Using the cheaper location at each stage costs $${50-saving} instead of $50 locally. Saving = $${saving}.`),'*')],
    ask(t('外地製造零件的成本為 12 元，本地為 18 元。跨境費用多少元時兩者一樣？','Making parts costs $12 abroad and $18 at home. At what trade cost are the two options equal?'),6,'18 − 12'),
    t('經濟全球化使各地透過貿易、投資和分工更緊密連繫。各地比較優勢可促成跨境生產，例如不同地區設計、在內地裝配。本例以成本比較選址，未計供應中斷的風險，不能單憑金錢成本證明比較優勢。','Globalisation links economies through trade, investment and specialisation. Comparative advantage can support cross-border supply chains, for instance design in one economy and assembly in Mainland China. This cost exercise excludes disruption risk. Monetary cost alone does not prove comparative advantage.'))
},'全球化 比較優勢 中國 世界工廠 全球價值鏈 globalisation globalization value chain outsourcing'),

unit('development','Y','誰的人均產出增長較快？|Whose output per person grows faster?',[
 v('ga','甲實質 GDP 增長 %|A, real GDP growth %',-10,20,1,8),v('na','甲人口增長 %|A, population growth %',-5,15,1,6),
 v('gb','乙實質 GDP 增長 %|B, real GDP growth %',-10,20,1,5),v('nb','乙人口增長 %|B, population growth %',-5,15,1,1)
],({ga,na,gb,nb},t)=>{
 const a=100*(ga-na)/(100+na),b=100*(gb-nb)/(100+nb)
 const rows=[[t('甲','A'),ga,na,a],[t('乙','B'),gb,nb,b]]
 const lead=(a,b)=>Math.abs(a-b)<1e-9?t('兩地相同','a tie'):a>b?t('甲較高','A leads'):t('乙較高','B leads')
 return sheet([t('增長 %','Rate %'),'Y',t('人口','Pop.'),t('人均','Y/head')],rows,
   bars(t('實質總產出及人均產出增長率（%）','Growth of real GDP and GDP per head (%)'),[['A · Y',ga,'A1'],['A · Y/N',a,'B1 C1',2],['B · Y',gb,'A2'],['B · Y/N',b,'B2 C2',2]],{max:27,min:-22}),[
     say(t(`比較實質 GDP 增長率，${lead(ga,gb)}。計入人口變化後，比較人均實質 GDP 增長率，${lead(a,b)}。`,
       `For real GDP growth, ${lead(ga,gb)}. For growth per person, ${lead(a,b)}.`),'*'),
     say(t(`甲的人均實質 GDP 變動約 ${sign(a)}%，乙約 ${sign(b)}%。平均數並不顯示收入分布或環境質素。`,
       `Real GDP per head changes by about ${sign(a)}% in A and ${sign(b)}% in B. Averages say little about distribution or environmental quality.`),'C1 C2')],
   ask(t('若甲的實質 GDP 增長設定不變，人口則不變，人均實質 GDP 增長率是多少百分比？','At A’s current GDP growth rate, what is growth per head in percent if population is constant?'),ga,'ΔN = 0'),
   t('虛構兩地的年度增長率。人均實質 GDP 增長率 = (1 + 實質 GDP 增長率) ÷ (1 + 人口增長率) − 1。跨國比較生活水平也須留意起點、購買力、非市場生產和閒暇。','Annual growth for two fictional economies. Per-capita growth = (1 + real GDP growth) ÷ (1 + population growth) − 1. Living-standard comparisons also require starting levels, purchasing power, non-market activity and leisure.'))
},'經濟增長 經濟發展 國際 地區比較 生活水平 人均實質 GDP per capita economic growth population development'),


unit('hdi','Y','收入最高，發展指數也最高嗎？|Which economy leads on development?',[
 c('dimension','指標|Indicator',dims,4),c('other','第三個經濟體|Third economy',['日本|Japan','德國|Germany','冰島|Iceland'])
],({dimension:i,other:k},t)=>{
 const example=[hdi[2],['德國|Germany',81.7,17.3,14.4,65266,.963],['冰島|Iceland',83.2,18.1,14.2,65662,.975]][k]
 const values=[hdi[0],hdi[1],example]
 const rows=values.map(([name,...vals])=>[t(name),vals[3],vals[4].toFixed(3),i>=3?vals[0]:vals[i]])
 const high=values.slice().sort((a,b)=>b[i+1]-a[i+1])[0]
 const series=values.map(([name,...vals],j)=>[t(name),i===4?Math.round(vals[4]*1000):vals[i],'*'+(j+1)])
 return sheet([t('經濟體','Place'),'GNI/N','HDI',t(['壽命|Life','預期|Exp.','平均|Mean'][i]||'壽命|Life')],rows,bars(t(labels[i]),series),[
    say(t(`2025 年，${t(dims[i])}的最高值來自${t(high[0])}，為 ${i===4?high[5].toFixed(3):high[i+1]}。`,
      `In 2025, ${t(high[0])} led the selected comparison for ${t(dims[i]).toLowerCase()} at ${i===4?high[5].toFixed(3):high[i+1]}.`),i===4?'B*':i===3?'A*':'C*'),
    say(t('新加坡人均本地居民總收入高於香港，HDI 卻較低。香港的預期壽命較長。HDI 同時考慮健康、教育及生活水平。','Singapore had higher GNI per head than Hong Kong but a lower HDI. Life expectancy was longer in Hong Kong. HDI considers health, education and living standards together.'),'*')],
    yesNo(t,t('三地中人均 GNI 最高的一地，HDI 也是最高嗎？','Does the economy with the highest GNI per person also lead on HDI?'),false,
      t('新加坡的人均 GNI 為 115,117，HDI 為 0.949，低於香港的 0.970。','Singapore has GNI per head of 115,117 but its HDI of 0.949 is below Hong Kong’s 0.970.')),
    t('聯合國開發計劃署《2026 年人類發展報告》表 1，2025 年欄。健康按出生時預期壽命，教育按預期及平均受教育年期，以年計。GNI/N 按 2021 年購買力平價美元。部分指標採用最近可用估計。','UNDP Human Development Report 2026, table 1, 2025 column. Life expectancy at birth measures health. Expected and mean schooling measure education in years. GNI per head uses 2021 PPP dollars. Some indicators are latest available estimates.'))
},'人類發展指數 健康 教育 生活水平 聯合國 跨國比較 HDI UNDP human development index PPP'),

unit('dimensions','Y','人類發展指數的三個維度|What moves the HDI?',[
 c('focus','改善項目|Improve',indices,1),v('change','指數變動（百分點）|Change, points',-20,10,1,10)
],({focus:i,change:n},t)=>{
 const initial=[90,65,85]
 const outcome=initial.map((v,j)=>v+(j===i?n:0))
 const index=values=>Math.cbrt(values.reduce((p,x)=>p*x/100,1))
 const old=index(initial),now=index(outcome)
 const rows=indices.map((k,j)=>[t(k),initial[j]/100,outcome[j]/100])
 rows.push(['HDI',old.toFixed(3),now.toFixed(3)])
 return sheet([t('指數','Index'),t('原有','Old'),t('現時','Now')],rows,
   bars(t('標準化指數 × 1000','Normalised indices × 1000'),rows.map(([k,x,v],j)=>[k,Math.round(+v*1000),'*'+(j+1)]),{max:1000}),[
     say(t(`只改變${t(indices[i])}指數，其他兩項維持不變。此例三個維度的指數分別為 ${outcome.map(x=>f(x/100)).join('、')}。`,
       `Only ${t(indices[i]).toLowerCase()} is adjustable here. The three indices are ${outcome.map(x=>f(x/100)).join(', ')}.`),'*1 *2 *3'),
     say(t(`以三項標準化指數的幾何平均數合成，HDI ${n?'由約 '+old.toFixed(3)+' 變為約 '+now.toFixed(3):'維持在約 '+old.toFixed(3)}。HDI 不能反映所有人的處境。`,
       `The geometric mean gives an HDI of about ${now.toFixed(3)}, compared with ${old.toFixed(3)} originally. It cannot capture every individual’s circumstances.`),'*4')],
   ask(t('三項標準化指數如同為 0.8，HDI 是多少？','If the three normalised indices are all 0.8, what is the HDI?'),.8,'∛(0.8 × 0.8 × 0.8)'),
   t('虛構指數已標準化。本例的 1 點代表 0.01，不是壽命或收入的原始數據。現實中人均 GNI 經對數處理。課程重點是詮釋數值。','These fictional indices have already been normalised. One slider point is 0.01. Values are not raw years or income. Actual GNI per head enters logarithmically. The focus is interpretation.'),{key:'change',from:0})
},'人類發展指數三維 健康 教育 所得 人均收入 development indicators dimensions geometric mean HDI'),

unit('growth','Y','今天投資，明天可多生產多少？|Invest now or consume now?',[
 c('policy','增長因素|Growth factor',tools),
 v('resources','當期投入|Resources committed',0,40,1,15),v('benefit','每單位未來額外產出|Extra output per unit',0,2,.1,1.2),
 v('pop','人口增長 %|Population growth %',0,30,1,5)
],({policy:i,resources:n,benefit:b,pop},t)=>{
 const y=100+n*b,h=y*100/(100+pop)
 const rows=[[t('可消費量','Available'),100-n,y],['Y',100,y],[t('人口','Population'),100,100+pop],['Y/N',100,h]]
 return sheet([t('時期','Period'),t('現在','Now'),t('未來','Later')],rows,
   plot('C₀','Y₁',[line(t('取捨','Trade-off'),[[60,100+40*b],[100,100]],'*1 *2')],
     [mark('A',100,100,'A*'),mark('B',100-n,y,'B*',{key:'resources',axis:'x',map:x=>100-x})],[],{xMin:54,xMax:110,yMin:90,yMax:190}),[
    say(t(mechanism[i]),'*2'),
    say(t(`今天把 ${n} 單位資源用於增長，當期消費為 ${100-n}。按所選回報，未來總產出為 ${f(y)}。`,
      `Committing ${n} units leaves ${100-n} for current consumption. At the assumed payoff, future total output is ${f(y)}.`),'*1 *2'),
    say(t(`人口增長 ${pop}%，人均產出指數約為 ${f(h)}。產能增加不保證每人的生活水平都改善。`,
      `With population growth of ${pop}%, the output-per-head index is about ${f(h)}. More capacity need not benefit every person.`),'*3 *4')],
    ask(t('按所選回報，每多投入 5 單位，未來總產出會增加多少？','At the chosen payoff, how much extra future output does a further five units generate?'),5*b,`5 × ${b}`),
    t('不同政策的作用途徑不同。圖以同一組假設回報比較機會成本，沒有估計真實成效。未來產出全可消費，當期產出及人口均以 100 為指數基準。','Policies work through different channels. A common assumed payoff illustrates opportunity cost, not measured effectiveness. All future output can be consumed. Output and population indices start at 100.'),{key:'resources',from:0})
},'儲蓄 投資 人力資本 實物資本 人口 產權 研發 天然資源 技術進步 貿易 外來直接投資 FDI growth education human capital property rights research technology'),

unit('sustain','Y','增長的得益由誰分享？|Who shares the gains from growth?',[
 v('g','產出增幅 %|Output growth %',0,40,2,20),v('share','低收入組佔新增收入 %|Lower group share %',0,100,5,15),
 v('damage','每單位產出的污染指數|Pollution per unit',.4,1.5,.05,1),v('renew','期內資源再生量|Resource renewal',5,18,1,10)
],({g,share,damage,renew},t)=>{
 const poor=30+g*share/100,rich=70+g*(1-share/100),y=100+g,waste=damage*y
 const stock=100+renew-y*.1
 const rows=[[t('低收入組','Lower'),30,poor],[t('高收入組','Higher'),70,rich],[t('產出','Output'),100,y],[t('污染','Pollution'),100,waste],[t('資源存量','Resource'),100,stock]]
 return sheet([t('項目','Item'),t('原有','Old'),t('現時','Now')],rows,
   bars(t('示意收入及環境指標','Illustrative income and environmental measures'),rows.map(([k,x,n],j)=>[k,n,'*'+(j+1)]),{max:210}),[
     say(t(`實質產出增加 ${g}%，原低收入組獲新增收入的 ${share}%。兩組收入差距現為 ${f(Math.abs(rich-poor))}，原為 40。`,
       `Real output grows by ${g}%. The initially lower-income group gets ${share}% of new income. The gap is now ${f(Math.abs(rich-poor))}, compared with 40 initially.`),'*1 *2 *3'),
     say(t(`污染指數為 ${f(waste)}。資源使用 ${f(y*.1)}，再生 ${renew}，餘下存量 ${f(stock)}。${stock<100?'若長期用量高於再生量，存量會持續下降。':'本期再生量足以補充用量。'}`,
       `Pollution index = ${f(waste)}. Resource use of ${f(y*.1)} and renewal of ${renew} leave a stock of ${f(stock)}. ${stock<100?'Persistent overuse would deplete it.':'Renewal covers this period’s use.'}`),'*3 *4 *5')],
    ask(t('按目前產出，至少要再生多少單位才能保持資源存量？','What minimum renewal preserves the resource stock at this output?'),y*.1,`${y} × 0.1`),
    t('原有兩組人口相同，原有總收入 100。污染指數 = 產出 × 每單位污染量，資源用量 = 產出 × 0.1。不同指標不能直接相加。可持續發展需兼顧當代及後代的需要。','Two equal-sized groups start with total income 100. Pollution = output × pollution intensity. Resource use = output × 0.1. Unlike measures cannot simply be added. Sustainable development considers present and future needs.'),{key:'g',from:0})
},'可持續發展 資源耗竭 污染 分配 生活水平 增長代價 sustainable growth costs depletion pollution income distribution')
]

