import {unit,choice,value,plot,line,mark,claim,prompt,sheet,format as f} from './lesson-tools.js'

// Control the interval and make one determinant explicit at a time. Two
// illustrative markets share an initial benchmark, never measured estimates.
const demand=[
 ['代替品|Substitutes','代替品少|Few alternatives','代替品多|Many alternatives',
  '近似代替品越多，加價時買家越容易轉購其他產品，需求通常越有彈性。|With more close substitutes, a price rise makes it easier to switch products. Demand tends to be more elastic.'],
 ['支出比重|Budget share','佔比小|Small share','佔比大|Large share',
  '所佔預算比重較大時，加價對購買力的影響較大，買家較有誘因減少購買。|A price rise for an item taking a larger budget share has a greater effect on purchasing power, increasing the incentive to cut purchases.'],
 ['必需程度|Necessity','必需品|Necessity','非必需品|Discretionary',
  '必需品難以放棄，需求量對同一百分比加價的反應通常較小。|Necessities are harder to forgo. Quantity demanded tends to respond less to a given percentage increase in price.'],
 ['耐用性|Durability','難以推遲|Hard to defer','可延用舊品|Keep old item',
  '耐用品加價時，如可以延長舊品的使用期，買家可延遲更換，短期內新貨需求量可大幅下降。|When a durable good costs more, keeping an old item longer lets buyers delay replacement. Demand for new units can respond strongly.'],
 ['用途|Uses','用途單一|One use','可捨棄部分用途|Optional uses',
  '若用途眾多且部分用途可放棄，加價後買家可先削減次要用途，需求量的跌幅可能較大。|If some uses are optional, buyers may drop the less important ones after a price rise, making demand more responsive.'],
 ['調整時間|Time to adapt','即日|Today','一年後|After a year',
  '時間越充裕，買家越有機會改變習慣及尋找代替品，需求通常越有彈性。|With more time, buyers can change habits and find substitutes. Demand tends to become more elastic.'],
 ['價格範圍|Price range','低價段|Lower arc','高價段|Higher arc',
  '在同一條向右下斜的直線需求曲線上，斜率不變。較高價段的平均價格較高、平均數量較低，需求價格彈性較高。|The slope is constant on one straight downward-sloping demand curve. The upper arc has a higher mean price and a lower mean quantity, so demand is more elastic.']
]
const supply=[
 ['生產時間|Lead time','生產期長|Long lead time','生產期短|Short lead time',
  '生產期較短的廠商可較快增加產出，供應量對加價的反應通常較大。|Shorter production times allow firms to expand output sooner. Quantity supplied tends to respond more to higher prices.'],
 ['存貨|Inventories','難以儲存|Perishable','有存貨|Stocks available',
  '有可供出售的存貨時，廠商可立即增加供應量，短期供應較有彈性。|With available stocks, firms can promptly offer more for sale. Short-run supply tends to be more elastic.'],
 ['剩餘產能|Spare capacity','接近滿產|At capacity','有閒置設備|Spare machines',
  '若有閒置設備，廠商收到較高價格時可增加生產，無須等待新廠房落成。|Spare machinery lets firms expand at higher prices without waiting for new premises.'],
 ['要素流動性|Factor mobility','轉用困難|Immobile','容易轉用|Mobile',
  '勞工和機器容易從其他行業轉入，廠商較能擴產，供應通常較有彈性。|When workers and machinery can move in from other industries, firms can expand further. Supply tends to be more elastic.'],
 ['生產彈性|Flexibility','工序固定|Rigid process','可轉換產品|Adaptable',
  '可迅速轉換產品或班次的生產線，較容易因應價格改變而調整供應量。|A production line that can switch products or shifts can respond more readily to a price change.'],
 ['調整時間|Time to adapt','短期|Short run','長期|Long run',
  '較長時間容許增加廠房和培訓人手，故長期供應通常較短期有彈性。|More time allows construction and training. Long-run supply therefore tends to be more elastic.']
]
const factor=(key,list,side)=>({...choice(key,'比較因素|Factor',list.map(r=>r[0])),when:a=>a.side===side})
export function compareElasticities(a){
  const demandSide=!a.side,range=demandSide&&a.dFactor===6
  const arc=(which)=>{
    const q=range?p=>140-10*p:p=>60+(demandSide?-1:1)*(which?12:3)*(p-8)
    const p1=range?which?8:4:6
    const p2=range&&!which?a.target-4:a.target
    const q1=q(p1),q2=q(p2)
    const dp=200*(p2-p1)/(p2+p1)
    const dq=200*Math.abs(q2-q1)/(q2+q1)
    return {q,p1,p2,q1,q2,dp,dq,e:dq/dp}
  }
  return {demandSide,range,A:arc(0),B:arc(1)}
}
export const factors=unit('factors','C','甚麼使彈性有別？|Why does elasticity differ?',[
  choice('side','曲線|Curve',['需求 D|Demand D','供應 S|Supply S']),
  factor('dFactor',demand,0),factor('sFactor',supply,1),value('target','調整後價格 $|Higher price $',8.5,11.5,.25,10)
],(a,t)=>{
 const {A,B,range,demandSide}=compareElasticities(a)
 const choice=demandSide?demand[a.dFactor]:supply[a.sFactor]
 const symbol=demandSide?'|Ed|':'Es'
 const names=choice.slice(1,3).map(x=>t(x))
 const rows=[['P₁',A.p1,B.p1],['P₂',A.p2,B.p2],['Q₁',A.q1,B.q1],['Q₂',A.q2,B.q2],[symbol,A.e,B.e]]
 const side=demandSide?'D':'S'
 const intervals=[A,B].map((r,i)=>line('',
   [[r.q1,r.p1],[r.q2,r.p2]],i?'B*':'A*',{tone:i}))
 const curves=range?[line('D',[[15,12.5],[120,2]],'*',{tone:3,dashed:true})]:
    [A,B].map((r,i)=>line('',[[r.q(3.5),3.5],[r.q(12.5),12.5]],i?'B*':'A*',{tone:i,dashed:true}))
 const points=[A,B].flatMap((r,i)=>[mark('',r.q1,r.p1,i?'B1 B3':'A1 A3',null,{tone:i}),mark(i?'B':'A',r.q2,r.p2,i?'B2 B4 B5':'A2 A4 A5',{key:'target',axis:'y',map:y=>range&&!i?y+4:y},{tone:i})])
 return sheet([side,'A','B'],rows,
   plot('Q','P ($)',[...curves,...intervals],points,[],{xMax:126,yMax:14}),[
    claim(t(`A（${names[0]}）的價格變動幅度約 ${f(A.dp)}%，數量變動幅度約 ${f(A.dq)}%，${symbol} ≈ ${f(A.e)}。`,
      `A (${names[0]}) gives |%ΔP| ≈ ${f(A.dp)}% and |%ΔQ| ≈ ${f(A.dq)}%, so ${symbol} ≈ ${f(A.e)}.`),'A*'),
    claim(t(`B（${names[1]}）的兩個幅度約為 ${f(B.dp)}% 及 ${f(B.dq)}%，${symbol} ≈ ${f(B.e)}。`,
      `B (${names[1]}) gives |%ΔP| ≈ ${f(B.dp)}% and |%ΔQ| ≈ ${f(B.dq)}%, so ${symbol} ≈ ${f(B.e)}.`),'B*'),
    claim(t(choice[3]),'*5')],
   prompt(t('若把最後的價格改為 10 元，哪個例子的數量變動百分比較大？','If the higher price is $10, which case has the larger percentage change in quantity?'),1,
     t('以兩端數量的平均值作分母，比較兩者的百分比變動幅度。','Use the average of the two endpoint quantities as the denominator for each arc. Compare absolute percentage changes.'),
     ['A','B',t('一樣','Equal')]),
   t('每組由第 1 點移至第 2 點。以各自的平均價格和平均數量為基數，兩個百分比變動均取絕對值。曲線用於比較，假設其他條件相同，數據為自編示例。','Move from point 1 to point 2 in each case. Compare absolute percentage changes using the midpoint method. These illustrative curves hold other factors constant.'),{key:'target',from:8.5})
},'決定彈性的因素 需求彈性 供應彈性 價格範圍 替代品 determinants elasticity factors price range elastic inelastic midpoint')

