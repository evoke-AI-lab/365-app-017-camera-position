import { $, $$, tx, en, run, show, page, dismiss, listen, resize, touchWork, toast, cleanup } from '../shared/ui.js'
import { fit, coords } from '../shared/art.js'
import { initial, baseline, schedule, outcome, amounts, nearest, shift, priceOK, answer, edit, exercise, switchQuestion } from './model.js'
import { graph, hit, moved } from './chart.js'
import { word, events, help, description, reading } from './words.js'
import { view, populate } from './view.js'
import { advanced, isLimit, laws, rangeFor, snap } from './policy.js'
import { label, shortNav, extraReading } from './extra-words.js'
import { extraGraph, pick, adjust } from './extra-graph.js'
import { card } from './card.js'
import { player } from './player.js'
import { sequence, frameAt, subtitle, explanation } from './motion.js'
import { linked, selection, displayMeasure, measures } from './evidence.js'
import { illuminate } from './trace-copy.js'
import { picture, highlight, traceHit } from './trace-graph.js'

import { active, travel, openStudy, core, readBook, revise } from './book.js'
import { finder, mountDirectory, chapterHelp } from './study-menu.js'
import { studyView, studyMount, studyCard, studyReading } from './study.js'
import { preset } from './lesson-tools.js'
let classroom
let state=openStudy(location.search,location.hash.slice(1)),rows=[],g,typing,movie,focus='',drag,trail,source
function visible(a){
  const measure=trail?.shown||displayMeasure(a,trail)
  return measure===a.measure?a:{...a,measure}
}
function choose(key,el=null){
  movie?.stop(false)
  const measure=visible(state).measure
  source=el
  trail=selection(visible(state),key)
  if(trail&&(el||key==='delta')&&state.mode==='welfare')trail.shown=measure
  focus=key==='trA'||key==='qtyA'?'a':key==='trB'||key==='qtyB'?'b':key
  paint()
}
function forget(){
  movie?.stop(false)
  trail=null
  source=null
}
const task=()=>state.work[state.mode]
function setTask(t) {
  state={...state,work:{...state.work,[state.mode]:t}}
}
function draw(a=state,frame=null) {
  if(!frame&&movie?.active()){movie.refresh();return}
  if(!frame)a=visible(a)
  const mark=frame||trail
  const canvas=$('#marketGraph')
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const c=fit(canvas),layer=picture(a,mark,focus)
  if(advanced(a.mode))g=extraGraph(c,w,h,a,layer)
  else{
    g=graph(c,w,h,a,layer,mark)
    g.rowPrices=rows
    canvas.setAttribute('aria-label',word('axes')+'. '+word('graphAlt'))
    $('#ec-desc').textContent=description(a)
  }
  highlight(c,g,a,mark)
}
// Keep the same input attached to a price while the equilibrium changes.
// Reorder only its siblings so focus, the caret and the next tap all survive.
function alignRows(a) {
  const prices=schedule(a)
  if(!rows.length){rows=prices;return}
  const fresh=prices.filter(p=>!rows.includes(p))
  rows=rows.map(p=>prices.includes(p)?p:fresh.shift())
  const order=prices.map(p=>$('#line'+rows.indexOf(p)))
  if(order.every((row,i)=>row===$('.ec-table').children[i+1]))return
  const pinned=order.findIndex(row=>row.contains(typing))
  if(pinned<0){$('.ec-table').append(...order);return}
  const anchor=order[pinned]
  for(const row of order.slice(0,pinned))anchor.before(row)
  for(const row of order.slice(pinned+1).reverse())anchor.after(row)
}
function paintFrame(scene,t){
  const frame=frameAt(scene,t)
  const {model:a,key}=frame
  if(scene.demo)$('#event').value='moreD'
  const sample=selection(a,key)
  if(!advanced(a.mode))alignRows(a)
  populate(a,rows,key,null,true)
  for(const el of $$('[data-evidence]'))el.classList.toggle('ec-match',linked(sample,el.dataset.evidence))
  draw(a,sample)
  return {text:explanation(frame,tx),caption:(scene.demo?tx('示例 · ','Demo · '):'')+subtitle(frame,tx)}
}
function paint(a=state) {
  if(!advanced(a.mode))alignRows(a)
  const v=visible(a)
  populate(v,rows,focus,typing)
  illuminate(v,trail,source)
  draw(a)
}
function update(patch,key='',remember=true) {
  forget()
  state={...state,...patch}
  focus=key
  paint()
  if(remember)touchWork()
}
function error(el,msg='') {
  el.setAttribute('aria-invalid',String(!!msg))
  $('#ec-error').hidden=!msg
  $('#ec-error').textContent=msg
}
function numeric(el) {
  const key=el.dataset.edit
  const price=key==='p'
  let origin,cancelled
  const read=()=>price?state.p:amounts(state,rows[el.dataset.i])['q'+key]
  const start=()=>{
    if(typing===el)return
    typing=el
    origin=state
    cancelled=false
    if(price)choose(state.mode==='market'?'price':'limit')
    else choose('q'+key+'@'+rows[el.dataset.i])
    el.select()
  }
  listen(el,'focus',start)
  listen(el,'input',()=>{
    start()
    const v=answer(el.value)
    const rowPrice=price?state.p:rows[el.dataset.i]
    const next=price?priceOK(v)?{p:v}:null:edit(state,key,rowPrice,v)
    const base=amounts(baseline,rowPrice)['q'+key]
    error(el,next?'':price?word('priceRange'):word('qtyRange')+' '+(base-20)+'–'+(base+20)+' · '+word('step'))
    if(next)update(next,price?'p':'q'+key,false)
  })
  listen(el,'keydown',e=>{
    if(e.key==='Enter'||e.key==='Escape'){
      e.preventDefault()
      if(e.key==='Escape')cancelled=true
      el.blur()
    }
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault()
      const dir=e.key==='ArrowUp'?1:-1
      error(el)
      const patch=price?{p:nearest(state.p+dir*(e.shiftKey?.05:1))}:{p:rows[el.dataset.i],[key]:shift(state[key]+dir)}
      update(patch,price?'p':'q'+key,false)
      el.value=read()
      el.select()
    }
  })
  listen(el,'blur',()=>{
    if(typing!==el)return
    typing=null
    const invalid=el.getAttribute('aria-invalid')==='true'
    if(invalid&&!cancelled)toast($('#ec-error').textContent)
    error(el)
    // WebKit may suppress the following click if a blur rebuilds its text
    // node between mousedown and mouseup. A valid edit is already on screen.
    if(cancelled||invalid){state=origin;forget();paint()}
    else el.value=read()
    touchWork()
  })
}
function connectGraph(canvas) {
  let curve='d'
  listen(canvas,'pointerdown',ev=>{
    if(!ev.isPrimary||ev.button!==0||drag)return
    const [u,v]=coords(ev,canvas)
    const key=hit(g,state,u,v)
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(ev.pointerId)
    if(key==='d'||key==='s')curve=key
    drag={key,u,v,g,a:state,id:ev.pointerId}
  })
  listen(canvas,'pointermove',ev=>{
    const [u,v]=coords(ev,canvas)
    if(!drag){
      const key=hit(g,state,u,v)
      canvas.style.cursor=key==='eq'||traceHit(g,state,u,v,trail?.key)?'pointer':key==='p'?'ns-resize':'ew-resize'
    }else if(drag.id===ev.pointerId){
      if(Math.hypot(u-drag.u,v-drag.v)>4)drag.moving=true
      if(drag.moving){forget();focus=drag.key;paint(moved(drag.g,drag.a,drag,u,v))}
    }
  })
  listen(canvas,'pointerup',ev=>{
    if(drag?.id!==ev.pointerId)return
    const [u,v]=coords(ev,canvas)
    const d=drag;drag=null
    if(!d.moving){
      const evidence=traceHit(d.g,state,u,v,trail?.key)
      if(evidence){choose(evidence);return}
      // Only the explicit grip lane is a tap-to-set price shortcut.
      if(u<d.g.r-18){choose('');return}
    }
    update(moved(d.g,d.a,d,u,v),d.key)
  })
  for(const event of ['pointercancel','lostpointercapture'])listen(canvas,event,ev=>{
    if(ev.pointerId===drag?.id){drag=null;paint()}
  })
  listen(canvas,'keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey||drag)return
    const key=ev.key.toLowerCase()
    if(key==='d'||key==='s'){curve=key;choose((state[key]?'shift':'curve')+key.toUpperCase());return}
    if(key==='e')update({p:outcome(state).eqP},'eq')
    else if(key==='arrowup'||key==='arrowdown')update({p:nearest(state.p+(key==='arrowup'?1:-1)*(ev.shiftKey?.05:1))},'p')
    else if(key==='arrowright'||key==='arrowleft')update({[curve]:shift(state[curve]+(key==='arrowright'?1:-1))},curve)
    else if(key==='home'||key==='end')update({p:key==='home'?4:12},'p')
    else return
    ev.preventDefault()
  })
}
function extraInput(el){
  const key=el.dataset.extra
  const ed=state.mode==='elasticity'
  const bounds=rangeFor(ed?'floor':state.law)
  let origin,cancel
  const mark=()=>ed?key==='first'?'a':'b':state.mode==='welfare'?state.measure:'q'
  const begin=()=>{
    if(typing===el)return
    typing=el;origin=state;cancel=false
    choose(ed?mark():state.mode==='welfare'?state.measure:state.law==='quota'?'cap':'wedge')
    el.select()
  }
  listen(el,'focus',begin)
  listen(el,'input',()=>{
    begin()
    const n=answer(el.value)
    const ok=n!==null&&snap(bounds,n)===n
    error(el,ok?'':bounds.min+'–'+bounds.max+' · '+tx('每次調整 ','Step ')+bounds.step)
    if(ok)update({[key]:n},mark(),false)
  })
  listen(el,'keydown',ev=>{
    if(ev.key==='Enter'||ev.key==='Escape'){
      ev.preventDefault();cancel=ev.key==='Escape';el.blur()
    }
    if(['ArrowUp','ArrowDown'].includes(ev.key)){
      ev.preventDefault()
      const sign=ev.key==='ArrowUp'?1:-1
      const n=snap(bounds,state[key]+sign*(ev.shiftKey?bounds.step:1))
      error(el);update({[key]:n},mark(),false)
      el.value=n;el.select()
    }
  })
  listen(el,'blur',()=>{
    if(typing!==el)return
    typing=null
    const invalid=el.getAttribute('aria-invalid')==='true'
    if(invalid&&!cancel)toast($('#ec-error').textContent)
    error(el)
    if(invalid||cancel){state=origin;forget();paint()}else el.value=state[key]
    touchWork()
  })
}
function inspect(k){
  if(state.mode==='welfare'&&measures.includes(k)&&k!==state.measure)update({measure:k},k)
  choose(k)
}
function extraGraphInput(canvas){
  const ed=state.mode==='elasticity'
  canvas.style.cursor=ed||isLimit(state.law)?'ns-resize':'ew-resize'
  listen(canvas,'pointerdown',ev=>{
    if(!ev.isPrimary||ev.button!==0||drag)return
    const [u,v]=coords(ev,canvas)
    const key=pick(g,u,v,focus)
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(ev.pointerId)
    drag={key,u,v,g,a:state,id:ev.pointerId}
  })
  listen(canvas,'pointermove',ev=>{
    if(!drag||ev.pointerId!==drag.id)return
    const [u,v]=coords(ev,canvas)
    if(Math.hypot(u-drag.u,v-drag.v)>3)drag.moving=true
    if(drag.moving){
      forget()
      focus=ed?drag.key:drag.key==='move'?'q':drag.key
      paint(adjust(drag.g,drag.a,drag,u,v))
    }
  })
  listen(canvas,'pointerup',ev=>{
    if(drag?.id!==ev.pointerId)return
    const d=drag;drag=null
    const [u,v]=coords(ev,canvas)
    if(!d.moving){
      choose(traceHit(d.g,visible(state),u,v,trail?.key||focus))
      return
    }
    update(adjust(d.g,d.a,d,u,v),focus)
  })
  for(const ev of ['pointercancel','lostpointercapture'])listen(canvas,ev,e=>{
    if(e.pointerId===drag?.id){drag=null;paint()}
  })
  listen(canvas,'keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey||drag)return
    const key=ev.key.toLowerCase()
    if(ed&&['a','b'].includes(key)){ev.preventDefault();inspect(key);return}
    if(!['arrowup','arrowdown','arrowleft','arrowright','home','end'].includes(key))return
    ev.preventDefault()
    const bounds=rangeFor(ed?'ceiling':state.law)
    const field=ed?(focus==='a'?'first':'second'):bounds.key
    const dir=key==='arrowup'||key==='arrowright'?1:-1
    const next=key==='home'?bounds.min:key==='end'?bounds.max:
      snap(bounds,state[field]+dir*(ev.shiftKey||!ed?bounds.step:1))
    update({[field]:next},focus)
  })
}
function replace(patch,mode=state.mode){
  const open=$('.ec-practice').open
  const notes=$('.ec-advanced-notes')?.open
  state={...state,...patch,mode}
  show(mode)
  if(open)$('.ec-practice').open=true
  if(notes&&$('.ec-advanced-notes'))$('.ec-advanced-notes').open=true
  touchWork()
}
function tabs(){
  const k=state.law
  return [['market',label('market')],['elasticity',label('elasticity')],[k,label('intervention')],['welfare',label('welfare')],
    ...laws.filter(code=>code!==k).map(code=>[code,label(code)])]
}
function mountNav(){
  const keys=['market','elasticity','intervention','welfare']
  const nodes=$$('.investigate nav button')
  nodes.forEach((el,i)=>{
    if(i>3){el.hidden=true;return}
    const name=label(keys[i])
    el.setAttribute('aria-label',name)
    el.title=name
    el.firstElementChild.innerHTML=`<span class="nav-wide">${name}</span><span class="nav-brief">${en()&&i===1?'Ed, Es':shortNav(keys[i])}</span>`
  })
  listen($('#law'),'change',ev=>{
    const law=ev.target.value
    if(state.mode==='welfare')replace({law})
    else $('[data-act="_tab:'+law+'"]').click()
  })
  listen($('#side'),'change',ev=>ev.target.value==='extremes'?go('extremes',{side:state.side==='s'?1:0}):replace({side:ev.target.value}))
  listen($('#adjust'),'input',ev=>update({[rangeFor(state.law).key]:+ev.target.value},focus,false))
  listen($('#comparison'),'change',ev=>update({comparison:ev.target.value},focus))
}

