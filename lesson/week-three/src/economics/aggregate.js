import {unit,value as v,choice as c,plot,line,mark,claim as say,prompt as ask,sheet,bars,format as f} from './lesson-tools.js'

const drivers=['信心與消費|Confidence','儲蓄意欲|Saving desire','財富增加|Wealth','利率上升|Higher rate','營商前景改善|Better outlook','政府採購|Public purchases','出口市場擴張|Foreign demand','本幣升值|Appreciation','可支配收入|Disposable income']
const events=['消費信心上升|Confidence rises','政府減少採購|Public spending falls','原料成本上漲|Inputs cost more','生產津貼|Production subsidy','技術進步|Better technology','勞動人口減少|Fewer workers','出口擴張兼成本上升|Exports and costs rise','自訂組合|Custom shocks']
const field=(key,label,init)=>({...v(key,label,-20,20,2,init),when:a=>a.shock===7})
function shifts(a){
  const x=a.scale
  return [[x,0,0],[-x,0,0],[0,x,0],[0,-x,0],[0,-x,x/2],[0,x,-x/2],[x,x/2,0],[a.ad,a.cost,a.capacity]][a.shock]
}
export function economy(a){
  const [d0,s0,k0]=shifts(a)
  const start=a.intensity??1
  const round=x=>+x.toFixed(8)
  const d=round(d0*start),s=round(s0*start),k=round(k0*start)
  const z=a.progress??a.horizon
  const potential=round(100+k)
  const shortY=round(100+(d-s)/2),shortP=round(100+(d+s)/2)
  const intercept=round(s+z*(d-2*k-s))
  const y=z===1?potential:round((200+d-intercept)/2),p=round(200+d-y)
  return {d,s,k,potential,shortY,shortP,intercept,y,p,gap:round(y-potential)}
}
const adas=unit('adas','G','衝擊之後，產出如何調整？|From short run to long run',[
  c('shock','衝擊|Shock',events),c('horizon','時期|Horizon',['短期|Short run','長期|Long run'],1),
  {...v('scale','衝擊幅度|Shock size',0,20,2,12),when:a=>a.shock!==7},
  field('ad','ΔAD',12),field('cost','ΔSRAS 價格截距|ΔSRAS price intercept',8),field('capacity','ΔYf',4)
],(a,t)=>{
  const {d,s,k,potential,shortY,shortP,intercept,y,p,gap}=economy(a)
  const lang=tr=>t(...tr)
  const current=a.progress==null?a.horizon:a.progress
  const col=current===0?'SR':current===1?'LR':t('調整','Path')
  const rows=[['Y',100,shortY,y],['P',100,shortP,p],['Yf',100,potential,potential],[t('差距','Gap'),0,shortY-potential,gap]]
  const lines=[
    line('AD',[[64,136+d],[136,64+d]],'B1 B2 C1 C2'),
    line('SRAS',[[64,64+intercept],[136,136+intercept]],'B1 B2 C1 C2',{tone:1}),
    line('LRAS',[[potential,0],[potential,192]],'*3 *4',{tone:2}),
  ]
  if(d)lines.push(line('',[[64,136],[136,64]],'A1 A2',{tone:3,dashed:true}))
  if(intercept)lines.push(line('',[[64,64],[136,136]],'A1 A2',{tone:1,dashed:true}))
  if(s!==intercept&&s!==0)lines.push(line('',[[64,64+s],[136,136+s]],'B1 B2',{tone:4,dashed:true}))
  const markers=[mark('E₀',100,100,'A*',null,{tone:3})]
  if(shortY!==y||shortP!==p)markers.push(mark('Es',shortY,shortP,'B*',null,{tone:4}))
  markers.push(mark(current===1?'EL':'E',y,p,'C*',null,{tone:0}))
  const which=[['私人消費增加，AD 右移。','Private consumption increases and AD shifts right.'],
    ['政府購買減少，AD 左移。','Lower government demand shifts AD left.'],
    ['投入價格上升，SRAS 左移。','A higher input price shifts SRAS left.'],
    ['生產津貼降低成本，SRAS 右移。','A production subsidy lowers cost, shifting SRAS right.'],
    ['生產力及產能上升，SRAS 及 LRAS 右移。','Productivity and capacity rise. SRAS and LRAS shift right.'],
    ['勞工減少，短期成本上升，長期產能下降。','A smaller workforce raises short-run costs and reduces capacity.'],
    ['出口上升令 AD 右移，成本上升令 SRAS 左移。','Higher exports shift AD right while higher costs shift SRAS left.'],
    ['分開比較總需求、短期成本與產能。','Separate demand, input costs and capacity.']]
  const shortGap=shortY-potential
  const labour=+gap.toFixed(2)>0?t('產出高於充分就業水平，勞工供不應求。','Output exceeds full-employment output. There is excess demand for labour.'):+gap.toFixed(2)<0?t('產出低於充分就業水平，勞工供過於求。','Output is below full-employment output. There is excess supply of labour.'):t('產出與充分就業水平相同。','Output is at the full-employment level.')
  const pressure=+shortGap.toFixed(2)>0?t('勞工短缺，工資有上升壓力，SRAS 趨向左移。','Labour shortage puts upward pressure on wages. SRAS tends to shift left.'):
    +shortGap.toFixed(2)<0?t('勞工過剩，工資有下降壓力，SRAS 趨向右移。','Excess labour supply puts downward pressure on wages. SRAS tends to shift right.'):
      t('沒有產出差距。','There is no output gap.')
  return sheet([t('均衡','Eq.'),'E₀','Es',col],rows,
    plot('Y','P',lines,markers,[],{xMin:60,xMax:142,yMin:0,yMax:200,xticks:[60,80,100,120,140],yticks:[40,80,120,160]}),[
      say(!d&&!s&&!k?t('原均衡為 Y = P = 100。','Initially Y = P = 100.'):lang(which[a.shock]),'A* B*'),
      say(t(`短期均衡產出 ${f(shortY)}，物價水平 ${f(shortP)}。`,`Short-run output is ${f(shortY)} and the price level is ${f(shortP)}. `)+pressure,'B*'),
      say(current===1?t(`要素價格完全調整後，實質產出回到充分就業產出 ${f(potential)}，物價水平為 ${f(p)}。`,
        `After factor prices fully adjust, real output equals full-employment output ${f(potential)} at price level ${f(p)}.`):
        t(`目前 Y = ${f(y)}，Yf = ${f(potential)}。`,`Y is ${f(y)} and Yf is ${f(potential)}. `)+labour,'C*')],
    ask(t('若衝擊持續且價格完全調整，實質產出是多少？','If the shock persists and prices fully adjust, what is real output?'),potential,`Yf = 100 + (${f(k)})`),
    t('指數例子。圖的 Y 軸線在實質產出 60 處截起。AD 為 P = 200 + ΔAD − Y。短期 SRAS 為 P = Y + 成本衝擊。長期工資及投入價格調整，產出由資源和技術所限。不代表實際調整時間或衝擊幅度。','Index illustration. The horizontal scale starts at real output 60. AD is P = 200 + ΔAD − Y. Initial SRAS is P = Y + the cost shock. Wages and input prices fully adjust in the long run. Resources and technology limit output. Timing and magnitudes are illustrative.'))
},'總需求 總供應 AD AS SRAS LRAS 短期長期 充分就業 均衡 總供需 aggregate shock')
adas.timeline=(a,focus)=>{
  const field={label:'物價水平|Price level',key:'level'}
  const step=(id,from,to,ms,n)=>({id,ms,field,focus:n,at:t=>{
    const intensity=from[0]+(to[0]-from[0])*t,progress=from[1]+(to[1]-from[1])*t
    const result={...a,intensity,progress}
    return {...result,level:economy(result).p}
  }})
  return [step('initial',[0,0],[0,0],1400,0),step('shock',[0,0],[1,0],2200,0),step('shortRun',[1,0],[1,0],1800,1),
    ...(a.horizon?[step('adjust',[1,0],[1,1],2600,2),step('longRun',[1,1],[1,1],1700,2)]:[])]
}
export const aggregate=[
unit('adslope','G','物價上升如何影響總需求量？|Along aggregate demand',[
  c('channel','途徑|Channel',['財富效應|Wealth effect','利率效應|Interest rate','匯率效應|Exchange rate']),
  v('p','物價水平 P|Price level P',80,120,2,110)
],({channel,p},t)=>{
  const change=p-100
  const rows=[['C',50,50-change*.25],['I',20,20-change*.25],['G',20,20],['NX',10,10-change*.5],['Yd',100,200-p]]
  const routes=change<0?[t('物價下跌使固定貨幣財富的實質購買力上升，消費增加。','Lower prices raise the purchasing power of fixed money wealth and encourage consumption.'),
    t('貨幣供應不變，物價下跌減少交易性貨幣需求，利率趨跌，投資增加。','With money supply fixed, lower prices reduce transactions demand for money. Interest rates tend to fall, encouraging investment.'),
    t('物價下跌，利率趨跌。若資金流出，浮動匯率下本幣趨向貶值，出口淨值可上升。','Lower prices tend to reduce interest rates. If funds leave, a floating currency may depreciate and net exports may rise.')]:[t('物價上升使固定貨幣財富的實質購買力下降，消費減少。','Higher prices reduce the purchasing power of fixed money wealth and dampen consumption.'),
    t('在貨幣供應不變下，物價上升增加交易性貨幣需求，利率趨升，投資減少。','With money supply fixed, higher prices raise transactions demand for money. Interest rates tend to rise, discouraging investment.'),
    t('物價上升，若利率上升吸引資金流入，浮動匯率下本幣趨向升值，出口淨值可下降。','If higher prices and interest rates attract funds, a floating currency may appreciate, reducing net exports.')]
  return sheet([t('項目','Item'),'P100','P'+p],rows,plot('Y','P',[line('AD',[[65,135],[135,65]],'*')],
    [mark('A',100,100,'A*'),mark('B',200-p,p,'B*',{key:'p',axis:'y'})],[],{xMax:150,yMax:150}),[
    say(change?routes[channel]:t('物價水平仍是 100，各項開支維持不變。','The price level remains at 100. Each spending component is unchanged.'),'*'+[1,2,4][channel]),
    say(!change?t('總需求量仍是 100，沿 AD 曲線沒有移動。','Real output demanded remains 100. There is no movement along AD.'):t(`其他因素不變，物價水平為 ${p} 時，總需求量為 ${200-p}。這是沿同一條 AD 曲線移動。`,
      `At price level ${p}, real output demanded is ${200-p}. Other things equal, this is movement along AD.`),'*')],
    ask(t('若物價水平為 90，本圖的總需求量是多少？','On this schedule, how much real output is demanded when P = 90?'),110,'Yd = 200 − P'),
    t('三條途徑用於解釋向右下斜，不把此斜率視為必然數值。本例各開支反應為假設，比較浮動匯率的經濟。','The channels explain the downward slope. Spending responses are assumed for an economy with a floating currency.'),{key:'p',from:100})
},'財富效應 利率效應 匯率效應 wealth exchange interest effects slope'),

unit('adshift','G','哪一項開支令 AD 移動？|What shifts AD?',[
 c('reason','因素|Driver',drivers),v('size','假設變動|Assumed change',0,20,2,10)
],({reason:k,size:x},t)=>{
  const [c,i,g,nx]=[[x,0,0,0],[-x,0,0,0],[x,0,0,0],[-x*.5,-x*.5,0,0],[0,x,0,0],[0,0,x,0],[0,0,0,x],[0,0,0,-x],[.6*x,.2*x,0,-.2*x]][k]
  const delta=c+i+g+nx
  const rows=[['C',50,50+c],['I',20,20+i],['G',20,20+g],['NX',10,10+nx],['AD',100,100+delta]]
  const reason=[t('信心回升提高消費意欲。','Confidence boosts intended consumption.'),t('儲蓄意欲增強，當期消費減少。','More intended saving lowers current consumption.'),
    t('資產升值可提高消費。','Higher asset values can raise consumption.'),t('外來的利率上升抑制消費和投資。','An exogenous rate rise restrains consumption and investment.'),
    t('營商前景改善，投資增加。','Better prospects raise investment.'),t('政府增加採購。','Government purchases increase.'),
    t('貿易伙伴收入上升，本地出口增加。','Higher income abroad supports exports.'),
    t('本幣升值在此例減少出口淨值。','Appreciation lowers net exports in this case.'),
    t('本例收入上升帶動投資和進口。每增加一元可支配收入，消費增加六角。','Higher income raises investment and imports here. Consumption rises by 60 cents per extra dollar of disposable income.')]
  return sheet([t('開支','Item'),t('原有','Old'),t('現時','New')],rows,
    plot('Y','P',[line('AD₀',[[60,140],[140,60]],'A*',{tone:3,dashed:true}),line('AD₁',[[60+delta,140],[140+delta,60]],'B*')],
      [mark('A',100,100,'A*'),mark('B',100+delta,100,'B*')],[],{xMax:170,yMax:150}),[
    say(x?reason[k]:t('變動為零，原有開支不變。','With zero change, original spending is unchanged.'),'*1 *2 *3 *4'),
    say(t(`在物價水平 100，總需求量為 ${f(100+delta)}。AD ${delta>0?'右移':delta<0?'左移':'不變'}。`,
      `At price level 100, real output demanded is ${f(100+delta)}. AD ${delta>0?'shifts right':delta<0?'shifts left':'is unchanged'}.`),'*5')],
    ask(t('本例可支配收入增加 10 元，按消費反應假設，消費增加多少元？','Here consumption rises by 60 cents per dollar of disposable income. How much does a $10 rise add?'),6,'10 × 0.6 = 6'),
    t('只比較同一物價下的計劃開支，不推算乘數。可支配收入例子假設每多一元，消費多六角，投資與進口各多兩角。','Planned spending at a common price level. No multiplier is estimated. In the income example, each extra dollar raises consumption by $0.60 and investment and imports by $0.20 each.'),
    {key:'size',from:0})
},'總需求組成 C I G NX 投資 消費 出口淨值 aggregate demand shift spending'),

unit('as','G','工資及售價同步嗎？|Why does short-run supply slope up?',[
  c('period','時期|Period',['短期|Short run','長期|Long run']),
  v('p','產品價格指數|Output price index',80,120,2,110),v('capacity','產能指數|Capacity index',80,120,5,100)
],({period,p,capacity:Y},t)=>{
  const input=period?p:100+(p-100)/2
  const q=Y+2*(p-input)
  return sheet([t('指數','Index'),t('原價','Base'),t('現時','Now')],[[t('產出價','Output P'),100,p],[t('投入價','Input P'),100,input],['Y',Y,q],['Yf',Y,Y]],
    plot('Y','P',[line('SRAS',[[Y-30,70],[Y+30,130]],'*1 *2 *3'),line('LRAS',[[Y,45],[Y,145]],'*4',{tone:2})],
      [mark('E',q,p,'B*',{key:'p',axis:'y'})],[],{xMax:160,yMax:150}),[
    say(period?t('長期投入及產出價格完全調整。實質產能不因一般物價水平變動而改變，LRAS 垂直。','In the long run input and output prices fully adjust. Capacity is independent of the price level. LRAS is vertical.'):
      p<100?t('短期售價比投入價格下跌得快，廠商有誘因減產。','Output prices fall faster than input prices in the short run, giving firms an incentive to cut production.'):p===100?t('投入及產出價格維持原水平。','Both input and output prices are unchanged.'):t('短期投入價格未能完全調整。當售價升得較快，廠商有誘因增產，SRAS 向右上斜。','Input prices adjust incompletely in the short run. Faster increases in output prices induce more production. SRAS slopes upwards.'),'*1 *2'),
    say(t(`目前投入價格指數 ${input}，產出 ${q}，充分就業產出 ${Y}。`,`The input price index is ${input}. Output is ${q} and capacity is ${Y}.`),'*3 *4')],
    ask(t('保持資源和技術不變，物價升至 120，長期產出是多少？','With unchanged resources and technology, what is long-run output at P = 120?'),Y,'Y = Yf'),
    t('假定短期投入價格只調整一半。生產成本、稅項、津貼和規管影響短期供應。資源稟賦和技術改變長期產能。','Assume input prices adjust halfway in the short run. Costs, taxes, subsidies and regulation affect short-run supply. Endowments and technology affect capacity.'),{key:'p',from:100})
},'短期總供應 長期總供應 投入產出 調整 price rigidity SRAS LRAS'),
adas
]
