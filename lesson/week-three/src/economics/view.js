import { part, rich } from './trace-copy.js'
import { $, btn, icon, tx, esc } from '../shared/ui.js'
import { amounts, outcome, grade, inTask, nearest } from './model.js'
import { advanced, isLimit } from './policy.js'
import { fields, extraHelp } from './extra-words.js'
import { secondary, extraView, populateExtra, compact } from './extra-view.js'
import { signal, mechanism, word, priceLabel, lead, events, condition, delta, question, answerText, equilibrium, shifts, narrative } from './words.js'

const bun=`<svg class="ec-bun" aria-hidden="true" viewBox="0 0 92 68" fill="none">
  <ellipse cx="44" cy="57" rx="39" ry="8" fill="#f0d89f"/>
  <path d="M10 34 Q9 61 44 59 T81 32" fill="#e37a26" stroke="#8a481f" stroke-width="2.4"/>
  <path d="M7 38C6 21 20 5 43 5c25 0 43 17 40 35-5 5-9 4-14 4q-6 7-16 4-9 6-19 0-9 3-15-4-9 1-12-6Z" fill="#ffbd46" stroke="#8a481f" stroke-width="2.4"/>
  <path d="M14 36Q20 12 43 11c9 0 18 2 23 7" stroke="#ffe795" stroke-width="6" stroke-linecap="round"/>
  <g stroke="#bc641d" stroke-width="2.5" stroke-linecap="round">
    <path d="M21 19l29 25m-14-32L66 39M53 13l21 18M17 39l26-27M32 44l27-28M49 45l22-20"/>
  </g><path d="M83 3v12m-6-6h12M5 10v8m-4-4h8" stroke="#d08013" stroke-width="2.6" stroke-linecap="round"/>
</svg>`
function row(i) {
  return `<div class="ec-row" role="row" id="line${i}">
    <div role="cell">${btn('row:'+i,'0','','',`id="price${i}"`)}</div>
    ${['d','s'].map(k=>`<div role="cell"><input id="q${k}${i}" class="q${k}" data-edit="${k}" data-i="${i}"
      type="text" inputmode="decimal" maxlength="6" autocomplete="off" aria-describedby="ec-error"></div>`).join('')}
    </div>`
}
function practice(a) {
  const t=a.work[a.mode],market=a.mode==='market'
  const special=advanced(a.mode)
  const labels=special?fields(a.mode,t):market?[word('eqPrice'),word('eqQty')]:[word('actual'),word('trade')]
  const field=(id,caption)=>`<label>${caption}<input id="predict${id}" data-predict="${id}" value="${esc(t[id])}" inputmode="decimal" maxlength="8" autocomplete="off"></label>`
  return `<details class="ec-practice" ${t.price||t.quantity||t.note?'open':''}>
    <summary id="practice">${icon('NotebookPen')}<b>${word('practice')}</b><span>${special?labels.join(' · '):word(market?'forecastE':'forecastLaw')}</span>${icon('ChevronDown')}</summary>
    <section class="ec-work">
      <div><h3>${t.id+1} / 2　${question(a.mode,t)}</h3><p>${word('predict')}</p>
      <div class="ec-answers">${field('price',labels[0])+field('quantity',labels[1])}</div></div>
      <div><label>${word('why')}<textarea rows="3" maxlength="220" id="predictnote" data-predict="note" placeholder="${word('reason')}">${esc(t.note)}</textarea></label>
      <div class="actions">${btn('check',word('check'),'CircleCheck','solid')}${btn('another',word('next'),'RefreshCw')}</div></div>
    </section><div id="checked" role="status" hidden></div>
  </details>`
}
function slider(k) {
  return `<label class="ec-slider q${k}"><span>${word(k)} ${k.toUpperCase()}</span>
    <input type="range" id="${k}Shift" min="-20" max="20" step="1" aria-label="${word(k==='d'?'demandShift':'supplyShift')}">
    <output id="${k}Delta" for="${k}Shift"></output></label>`
}
function eventsList(){return `<label class="ec-event"><span>${word('event')}</span><select id="event" aria-label="${word('event')}">
        ${[...Object.keys(events),'custom'].map(key=>`<option value="${key}" ${key==='custom'?'disabled':''}>${word(key)}</option>`).join('')}
      </select></label>`}
