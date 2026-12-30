// A lesson is a pure calculation, shared by classroom, display, animation
// and export. The sheet, diagram and claims share addresses A1, B1, etc.
// Column zero holds row names and is not counted as a numerical column.
export const tr=(en=false)=>(z,e)=>e===undefined?(String(z).split('|')[en?1:0]??String(z)):en?e:z
export const format=(x,k=2)=>typeof x==='number'?String(+x.toFixed(k)):x
export const money=x=>(x<0?'−$':'$')+format(Math.abs(x))
export const signed=x=>(x>0?'+':'')+format(x)
export const unit=(id,chapter,title,controls,calculate,keyword='')=>({id,chapter,title,controls,calculate,keyword})
export const value=(key,label,min,max,step,init)=>({key,label,min,max,step,init})
export const choice=(key,label,options,init=0)=>({...value(key,label,0,options.length-1,1,init),options})
export const preset=unit=>Object.fromEntries(unit.controls.map(c=>[c.key,c.init]))
export const snapTo=(field,x)=>+Math.min(field.max,Math.max(field.min,field.min+Math.round((x-field.min)/field.step)*field.step)).toFixed(8)
export function inputs(unit,values){
  return unit.controls.every(c=>Number.isFinite(values[c.key])&&values[c.key]===snapTo(c,values[c.key]))
}
export const cell=(row,col)=>'ABCDE'[col]+(row+1)
export function addresses(ref,rows){
  const into=new Set()
  const keys=ref.split(' ')
  for(const [r,row] of rows.entries())for(let c=0;c<row.length-1;c++){
    const id=cell(r,c)
    if(keys.some(k=>k===id||k==='*'||k==='*'+(r+1)||k===id[0]+'*'))into.add(id)
  }
  return into
}
export const claim=(text,refs='*')=>({text,refs})
export const prompt=(text,answer,why,options=null,tolerance=.00501)=>({text,answer,why,options,tolerance})
export const yesNo=(t,text,yes,why)=>prompt(text,yes?1:0,why,[t('否','No'),t('是','Yes')])
export function marks(q,reply){
  if(q.options)return String(q.answer)===reply
  return /^[-+−]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(reply.trim())&&Math.abs(+reply.replace('−','-')-q.answer)<=q.tolerance
}
export const flow=(left,right,values)=>({kind:'flow',left,right,values})
export const bars=(name,values,props={})=>({kind:'bars',name,values,...props})
export const compare=(name,rows,index=1,props={})=>bars(name,rows.map((v,i)=>[v[0],v[index],cell(i,index-1)]),props)
export const plot=(x,y,lines,points=[],areas=[],props={})=>({kind:'plot',x,y,lines,points,areas,...props})
export const line=(name,data,refs,props={})=>({name,data,refs,...props})
export const mark=(name,x,y,refs,drag,props={})=>({name,x,y,refs,drag,...props})
export const fill=(name,data,refs,props={})=>({name,data,refs,...props})
export const between=(lo,hi,f,n=40)=>Array.from({length:n+1},(_,i)=>[lo+(hi-lo)*i/n,f(lo+(hi-lo)*i/n)])
export const columns=(x0,x1,y1,y0=0)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
export const sum=list=>list.reduce((s,v)=>s+v,0)
export function sheet(head,rows,figure,claims,question,note='',animate=null){
  return {head,rows,figure,claims,question,note,animate}
}
export function calculate(unit,values,en=false){
  const t=tr(en)
  const result=unit.calculate(values,t)
  const lookup=ref=>addresses(ref,result.rows)
  const claims=result.claims.map(c=>({...c,cells:lookup(c.refs)}))
  return {...result,claims,lookup,title:t(unit.title)}
}
export function matching(data,ref){
  const group=data.lookup(ref)
  let best=0,score=-1e6
  for(const [i,c] of data.claims.entries()){
    const overlap=[...group].filter(k=>c.cells.has(k)).length
    if(!overlap)continue
    const q=2*overlap/(group.size+c.cells.size)
    if(q>score){best=i;score=q}
  }
  return best
}
export function lessonsSequence(unit,params,data,focus){
  if(unit.timeline)return unit.timeline(params,focus)
  // Moving the marker follows a time series or a chain of banks without
  // rewriting the other rows or changing the assumed amplitudes.
  if((unit.id==='cycle'||unit.id==='rounds')&&focus===0){
    const key=unit.id==='cycle'?'part':'round',field=unit.controls.find(c=>c.key===key)
    const steps=[]
    for(let k=field.min;k<=field.max;k++){
      const row={...params,[key]:k}
      steps.push({id:'observe',ms:2000,a:row,b:row,field,focus})
    }
    if(params[key]!==field.max)steps.push({id:'study',ms:2200,a:params,b:params,field,focus})
    return steps
  }
  // Pick a counterfactual that changes the selected evidence. The first
  // slider need not enter the student's chosen calculation. Categorical
  // switches are held unless no numerical comparison can illustrate it.
  const target=data.claims[focus]?.cells||new Set()
  const readings=d=>[...target].map(id=>d.rows[+id.slice(1)-1]?.[id.charCodeAt(0)-64])
  const chosen=readings(data)
  const priority=data.animate
  let score=-Infinity,config
  for(const field of unit.controls){
    if(field.when&&!field.when(params))continue
    const key=field.key,wanted=priority?.key===key
    const values=new Set([...(wanted?[priority.from]:[]),field.init,field.min,field.max])
    for(const v of values){
      if(v===params[key])continue
      const before=unit.calculate({...params,[key]:v},tr())
      const difference=readings(before).filter((x,i)=>x!==chosen[i]&&x!==undefined).length
      const strength=(difference?10+5*difference/(chosen.length||1):0)+(wanted&&v===priority.from?6:0)+(v===field.init?1:0)-(field.options?3:0)
      if(strength>score){config={key,from:v};score=strength}
    }
  }
  if(unit.id==='extremes')config=priority
  if(!config)config={key:unit.controls[0].key,from:unit.controls[0].init}
  const field=unit.controls.find(c=>c.key===config.key)
  const from={...params,[field.key]:snapTo(field,config.from)}
  const render=(id,ms,a,b=a,n=focus)=>({id,ms,a,b,field,focus:n})
  return [render('compare',1400,from),render('change',field.options?1250:2300,from,params),
    render('study',2200,params)]
}
export function lessonFrame(unit,phase,t,en){
  if(phase.at){const params=phase.at(t);return {...calculate(unit,params,en),params}}
  const {field,a,b}=phase
  const x=field.options?(t<.45?a:b)[field.key]:snapTo(field,a[field.key]+t*(b[field.key]-a[field.key]))
  const params={...a,[field.key]:x}
  return {...calculate(unit,params,en),params}
}
