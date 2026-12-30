import { $, $$, esc, tx, en, btn, icon, listen, resize, cleanup, toast } from '../shared/ui.js'
import { fit, coords, poster, box, text, line } from '../shared/art.js'
import { active, entry, prepared } from './book.js'
import { cell, format, marks, matching, snapTo, tr, lessonsSequence, lessonFrame } from './lesson-tools.js'
import { plotLesson, pickLesson } from './lesson-graph.js'
import { guide, context, activityId } from './study-menu.js'
import { part, rich } from './trace-copy.js'
import { player } from './player.js'

const t=(s)=>tr(en())(s)
const shown=n=>typeof n==='number'&&Math.abs(+format(n)-n)>.000001?'≈'+format(n):String(format(n))
const readable=(c,n)=>c.options?t(c.options[n]):shown(n)
const use=(c,p)=>!c.when||c.when(p)
const lessonTitle=a=>t(active(a).title)
function control(c,i,p){
  const id=i?'field-'+c.key:'quote'
  const idAttr=`id="${id}" data-setting="${c.key}" aria-label="${esc(t(c.label))}"`
  const field=c.options?`<select ${idAttr}>${c.options.map((n,k)=>`<option value="${k}" ${p[c.key]===k?'selected':''}>${esc(t(n))}</option>`).join('')}</select>`:
    `<input type="range" ${idAttr} min="${c.min}" max="${c.max}" step="${c.step}" value="${p[c.key]}"><output for="${id}">${shown(p[c.key])}</output>`
  return `<label class="study-field ${c.options?'choices':'range'}" data-field="${c.key}" ${use(c,p)?'':'hidden'}>
    <span>${esc(t(c.label))}</span>${field}</label>`
}
export function studyView(a){
  const u=active(a),e=entry(a)
  const optionCount=u.controls.findIndex(c=>!c.options)
  const leading=u.id==='factors'?3:optionCount===0?0:Math.min(2,optionCount===-1?u.controls.length:optionCount)
  const controls=u.controls.map((c,i)=>control(c,i,e.params))
  return `<article class="ec ec-study" data-study="${u.id}">
    <header class="study-title ctl-${leading}">
      <div><small>${esc(context(a))}</small><h2>${esc(lessonTitle(a))}</h2></div>
      <div class="study-switches">${controls.slice(0,leading).join('')}</div>
    </header>
    <div class="ec-board">
      <section class="ec-numbers">
        <div class="ec-head"><h3>${tx('數表','Figures')}</h3><span>${tx('點選數字核對','Select a figure')}</span></div>
        <div id="studyTable" role="table" aria-label="${esc(lessonTitle(a))}"></div>
      </section>
      <section class="ec-figure">
        <div class="ec-head"><h3>${tx('圖解','Diagram')}</h3><span id="studyHint"></span></div>
        <canvas id="marketGraph" role="img" tabindex="0" aria-describedby="ec-desc"></canvas>
        <span class="ec-sr" id="ec-desc"></span><output id="evidence"></output>
      </section>
      <section class="ec-analysis">
        <div class="ec-head"><h3>${tx('經濟分析','Economic analysis')}</h3></div>
        <div class="ec-text"><div id="conclusion"></div></div>
      </section>
    </div>
    <div class="study-tuning">
      <div>${controls.slice(leading).join('')}</div>
      <div class="study-actions">
       ${['extremes','incidence'].includes(u.id)?btn('study:factors',tx('比較彈性因素','Compare factors'),'ArrowRight'):''}
       ${u.id==='extremes'?btn('study:incidence',tx('稅負與津貼','Tax and subsidy'),'ArrowRight'):''}
       ${['incidence','factors'].includes(u.id)?btn('study:extremes',tx('五類彈性','Elasticity'),'ArrowRight'):''}
       ${u.id==='extremes'?btn('study:elasticity',tx('弧彈性計算','Arc calculation'),'ArrowRight'):''}
       ${btn('original',tx('還原設定','Reset values'),'RotateCcw')}
       <button id="studyTour" type="button">${icon('BookOpen')}${tx('操作教學','Guide')}</button>
      </div>
    </div>
  </article>
  <details class="ec-practice study-practice" ${e.reply||e.note||e.checked?'open':''}>
    <summary id="practice">${icon('NotebookPen')}<b>${tx('推論練習','Check your reasoning')}</b><span id="brief"></span>${icon('ChevronDown')}</summary>
    <section class="ec-work">
      <div><h3 id="question"></h3><div id="studyAnswer"></div></div>
      <div><label>${tx('引用一項數據解釋你的答案','Explain your answer with one figure')}<textarea rows="3" maxlength="220" id="predictnote">${esc(e.note)}</textarea></label>
        <div class="actions">${btn('judge',tx('核對答案','Check answer'),'CircleCheck','solid')}</div></div>
    </section><div id="checked" role="status" hidden></div>
  </details>
  <details class="ec-notes study-notes"><summary>${icon('Info')}${tx('模型、假設與操作方法','Model, assumptions and controls')}${icon('ChevronDown')}</summary>
    <div><p id="studyNote"></p><p>${tx('點選句子啟動推演。按步數下的 1× 可改以半速播放。數表、圖和字幕顯示推演中的數據，原題不變。推演分步比較設定，不代表實際所需時間。按 × 退出後，點選圖中的點或數表的數字可反查句子。圖中按 Enter 鍵逐句核對。≈ 表示約數。','Select a sentence to play the steps. Tap 1× under the step count for half speed. The table, graph and caption show a demonstration without changing your settings. Timing is illustrative. Close with × and select a point or figure to find the sentence. Press Enter on the chart to inspect the next sentence. The symbol ≈ marks a rounded figure.')}</p>
      ${btn('_help',tx('資料來源','Sources'),'Info','small-help')}</div>
  </details>`
}
function set(id,v){
  const el=$(id)
  if(el&&el.textContent!==String(v))el.textContent=String(v)
}
function tabulate(data,linked,only=''){
  const root=$('#studyTable')
  const cols=data.head.length
  const key=[data.rows.length,cols,JSON.stringify(data.edit)].join()
  if(root.dataset.key!==key){
    root.dataset.key=key
    root.style.setProperty('--c',cols-1)
    root.style.setProperty('--r',data.rows.length)
    root.classList.toggle('dense',data.rows.length>4)
    root.innerHTML=`<div role="row" class="study-cols">${data.head.map((_,i)=>`<div role="columnheader" id="heading${i}"></div>`).join('')}</div>`+
      data.rows.map((row,i)=>`<div role="row"><div role="rowheader" id="label${i}"></div>
      ${row.slice(1).map((_,j)=>{
        const id=cell(i,j),k=data.edit?.[id]
        const attrs=`id="val${id}" data-evidence="${id}"`
        const item=k?`<input type="text" inputmode="decimal" autocomplete="off" maxlength="12" data-direct="${k}" ${attrs}>`:`<button type="button" ${attrs}></button>`
        return `<div role="cell">${item}</div>`
      }).join('')}</div>`).join('')
  }
  // Give longer decimals extra space when the narrow schedule is transposed.
  // The widths come from the displayed values, including any approximation sign.
  if(data.rows.length>=4){
    const columns=data.rows.map(row=>{
      const n=Math.max(...row.slice(1).map(v=>shown(v).length))
      return 'minmax(0,'+(1.24+Math.max(0,n-5)*.24)+'fr)'
    }).join(' ')
    if(root.style.getPropertyValue('--reading-columns')!==columns)root.style.setProperty('--reading-columns',columns)
  }
  data.head.forEach((v,j)=>set('#heading'+j,v))
  data.rows.forEach((row,i)=>{
    set('#label'+i,row[0])
    row.slice(1).forEach((v,j)=>{
      const key=cell(i,j),el=$('#val'+key)
      const val=shown(v)
      if(el.matches('input')){
        if(document.activeElement!==el&&el.value!==val)el.value=val
      }else set('#val'+key,val)
      el.classList.toggle('ec-match',!!linked?.has(key))
      el.classList.toggle('ec-source',key===only)
      el.classList.toggle('tight',val.length>5||(data.rows.length>3&&val.length===5))
      const info=row[0]+' · '+data.head[j+1]+' · '+val
      el.setAttribute('aria-label',info);el.title=info
      if(!el.matches('input'))el.setAttribute('aria-pressed',String(!!linked?.has(key)))
    })
  })
}
function quiz(data,row){
  const q=data.question,entry=$('#studyAnswer')
  set('#question',q.text)
  set('#brief',row.checked?tx('已核對','Checked'):tx('試答後核對','Predict and check'))
  const signature=JSON.stringify(q.options)
  if(entry.dataset.key!==signature){
    entry.dataset.key=signature
    const options=q.options?.map((o,i)=>`<option value="${i}">${esc(o)}</option>`).join('')
    entry.innerHTML=`<label class="reply-label" for="response">${tx('你的答案','Your answer')}</label>${options?
      `<select id="response"><option value="">${tx('請選擇','Choose an answer')}</option>${options}</select>`:
      `<div class="study-number"><input id="response" inputmode="decimal" type="text" maxlength="20" autocomplete="off" placeholder="${tx('以數字作答，必要時取至小數後兩位','Enter a number. Round to two decimal places if needed.')}"><button type="button" id="replySign" aria-label="${tx('切換正負號','Change sign')}">±</button></div>`}`
  }
  const response=$('#response')
  if(response.value!==row.reply)response.value=row.reply
  $('#checked').hidden=!row.checked
  if(row.checked){
    const passed=marks(q,row.reply)
    const answer=q.options?q.options[q.answer]:shown(q.answer)
    rich('#checked',`<b>${passed?tx('答案正確。','Correct. '):tx('再核對數表。','Check the figures. ')}${esc(answer)}</b> ${esc(q.why)}`)
  }
}
function names(data,refs){
  const parts=[]
  for(const addr of refs){
    const row=parseInt(addr.slice(1))-1,col=addr.charCodeAt(0)-64
    const d=data.rows[row]
    if(d)parts.push([d[0],data.head[col],shown(d[col])].join(' '))
  }
  return parts.join(' · ')
}

