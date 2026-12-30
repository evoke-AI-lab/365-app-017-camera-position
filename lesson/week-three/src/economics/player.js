import { $, tx, esc, icon, listen, cleanup } from '../shared/ui.js'

// One clock for the figure, the schedule and the text. The clock and the
// demonstration frame live outside the workbook, even while paused.
export function player({begin,display,restore,after}){
  const article=$('.ec'),figure=$('.ec-figure'),cue=$('#evidence')
  const less=matchMedia('(prefers-reduced-motion: reduce)')
  const control=(id,title,glyph)=>`<button type="button" id="film-${id}" title="${esc(title)}" aria-label="${esc(title)}">${icon(glyph,18)}</button>`
  const play=tx('播放推演','Play the steps'),pause=tx('暫停','Pause'),replay=tx('重播','Replay')
  cue.setAttribute('role','button')
  cue.setAttribute('tabindex','0')
  cue.title=tx('按此播放，或點選分析句子。推演不會改動作品。','Play here or select a sentence. The demonstration never changes your work.')
  figure.insertAdjacentHTML('beforeend',`<div class="ec-film" id="film" hidden>
    <div id="filmRead"></div>
    <div class="film-track" aria-hidden="true"><i></i></div>
    <div id="filmControls" role="group" aria-label="${tx('分步推演','Walk through the changes')}">
    <button id="film-speed" type="button" aria-pressed="false" title="${tx('半速播放','Half speed')}" aria-label="${tx('半速播放','Half speed')}">
      <strong id="filmIndex" aria-live="polite"></strong><span>1×</span>
    </button>
    ${control('prev',tx('上一步','Previous step'),'ChevronLeft')}
    ${control('toggle',pause,'Pause')}
    ${control('next',tx('下一步','Next step'),'ChevronRight')}
    ${control('again',replay,'RotateCcw')}
    ${control('close',tx('結束推演，返回原題','End demonstration and return to the question'),'X')}
    </div></div>`)
  const panel=$('#film'),toggle=$('#film-toggle'),table=$('.ec-numbers'),track=$('.film-track i')
  const mainText=$('.ec-text')
  mainText.insertAdjacentHTML('beforebegin','<p id="sceneNarrative" hidden></p>')
  const current=$('#sceneNarrative')
  if(mainText)mainText.dataset.reference=tx('原題','Your setup')
  let series=null,step=0,elapsed=0,stamp=0,playing=false,raf=0,cursor=0,prior='',trigger
  let speed=1,suppress=null
  const last=()=>step>=series.length-1
  const done=()=>last()&&cursor===1
  function controls(){
    const text=playing?pause:done()?replay:play
    toggle.title=text
    toggle.setAttribute('aria-label',text)
    toggle.innerHTML=icon(playing?'Pause':done()?'RotateCcw':'Play',18)
    $('#film-prev').disabled=step===0&&cursor===0
    $('#film-next').disabled=done()
    const label=(step+1)+' / '+series.length
    if($('#filmIndex').textContent!==label){
      $('#filmIndex').textContent=label
      $('#film-speed').setAttribute('aria-label',tx('半速播放，步驟 ','Half speed, step ')+label)
    }
  }
  function halt(){
    if(raf)cancelAnimationFrame(raf)
    raf=0
    playing=false
  }
  function stop(redraw=true){
    if(!series)return
    halt()
    series=null
    table.inert=false
    article.classList.remove('in-motion','in-demo')
    current.hidden=true
    panel.hidden=true
    cue.hidden=false
    for(const k of ['stage','step','running'])delete article.dataset[k]
    if(redraw)restore()
  }
  function draw(){
    const scene=series[step]
    const duration=scene.ms||1500
    const x=Math.min(1,elapsed/(duration*.78))
    cursor=less.matches?1:x*x*(3-2*x)
    const info=display(scene,cursor,step),title=info.caption??info
    current.hidden=!info.text
    if(info.text&&current.textContent!==info.text)current.textContent=info.text
    article.classList.toggle('in-demo',!!scene.demo)
    const output=$('#filmRead')
    if(output.textContent!==title)output.textContent=title
    article.dataset.stage=scene.id
    article.dataset.step=String(step+1)
    article.dataset.running=String(playing)
    track.style.transform=`scaleX(${(step+(less.matches?1:elapsed/duration))/series.length})`
    const key=[step,playing,cursor===0,cursor===1].join()
    if(prior!==key){controls();prior=key}
  }
  function tick(now){
    if(!series||!playing)return
    if(now-stamp>=1000/30) {
      elapsed+=speed*Math.min(110,now-stamp)
      stamp=now
      if(elapsed>=series[step].ms){
        if(last()){elapsed=series[step].ms;halt()}
        else{step++;elapsed=0}
      }
      draw()
    }
    if(playing)raf=requestAnimationFrame(tick)
  }
  function togglePlayback(){
    if(!series)return
    if(playing)halt()
    else{
      if(done()){step=0;elapsed=0}
      if(elapsed===series[step].ms&&step<series.length-1){step++;elapsed=0}
      playing=true
      stamp=performance.now()
      raf=requestAnimationFrame(tick)
    }
    draw()
  }
  function seek(delta){
    if(!series)return
    halt()
    step=Math.max(0,Math.min(series.length-1,step+delta))
    elapsed=series[step].ms
    draw()
  }
  function open(origin,autoplay=!less.matches){
    stop()
    trigger=origin||cue
    series=begin()
    if(!series.length){series=null;return}
    prior=''
    table.inert=true
    panel.hidden=false
    cue.hidden=true
    article.classList.add('in-motion')
    step=0;elapsed=0
    if(autoplay)togglePlayback()
    else draw()
    if(origin===cue||origin?.matches(':focus-visible')&&origin.closest('.ec-why,.ec-advanced-notes'))toggle.focus({preventScroll:true})
    after?.(origin)
  }
  const end=()=>{
    const ref=trigger
    stop()
    if(ref?.isConnected)ref.focus({preventScroll:true})
  }
  listen(cue,'click',()=>open(cue))
  listen(cue,'keydown',ev=>{
    if(['Enter',' '].includes(ev.key)){ev.preventDefault();ev.stopPropagation();open(cue)}
  })
  listen(toggle,'click',togglePlayback)
  const speedButton=$('#film-speed')
  listen(speedButton,'click',()=>{
    speed=speed===1?.5:1
    speedButton.setAttribute('aria-pressed',String(speed===.5))
    $('span',speedButton).textContent=speed===1?'1×':'0.5×'
  })
  listen($('#film-prev'),'click',()=>seek(-1))
  listen($('#film-next'),'click',()=>seek(1))
  listen($('#film-again'),'click',()=>open(trigger,true))
  listen($('#film-close'),'click',end)
  listen(panel,'keydown',ev=>{
    if(ev.key==='ArrowLeft'||ev.key==='ArrowRight')seek(ev.key==='ArrowLeft'?-1:1)
    else if(ev.key==='Escape')end()
    else return
    ev.stopPropagation()
    ev.preventDefault()
  })
  listen(less,'change',()=>{if(playing)togglePlayback()})
  listen(document,'visibilitychange',()=>{if(document.hidden&&playing)togglePlayback()})
  // Editing and gestures always use the saved model, never an intermediate
  // schedule. An accidental tap on a moving number only ends the demo.
  listen(document,'pointerdown',ev=>{
    suppress=null
    if(!series||panel.contains(ev.target)||ev.target.closest('.ec-part'))return
    const bounds=table.getBoundingClientRect()
    if(ev.clientX>=bounds.left&&ev.clientX<=bounds.right&&ev.clientY>=bounds.top&&ev.clientY<=bounds.bottom){
      ev.preventDefault()
      suppress={x:ev.clientX,y:ev.clientY}
    }
    stop()
  },{capture:true})
  listen(document,'click',ev=>{
    if(!suppress)return
    const {x,y}=suppress
    suppress=null
    if(ev.detail&&Math.hypot(ev.clientX-x,ev.clientY-y)<12){ev.preventDefault();ev.stopImmediatePropagation()}
  },{capture:true})
  cleanup(()=>stop(false))
  return {open,stop,refresh(){if(series)draw()},active:()=>!!series}
}
