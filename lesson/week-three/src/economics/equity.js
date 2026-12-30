import {unit,value as v,choice as c,plot,line,mark,fill,claim as say,prompt as ask,yesNo,sheet,bars,compare,format as f,sum} from './lesson-tools.js'

export const equity=[
unit('external','E','誰承受額外的代價？|Costs and benefits to others',[
  c('benefit','界外效應|External effect',['生產噪音|Noise','接種疫苗|Vaccination']),
  v('spill','每單位外部影響 $|Spillover per unit $',0,8,1,4),v('rate','每單位稅或津貼 $|Tax or subsidy per unit $',0,8,1,0)
],({benefit,spill,rate},t)=>{
  const sign=benefit?1:-1
  const efficient=8+sign*spill/2,q=8+sign*rate/2
  const mb=x=>20-x+(benefit?spill:0),mc=x=>4+x+(benefit?0:spill)
  const loss=(q-efficient)**2
  const rows=[['Q',q,efficient],['MSB',mb(q),mb(efficient)],['MSC',mc(q),mc(efficient)],['DWL',loss,0]]
  const lines=[line('MPB',[[0,20],[15,5]],'*2'),line('MPC',[[0,4],[15,19]],'*3')]
  lines.push(benefit?line('MSB',[[0,mb(0)],[15,mb(15)]],'*2',{dashed:true,tone:3}):
    line('MSC',[[0,mc(0)],[15,mc(15)]],'*3',{dashed:true,tone:3}))
  const efficiency=q===efficient?t('數量有效率。','Output is efficient.'):q>efficient?t('產量過多。','There is overproduction.'):t('產量過少。','There is underproduction.')
  return sheet([t('數量','Item'),t('現時','Now'),t('有效率','Eff.')],rows,
    plot('Q','$',lines,[mark('E*',efficient,mb(efficient),'B*'),mark('Q',q,mb(q),'A*',{key:'rate',axis:'x',map:x=>sign*(x-8)*2})],
      loss?[fill('DWL',[[q,mb(q)],[q,mc(q)],[efficient,mb(efficient)]],'*4',{tone:4})]:[],{xMax:16,yMax:30}),[
      say(!spill?t('沒有界外效應，私人和社會的邊際利益及代價分別相等。','No spillover. Private and social marginal benefits coincide, as do the marginal costs.'):benefit?t(`其他人受惠，邊際社會利益比邊際私人利益高 ${spill} 元。每單位津貼 ${rate} 元。`,`Others benefit. MSB exceeds private MB by $${spill}. The subsidy is $${rate} per unit.`):
        t(`噪音由鄰居承受，邊際社會代價比邊際私人代價高 ${spill} 元。每單位稅額 ${rate} 元。`,`Neighbours bear the noise cost. MSC exceeds private MC by $${spill}. The tax is $${rate} per unit.`),'*2 *3'),
      say(t(`沒有干預時交易量為 8，現時為 ${q}。當 MSB = MSC，具效率的數量是 ${efficient}。`,`Without intervention Q is 8. It is now ${q}. MSB equals MSC at the efficient quantity of ${efficient}. `)+efficiency,'*1 *2 *3'),
      say(t(`偏離有效率數量的淨損失為 ${loss} 元。`,`The loss from deviation is $${loss}.`),'*4')],
    ask(benefit?t('每單位津貼多少元可令數量有效率？','What unit subsidy reaches the efficient quantity?'):t('每單位徵稅多少元可令數量有效率？','What unit tax reaches the efficient quantity?'),spill,
      t('以每單位的外部利益或外部代價對應政策額。','Match the intervention to the spillover per unit.')),
    t('示例假設外部影響固定，MPB = 20 − Q，MPC = 4 + Q。比較社會利益和代價，政策過強也可造成損失。圖解是延伸，課程以例子理解。','Assume a constant spillover, MPB = 20 − Q and MPC = 4 + Q. Excessive intervention can also cause a loss. The diagram extends the example.'),
    {key:'rate',from:rate?0:spill||4})
},'界外效應 私人社會成本 代價 利益 externalities negative positive market failure'),

unit('bargain','E','鄰居與工場可以協商嗎？|Negotiating quieter evenings',[
  c('right','原有權利|Initial right',['工場可生產|Right to operate','鄰居享安靜|Right to quiet']),
  v('revenue','每晚生產淨益 $|Net benefit $',20,180,10,80),v('harm','噪音代價 $|Noise harm $',20,180,10,120),
  v('cost','協商成本 $|Bargaining cost $',0,60,5,10)
],({right,revenue,harm,cost},t)=>{
  const max=right?revenue:harm,min=right?harm:revenue
  const benefit=max-min-cost
  const rows=[[t('最高願付','Max pay'),max],[t('最低接受','Minimum'),min],[t('協商費','Cost'),cost],[t('淨得益','Net gain'),benefit]]
  return sheet([t('協商','Deal'),'HK$'],rows,compare(t('改變原有安排的得益（元）','Changing the default ($)'),rows),[
    say(right?t(`鄰居有安靜權。工場最多願付 ${max} 元，鄰居至少須獲補償 ${min} 元才接受噪音。`,
      `Neighbours have the right to quiet. The workshop can pay at most $${max}. Neighbours need at least $${min} to accept the noise.`):
      t(`工場有權生產。鄰居最多願付 ${max} 元，工場至少收取 ${min} 元才願停工。`,
        `The workshop may operate. Neighbours can offer up to $${max}. The workshop requires at least $${min} to stop.`),'A1 A2'),
    say(t(`扣除協商費後，改變安排的淨得益為 ${benefit} 元。`,`After bargaining costs the net gain from change is $${benefit}. `)+
      (benefit>0?t('雙方有互利協商的空間。','There is scope for a mutually beneficial agreement.'):t('改變安排沒有正淨得益。','Changing the default yields no positive net gain.')),'A3 A4')],
    ask(t('若協商成本為零，改變原有安排的淨得益是多少？可填負數。','At zero bargaining cost, what is the net gain from changing the default?'),max-min,`${max} − ${min}`),
    t('假設權利清晰、各方知情、能執行合約。補償是雙方之間的轉移，真實協商成本則減少社會盈餘。','Assume clear rights, informed parties and enforceable agreements. Compensation is a transfer. Real bargaining costs reduce social surplus.'))
},'協商 賠償 談判 界外效應 transaction costs compensation negotiation'),

unit('lorenz','E','收入分布與洛倫茨曲線|Read a Lorenz curve',[
  v('transfer','由最高組轉往最低組|Transfer top to bottom',0,10,1,5)
],({transfer:x},t)=>{
  const values=[10+x,20,25,45-x]
  const cum=[0,...values.map((_,i)=>sum(values.slice(0,i+1)))]
  const gini=(110-6*x)/400
  const points=cum.map((v,i)=>[25*i,v])
  const rows=values.map((n,i)=>[25*(i+1)+'%',n,cum[i+1]])
  return sheet([t('戶 %','HH %'),t('組 %','Share'),t('累積','Cum.')],rows,
    plot(t('戶 %','HH %'),t('累積收入 %','Cumulative income %'),[line('=',[[0,0],[100,100]],'B*',{dashed:true,tone:3}),line('L',points,'A* B*',{at:3})],
      [mark('L₁',25,cum[1],'*1',{key:'transfer',axis:'y',map:y=>y-10})],[fill('',points,'B*',{tone:2})],{xMax:102,yMax:102,xticks:[0,25,50,75],yticks:[25,50,75,100]}),[
      say(t(`由收入最低的一組起計，較低收入的一半住戶共佔收入 ${cum[2]}%。`,`Starting at the bottom, the lower-income half of households receives ${cum[2]}% of income.`),'*1 *2'),
      say(t(`這組模擬住戶的堅尼系數為 ${gini}。曲線越接近收入均等線，收入分布越平均。`,`The model Gini coefficient is ${gini}. A curve closer to the equality line indicates a more equal distribution.`),'*')],
    ask(t('最高收入四分之一的住戶佔收入百分之幾？','What percentage of income goes to the top quarter?'),values[3],`100 − ${cum[3]} = ${values[3]}`),
    t('圖中有四個等人數組別，假設組內收入相同。課程重點是詮釋。另據香港 2021 人口普查表 6.1，整體家庭住戶按人口平均除稅及福利轉移後住戶每月收入的堅尼系數，2016 年為 0.420，2021 年為 0.397。','The four model groups contain equal numbers of households, with equal incomes within each. Interpretation is the focus. Separately, the Hong Kong 2021 Census, table 6.1, reports 0.420 in 2016 and 0.397 in 2021 for post-tax post-social-transfer per capita monthly household income of all domestic households.'),
    {key:'transfer',from:0})
},'堅尼系數 收入不均 洛倫茨 Gini inequality income distribution'),

unit('equity','E','稅項、轉移及工作誘因|Transfers and work incentives',[
  c('policy','用途|Use',['現金轉移|Cash','培訓機會|Training']),v('t','稅率 %|Tax rate %',0,40,5,20),v('withdraw','福利扣減率 %|Benefit withdrawal %',0,60,10,30)
],({policy,t:rate,withdraw},t)=>{
  const gift=600*rate/100
  const cash=policy?0:gift
  const kept=100-rate-Math.min(cash,withdraw)
  const diff=400-cash-gift
  const rows=[[t('原低','Low'),200,200+cash],[t('原高','High'),600,600-gift],[t('差額','Gap'),400,Math.abs(diff)],[t('多保留','Kept'),100,kept]]
  return sheet([t('收入','Income'),t('前','Old'),t('後','New')],rows,bars(t('可支配收入（元）','Disposable income ($)'),
    [[t('低，前','Low A'),200,'A1 A3'],[t('高，前','High A'),600,'A2 A3'],[t('低，後','Low B'),200+cash,'B1 B3'],[t('高，後','High B'),600-gift,'B2 B3'],[t('多保留','Kept'),kept,'*4']]),[
    say(t(`高收入者付稅 ${gift} 元。`,`The higher earner pays $${gift}. `)+(policy?
      t('用於提供培訓，改善機會均等，日後收入效果尚未確定。','Training aims at equal opportunity. Future earnings effects are uncertain.'):
      diff<0?t(`轉移後，原本收入較低者反而多收 ${Math.abs(diff)} 元。`,`After the transfer, the originally lower earner receives $${Math.abs(diff)} more than the other person.`):t(`轉給低收入者後，現時收入差額為 ${400-cash-gift} 元。`,`After a cash transfer the current gap is $${400-cash-gift}.`)),'*'),
    say(kept===100?t('多賺 100 元可全數保留，沒有這種抑制作用。','All $100 of extra income is retained, so this disincentive is absent.'):t(`較低收入者若再賺 100 元，扣除稅及福利扣減後可多保留 ${kept} 元。增收誘因可能減弱。`,
      `Of an extra $100, the lower earner keeps $${kept} after tax and benefit withdrawal. Work incentives may weaken.`),'*4')],
    ask(t('若扣減率改為零，多賺 100 元後可多保留多少元？','With no withdrawal, how much of the next $100 is retained?'),100-rate,`100 − ${rate}`),
    t('簡化例子，較低收入者原有 200 元免稅，新增收入才按所列稅率繳稅。現金福利最多扣至零。技能、家庭背景及資本擁有權可令收入有別。分配有效率不保證收入均等。','Only additional earnings above the lower earner’s exempt $200 are taxed for that person. Cash benefits cannot fall below zero. Skills, family background and capital ownership can affect income. Efficient allocation does not guarantee income equality.'))
},'收入均等化 機會均等化 轉移 誘因 公平 效率 efficiency equality equity incentives')
]
