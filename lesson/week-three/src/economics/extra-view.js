import { part, rich } from './trace-copy.js'
import { $, $$, btn, icon, tx, esc } from '../shared/ui.js'
import { isWedge, laws, comparisons, number, rangeFor, arc, allocation } from './policy.js'
import { label, demandLabel, sheetRows, explain, marketInstrument, caseTitle } from './extra-words.js'

export const compact=()=>matchMedia('(max-width:670px) and (max-height:735px)').matches
export function picker(id,title,keys,value,caption=label){
  return `<label class="ec-event"><span>${title}</span><select aria-label="${title}" id="${id}">${keys.map(k=>`<option value="${k}" ${value===k?'selected':''}>${caption(k)}</option>`).join('')}</select></label>`
}
export const lawPicker=a=>picker('law',label('policy'),laws,a.law)
export function secondary(a) {
  return a.mode==='elasticity'?picker('side',tx('選擇曲線','Choose curve'),['d','s'],a.side):lawPicker(a)
}
const field=(id,key,name)=>`<input type="text" id="${id}" data-extra="${key}" inputmode="decimal" maxlength="6" autocomplete="off" aria-label="${name}" aria-describedby="ec-error">`
const mark=(id,name,what)=>btn('inspect:'+id,what,'','ec-link c-'+id,`aria-label="${esc(name)}" data-link="${id}"`)
function table(a){
  const ed=a.mode==='elasticity',rows=sheetRows(a)
  const head=ed?['A','B']:[label('eq'),label('now')]
  const short=ed?head:[tx('原有','Free'),tx('現時','Now')]
  const title=ed?demandLabel(a):a.mode==='welfare'?label('money'):tx('政策前後','Before and after')
  return `<div class="ec-ledger" role="table" aria-label="${title}" style="--count:${rows.length}">
    <div class="ledger-header" role="row">
     <div role="columnheader">${ed?tx('點','Point'):tx('項目','Item')}</div>
     ${head.map((x,i)=>`<div role="columnheader"><span class="ec-long">${x}</span><span class="ec-short">${short[i]}</span></div>`).join('')}
    </div>
    ${rows.map(([k,code,long],i)=>`<div role="row" id="metric-${k}" class="ledger-row c-${k}">
     <div role="rowheader"><button type="button" class="metric-name" data-act="inspect:${ed?'b':k}" data-metric="${k}" aria-label="${long}"><strong>${code}</strong><span class="ec-long">${long}</span></button></div>
     ${[0,1].map(n=>`<div role="cell">${ed&&!i?field(n?'arcB':'arcA',n?'second':'first',long+' '+head[n]):
       btn('inspect:'+(ed?n?'b':'a':k),'0','','metric-value',`id="reading-${i}-${n}"`)}</div>`).join('')}
    </div>`).join('')}
  </div>`
}
function samples(){
  return `<div class="ec-samples"><b>${tx('比較兩個價格','Compare two prices')}</b>
    <div class="ec-switch">${[4,6,8].map(n=>btn('pair:'+n,`$${n} → $${n+2}`)).join('')}</div>
    <p>${tx('點選數表中的 A 或 B 改價，或直接拖動圖上的點。','Edit A or B in the table, or move a point on the curve.')}</p></div>`
}
function lawControls(a){
  const r=rangeFor(a.law)
  return `<div class="ec-samples">
    <label class="ec-slider p ec-change"><span>${marketInstrument(a)}</span>
      <input type="range" id="adjust" aria-label="${marketInstrument(a)}" min="${r.min}" max="${r.max}" step="${r.step}"><output id="value" for="adjust"></output>
    </label>
    ${isWedge(a.law)?`<div id="relative">${picker('comparison',tx('原均衡不變','Same equilibrium'),comparisons,a.comparison)}</div>`:
      `<p>${a.law==='quota'?tx('拖動圖上水平箭嘴改變配額。折曲的供應曲線標為 Sq。','Drag the horizontal arrow to change the quota. Sq is the kinked supply curve.'):tx('拖動紫色價格線以改變限價。','Drag the purple line to change the legal limit.')}</p>`}
    ${btn('linked',a.mode==='welfare'?tx('檢視政策效果','View policy effects'):tx('比較盈餘和效率損失','Compare surplus and loss'),'ArrowRight','ec-link-to')}
  </div>`
}
export function extraView(a){
  const ed=a.mode==='elasticity',w=a.mode==='welfare'
  const area=ed?demandLabel(a):w?label('money'):tx('政策前後','Before and after')
  const graphTitle=ed?tx('弧彈性','Arc elasticity'):w?tx('盈餘面積','Surplus areas'):label(a.law)
  const drag=ed?tx('拖動 A 或 B','Drag A or B'):tx('拖動紫色箭嘴','Drag the purple arrow')
  const placeholder=ed?'':`<label class="ec-law"><span>${a.law==='quota'?label('quota'):label(a.law)}</span> <span class="ec-amount">${a.law==='quota'?'':'$'}${field('setting',rangeFor(a.law).key,marketInstrument(a))}</span></label>`
  return `<div class="ec-board ec-plus">
    <section class="ec-numbers"><div class="ec-head"><h3>${area}</h3></div>${table(a)}</section>
    <section class="ec-figure">
      <div class="ec-head"><h3>${graphTitle}</h3><span>${icon('Move',16)}${drag}</span></div>
      <canvas id="marketGraph" role="img" tabindex="0" aria-describedby="ec-desc"></canvas>
      <span class="ec-sr" id="ec-desc"></span><output id="evidence" hidden></output>
    </section>
    <section class="ec-analysis">
      <div class="ec-head"><h3>${tx('市場分析','Market analysis')}</h3><b id="summary"></b></div>
      <div class="ec-text">
        <div class="ec-sentence">${placeholder}<span id="clause"></span></div>
        <p id="conclusion" aria-live="polite"></p>
        <p id="working"></p>
      </div>
    </section>
  </div>
  <p id="ec-error" role="alert" hidden></p>
  <div class="ec-conditions ec-support">
    ${ed?samples():lawControls(a)}
    <section class="ec-why">
      <b id="movement"></b><p id="ref"></p><p id="shiftText"></p>
      ${btn('resetCurves',tx('還原供求','Reset curves'),'RotateCcw','ec-reset-curves','id="resetCurves" hidden')}
    </section>
  </div>`
}
const setText=(selector,s)=>{
  const el=$(selector)
  if(el&&el.textContent!==s)el.textContent=s
}
export function toolHint(a){
  if(a.mode==='elasticity')return tx('按 A 或 B 選點，再按上下鍵改價。','Press A or B, then use up or down to change price.')
  if(a.law==='ceiling'||a.law==='floor')return tx('拖動限價線，或按上下鍵調整。','Drag the price limit, or use up or down.')
  return tx('左右拖動紫色箭嘴，或按上下鍵改變政策數值。','Drag the purple arrow horizontally, or use up or down to change the policy.')
}
export function populateExtra(a,focus,typing,projection=false){
  const ed=a.mode==='elasticity',w=a.mode==='welfare'
  const z=ed?arc(a):allocation(a)
  const f=w?a.measure:focus
  const matrix=sheetRows(a)
  if(!projection){
  $('#resetCurves').hidden=!(a.d||a.s)
  setText('#resetCurves span',tx('還原供求','Reset curves')+` · ΔD ${a.d}, ΔS ${a.s}`)
  }
  for(const [i,[key,code,long,left,right]] of matrix.entries()){
    const row=$('#metric-'+key)
    row.classList.toggle('marked',!ed&&key===f)
    row.querySelector('.metric-name').setAttribute('aria-pressed',String(!ed&&f===key))
    for(const [n,val] of [left,right].entries()){
      const el=$('#reading-'+i+'-'+n)
      const k=ed?n?'b':'a':key
      if(!el){
        const entry=$(n?'#arcB':'#arcA')
        entry.dataset.evidence=key+'@'+n
        if(entry!==typing)entry.value=val
        entry.classList.toggle('marked',f===k)
        continue
      }
      el.dataset.evidence=key+'@'+n
      const str=key==='tr'?String(val):number(val)
      if(el.textContent!==str){
        el.replaceChildren()
        for(const token of str.startsWith('≈')?['≈',str.slice(1)]:[str]){
          const part=document.createElement('span')
          part.textContent=token
          el.appendChild(part)
        }
      }
      const labelText=(ed?n?'B':'A':n?label('now'):label('eq'))+' · '+long+' '+str
      el.setAttribute('aria-label',labelText)
      el.setAttribute('aria-pressed',String(f===k))
      el.title=labelText
      el.classList.toggle('tight',str.length>5)
    }
  }
  if(projection)return
  const e=explain(a,part)
  let phrase
  if(ed){
    for(const btn of $$('[data-act^="pair:"]')){
      const first=Number(btn.dataset.act.split(':')[1])
      btn.setAttribute('aria-pressed',String(a.first===first&&a.second===first+2))
    }
    const n=(id,name,p)=>mark(id,name+' $'+p,name+' $'+p)
    phrase=n('a','A',z.A.p)+' → '+n('b','B',z.B.p)+
      `<b class="ec-coef">${part('arc',z.valid?'|E'+a.side+'| '+(number(z.e).startsWith('≈')?'':'= ')+number(z.e):'—')}</b>`
  }else{
    if(typing!==$('#setting'))$('#setting').value=z.legal
    $('#adjust').value=z.legal
    setText('#value',(z.quota?'':'$')+z.legal)
    if(w){
      phrase=mark('total',label('total'),'TSS '+number(z.total))+' '+mark('loss',label('loss'),'DWL '+number(z.loss))
    }else{
      phrase=mark('pb',label('pb'),'Pb '+z.pb)+' '+mark('ps',label('ps'),'Ps '+z.ps)+' '+mark('q',label('q'),'Q '+z.q)
    }
  }
  const clause=$('#clause')
  if(clause.dataset.value!==phrase){clause.innerHTML=phrase;clause.dataset.value=phrase}
  for(const link of $$('[data-act^="inspect:"]',clause))link.setAttribute('aria-pressed',String(f===link.dataset.act.split(':')[1]))
  rich('#summary',part(ed?'arc':w?a.measure:z.quota?'cap':'allocation',e.heading))
  rich('#conclusion',compact()?e.short:e.main)
  rich('#working',e.proof)

  rich('#ref',e.reading+' '+(e.percent||''))
  const supply=w&&z.wedge&&z.rate?part('supply',z.rate>0?tx('紫色虛線 S+t','Dashed purple S+t'):tx('紫色虛線 S−s','Dashed purple S−s')):''
  rich('#movement',esc(caseTitle(a))+(supply?' · '+supply:''))
  rich('#shiftText',e.why)
  rich('#proof2',e.proof)
  rich('#assumptions',e.condition)
  $('#ec-desc').textContent=[caseTitle(a),$('#ref').textContent,$('#conclusion').textContent,$('#working').textContent].join(' ')
  $('#marketGraph').setAttribute('aria-label',toolHint(a)+tx('按 Enter 逐項對照，按 Esc 清除標示。',' Enter steps through the evidence. Esc clears the marks.'))
}
