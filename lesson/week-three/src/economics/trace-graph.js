import { line, dot, shape } from '../shared/art.js'
import { ink, violet, supply, demand, tag } from './chart.js'
import { amounts, outcome } from './model.js'
import { measures, effects, measured } from './evidence.js'

const gain='#006955',loss='#aa2646',gold='#9b5911',blue='#245993'
const qty=(g,q,p)=>[g.x(q),g.y(p)]
export function picture(a,s,focus){
  if(!s)return a.mode==='welfare'?a.measure:focus
  const {k,r,before}=s
  if(s.kind==='arc'){
    if(!['a','b','trA','trB'].includes(k))return 'effects'
    return ['a','qtyA','trA'].includes(k)?'a':['b','qtyB','trB'].includes(k)?'b':focus
  }
  if(s.kind==='welfare'){
    if(before||k==='baseline')return before?s.key:'total0'
    if(k==='delta')return 'difference'
    if(measures.includes(k))return k
    return ({rent:'rent',efficiency:'loss',pb:'cs',ps:'psGain',overlap:'gov',q:'total'})[k]||a.measure
  }
  if(s.kind==='policy'){
    if(before||k==='baseline')return 'gov0'
    return ({buyer:'pb',seller:'ps',allocation:'difference',wedge:'gov',supply:'q',mc:'rent',cap:'q'})[k]||k
  }
  return ({curveD:'d',curveS:'s',shiftD:'d',shiftS:'s'})[k]||focus
}