export function view(a) {
  const adv=advanced(a.mode)
  const panel=a.mode==='market'?'':`<div class="ec-reset">${eventsList()}</div>`
  return `<article class="ec topic-${a.mode} ${adv?`advanced law-${a.law}`:`classic`}">
    <header class="ec-intro">
      ${bun}<div><h2>${adv?tx('校園菠蘿包','Pineapple buns'):word('title')}</h2><span class="ec-units"><span class="ec-long">${word('units')}</span><span class="ec-short">${tx('P 港元／個 · Q 個／日','P $/bun · Q buns/day')}<span class="ec-drag">${adv?tx(' · 金額以港元計',' · HK$'):tx(' · 拖動價格線、D 或 S',' · Drag P, D or S')}</span></span></span></div>
      ${a.mode==='market'?eventsList():secondary(a)}
    </header>
    ${adv?extraView(a):`<div class="ec-board">
      <section class="ec-numbers">
        <div class="ec-head"><h3>${word('schedule')}</h3><span>${word('tap')}</span></div>
        <div class="ec-table" role="table" aria-label="${word('schedule')}">
          <div class="ec-header" role="row">${['p','qd','qs'].map((k,i)=>`<div role="columnheader" class="${k}" aria-label="${word(k)}">${part(['price','curveD','curveS'][i],['P','Qd','Qs'][i])}</div>`).join('')}</div>
          ${[0,1,2,3,4].map(row).join('')}
        </div>
      </section>
      <section class="ec-figure">
        <div class="ec-head"><h3>${word('diagram')}</h3><span>${icon('Move',16)}${word('drag')}</span></div>
        <canvas id="marketGraph" role="img" tabindex="0" aria-describedby="ec-desc"></canvas>
        <span class="ec-sr" id="ec-desc"></span><output id="evidence" hidden></output>
      </section>
      <section class="ec-analysis">
        <div class="ec-head"><h3>${word('explain')}</h3><b id="summary"></b></div>
        <div class="ec-text">
          <label for="quote"><span class="ec-long">${lead(a)} </span><span class="ec-short">P </span><span class="ec-amount">$<input data-edit="p" id="quote" aria-label="${priceLabel(a)}" data-link="price" inputmode="decimal" autocomplete="off" type="text" maxlength="5" aria-describedby="ec-error"></span></label><span id="clause"></span>
          <p id="conclusion" aria-live="polite"></p>
        </div>
        ${a.mode==='market'?`<div class="ec-jump">
          ${btn('compare:shortage',tx('短缺','Shortage'),'','',`id="shortage"`)}
          ${btn('equilibrium','E','','',`id="equilibrium" title="${word('return')}"`)}
          ${btn('compare:surplus',tx('過剩','Surplus'),'','',`id="surplus"`)}
        </div>`:btn('equilibrium','E','CircleDot','ec-eq',`id="equilibrium" title="${word('return')}"`)}
      </section>
    </div>
    <p id="ec-error" role="alert" hidden></p>
    <div class="ec-conditions"><div class="ec-tunes">${panel}${slider('d')+slider('s')}</div>
      <div class="ec-why"><b id="movement"></b><p id="shiftText"></p><p id="lawEffect" hidden></p></div>
    </div>`}
    ${adv?`<details class="ec-advanced-notes"><summary>${icon('SlidersHorizontal')}${tx('驗算、假設及市場條件','Working, assumptions and market conditions')}${icon('ChevronDown')}</summary><div>
    <section><b id="proof2"></b><p id="assumptions"></p></section>
    <div class="ec-tunes">${panel}${slider('d')+slider('s')}</div></div></details>`:''}
  </article>
  ${practice(a)}
  <details class="ec-notes"><summary>${icon('BookOpen')}${word('model')}${icon('ChevronDown')}</summary>
    <div>${[4,1,2,3].map(n=>`<p>${word('a'+n)}</p>`).join('')}<p>${word('bodyHelp')} ${word('graphAlt')}</p>${extraHelp().map(t=>`<p>${t}</p>`).join('')}<p>${word('limit')}</p>${btn('_help',tx('活動說明及資料來源','About this activity and sources'),'Info','small-help')}</div>
  </details>`
}
export function feedback(a) {
  const t=a.work[a.mode],box=$('#checked')
  box.hidden=!t.checked
  if(!t.checked)return
  const scored=grade(a.mode,t)
  const status=scored.correct?word('correct'):advanced(a.mode)?scored.priceOK?
    tx('第一項正確。請再核對第二項。','The first figure is correct. Check the second.'):scored.quantityOK?
    tx('第二項正確。請再核對第一項。','The second figure is correct. Check the first.'):word('review'):scored.priceOK?
    tx('價格正確。請再比較數量。','The price is correct. Compare the quantities again.'):scored.quantityOK?
    tx('數量正確。請再比較價格。','The quantity is correct. Compare the prices again.'):word('review')
  const html=`<b>${status}</b> ${answerText(a.mode,t)}
     ${inTask(a,t)?'':`<div class="actions">${word('notSame')} ${btn('restoreTask',word('seeAgain'),'RefreshCw')}</div>`}`
  if(box.innerHTML!==html)box.innerHTML=html
}
export function populate(a,rows,focus,typing,projection=false) {
  const z=outcome(a)
  const input=(id,value)=>{const el=$(id);if(typing!==el && el.value!==String(value))el.value=value}
  if(projection&&advanced(a.mode)){populateExtra(a,focus,typing,true);return}
  if(!projection){
  $('#event').value=condition(a)
  for(const k of ['d','s']){
    input('#'+k+'Shift',a[k])
    $('#'+k+'Delta').textContent=delta(a[k])
  }
  if(advanced(a.mode)){
    populateExtra(a,focus,typing)
    feedback(a)
    return
  }
  }
  for(const [i,p] of rows.entries()) {
    const row=$('#line'+i),q=amounts(a,p)
    const inspected=p===a.p,eq=p===z.eqP
    row.classList.toggle('selected',inspected)
    row.classList.toggle('ee',eq)
    row.classList.toggle('tracking',eq&&focus==='eq')
    const button=$('#price'+i)
    button.setAttribute('aria-pressed',String(inspected))
    button.setAttribute('aria-label',priceLabel(a)+' $'+p+(eq?' · '+word('e'):''))
    button.dataset.evidence='p@'+p
    const price=$('span',button)
    if(price.textContent!==String(p))price.textContent=p
    for(const key of ['qd','qs']){
      const id='#'+key+i,el=$(id)
      input(id,q[key])
      el.dataset.evidence=key+'@'+p
      el.setAttribute('aria-label',word(key)+' · '+word('p')+' $'+p)
      el.classList.toggle('tracking',inspected&&focus===key)
    }
  }
  if(projection)return
  input('#quote',a.p)
  const [clause,conclusion]=narrative(a,true,compact(),part)
  const newClause=`<span class="ec-long">${tx(' 時，',', ')}</span>`+clause
  const phrase=$('#clause')
  if(phrase.dataset.last!==newClause){
    phrase.innerHTML=newClause
    phrase.dataset.last=newClause
  }
  for(const k of ['qd','qs']){
    const b=$('.ec-word.'+k)
    b.setAttribute('aria-pressed',String(k===focus))
    b.setAttribute('title',word('bodyHelp'))
  }
  rich('#conclusion',conclusion)
  const head=$('#summary')
  rich('#summary',part(z.gap?'gap':'eq',signal(z)+(z.gap?' '+z.gap:'')))
  head.classList.toggle('balanced',!z.gap)
  $('#equilibrium').setAttribute('aria-label',word('return')+' · '+equilibrium(a))
  if(a.mode==='market'){
    for(const [id,start,end,on] of [
      ['shortage',tx('短缺','Shortage'),tx('Shortage','$'+nearest(z.eqP-1)),z.sign==='shortage'],
      ['equilibrium',tx('均衡','Equilibrium'),'$'+z.eqP+' · '+z.eqQ,z.sign==='balance'],
      ['surplus',tx('過剩','Surplus'),tx('Surplus','$'+nearest(z.eqP+2)),z.sign==='surplus']
    ]){
      const el=$('#'+id)
      const html=`<b>${start}</b><span>${end}</span>`
      if(el.innerHTML!==html)el.innerHTML=html
      el.setAttribute('aria-pressed',String(on))
    }
  }else $('#equilibrium span').textContent=equilibrium(a)
  const change=a.d||a.s
  rich('#movement',change?part('newEq',word('shift')+' · '+tx('原均衡 E₀　8 元，60 個','Original E₀ · $8, 60 buns')):
    (isLimit(a.mode)?part('limit',tx('限價與市場均衡','Controls and equilibrium')):part('move',word('move'))))
  rich('#shiftText',shifts(a,part))
  $('#lawEffect').hidden=!change||!isLimit(a.mode)
  rich('#lawEffect',change&&isLimit(a.mode)?mechanism(a,part):'')
  feedback(a)
}
