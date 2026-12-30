import { tx } from '../shared/ui.js'
import { arrange, fits } from './ticks.js'
import { box,line,dot,text,shape } from '../shared/art.js'
import { outcome,amounts,baseline,shift,nearest } from './model.js'

export const ink='#142e43',violet='#6e43b3',demand='#006d75',supply='#b34818',old='#6d8190'
const color=key=>key==='d'?demand:supply
const dotColor={qd:demand,qs:supply,p:violet,eq:ink,pb:demand,ps:supply,a:'#245993',b:violet,q:violet,cap:'#77589b'}
const maxQ=134
export function geometry(w,h,a) {
  const compact=w<435
  const l=compact?38:46,r=w-(compact?14:21),t=compact?14:18,b=h-(compact?36:42)
  const x=q=>l+q*(r-l)/maxQ
  const y=p=>b-p*(b-t)/15
  const q=u=>(u-l)*maxQ/(r-l)
  const p=v=>(b-v)*15/(b-t)
  const z=outcome(a),qAt=amounts(a)
  const ex=x(z.eqQ),ey=y(z.eqP),ox=x(60),oy=y(8),py=y(a.p)
  const qa=x(qAt.qd),qb=x(qAt.qs)
  const labelX=ex+(ox>ex?-15:15),labelY=ey+(py>=ey?-1:1)*(compact?15:18)
  const gapY=py+(py>=ey?14:-14)
  const gap=z.status!=='slack'&&z.gap>0
  const handles={}
  // Keep the drag grips on their actual curves, without covering either
  // equilibrium, the two readings, or the caption of the measured gap.
  const hw=compact?16:21
  const avoid=[[ex,ey,8,8],[ox,oy,8,8],[qa,py,8,8],[qb,py,8,8],
    [labelX,labelY,11,9],[r-6,py,12,13]]
  if(gap)avoid.push([ex,gapY,58,11])
  const prices=a.p<9.5&&z.eqP<10?[11.6,4.6]:[4.6,11.6]
  prices.push(13.1,2.6,12.6,3.4,10.5,5.6,13.7,2.2,12,4,11,5,10,6)
  for(const k of ['d','s']){
    let best=-Infinity
    for(const price of prices){
      const xx=x(amounts(a,price)['q'+k]),yy=y(price)
      const edge=Math.min(xx-l-hw,r-xx-hw,yy-13,b-yy-12)
      if(edge<0)continue
      let space=edge
      for(const [cx,cy,dx,dy] of avoid){
        space=Math.min(space,Math.max(Math.abs(xx-cx)-dx-hw,Math.abs(yy-cy)-dy-12))
      }
      if(space>best){best=space;handles[k]=[xx,yy]}
      if(space>=1)break
    }
    handles[k]??=[ex,ey]
    avoid.push([...handles[k],hw,12])
  }
  return {w,h,compact,l,r,t,b,x,y,q,p,handles,labelX,labelY,gapY}
}

// The diagram uses the same Q(P) functions as the schedule. Dragging in
// empty space changes P. Horizontal drags on D or S translate a schedule.
export function hit(g,a,u,v) {
  const e=outcome(a)
  const q=amounts(a)
  const points=[['eq',e.eqQ,e.eqP],['qd',q.qd,a.p],['qs',q.qs,a.p]]
    .map(([key,x,y])=>[key,Math.hypot(u-g.x(x),v-g.y(y))])
    .sort((a,b)=>a[1]-b[1])
  if(points[0][1]<12)return points[0][0]
  for(const [key,[xx,yy]] of Object.entries(g.handles)){
    if(Math.hypot(u-xx,v-yy)<19)return key
  }
  if(Math.abs(v-g.y(a.p))<14||u<g.l||u>g.r-18)return 'p'
  const dist=key=>Math.abs(g.x(amounts(a,nearest(g.p(v)))['q'+key])-u)
  if(g.p(v)>=4 && g.p(v)<=12){
    const k=dist('d')<dist('s')?'d':'s'
    if(dist(k)<13)return k
  }
  return 'p'
}
export function moved(g,a,drag,u,v) {
  const key=drag.key
  if(key==='eq'&&Math.abs(v-drag.v)<5)return {...a,p:outcome(a).eqP}
  if(key==='d'||key==='s')return {...a,[key]:shift(a[key]+g.q(u)-g.q(drag.u))}
  if((key==='qd'||key==='qs')&&Math.abs(v-drag.v)<5)return a
  const raw=nearest(g.p(v))
  const eq=outcome(a).eqP
  const p=Math.abs(v-g.y(eq))<=4 ? eq : Math.abs(v-g.y(Math.round(raw)))<=2 ? Math.round(raw) : raw
  return {...a,p}
}

