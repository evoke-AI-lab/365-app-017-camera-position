import { line, dot, shape, text, box } from '../shared/art.js'
import { ink, violet, supply, demand, old, ticks, tag } from './chart.js'
import { arrange, fits } from './ticks.js'
import { allocation, arc, snap, rangeFor, clean } from './policy.js'
const blue='#245993', amber='#965715', red='#b02849'
const tone={a:blue,b:violet,pb:demand,ps:supply,q:violet,cs:demand,psGain:supply,
  gov:amber,rent:amber,total:'#155b72',loss:red}

export function axes(w,h){
  const compact=w<435,l=compact?39:46,r=w-(compact?14:21),t=compact?13:17,b=h-(compact?36:42)
  const x=q=>l+q*(r-l)/134, y=p=>b-p*(b-t)/17
  return {l,r,t,b,x,y,w,h,compact,q:u=>(u-l)*134/(r-l),p:v=>(b-v)*17/(b-t)}
}
function grid(c,g,pp,qq){
  const {x,y,l,r,t,b,w,h}=g
  const prices=arrange(pp,y,17,b-8,true)
  const quantities=arrange(qq,x,l-15,r-13)
  g.prices=prices;g.quantities=quantities
  c.fillStyle='white';c.fillRect(0,0,w,h)
  for(const n of [2,4,6,8,10,12,14,16]){
    const yy=y(n)
    line(c,[[l,yy],[r,yy]],'#e4ebef')
    if(yy>24&&fits(prices,yy,14))text(c,n,l-10,yy,14,old,540,'right')
  }
  for(const n of [20,40,60,80,100,120]){
    const xx=x(n)
    line(c,[[xx,t],[xx,b]],'#e9eff1')
    if(fits(quantities,xx,String(n).length*9))text(c,n,xx,b+19,14,old,540,'center')
  }
  return (focus)=>{
    line(c,[[l,t-6],[l,b],[r+4,b]],ink,1.9)
    shape(c,[[l,t-10],[l-4,t-1],[l+4,t-1]],ink)
    shape(c,[[r+9,b],[r-1,b-4],[r-1,b+4]],ink)
    text(c,'P',l-16,10,16,ink,780,'center')
    text(c,'Q',r+2,b+16,16,ink,780,'center')
    if(fits(quantities,l-16,9))text(c,'0',l-13,b+11,14,old,540,'right')
    ticks(c,quantities,b,false,g.compact,focus)
    ticks(c,prices,l,true,g.compact,focus)
  }
}
function project(c,g,q,p,col,focus=false){
  line(c,[[g.l,g.y(p)],[g.x(q),g.y(p)],[g.x(q),g.b]],col,focus?2.5:1.35,[4,4])
}
function point(c,g,q,p,col,focus=false){
  const x=g.x(q),y=g.y(p)
  if(focus)dot(c,x,y,12,col+'38')
  dot(c,x,y,focus?6.4:5.4,col,'white',1.9)
}
function badge(c,name,x,y,color,ww=30){
  box(c,x-ww/2,y-11,ww,22,8,color,'#fff',1.5)
  text(c,name,x,y,14,'white',740,'center',ww-3)
}
function arcChart(c,g,a,focus){
  const r=arc(a),{A,B}=r,{x,y,l,b}=g
  const curve=r.demand?demand:supply, base=r.demand?14+a.d/10:2-a.s/10
  const finish=grid(c,g,[[A.p,'a'],[B.p,'b']],[[A.q,'a'],[B.q,'b']])
  if(r.demand&&focus!=='effects'){
    const all=focus==='a'?A:B
    const trace=focus==='a'?B:A
    c.fillStyle=focus==='a'?'#3872a52b':'#7856bb2d'
    c.fillRect(l,y(all.p),x(all.q)-l,b-y(all.p))
    line(c,[[l,y(trace.p)],[x(trace.q),y(trace.p)],[x(trace.q),b]],tone[focus==='a'?'b':'a'],1.7,[4,3])
    if(x(all.q)-l>62&&b-y(all.p)>32)tag(c,'TR '+(focus==='a'?'A':'B'),(l+x(all.q))/2,(y(all.p)+b)/2,14,tone[focus==='a'?'a':'b'])
  }
  for(const [k,v] of [['a',A],['b',B]])project(c,g,v.q,v.p,tone[k],focus===k)
  const end=Math.min(130,(r.demand?base:16.5-base)*10)
  const at=q=>base+(r.demand?-1:1)*q/10
  line(c,[[x(0),y(base)],[x(end),y(at(end))]],curve,3)
  const tagQ=Math.max(8,end-6)
  const labelY=Math.max(12,Math.min(b-13,y(at(tagQ))+(r.demand?-12:11)))
  tag(c,r.demand?'D':'S',x(tagQ),labelY,15,curve)
  const labels=[]
  const same=A.p===B.p
  const left=A.q<B.q
  for(const [k,v] of [['a',A],['b',B]]){
    if(same&&k==='b')continue
    const dx=same?1:((k==='a')===left?-1:1)
    const xx=Math.min(g.r-16,Math.max(l+16,x(v.q)+dx*(same?24:19)))
    const yy=y(v.p)+(r.demand?dx:-dx)*13
    point(c,g,v.q,v.p,tone[k],focus===k)
    labels.push({x:xx,y:yy,k})
    badge(c,same?'A=B':k.toUpperCase(),xx,yy,tone[k],same?40:26)
  }
  finish(focus)
  return {...g,arc:r,labels}
}
function region(c,g,coords,fill,edge='',striped=false){
  const pts=coords.map(([q,p])=>[g.x(q),g.y(p)])
  shape(c,pts,fill,edge,1.2)
  if(!striped||!edge)return
  c.save();c.clip()
  for(let x=g.l-g.h;x<g.r;x+=7)line(c,[[x,g.b],[x+g.h,g.b-g.h]],edge+'85',1.4)
  c.restore()
}
function areas(c,g,r,focus,welfare){
  const marks=[]
  const stamp=(...params)=>marks.push(params)
  const {q,q0,mb,mc,pb,ps,mb0,mc0,p0}=r
  const {x,y}=g
  const subsidy=r.rate<0
  const cs=[[0,pb],[0,mb0],[q,mb],[q,pb]]
  const psGain=[[0,ps],[q,ps],[q,mc],[0,mc0]]
  const rect=[[0,pb],[q,pb],[q,r.quota?mc:ps],[0,r.quota?mc:ps]]
  const dwl=[[q,mb],[q0,p0],[q,mc]]
  const all=focus==='total'||focus==='loss'||focus===''
  const height=Math.abs(y(pb)-y(r.quota?mc:ps))
  const grouped=welfare&&all&&!subsidy
  if(welfare&&subsidy&&all){
    region(c,g,[[0,mb0],[q0,p0],[0,mc0]],'#c2e7dc')
    if(x(q0)-g.l>60)stamp('TSS₀',x(q0*.27),y(p0),14,'#075f4d')
  }
  if(grouped||focus==='cs'){
    region(c,g,cs,focus==='cs'?'#71d4c6':'#b6ebe2',focus==='cs'?demand:'')
    if(y(pb)-y(mb0)>28&&x(q)-g.l>44)stamp('CS',x(q*.25),y(pb+.34*(mb0-pb)),14,demand)
  }
  if(grouped||focus==='psGain'){
    region(c,g,psGain,focus==='psGain'?'#f7ae72':'#ffd6af',focus==='psGain'?supply:'')
    if(y(mc0)-y(ps)>28&&x(q)-g.l>44)stamp('PS',x(q*.25),y(ps-.34*(ps-mc0)),14,supply)
  }
  if((r.wedge||r.quota)&&(!welfare||(r.wedge&&(grouped||focus==='gov'))||(r.quota&&(grouped||focus==='rent')))&&height>.1){
    if(r.quota&&grouped){
      region(c,g,rect,'#ffbe75','#be7020',true)
    }else{
      const strong=focus==='gov'||focus==='rent'
      if((focus==='pb'||focus==='ps')&&r.wedge){
        const part=focus==='pb'?pb:ps
        region(c,g,[[0,part],[q,part],[q,p0],[0,p0]],focus==='pb'?'#8cd6ce':'#ffb579',tone[focus])
      }else region(c,g,rect,strong?'#f4c36f':'#fee6aa',amber,subsidy||r.quota)
    }
    const single=r.wedge&&(focus==='pb'||focus==='ps')
    const price=focus==='pb'?pb:ps,mid=single?(price+p0)/2:(pb+(r.quota?mc:ps))/2
    const size=single?Math.abs(y(price)-y(p0)):height
    if(!(r.quota&&grouped)&&size>=22&&x(q)-g.l>48)
      stamp(r.quota?'R':focus==='pb'?'B':focus==='ps'?'S':'G',x(q*.34),y(mid),14,amber)
  }
  if(welfare&&r.loss&&all){
    region(c,g,dwl,focus==='loss'?'#ed7798':'#ffb7c8',red,true)
    if(Math.abs(x(q)-x(q0))>11){
      const xx=Math.min(g.r-23,x(Math.max(q,q0))+57), yy=y(p0)+(r.rate<0?-6:6)
      line(c,[[x(q*.7+q0*.3),y(p0)],[x(Math.max(q,q0))+7,yy],[xx-11,yy]],red,1.4)
      stamp('DWL',Math.min(g.r-20,xx),yy,14,red)
    }
  }
  return marks
}
function policyChart(c,g,a,focus){
  const r=allocation(a),{x,y,l,b,t}=g
  const {q,q0,p0,pb,ps,mc,mb,mb0,mc0}=r,welfare=a.mode==='welfare'
  const pp=[[pb,'pb'],[r.quota?mc:ps,'ps'],[p0,'eq']]
  if(r.limit&&!r.binding)pp.unshift([a.p,'p'])
  const qq=[[q,'q'],[q0,'eq']]
  if(r.quota)qq.push([a.cap,'cap'])
  const finish=grid(c,g,pp,qq)
  const before=focus.endsWith('0')
  const noPolicy={...r,q:q0,pb:p0,ps:p0,mb:p0,mc:p0,rate:0,loss:0}
  const marks=focus==='difference'?[]:areas(c,g,before?noPolicy:r,before?focus.slice(0,-1):focus,welfare)
  // Clip long curves to the first quadrant and visible range.
  const curve=(P,gradient,col,offset=0,dash=[],end=130)=>{
    const y0=P+offset
    const q1=Math.max(0,(gradient>0?-y0:16.8-y0)/gradient)
    const q2=Math.min(end,(gradient>0?16.8-y0:-y0)/gradient)
    if(q1>q2)return
    line(c,[[x(q1),y(y0+gradient*q1)],[x(q2),y(y0+gradient*q2)]],col,dash.length?2.1:2.7,dash)
  }
  curve(mb0,-1/r.b,demand)
  curve(mc0,1/r.c,supply,0,r.quota?[5,5]:[])
  if(r.wedge&&r.rate)curve(mc0,1/r.c,violet,r.rate,[6,4])
  if(r.quota){
    curve(mc0,1/r.c,supply,0,[],a.cap)
    line(c,[[x(a.cap),y(mc0+a.cap/r.c)],[x(a.cap),y(16.5)]],violet,3)
    tag(c,'Sq',x(a.cap)+17,y(15.2),14,violet)
  }
  // Keep curve names clear of the equilibrium label, welfare annotations
  // and each other. Move a name along its actual curve, never across axes.
  const occupied=marks.map(([name,u,v])=>[u,v,name.length*9+5,17])
  occupied.push([x(q0),y(p0),15,15],[x(q),y(pb),15,15],[x(q),y(r.quota?mc:ps),15,15])
  occupied.push([x(q0)+(q<q0?14:-15),y(p0)+(r.rate<0?14:-14),21,17])
  if(r.quota)occupied.push([x(a.cap)+17,y(15.2),24,18])
  if(r.limit)occupied.push([g.r-8,y(a.p),25,25])
  else occupied.push([r.quota?x(a.cap):x(q),b-13,32,25])
  const labelCurve=(slope,intercept,name,qx,dy,color)=>{
    const start=Math.min(qx,(slope>0?15.8-intercept:1.2-intercept)/slope)
    const width=10*name.length+5
    let best,penalty=1e6
    for(const shift of [0,7,-7,-14,-21,-28,-35,-42,-49,-56]){
      const u=start+shift
      if(u<6||u>130)continue
      const value=intercept+u*slope
      if(value<0||value>16.8)continue
      const xx=Math.min(g.r-width/2,x(u))
      for(const off of [dy,-dy,1.75*dy,-1.75*dy]){
        const yy=y(value)+off
        if(yy<t||yy>b-9)continue
        const clashes=occupied.filter(([u,v,w,h])=>Math.abs(xx-u)<(width+w)/2+2&&Math.abs(yy-v)<(16+h)/2+1)
        const cost=clashes.length*1000+Math.abs(shift)+Math.abs(off-dy)*.4
        if(cost<penalty){penalty=cost;best=[xx,yy]}
      }
    }
    if(!best)return
    occupied.push([...best,width,16])
    marks.push([name,...best,14,color])
  }
  labelCurve(-1/r.b,mb0,welfare&&!g.compact?'D=MB':'D',119,-11,demand)
  labelCurve(1/r.c,mc0,welfare&&!g.compact?'S=MC':'S',118,r.rate>0?10:-10,supply)
  if(r.wedge&&r.rate&&!welfare)labelCurve(1/r.c,mc0+r.rate,r.rate>0?'S+t':'S−s',108,r.rate>0?-10:11,violet)

  project(c,g,q0,p0,ink)
  if(r.limit)line(c,[[l,y(a.p)],[g.r,y(a.p)]],violet,2,r.binding?[]:[5,4])
  project(c,g,q,pb,demand,focus==='pb')
  if(ps!==pb||r.quota)project(c,g,q,r.quota?mc:ps,supply,focus==='ps')
  if(r.quota||r.wedge)line(c,[[x(q),y(mb)],[x(q),y(mc)]],violet,3.6)
  if(r.limit&&r.binding)line(c,[[x(q),y(mb)],[x(q),y(mc)]],violet,2,[4,4])
  if(focus==='q')line(c,[[x(q),y(Math.max(mb,mc))],[x(q),b]],violet,2.6,[4,3])
  if(q!==q0){
    point(c,g,q0,p0,ink)
    tag(c,'E₀',x(q0)+(q<q0?14:-15),y(p0)+(r.rate<0?14:-14),14,ink)
  }else tag(c,'E',x(q)+13,y(p0)-14,14,ink)
  if(ps!==pb||r.quota)point(c,g,q,r.quota?mc:ps,supply,focus==='ps')
  point(c,g,q,pb,demand,focus==='pb')
  for(const mark of marks)tag(c,...mark)
  const knob=r.quota?x(a.cap):x(q)
  if(r.limit){
    badge(c,'↕',g.r-8,y(a.p),violet,22)
  }else{
    const u=Math.max(l+14,Math.min(g.r-12,knob))
    line(c,[[knob,b-6],[knob,b]],violet,2)
    badge(c,'↔',u,b-13,violet,28)
  }
  finish(focus)
  return {...g,law:r,knob,marks}
}
export function extraGraph(c,w,h,a,focus=''){
  c.save()
  const g=axes(w,h)
  const result=a.mode==='elasticity'?arcChart(c,g,a,focus):policyChart(c,g,a,focus)
  c.restore()
  return result
}
export function pick(g,u,v,focus){
  if(g.arc){
    const dist=pt=>Math.hypot(u-g.x(pt.q),v-g.y(pt.p))
    if(!g.arc.valid)return focus==='a'?'a':'b'
    const key=dist(g.arc.A)<dist(g.arc.B)?'a':'b'
    if(Math.min(dist(g.arc.A),dist(g.arc.B))<8)return key
    const hit=g.labels.find(t=>Math.abs(t.x-u)<14&&Math.abs(t.y-v)<12)
    return hit?.k||key
  }
  const r=g.law
  const h=Math.abs(g.knob-u)
  if(r.limit)return 'price'
  if(h<22&&g.b-v<32)return 'move'
  if(r.quota)return 'move'
  if(h<20&&Math.abs(v-g.y(r.pb))<14)return 'pb'
  if(h<20&&Math.abs(v-g.y(r.ps))<14)return 'ps'
  return 'move'
}
export function adjust(g,a,drag,u,v){
  const k=drag.key
  const r=g.law
  if(g.arc){
    const raw=g.p(v),next=Math.abs(raw-Math.round(raw))<.14?Math.round(raw):raw
    return {...a,[k==='a'?'first':'second']:snap(rangeFor('ceiling'),next)}
  }
  const range=rangeFor(r.law)
  const val=r.limit?g.p(v):r.quota?g.q(u):
    k==='pb'?(g.p(v)-r.p0)*(r.b+r.c)/r.c*(r.law==='tax'?1:-1):
    k==='ps'?(r.p0-g.p(v))*(r.b+r.c)/r.b*(r.law==='tax'?1:-1):
    (r.q0-g.q(u))*(1/r.b+1/r.c)*(r.law==='tax'?1:-1)
  return {...a,[range.key]:snap(range,clean(val))}
}