export function studyMount(get,patch){
  const unit=active(get()),canvas=$('#marketGraph')
  canvas.getContext('2d',{willReadFrequently:true})
  const field=k=>unit.controls.find(c=>c.key===k)
  let data=prepared(get(),en()),selected=-1,only='',drag,g,movie,lastView
  const current=()=>entry(get())
  function diagram(d=data,ix=selected,k=only){
    g=plotLesson(fit(canvas),canvas.clientWidth,canvas.clientHeight,d,ix,k)
  }
  function inspect(){
    const c=data.claims[selected]
    tabulate(data,c?.cells,only)
    for(const el of $$('#conclusion .ec-part')){
      const match=el.dataset.link===String(selected)
      el.classList.toggle('ec-matched',match)
      const shared=!match&&!!only&&[...data.lookup(only)].some(k=>data.claims[+el.dataset.link]?.cells.has(k))
      el.classList.toggle('study-related',shared)
      el.setAttribute('aria-pressed',String(match))
    }
    $('.ec').dataset.trace=c?String(selected):''
    const msg=c?names(data,only?data.lookup(only):c.cells):''
    set('#evidence',msg&&msg.length<72?msg:c?tx('按此播放本句的數據變化。','Play the figures behind this sentence.'):
      tx('點選分析句播放，或按此逐步看。','Tap a sentence or play here.'))
    diagram()
  }
  function choose(ix,ref=''){
    movie?.stop(false)
    selected=ix;only=ref
    inspect()
  }
  function render(){
    data=prepared(get(),en())
    const row=current()
    if(!data.claims[selected])selected=-1
    for(const c of unit.controls){
      const wrap=$('[data-field="'+c.key+'"]'),el=$('[data-setting]',wrap)
      wrap.hidden=!use(c,row.params)
      if(+el.value!==row.params[c.key])el.value=row.params[c.key]
      if(!c.options)$('output',wrap).textContent=shown(row.params[c.key])
    }
    rich('#conclusion',data.claims.map((item,i)=>`<p>${part(String(i),item.text)}</p>`).join(''))
    set('#studyNote',data.note)
    const desc=data.claims.map(x=>x.text).join(' ')
    set('#ec-desc',desc)
    canvas.setAttribute('aria-label',lessonTitle(get())+'. '+tx('按 Enter 鍵逐句對讀。','Press Enter to inspect each sentence.'))
    set('#studyHint',data.figure.points?.some(p=>p.drag)?tx('拖動標示點','Drag a point'):tx('按圖查數','Select the graph'))
    quiz(data,row)
    inspect()
  }
  function change(k,n,focus=-1){
    movie?.stop(false)
    const p=current().params
    const next=snapTo(field(k),n)
    if(p[k]===next)return
    const prior=data.question
    const params={...p,[k]:next}
    const candidate=unit.calculate(params,tr(en())).question
    const keep=JSON.stringify(prior.options)===JSON.stringify(candidate.options)
    patch({params,checked:false,...(!keep?{reply:''}:{})})
    selected=focus;only=''
    render()
  }
  function selectCell(el){
    choose(matching(data,el.dataset.evidence),el.dataset.evidence)
  }
  function animated(phase,tick){
    const d=lessonFrame(unit,phase,tick,en())
    const ix=Math.min(phase.focus,d.claims.length-1)
    const claim=d.claims[ix]
    tabulate(d,claim?.cells)
    diagram(d,ix,'')
    const c=phase.field
    const input=readable(c,d.params[c.key])
    const msg=claim?.text||''
    return {text:msg,caption:t(c.label)+' '+input+' · '+names(d,[...(claim?.cells||[])].slice(0,2))}
  }
  movie=player({
    begin:()=>lessonsSequence(unit,current().params,data,Math.max(0,selected)),
    display:animated,restore:inspect,
    after:()=>{
      const board=$('.ec-board').getBoundingClientRect()
      const compact=innerHeight<=620&&innerWidth<=670
      if(compact||board.top<55||$('#film').getBoundingClientRect().bottom>innerHeight||$('#sceneNarrative').getBoundingClientRect().bottom>innerHeight)
        window.scrollBy({top:board.top-(compact?32:55),behavior:'instant'})
    }
  })
  render()
  const redraw=()=>movie.active()?movie.refresh():diagram()
  resize(canvas,redraw)
  listen(canvas,'contextrestored',redraw)
  for(const el of $$('[data-setting]'))listen(el,el.matches('select')?'change':'input',()=>change(el.dataset.setting,+el.value))
  const table=$('#studyTable')
  listen(table,'focusin',e=>{
    if(!e.target.matches('[data-evidence]'))return
    selectCell(e.target)
    if(e.target.matches('input')){lastView=current().params[e.target.dataset.direct];e.target.select()}
  })
  listen(table,'click',e=>{if(e.target.matches('[data-evidence]'))selectCell(e.target)})
  listen(table,'input',e=>{
    const el=e.target,k=el.dataset.direct
    if(!k)return
    const ok=/^-?\d+(\.\d+)?$/.test(el.value)&&snapTo(field(k),+el.value)===+el.value
    el.setAttribute('aria-invalid',String(!ok))
    if(ok)change(k,+el.value,matching(data,el.dataset.evidence))
  })
  listen(table,'focusout',e=>{
    const el=e.target,k=el.dataset.direct
    if(!k)return
    const c=field(k)
    if(el.getAttribute('aria-invalid')==='true')toast(t(c.label)+' '+c.min+'–'+c.max+' · '+tx('步幅 ','Step ')+c.step)
    el.removeAttribute('aria-invalid')
    el.value=current().params[k]
  })
  listen(table,'keydown',e=>{
    const el=e.target,k=el.dataset.direct
    if(!k)return
    if(e.key==='Escape'){change(k,lastView);el.blur()}
    else if(e.key==='Enter')el.blur()
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      const c=field(k)
      change(k,current().params[k]+(e.key==='ArrowUp'?1:-1)*c.step)
      el.value=current().params[k];el.select()
    }else return
    e.preventDefault()
  })
  const explanation=$('#conclusion')
  function playClaim(el){choose(+el.dataset.link);movie.open(el)}
  listen(explanation,'click',e=>{const el=e.target.closest('.ec-part');if(el)playClaim(el)})
  listen(explanation,'focusin',e=>{if(e.target.matches('.ec-part:focus-visible'))choose(+e.target.dataset.link)})
  listen(explanation,'keydown',e=>{
    if(e.target.matches('.ec-part')&&['Enter',' '].includes(e.key)){e.preventDefault();playClaim(e.target)}
  })
  listen($('.ec'),'keydown',e=>{
    if(e.key==='Escape'&&!e.target.matches('input,textarea,select'))choose(-1)
  })
  listen(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag)return
    movie.stop()
    const [u,v]=coords(e,canvas),hit=pickLesson(g,u,v,only)
    drag={id:e.pointerId,u,v,g,hit}
    canvas.setPointerCapture(e.pointerId)
  })
  listen(canvas,'pointermove',e=>{
    const [u,v]=coords(e,canvas)
    if(!drag){
      const hit=pickLesson(g,u,v,only)
      canvas.style.cursor=hit?.drag?'grab':hit?'pointer':'default'
      return
    }
    if(drag.id!==e.pointerId||!drag.hit?.drag)return
    if(Math.hypot(u-drag.u,v-drag.v)>4)drag.moved=true
    if(!drag.moved)return
    const {key,axis,map}=drag.hit.drag
    const raw=axis==='y'?drag.g.p(v):drag.g.q(u)
    change(key,map?map(raw):raw,drag.hit.index)
  })
  listen(canvas,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.moved)choose(drag.hit?.index??-1,drag.hit?.ref||'')
    drag=null
  })
  for(const evt of ['pointercancel','lostpointercapture'])listen(canvas,evt,()=>{drag=null})
  listen(canvas,'keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return
    if(e.key==='Enter'||e.key===' ')choose((selected+1)%data.claims.length)
    else if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){
      const item=g.hits.find(h=>h.drag&&(only?h.ref===only:h.index===selected))||g.hits.find(h=>h.drag)
      const c=item?field(item.drag.key):unit.controls.find(c=>use(c,current().params)&&!c.options)||unit.controls[0]
      change(c.key,current().params[c.key]+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*c.step,selected)
    }else return
    e.preventDefault()
  })
  listen($('#studyAnswer'),'click',e=>{
    if(e.target.id!=='replySign')return
    const input=$('#response')
    const x=input.value.trim()
    input.value=/^[-−]/.test(x)?x.slice(1):('-'+x.replace(/^\+/,'' )).slice(0,input.maxLength)
    input.focus({preventScroll:true})
    input.setSelectionRange(input.value.length,input.value.length)
    input.dispatchEvent(new Event('input',{bubbles:true}))
  })
  listen($('.study-practice'),'input',e=>{
    if(!e.target.matches('#predictnote,#response'))return
    patch({[e.target.id==='predictnote'?'note':'reply']:e.target.value,checked:false})
    $('#checked').hidden=true
    set('#brief',tx('試答後核對','Predict and check'))
  })
  const check=()=>{
    const row=current(),q=data.question
    if(q.options?!q.options.some((_,i)=>String(i)===row.reply):!/^[-+−]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(row.reply.trim())){
      toast(q.options?tx('請先選擇答案。','Choose your answer first.'):tx('請填寫數值。','Enter a number.'))
      $('#response').focus();return
    }
    patch({checked:true})
    quiz(data,current())
    $('#checked').scrollIntoView({block:'nearest'})
  }
  const start=guide(unit,current().params)
  return {check,start}
}