// Decorations have their own hit geometry. Nothing here writes to a project.
// All coordinates are transformed by the same axes as the underlying figure.
export function highlight(c,g,a,s){
  if(!s)return
  const {x,y,l,b}=g,{k,r,p,z}=s
  const spot=(q,p)=>qty(g,q,p)
  g.traces=[]
  c.save()
  c.lineCap='round';c.lineJoin='round'
  const ring=(q,p,col,key,radius=9)=>{
    const [xx,yy]=spot(q,p)
    dot(c,xx,yy,radius,'','#fff',4.8)
    dot(c,xx,yy,radius,'',col,2.5)
    g.traces.push({key,from:[xx,yy]})
  }
  const projection=(q,p,col,key)=>{
    line(c,[[l,y(p)],[x(q),y(p)],[x(q),b]],col,2.2,[3,4])
    ring(q,p,col,key)
  }
  function stem(from,to,col,key,arrow=true,dashed=false){
    const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy)
    if(len<1)return
    g.traces.push({key,from,to})
    const nx=dx/len,ny=dy/len
    const point=(d,f=0)=>[from[0]+d*nx-f*ny,from[1]+d*ny+f*nx]
    const inset=Math.min(len/6,5)
    line(c,[point(inset),point(len-inset)],'#fff',5.8)
    line(c,[point(inset),point(len-inset)],col,3.2,dashed?[5,3]:[])
    if(!arrow||len<8)return
    const at=len>47?len*.64:len*.53
    const head=Math.min(9,len*.35)
    shape(c,[point(at+head*.38),point(at-head*.77,-head*.64),point(at-head*.77,head*.64)],col,'white',.8)
  }
  function band(q1,p1,q2,p2,col,sign=''){
    const xx=x(Math.min(q1,q2)),yy=y(Math.max(p1,p2))
    const w=Math.abs(x(q1)-x(q2)),h=Math.abs(y(p1)-y(p2))
    if(w<.02||h<.02)return
    c.fillStyle=col+'42';c.fillRect(xx,yy,w,h)
    c.strokeStyle=col;c.lineWidth=2;c.strokeRect(xx,yy,w,h)
    if(sign&&w>13&&h>13)tag(c,sign,xx+w/2,yy+h/2,15,col)
  }
  if(s.kind==='market'){
    const eq=spot(z.eqQ,z.eqP),unregulated=k.startsWith('old')
    const {qd,qs}=s
    if(k==='qd'||k==='qs')projection(k==='qd'?qd:qs,p,k==='qd'?demand:supply,s.key)
    else if(k==='gap'||k==='oldGap'||k==='quote'){
      line(c,[[l,y(p)],[x(Math.max(qd,qs)),y(p)]],violet,1.7,[3,4])
      const a=spot(qd,p),d=spot(qs,p)
      line(c,[a,d],'#ffc839a0',12)
      stem(a,d,violet,k,false)
      for(const [q,col] of [[qd,demand],[qs,supply]]){
        line(c,[[x(q),y(p)],[x(q),b]],col,2,[4,4])
        ring(q,p,col,k)
      }
    }else if(k==='trade'){
      const q=z.trade
      stem(spot(0,p),spot(q,p),gain,k,false)
      projection(q,p,gain,k)
    }else if(k==='curveD'||k==='curveS'){
      const key=k==='curveD'?'qd':'qs'
      const tone=key==='qd'?demand:supply
      for(const v of g.rowPrices||[])ring(amounts(a,v)[key],v,tone,key+'@'+v,6)
    }else if(['price','limit','pressure','oldPressure'].includes(k)){
      const low=8
      line(c,[spot(0,p),spot(Math.max(qd,qs),p)],violet,2,[4,4])
      line(c,[spot(0,z.eqP),eq],ink,2,[4,4])
      stem(spot(low,p),spot(low,z.eqP),violet,k,true,k==='limit'||(z.status==='binding'&&!unregulated))
      if(z.status==='binding'&&!unregulated)line(c,[[x(low)-9,y(p)],[x(low)+9,y(p)]],loss,4)
      ring(z.eqQ,z.eqP,ink,'eq')
    }else if(k==='eq'||k==='newEq'){
      if(k==='newEq'){
        ring(60,8,ink,'newEq')
        line(c,[spot(60,8),spot(z.eqQ,8),eq],ink,2,[3,3])
      }
      projection(z.eqQ,z.eqP,ink,'eq')
    }else if(['shiftD','shiftS','shifts'].includes(k)){
      line(c,[spot(0,8),spot(60+Math.max(0,a.d,a.s),8)],violet,1.8,[4,4])
      line(c,[spot(60,0),spot(60,8)],ink,1.7,[4,4])
      for(const j of ['d','s']){
        if(!a[j]||!(k==='shifts'||k==='shift'+j.toUpperCase()))continue
        const key='shift'+j.toUpperCase(),col=j==='d'?demand:supply
        // Hold price fixed and compare the original and shifted schedules.
        for(const px of [8,j==='d'?5.5:10.5]){
          const q=amounts(a,px)['q'+j]
          stem(spot(q-a[j],px),spot(q,px),col,key)
          if(px===8){
            line(c,[spot(q,0),spot(q,8)],col,1.8,[4,4])
            ring(60,8,ink,'newEq',7);ring(q,8,col,key,7)
          }
        }
      }
    }else{
      const across=k.endsWith('D')?qd:k.endsWith('S')?qs:Math.max(qd,qs)
      line(c,[spot(0,p),spot(across,p)],violet,1.9,[3,4])
      for(const [field,q,col] of [['D',qd,demand],['S',qs,supply]]){
        if(k.endsWith('D')&&field==='S'||k.endsWith('S')&&field==='D')continue
        const target=(unregulated?'oldMove':'move')+field
        stem(spot(q,p),eq,col,target)
        ring(q,p,col,target,g.compact?5.5:7)
        line(c,[spot(q,p),spot(q,0)],col,1.8,[3,4])
      }
      ring(z.eqQ,z.eqP,ink,'eq',g.compact?6:8)
    }
  }else if(s.kind==='arc'){
    const {A,B}=r
    const point=k==='a'||k==='trA'||k==='qtyA'?A:k==='b'||k==='trB'||k==='qtyB'?B:null
    if(point){
      if(r.demand&&!k.startsWith('qty'))band(0,0,point.q,point.p,point===A?blue:violet)
      projection(point.q,point.p,point===A?blue:violet,point===A?'a':'b')
    }else if(['priceEffect','quantityEffect','revenue'].includes(k)&&r.demand){
      const {sold,price,priceEffect,quantityEffect}=effects(r)
      band(0,0,sold,price,'#7493a2')
      const effect=(v,q1,p1,q2,p2)=>{
        const sign=v>0?'+':'−',token=sign+Math.abs(v)
        const wide=Math.abs(x(q1)-x(q2))>token.length*10+8
        band(q1,p1,q2,p2,v>0?gain:loss,wide?token:sign)
      }
      if(k!=='quantityEffect')effect(priceEffect,0,A.p,sold,B.p)
      if(k!=='priceEffect')effect(quantityEffect,A.q,0,B.q,price)
      ring(A.q,A.p,blue,'a');ring(B.q,B.p,violet,'b')
    }else{
      const start=spot(A.q,A.p),end=spot(B.q,B.p)
      if(k==='arc')stem(start,end,r.demand?demand:supply,'arc')
      if(k!=='qtyRate')stem(spot(7,A.p),spot(7,B.p),violet,'priceRate')
      if(k!=='priceRate')stem(spot(A.q,1.5),spot(B.q,1.5),blue,'qtyRate')
      ring(A.q,A.p,blue,'a');ring(B.q,B.p,violet,'b')
    }
  }else{
    const {q,q0,pb,ps,mb,mc,p0,mb0,mc0}=r
    if(s.before||k==='baseline'){
      projection(q0,p0,ink,'baseline')
    }else if(s.kind==='welfare'&&k==='delta'){
      const m=a.measure
      if(m==='cs'||m==='psGain'){
        // The two non-overlapping pieces show gains and losses independently.
        const isC=m==='cs',y0=isC?mb0:mc0,end=isC?mb:mc,amount=isC?pb:ps
        const polygons=[[[0,p0],[0,y0],[q0,p0]],[[0,amount],[0,y0],[q,end],[q,amount]]]
        const poly=points=>{
          c.moveTo(...spot(...points[0]))
          for(const pt of points.slice(1))c.lineTo(...spot(...pt))
          c.closePath()
        }
        for(let j=0;j<2;j++){
          c.save();c.beginPath();poly(polygons[j]);c.clip()
          c.beginPath();poly(polygons[0]);poly(polygons[1])
          c.fillStyle=j?'#19806597':'#c7375d96';c.fill('evenodd')
          c.restore()
        }
        line(c,[spot(0,p0),spot(q0,p0)],ink,2,[4,3])
        line(c,[spot(0,amount),spot(q,amount)],isC?demand:supply,2.6)
      }else if(m==='gov')band(0,pb,q,ps,r.rate>0?gain:loss)
      else if(r.loss)shape(c,[spot(q,mb),spot(q0,p0),spot(q,mc)],m==='total'?'#ef8b9b':'#eaa4bc',loss,1.8)
      ring(q0,p0,ink,'baseline');ring(q,pb,demand,'pb')
    }else if(['pb','ps','buyer','seller'].includes(k)){
      const buyer=k==='pb'||k==='buyer',price=buyer?pb:ps,col=buyer?demand:supply
      if(r.wedge)stem(spot(q,p0),spot(q,price),col,k)
      projection(q,price,col,k)
    }else if(k==='allocation'){
      if(r.rate){
        band(0,pb,q,p0,demand)
        band(0,ps,q,p0,supply)
        line(c,[spot(0,p0),spot(q,p0)],ink,2,[3,3])
      }
      ring(q,pb,demand,'buyer');ring(q,ps,supply,'seller')
    }else if(k==='wedge'||k==='supply'){
      if(r.rate){
        const anchor=.6*q
        const val=mc0+anchor/r.c
        if(k==='supply')stem(spot(anchor,val),spot(anchor,val+r.rate),violet,k)
        stem(spot(q,ps),spot(q,pb),violet,k)
      }
      ring(q,pb,demand,'pb');ring(q,ps,supply,'ps')
    }else if(k==='rent'||k==='mc'){
      stem(spot(q,mc),spot(q,pb),gold,'rent')
      ring(q,mc,supply,'mc',8);ring(q,pb,demand,'pb',8)
    }else if(k==='limit'){
      line(c,[spot(0,a.p),spot(128,a.p)],violet,3,r.binding?[]:[5,4])
      ring(q,pb,ink,'q')
    }else if(['q','qChange','cap','outcome'].includes(k)){
      line(c,[spot(q,Math.max(pb,ps,mb,mc)),spot(q,0)],violet,2.2,[4,4])
      stem(spot(q0,2),spot(q,2),violet,'qChange')
      if(r.quota&&k==='cap')line(c,[spot(a.cap,mc0+a.cap/r.c),spot(a.cap,16.5)],violet,4)
      ring(q0,p0,ink,'baseline');ring(q,pb,demand,'pb')
    }else if(k==='efficiency'||k==='loss'){
      stem(spot(q,mc),spot(q,mb),loss,'efficiency',false)
      ring(q0,p0,ink,'baseline');ring(q,mb,demand,'efficiency',7);ring(q,mc,supply,'efficiency',7)
    }else if(k==='gov'||k==='overlap'){
      if(r.wedge&&r.rate)band(0,pb,q,ps,gold)
      else ring(q,pb,ink,'q')
    }else{
      projection(q,k==='psGain'?ps:pb,k==='cs'?demand:k==='psGain'?supply:ink,k)
    }
  }
  c.restore()
}