// Inline spans keep a sentence's normal line breaks. No role or event is
// attached to a parent that also contains editable controls.
function connectEvidence(){
  const root=$('.ec')
  const inline=n=>n?.closest('.ec-part')
  const reveal=el=>{
    const board=$('.ec-board').getBoundingClientRect()
    const chart=$('#marketGraph').getBoundingClientRect()
    if(chart.top<55||chart.bottom>innerHeight||el.getBoundingClientRect().top>innerHeight)
      window.scrollBy({top:board.top-63,behavior:'instant'})
  }
  movie=player({
    begin:()=>{
      const demo=!trail&&state.mode==='market'&&!state.d&&!state.s
      return sequence(demo?{...state,p:8,d:20}:visible(state),trail?.key).map(s=>({...s,demo}))
    },
    display:paintFrame,restore:()=>paint(),
    after:el=>{
      const board=$('.ec-board').getBoundingClientRect()
      const compact=innerHeight<=620&&innerWidth<=670
      if(compact||board.top<52||$('#film').getBoundingClientRect().bottom>innerHeight||$('#sceneNarrative').getBoundingClientRect().bottom>innerHeight||el?.closest('.ec-why,.ec-advanced-notes'))
        window.scrollBy({top:board.top-(compact?32:55),behavior:'instant'})
    }
  })
  listen(root,'focusin',ev=>{
    const el=inline(ev.target)
    if(el&&el.matches(':focus-visible'))choose(el.dataset.link,el)
    const field=ev.target
    if(field.matches('.ec-word,.ec-link'))choose(field.dataset.link)
    if(field.matches('.metric-value')&&field.matches(':focus-visible'))readCell(field)
  })
  listen(root,'click',ev=>{
    const el=inline(ev.target)
    if(!el)return
    const from=el.closest('.ec-why,.ec-advanced-notes')
    choose(el.dataset.link,el)
    if(from||el.closest('#traceSentence'))reveal(el)
    movie.open(el)
  })
  listen(root,'keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey||drag)return
    const el=inline(ev.target)
    if(ev.key==='Escape'&&!ev.target.matches('input,textarea,select')){choose('');return}
    if(el&&['Enter',' '].includes(ev.key)){
      ev.preventDefault();choose(el.dataset.link,el);reveal(el);movie.open(el)
    }
    if(ev.target.id==='marketGraph'&&ev.key==='Enter'){
      ev.preventDefault()
      const list=$$('.ec-part',root).filter(t=>t.getClientRects().length)
      const keys=Array.from(new Set(list.map(el=>el.dataset.link)))
      if(keys.length)choose(keys[(keys.indexOf(trail?.key)+1)%keys.length])
    }
  })
}
function readCell(el){
  const [k,col]=el.dataset.evidence.split('@')
  if(state.mode==='elasticity'){
    const which=col==='0'?'A':'B'
    choose(k+which)
  }else choose(k+(col==='0'?'0':''))
}
function mount() {
  forget()
  typing=null;focus=state.mode==='welfare'?state.measure:state.mode==='elasticity'?'b':'';drag=null;rows=[]
  mountNav()
  mountDirectory(state)
  if(active(state)){
    classroom=studyMount(()=>state,patch=>{state=revise(state,patch)})
    cleanup(()=>{classroom=null})
    return
  }
  const canvas=$('#marketGraph')
  $('#conclusion').insertAdjacentHTML('beforebegin','<p id="traceSentence" hidden></p>')
  // A compact 2D diagram is also used on machines with no GPU.
  canvas.getContext('2d',{willReadFrequently:true})
  listen(canvas,'contextrestored',()=>draw())
  listen(matchMedia('(max-width:670px) and (max-height:735px)'),'change',()=>paint())
  paint()
  resize(canvas,()=>draw())
  if(advanced(state.mode))extraGraphInput(canvas)
  else connectGraph(canvas)
  for(const el of $$('[data-extra]'))extraInput(el)
  for(const el of $$('[data-edit]'))numeric(el)
  for(const k of ['d','s'])listen($('#'+k+'Shift'),'input',ev=>update({[k]:+ev.target.value},k,false))
  listen($('#event'),'change',ev=>{
    const [d,s]=events[ev.target.value]
    update({d,s},d?'d':s?'s':'')
  })
  connectEvidence()
  for(const el of $$('[data-predict]'))listen(el,'input',()=>{
    setTask({...task(),[el.dataset.predict]:el.value,checked:false})
    $('#checked').hidden=true
  })
  cleanup(()=>{drag=null;typing=null;movie=null})
}
// Closing a dialog synchronously returns focus to its opener. A focused
// sentence must finish tracing against the OLD schedule and DOM together.
function releaseFocus(){
  if($('#sheet')?.open)dismiss()
}
function go(id,params={}){
  releaseFocus()
  for(const guide of $$('.w3-guide:not([hidden])'))$('[data-walk="stop"]',guide)?.click()
  state=travel(state,id,params)
  show(state.mode,true)
  touchWork()
}
function action(key,arg,rest,el) {
  if(key==='topics'){finder(state);return}
  if(key==='study'){
    if(['factors','extremes'].includes(arg)&&active(state)&&['factors','extremes'].includes(active(state).id)&&!state.book.entries[arg])
      go(arg,{side:state.book.entries[state.book.active].params.side})
    else if(arg==='extremes'&&state.mode==='elasticity'&&!active(state)&&!state.book?.entries.extremes)
      go(arg,{side:state.side==='s'?1:0})
    else go(arg)
    return
  }
  if(active(state)){
    if(key==='judge')classroom.check()
    if(key==='original'){
      state=revise(state,{params:preset(active(state)),checked:false})
      show(state.mode)
      touchWork()
    }
    return
  }
  if(key==='linked'){$('[data-act="_tab:'+(state.mode==='welfare'?state.law:'welfare')+'"]').click();return}
  if(key==='inspect'){
    if(el.matches('.metric-value'))readCell(el)
    else if(el.matches('.metric-name')&&state.mode==='elasticity')
      choose(({price:'priceRate',qty:'qtyRate',tr:'revenue'})[el.dataset.metric])
    else inspect(arg)
    return
  }
  if(key==='resetCurves'){update({d:0,s:0},focus);return}
  if(key==='pair'){update({first:+arg,second:+arg+2},'b');return}
  if(key==='compare'){update({p:nearest(outcome(state).eqP+(arg==='shortage'?-1:2))},'p');return}
  if(key==='row'){
    update({p:rows[+arg]},'p')
    choose(state.mode==='market'?'price':'limit')
  }
  if(key==='equilibrium'){update({p:outcome(state).eqP},'eq');choose('eq')}
  if(key==='trace')choose(arg)
  const t=task()
  if(key==='another'){
    state=switchQuestion(state)
    const open=$('.ec-practice').open
    show()
    $('.ec-practice').open=open
    $('#predictprice').focus({preventScroll:true})
    touchWork()
  }
  if(key==='check'||key==='restoreTask'){
    const missing=['price','quantity'].find(k=>answer(t[k])===null)||(!t.note.trim()?'note':'')
    if(missing){
      toast(word('incomplete'))
      $('#predict'+missing).focus()
      return
    }
    setTask({...t,checked:true})
    if(advanced(state.mode))replace({...exercise(state.mode,t.id),...(state.mode==='welfare'?{measure:'total'}:{})})
    else update(exercise(state.mode,t.id),'eq')
    $('#checked').scrollIntoView({block:'nearest'})
  }
}
run({
  start:'market',
  tabs,
  before(k){releaseFocus();if(page())state=core(state,k);else if(!active(state))state=initial(k)},
  render:()=>active(state)?studyView(state):view(state),mount,action,
  reading:()=>active(state)?studyReading(state):advanced(state.mode)?extraReading(state):reading(state),help:()=>chapterHelp(state,help()),
  outputLabel:()=>active(state)?tx('匯出經濟分析圖卡','Export analysis card'):word('share'),output:()=>active(state)?studyCard(state):card(visible(state),focus),
  save:()=>state,validate:readBook,
  load(s,historyStep){
    releaseFocus()
    state=s
    if(historyStep&&page()!==s.mode)queueMicrotask(()=>show(s.mode))
    return s.mode
  },
  reset(){releaseFocus();state=initial()}
})

if(active(state)&&new URLSearchParams(location.search).get('tour')==='1')
  requestAnimationFrame(()=>{if($('.w3-guide:not([hidden])'))classroom?.start()})

// The toolbar owns its own keyboard events. Return focus to the first task
// so typing and Escape both work immediately after starting the walkthrough.
document.addEventListener('click',ev=>{
  if(ev.target.closest('[data-act="_tutorial"]'))$('input.guide-target')?.focus({preventScroll:true})
})