export function studyReading(a){
  const d=prepared(a,en())
  return (d.title+' · '+[d.head,...d.rows].map(row=>row.map(shown).join(' ')).join(' · ')).slice(0,240)
}
export function studyCard(a){
  const u=active(a),row=entry(a),data=prepared(a,en()),q=data.question
  const rows=data.claims.map((c,i)=>[tx('分析 ','Finding ')+(i+1),c.text])
  if(row.reply||row.note){
    rows.push([tx('推論練習','Exercise'),q.text])
    if(row.reply)rows.push([tx('我的答案','My answer'),q.options?q.options[+row.reply]||'—':row.reply])
    if(row.note)rows.push([tx('我的理由','My reasoning'),row.note])
    if(row.checked)rows.push([tx('核對','Check'),(q.options?q.options[q.answer]:shown(q.answer))+' · '+q.why])
  }
  const params=u.controls.filter(c=>use(c,row.params)).map(c=>t(c.label)+' '+readable(c,row.params[c.key])).join(' · ')
  return poster({heading:activityId(a)+' · '+data.title,tag:params.slice(0,130),back:'#f4f6f5',ink:'#19374d',color:'#155b72',height:520,
    art(c,w,h){
      const rw=w*.41
      const items=[data.head,...data.rows],height=(h-50)/items.length
      const width=(rw-30)/data.head.length
      for(const [i,values] of items.entries()){
        const y=25+height*i
        if(!i||i%2===0)box(c,10,y,rw-20,height,8,i?'#f2f7f8':'#ddedf1')
        for(const [j,v] of values.entries())text(c,shown(v),15+(j+.5)*width,y+height/2,23,j===0?'#19374d':j===1?'#006e73':'#98401a',690,'center',width-7)
      }
      c.save();c.translate(rw+15,20);c.scale(1.58,1.58)
      plotLesson(c,(w-rw-32)/1.58,(h-40)/1.58,data)
      c.restore()
    },rows,notes:[data.note].filter(Boolean),credit:tx('經濟學的三種表達 · 課堂探究','Economics in Three Views · Classroom inquiry')})
}