function distance(x,y,{from,to}){
  const [a,b]=from
  if(!to)return Math.hypot(x-a,y-b)
  const dx=to[0]-a,dy=to[1]-b
  const f=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
  return Math.hypot(x-a-f*dx,y-b-f*dy)
}
export function traceHit(g,a,u,v,current=''){
  const {x,y,l,b}=g,q=g.q(u),p=g.p(v)
  const qLabel=g.quantities?.find(t=>Math.abs(t.at-u)<t.length/2+2&&Math.abs(v-b-19)<13)
  const pLabel=g.prices?.find(t=>Math.abs(t.at-v)<11&&u<l-3)
  const mark=qLabel||pLabel
  if(mark){
    if(mark.target)return mark.target
    if(g.arc)return mark.key
    if(!g.law)return mark.key==='p'?a.mode==='market'?'price':'limit':mark.key
    if(mark.key==='p'||(g.law.limit&&!g.law.q&&['pb','ps'].includes(mark.key)))return 'limit'
    if(mark.key==='eq')return 'baseline'
    if(g.law.quota&&mark.key==='ps')return 'mc'
    return mark.key
  }
  if(g.arc){
    const {A,B,demand,valid}=g.arc
    const da=Math.hypot(x(A.q)-u,y(A.p)-v),db=Math.hypot(x(B.q)-u,y(B.p)-v)
    if(Math.min(da,db)<9)return !valid?'arc':da<db?'a':'b'
    const badge=g.labels.find(t=>Math.abs(t.x-u)<15&&Math.abs(t.y-v)<12)
    if(badge)return valid?badge.k:'arc'
    const trace=g.traces?.find(t=>t.to&&distance(u,v,t)<6)
    if(trace)return trace.key
    if(distance(u,v,{from:qty(g,A.q,A.p),to:qty(g,B.q,B.p)})<7)return 'arc'
    if(demand&&p>0&&q>0){
      const isA=q<A.q&&p<A.p,isB=q<B.q&&p<B.p
      if(['revenue','priceEffect','quantityEffect'].includes(current)){
        if(isA!==isB)return q<Math.min(A.q,B.q)?'priceEffect':'quantityEffect'
        if(isA)return 'revenue'
      }
      if(isA&&isB)return current==='trB'?'trA':current==='trA'?'trB':current==='a'?'trA':'trB'
      if(isA||isB)return isA?'trA':'trB'
    }
    if(Math.abs(v-y(A.p))<6||Math.abs(v-y(B.p))<6)return 'priceRate'
    if(Math.abs(u-x(A.q))<6||Math.abs(u-x(B.q))<6)return 'qtyRate'
    return 'arc'
  }
  if(!g.law){
    const z=outcome(a),{qd,qs}=amounts(a)
    const changed=a.d||a.s
    const points=[['eq',z.eqQ,z.eqP],['qd',qd,a.p],['qs',qs,a.p]]
    if(changed)points.push(['newEq',60,8])
    const close=points.map(([key,n,m])=>({key,d:Math.hypot(x(n)-u,y(m)-v)})).sort((a,b)=>a.d-b.d)[0]
    // A whole dollar can be only 5 px on a small phone. Compare distances
    // in actual canvas pixels instead of letting the first 9 px disc win.
    if(close.d<2)return close.key
    const nearest=points=>points.map(t=>({...t,d:distance(u,v,t)})).sort((m,n)=>m.d-n.d)[0]
    const stroke=nearest(g.traces||[])
    if(stroke&&stroke.d<Math.min(5,close.d))return stroke.key
    const grip=Object.entries(g.handles).map(([key,from])=>({key,from})).filter(({from:[cx,cy]})=>
      Math.abs(u-cx)<(g.compact?16:21)&&Math.abs(v-cy)<12)
    if(grip.length){
      const k=nearest(grip).key
      return (a[k]?'shift':'curve')+k.toUpperCase()
    }
    if(Math.abs(g.labelX-u)<10&&Math.abs(g.labelY-v)<8)return 'eq'
    if(g.oldLabel&&distance(u,v,{from:g.oldLabel})<10)return 'newEq'
    const within=(n,a,b)=>n>Math.min(a,b)&&n<Math.max(a,b)
    const gap=within(q,qd,qs)
    const lines=[]
    const add=(key,n,h,m,j)=>lines.push({key,from:qty(g,n,h),to:qty(g,m,j)})
    if(gap&&z.gap&&g.showGap!==false)add('gap',qd,a.p,qs,a.p)
    if(gap&&z.status==='slack')add('quote',qd,a.p,qs,a.p)
    if(lines.length&&Math.abs(v-y(a.p))<1.2&&Math.abs(u-x(qd))>2&&Math.abs(u-x(qs))>2)return lines[0].key
    if(changed){
      const n=amounts(a,8)
      if(within(q,n.qd,n.qs))add('oldGap',n.qd,8,n.qs,8)
    }
    for(const k of ['d','s']){
      const curve=k.toUpperCase()
      const key=a.mode==='market'&&within(p,a.p,z.eqP)?'move'+curve:
        changed&&within(p,8,z.eqP)?'oldMove'+curve:(a[k]?'shift':'curve')+curve
      const py=q=>k==='d'?(140+a.d-q)/10:(q+20-a.s)/10
      add(key,0,py(0),134,py(134))
      if(a[k]){
        const delta=k==='d'?-a.d/10:a.s/10
        add('shift'+curve,0,py(0)+delta,134,py(134)+delta)
      }
    }
    add(a.mode==='market'?'price':'limit',0,a.p,134,a.p)
    add('eq',z.eqQ,z.eqP,z.eqQ,0)
    add('qd',qd,a.p,qd,0)
    add('qs',qs,a.p,qs,0)
    const segment=nearest(lines)
    if(g.showGap&&Math.abs(g.gapY-v)<9&&Math.abs(x(z.eqQ)-u)<39)return 'gap'
    if(segment.d<1.6)return segment.key
    if(close.d<7&&close.d<segment.d+2)return close.key
    if(segment.d<5.5)return segment.key
    if(close.d<9)return close.key
    return ''
  }
  const r=g.law,w=a.mode==='welfare'
  const {pb,ps,p0,q0,rate}=r
  const mb=r.mb0-q/r.b,mc=r.mc0+q/r.c
  const inside=q>=0&&q<=r.q
  const region=inside&&p>Math.min(pb,ps)&&p<Math.max(pb,ps)
  const before=current.endsWith('0')||current==='baseline'
  // A label is an explicit target, even if a price line happens to cross
  // its centre. The S inside the amber rectangle means seller incidence.
  const label=g.marks?.filter(([,xx,yy])=>Math.abs(yy-v)<9)
    .find(([name,xx])=>Math.abs(xx-u)<name.length*4+3)
  if(label){
    const [name,,,,col]=label
    const key=({DWL:'loss',R:'rent',CS:'cs',PS:'psGain',G:'gov','TSS₀':'total0',B:'buyer',
      S:col===supply?w?'psGain':r.quota?'mc':'ps':'seller',D:w?'cs':'pb',
      'S−s':'supply','S+t':'supply','D=MB':'cs','S=MC':'psGain'})[name]
    const repeat=region&&rate<0&&w&&['cs','psGain','gov'].includes(current)&&key===current
    if(key&&!repeat)return before&&measures.includes(key)?key+'0':key
  }
  const prevCS=q>=0&&q<=q0&&p>p0&&p<mb
  const prevPS=q>=0&&q<=q0&&p<p0&&p>mc
  const nowCS=inside&&p<mb&&p>pb,nowPS=inside&&p>mc&&p<ps
  if(w&&before){
    if(prevCS)return 'cs0'
    if(prevPS)return 'psGain0'
  }
  if(w&&current==='delta'&&((a.measure==='cs'&&prevCS!==nowCS)||
    (a.measure==='psGain'&&prevPS!==nowPS)||(a.measure==='gov'&&region)))return 'delta'
  if(w&&!before&&q>Math.min(r.q,q0)&&q<Math.max(r.q,q0)&&p>Math.min(mb,mc)&&p<Math.max(mb,mc)&&
    (!region||!['cs','gov','psGain'].includes(current)))return 'loss'
  const dotKeys=[['baseline',q0,p0],['pb',r.q,pb],[r.quota?'mc':'ps',r.q,r.quota?r.mc:ps]]
    .map(([key,n,m])=>({key,d:Math.hypot(x(n)-u,y(m)-v)})).sort((a,b)=>a.d-b.d)
  if(r.limit&&!r.q&&Math.abs(y(a.p)-v)<4.5)return 'limit'
  if(dotKeys[0].d<4.5)return dotKeys[0].key
  const stroke=g.traces?.find(t=>t.to&&distance(u,v,t)<3)
  if(stroke)return stroke.key
  if(r.quota&&Math.abs(u-x(a.cap))<5&&p>=mc)return 'cap'
  if(r.limit&&Math.abs(y(a.p)-v)<3)return 'limit'
  if(w){
    if(r.quota&&inside&&p>r.mc&&p<r.pb&&['total','loss','','rent'].includes(current))return 'rent'
    const choices=[]
    if(region)choices.push('gov')
    if(nowCS)choices.push('cs')
    if(nowPS)choices.push('psGain')
    if(choices.length)return choices[(choices.indexOf(current)+1)%choices.length]
    if(Math.abs(y(mb)-v)<5)return 'cs'
    if(Math.abs(y(mc)-v)<5)return 'psGain'
    if(Math.abs(u-x(r.q))<8)return 'q'
    return 'total'
  }
  if(inside&&r.quota&&p>r.mc&&p<r.pb)return 'rent'
  if(r.wedge&&region){
    if(Math.abs(u-x(r.q))<5)return 'wedge'
    if(current==='gov'||current==='allocation')return (p>p0)===(rate>0)?'buyer':'seller'
    return 'gov'
  }
  if(r.wedge&&rate&&Math.abs(y(mc+rate)-v)<6)return 'supply'
  if(Math.abs(y(mb)-v)<6)return 'pb'
  if(Math.abs(y(mc)-v)<6)return r.quota?'mc':'ps'
  if(Math.abs(u-x(r.q))<7)return 'q'
  return r.quota?'cap':'allocation'
}

