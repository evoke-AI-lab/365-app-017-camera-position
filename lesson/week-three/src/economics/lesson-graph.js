import {box,dot,line,shape,text} from '../shared/art.js'
import {format,matching} from './lesson-tools.js'

const colors=['#006e73','#b74917','#6943b5','#225899','#b12451','#197654']
const dark='#19374d',grid='#e4ecef',sub='#51697a',gold='#f9ca5b'
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const mono=n=>Math.abs(n)>=10000?format(n/1000,1)+'k':format(n)
function inside(region,x,y){
  let inShape=false
  for(let i=0,j=region.length-1;i<region.length;j=i++){
    const [a,b]=region[i],[c,d]=region[j]
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inShape=!inShape
  }
  return inShape
}
function distance(pt,x,y){
  if(pt.region)return inside(pt.region,x,y)?0:1e6
  if(pt.box){
    const [l,t,r,b]=pt.box
    return Math.hypot(Math.max(l-x,0,x-r),Math.max(t-y,0,y-b))
  }
  if(pt.path){
    let dist=1e6
    for(let i=1;i<pt.path.length;i++){
      const [a,b]=pt.path[i-1],[u,v]=pt.path[i]
      const f=clamp(((x-a)*(u-a)+(y-b)*(v-b))/((u-a)**2+(v-b)**2||1),0,1)
      dist=Math.min(dist,Math.hypot(x-a-f*(u-a),y-b-f*(v-b)))
    }
    return dist
  }
  return Math.hypot(x-pt.x,y-pt.y)
}
export function pickLesson(g,u,v,current=''){
  const hits=g.hits.map(pt=>({pt,d:distance(pt,u,v)+(pt.region?14:pt.path?8:0)}))
    .filter(x=>x.d<=16).sort((a,b)=>a.d-b.d)
  const close=hits.filter(h=>h.d-hits[0].d<.01)
  if(close.length>1){
    const choices=close.filter(x=>x.pt.ref!==current)
    if(choices.length)return choices[0].pt
  }
  return hits[0]?.pt
}
export function plotLesson(c,w,h,data,selected=-1,only=''){
  const f=data.figure
  const hits=[]
  const active=only?data.lookup(only):data.claims[selected]?.cells
  const on=refs=>!!active&&[...data.lookup(refs)].some(k=>active.has(k))
  const hit=(ref,obj)=>hits.push({...obj,ref,index:matching(data,ref)})
  c.save()
  c.fillStyle='#fff';c.fillRect(0,0,w,h)
  const fs=w<400?14:15
  const label=(s,x,y,col=dark,align='center',max=100,bold=680)=>text(c,String(s),x,y,fs,col,bold,align,max)
  if(f.kind==='flow'){
    const size=Math.min(98,w*.21)
    const gap=(h-12)/f.values.length
    const left=size+5,right=w-size-5
    for(const [i,v] of [f.left,f.right].entries()){
      const middle=i?w-size/2:size/2
      box(c,i?w-size:0,6,size,h-12,12,i?'#fcecdc':'#ddf3ef')
      const parts=v.split(' ')
      parts.forEach((part,j)=>label(part,middle,h/2+20*(j-(parts.length-1)/2),colors[i],'center',size-6,780))
    }
    f.values.forEach(([name,dir,ref],i)=>{
      const y=6+gap*(i+.5)+7,at=dir>0?right:left,lit=on(ref),col=colors[i%4]
      if(lit)box(c,left,y-21,right-left,26,5,'#fff1bf')
      label(name,w/2,y-12,col,'center',right-left-3)
      line(c,[[left,y],[right,y]],col,lit?3:1.7)
      shape(c,[[at,y],[at-dir*9,y-5],[at-dir*9,y+5]],col)
      hit(ref,{box:[left,y-22,right,y+6]})
    })
    c.restore()
    return {hits}
  }
  if(f.kind==='bars'){
    const lo=Math.min(0,...f.values.map(v=>v[1]),f.min??0)
    const hi=Math.max(0,...f.values.map(v=>v[1]),f.max??0)
    const a=Math.min(w*.3,122),b=w-Math.min(72,w*.21)
    const x=q=>a+(q-lo)/(hi-lo||1)*(b-a)
    const step=(h-29)/f.values.length
    label(f.name,w/2,13,dark,'center',w-14)
    line(c,[[x(0),25],[x(0),h-3]],sub,1.6)
    if(f.guide!=null)line(c,[[x(f.guide),25],[x(f.guide),h-3]],'#825294',1.8,[4,3])
    f.values.forEach(([name,q,ref,tone,drag],i)=>{
      const mid=25+step*(i+.5),edge=Math.min(24,step*.6)
      const col=colors[tone??i%4],lit=on(ref),l=Math.min(x(q),x(0)),len=Math.max(Math.abs(x(q)-x(0)),1.6)
      if(lit)box(c,1,mid-step*.46,w-2,step*.92,5,'#fff4cf','#a27a2c',1)
      label(name,a-8,mid,dark,'right',a-12,lit?780:570)
      box(c,l,mid-edge/2,len,edge,Math.min(5,len*.25),col+(lit||!active?'':'a0'))
      label(format(q),w-4,mid,col,'right',w-b-7,780)
      hit(ref,{box:[0,mid-step*.47,w,mid+step*.47],drag})
    })
    c.restore()
    return {hits,q:u=>lo+(u-a)/(b-a)*(hi-lo),p:()=>0}
  }
  const all=[...f.lines,...f.areas].flatMap(v=>v.data).concat(f.points.map(p=>[p.x,p.y]))
  const min=(i)=>Math.min(0,...all.map(pt=>pt[i]))
  const max=(i)=>Math.max(0,...all.map(pt=>pt[i]))
  const x0=f.xMin??min(0),y0=f.yMin??min(1),x1=f.xMax??max(0),y1=f.yMax??max(1)
  const xr=x1-x0||1,yr=y1-y0||1
  const l=clamp(Math.max(...[y0,y1].map(n=>mono(n).length))*8+10,34,68)
  const top=24,r=w-22,b=h-31
  const x=q=>l+(q-x0)*(r-l)/xr,y=p=>b-(p-y0)*(b-top)/yr
  const map=pts=>pts.map(([q,p])=>[x(q),y(p)])
  const midX=x(clamp(0,x0,x1)),midY=y(clamp(0,y0,y1))
  const blocks=[]
  function put(name,u,v,col,ref,prefer=1,drag=null){
    if(!name)return
    c.font='720 '+fs+'px system-ui'
    const len=Math.max(19,Math.min(88,c.measureText(name).width+8))
    const place=[[prefer*16,-15],[prefer*20,15],[-prefer*16,-16],[-prefer*17,16],[0,-23],[0,23],[prefer*32,0],[-prefer*32,0],[0,0]]
    let best=1e6,pos
    for(const [dx,dy] of place){
      const xx=clamp(u+dx,l+len/2-1,w-len/2-1),yy=clamp(v+dy,top-9,b-9)
      const over=blocks.reduce((sum,[bx,by,bw,bh])=>sum+Math.max(0,(bw+len)/2+2-Math.abs(xx-bx))*Math.max(0,9+bh-Math.abs(yy-by)),0)
      const dist=Math.hypot(u-xx,v-yy)
      const score=over*10+dist+(dist<12?25:0)
      if(score<best){best=score;pos=[xx,yy]}
      if(over===0&&dist>12)break
    }
    const [xx,yy]=pos
    blocks.push([xx,yy,len,10])
    if(Math.hypot(u-xx,v-yy)>24)line(c,[[xx,yy],[u,v]],col,1,[3,3])
    box(c,xx-len/2,yy-9,len,18,4,on(ref)?'#fff0bf':'#ffffffee')
    label(name,xx,yy,col,'center',len-3,790)
    hit(ref,{box:[xx-len/2,yy-9,xx+len/2,yy+9],drag})
  }
  const tick=(lo,hi,count)=>{
    const raw=(hi-lo)/count
    const root=10**Math.floor(Math.log10(raw||1))
    const step=([1,2,2.5,5,10].find(n=>n*root>=raw)||10)*root
    return Array.from({length:count+2},(_,i)=>(Math.ceil(lo/step)+i)*step).filter(v=>v<=hi+1e-9)
  }
  const xtick=f.xticks||tick(x0,x1,w<350?4:6)
  const ytick=f.yticks||tick(y0,y1,h<190?3:5)
  c.font='760 '+fs+'px system-ui'
  const axisText=Math.min(88,w*.26,c.measureText(f.x).width)
  for(const q of xtick){
    line(c,[[x(q),top],[x(q),b]],grid,1)
    if(x(q)+mono(q).length*4.5<w-9-axisText)label(mono(q),x(q),b+14,sub,'center',Math.min(60,(r-l)/(xtick.length||1)),560)
  }
  for(const p of ytick){
    line(c,[[l,y(p)],[r,y(p)]],grid,1)
    if(p!==0)label(mono(p),l-6,y(p),sub,'right',l-7,560)
  }
  line(c,[[l,midY],[r+7,midY]],dark,1.6)
  line(c,[[midX,b],[midX,top-7]],dark,1.6)
  shape(c,[[midX,top-10],[midX-4,top-3],[midX+4,top-3]],dark)
  shape(c,[[r+10,midY],[r+3,midY-4],[r+3,midY+4]],dark)
  label(f.y,Math.max(1,midX-31),9,dark,'left',Math.min(178,w*.55),760)
  label(f.x,w-3,b+16,dark,'right',Math.min(88,w*.26),760)
  for(const [i,area] of f.areas.entries()){
    const lit=on(area.refs)
    if(area.selectOnly&&!lit)continue
    const col=colors[area.tone??i%colors.length],poly=map(area.data)
    shape(c,poly,col+(lit?'50':'25'),col,lit?2:1.1)
    hit(area.refs,{region:poly})
  }
  for(const [i,s] of f.lines.entries()){
    const pts=map(s.data),col=colors[s.tone??i%colors.length],lit=on(s.refs)
    if(lit)line(c,pts,'#f9d47ca0',7)
    line(c,pts,col,lit?3:2.2,s.dashed?[6,4]:[])
    hit(s.refs,{path:pts,drag:s.drag})
  }
  for(const [i,p] of f.points.entries()){
    const xx=x(p.x),yy=y(p.y),lit=on(p.refs),col=colors[p.tone??i%colors.length]
    if(p.project!==false)line(c,[[l,yy],[xx,yy],[xx,b]],col+(lit?'':'99'),lit?1.8:1.1,[4,3])
    if(lit)dot(c,xx,yy,10,gold,dark,1.2)
    dot(c,xx,yy,p.drag?6.2:5,col,'white',1.7)
    blocks.push([xx,yy,16,7])
    hit(p.refs,{x:xx,y:yy,drag:p.drag})
  }
  f.points.forEach((p,i)=>put(p.name,x(p.x),y(p.y),colors[p.tone??i%colors.length],p.refs,i%2?-1:1,p.drag))
  f.lines.forEach((s,i)=>{
    const [u,v]=s.data[s.at??s.data.length-1]
    put(s.name,x(u),y(v),colors[s.tone??i%colors.length],s.refs,-1,s.drag)
  })
  for(const [i,a] of f.areas.entries()){
    if(!a.name||a.selectOnly&&!on(a.refs))continue
    const mean=d=>a.data.reduce((s,p)=>s+p[d],0)/a.data.length
    put(a.name,x(mean(0)),y(mean(1)),colors[a.tone??i%colors.length],a.refs)
  }
  c.restore()
  return {hits,q:u=>x0+(u-l)*xr/(r-l),p:v=>y0+(b-v)*yr/(b-top)}
}