export function ticks(c,items,start,vertical,compact,focus) {
  const size=compact?14:15
  for(const {axis,at,length,v,key} of items) {
    const color=dotColor[key]
    if(vertical) {
      const xx=start
      line(c,[[xx-7,at],[xx,axis]],color,1.4)
      box(c,0,at-10,xx-4,20,6,color)
      text(c,v,(xx-4)/2,at,size,'#fff',700,'center',xx-6)
    }else{
      const yy=start
      line(c,[[axis,yy],[at,yy+9]],color,1.2)
      box(c,at-length/2,yy+9,length,21,6,color)
      text(c,v,at,yy+19.5,size,'#fff',710,'center',length-4)
      if(focus===key)line(c,[[at-length/2,yy+33],[at+length/2,yy+33]],color,2)
    }
  }
}

export function tag(c,label,x,y,fs,col) {
  c.save()
  c.font='750 '+fs+'px system-ui';c.textBaseline='middle';c.textAlign='center'
  c.strokeStyle='white';c.lineWidth=4
  c.strokeText(label,x,y);c.fillStyle=col;c.fillText(label,x,y)
  c.restore()
}

// Follow a referenced observation on both axes, independently of the
// draggable quote. Each coloured tick retains its own reverse lookup.
function readings(a,z,s){
  if(!s)return null
  const {k,p,qd,qs}=s
  const eqP=[z.eqP,'eq','eq'],eqQ=[z.eqQ,'eq','eq']
  const at=[p,'p',s.key]
  const d=[qd,'qd','qd@'+p],supply=[qs,'qs','qs@'+p]
  const old=[60,'eq','newEq']
  if(k==='qd'||k==='qs')return [[at],[k==='qd'?d:supply]]
  if(k==='oldGap'||k==='gap'||k==='quote')return [[at],[d,supply]]
  if(k==='trade')return [[at],[[z.trade,qd===qs?'eq':qd<qs?'qd':'qs','trade']]]
  if(k==='shiftD'||k==='shiftS'||k==='shifts'){
    const qq=[old]
    if(a.d&&k!=='shiftS')qq.push([60+a.d,'qd','shiftD'])
    if(a.s&&k!=='shiftD')qq.push([60+a.s,'qs','shiftS'])
    return [[[8,'p',k]],qq]
  }
  if(k==='newEq')return [[[8,'p',k],eqP],[old,eqQ]]
  if(k==='eq')return [[eqP],[eqQ]]
  if(k==='oldPressure'||k==='pressure'||k==='move'||/^(oldMove|move)[DS]$/.test(k))
    return [[at,eqP],k.endsWith('D')?[d,eqQ]:k.endsWith('S')?[supply,eqQ]:[d,supply,eqQ]]
  return null
}

export function graph(c,w,h,a,focus='',trace=null) {
  const g=geometry(w,h,a)
  const {x,y,l,r,t,b,compact,handles,labelX,labelY,gapY}=g
  const z=outcome(a)
  const selected=amounts(a)
  const changed=!!(a.d||a.s)
  const py=y(a.p),ey=y(z.eqP),ex=x(z.eqQ)
  const inactive=z.status==='slack'
  const fs=compact?14:15
  const refs=readings(a,z,trace)
  const quantities=arrange(refs?.[1]||[[z.eqQ,'eq'],[selected.qd,'qd'],[selected.qs,'qs']],x,l-15,r-13)
  const prices=arrange(refs?.[0]||[[a.p,'p'],[z.eqP,'eq']],y,19,b-10,true)
  if(refs)for(const [j,items] of [prices,quantities].entries())
    for(const item of items)item.target=refs[j].find(([n])=>n===item.v)[2]
  c.save()
  c.fillStyle='#fff';c.fillRect(0,0,w,h)
  c.lineCap='round';c.lineJoin='round'
  for(const price of [2,4,6,8,10,12,14]){
    const yy=y(price)
    line(c,[[l,yy],[r,yy]],'#e4ebef',1)
    if(fits(prices,yy,fs)&&yy>24)text(c,price,l-10,yy,fs,old,540,'right')
  }
  for(const q of [20,40,60,80,100,120]){
    const xx=x(q)
    line(c,[[xx,y(14)],[xx,b]],'#e9eff1',1)
    if(fits(quantities,xx,String(q).length*9))
      text(c,q,xx,b+19,fs,old,520,'center')
  }
  text(c,'P',l-15,10,16,ink,780,'center')
  text(c,'Q',r+2,b+16,16,ink,780,'center')
  if(fits(quantities,l-16,9))text(c,'0',l-12,b+11,fs,old,540,'right')
  line(c,[[l,t-7],[l,b],[r+5,b]],ink,1.9)
  shape(c,[[l,t-11],[l-4,t-2],[l+4,t-2]],ink)
  shape(c,[[r+9,b],[r,b-4],[r,b+4]],ink)
  const curve=(key,current,grey)=>{
    const k=key==='d', n=current[key]
    const x1=k?Math.max(0,140+n-147):0
    const x2=k?Math.min(132,140+n):Math.min(132,147-20+n)
    const at=q=>k?(140+n-q)/10:(q+20-n)/10
    line(c,[[x(x1),y(at(x1))],[x(x2),y(at(x2))]],grey?old:color(key),
      grey?1.7:(focus===key||focus==='q'+key?4:3),grey?[5,5]:[])
  }
  if(a.d)curve('d',baseline,true)
  if(a.s)curve('s',baseline,true)
  for(const key of ['d','s']) curve(key,a,false)
  line(c,[[l,ey],[ex,ey],[ex,b]],ink,1.35,[4,4])
  const qa=x(selected.qd),qb=x(selected.qs)
  if(z.eqP!==a.p) {
    line(c,[[qa,py],[qa,b]],demand,focus==='qd'?2.7:1.5,[4,4])
    line(c,[[qb,py],[qb,b]],supply,focus==='qs'?2.7:1.5,[4,4])
  }
  line(c,[[l,py],[r,py]],violet,focus==='p'?2.8:2,inactive?[7,5]:[])
  g.showGap=!inactive&&z.gap>0&&(!refs||trace.k==='gap'||(['qd','qs'].includes(trace.k)&&trace.p===a.p))
  if(g.showGap){
    const left=Math.min(qa,qb),right=Math.max(qa,qb)
    line(c,[[left,py],[right,py]],'#e2cff8',9)
    line(c,[[left,py],[right,py]],violet,2)
    if(right-left>39){
      shape(c,[[left+7,py],[left+15,py-4],[left+15,py+4]],violet)
      shape(c,[[right-7,py],[right-15,py-4],[right-15,py+4]],violet)
    }
    const mid=(left+right)/2
    const ty=gapY
    const caption=(z.sign==='shortage'?tx('短缺','Shortage'):tx('過剩','Surplus'))+' '+z.gap
    const ww=Math.min(116,caption.length*9+21)
    box(c,mid-ww/2,ty-10,ww,20,6,'#f3eafd')
    text(c,caption,mid,ty,14,'#572997',750,'center',ww-3)
  }
  const ox=x(60),oy=y(8)
  if(changed)dot(c,ox,oy,6.5,'white',old,2)
  for(const [key,xx] of [['qd',qa],['qs',qb]]){
    const col=dotColor[key]
    if(focus===key)dot(c,xx,py,13,key==='qd'?'#06adaf40':'#f86c2540')
    dot(c,xx,py,5.6,inactive?'white':col,inactive?col:'white',2)
  }
  if(focus==='eq')dot(c,ex,ey,13,'#183b5540')
  dot(c,ex,ey,6.2,ink,'white',2)
  tag(c,changed?'E₁':'E',labelX,labelY,fs,ink)
  if(changed){
    const dx=ex>=ox?-1:1,dy=py>oy?-1:1
    const forbid=[[ex,ey],[qa,py],[qb,py],[labelX,labelY]]

    // A price line may pass through the original point. Place its label
    // beside that point without covering the line, E₁ or either endpoint.
    const choices=[[18,16],[18,-16],[0,24],[0,-24],[29,8],[29,-8],[-18,16],[-18,-16],
      [36,0],[-36,0],[16,29],[-16,29],[16,-29],[-16,-29],[37,24],[-37,24],[37,-24],[-37,-24]]
    const clear=([xx,yy])=>xx>l+11&&xx<r-11&&yy>11&&yy<b-9&&Math.abs(py-yy)>10&&
      (inactive||!z.gap||Math.abs(xx-ex)>70||Math.abs(yy-gapY)>19)&&
      Object.values(handles).every(([u,v])=>Math.abs(u-xx)>(compact?26:31)||Math.abs(v-yy)>20)&&
      forbid.every(([u,v])=>Math.abs(u-xx)>21||Math.abs(v-yy)>15)
    let free=choices.map(([u,v])=>[ox+dx*u,oy+dy*v]).find(clear)
    // With two opposite shifts, a small plot may require a longer leader.
    for(let dist=32;!free&&dist<=90;dist+=8){
      for(let n=0;n<16;n++){
        const pt=[ox+dx*dist*Math.sin(n*Math.PI/8),oy+dy*dist*Math.cos(n*Math.PI/8)]
        if(clear(pt)){free=pt;break}
      }
    }
    const [u,v]=free||[ox+dx*25,oy+dy*15]
    if(Math.hypot(ox-ex,oy-ey)<13||Math.hypot(ox-u,oy-v)>34)
      line(c,[[ox,oy],[u,v]],old,1.3)
    g.oldLabel=[u,v]
    tag(c,'E₀',u,v,fs,'#526979')
  }
  for(const [key,[xx,yy]] of Object.entries(handles)){
    const active=focus===key || focus==='q'+key
    const ww=compact?32:42
    box(c,xx-ww/2,yy-12,ww,24,9,color(key),'#fff',1.7)
    text(c,key.toUpperCase()+(a[key]?'₁':''),xx,yy,fs,'white',770,'center')
    if(active)box(c,xx-ww/2-2,yy-14,ww+4,28,11,'',color(key),1.7)
  }
  const grip=r-6
  box(c,grip-10,py-12,21,24,8,violet,'#fff',1.5)
  for(const s of [1,-1])line(c,[[grip-4,py+3*s],[grip,py+7*s],[grip+4,py+3*s]],'white',1.4)
  g.quantities=quantities;g.prices=prices
  ticks(c,quantities,b,false,compact,focus)
  ticks(c,prices,l,true,compact,focus)
  c.restore()
  return g
}
