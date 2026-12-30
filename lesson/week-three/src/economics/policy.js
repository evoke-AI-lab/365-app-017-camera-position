// The reference schedules pivot around the same competitive equilibrium.
// No rounded display number is used in a subsequent calculation.
export const laws=['tax','subsidy','quota','ceiling','floor']
export const topics=['market','elasticity',...laws,'welfare']
export const comparisons=['equal','steepD','steepS']
export const isLimit=k=>k==='ceiling'||k==='floor'
export const isWedge=k=>k==='tax'||k==='subsidy'
export const advanced=k=>!isLimit(k)&&k!=='market'
export const clean=n=>Math.round(n*1e9)/1e9||0
export const concise=n=>String(Math.round((n+1e-10)*100)/100)
export const approximate=n=>Math.abs(n-Number(concise(n)))>1e-7
export const number=n=>(approximate(n)?'≈':'')+concise(n)
export function rangeFor(law){
  if(isLimit(law))return {key:'p',min:4,max:12,step:.05}
  if(law==='quota')return {key:'cap',min:1,max:100,step:.5}
  return {key:'unit',min:0,max:4,step:.2}
}
export function snap(r,n){
  return clean(Math.max(r.min,Math.min(r.max,Math.round(n/r.step)*r.step)))
}
export function arc(a){
  const demand=a.side==='d'
  function point(p){
    const q=demand?140+a.d-Math.round(p*20)/2:Math.round(p*20)/2-20+a.s
    return {p,q,tr:demand?clean(p*q):null}
  }
  const A=point(a.first),B=point(a.second)
  const dp=clean(B.p-A.p),dq=B.q-A.q
  const meanP=(Math.round(A.p*20)+Math.round(B.p*20))/40, meanQ=(A.q+B.q)/2
  const valid=dp!==0
  // Cross multiply integer twentieth-dollar and half-bun tick sums. A rounded
  // coefficient can equal 1.00 even when the arc is strictly elastic.
  const num=Math.abs(dq*2)*(Math.round(A.p*20)+Math.round(B.p*20))
  const den=Math.abs(Math.round(dp*20))*((A.q+B.q)*2)
  const e=valid?num/den:null
  const kind=!valid?'undefined':num>den?'elastic':num<den?'inelastic':'unitary'
  return {A,B,dp,dq,meanP,meanQ,e,kind,valid,demand,
    pctP:100*dp/meanP,pctQ:meanQ===0?null:100*dq/meanQ,
    deltaTR:demand?clean(B.tr-A.tr):null}
}
export function allocation(a){
  const {law,d,s}=a
  const wedge=isWedge(law),quota=law==='quota',limit=isLimit(law)
  const p0=(160+d-s)/20, q0=(120+d+s)/2
  // b and c are absolute changes in quantity per dollar, not elasticities.
  const b=wedge&&a.comparison==='steepS'?30:10
  const c=wedge&&a.comparison==='steepD'?30:10
  const mb0=p0+q0/b,mc0=p0-q0/c
  const rate=wedge&&a.unit?(law==='tax'?a.unit:-a.unit):0
  const legal=quota?a.cap:limit?a.p:a.unit
  const diff=limit?clean((law==='ceiling'?p0-a.p:a.p-p0)*10):quota?q0-a.cap:0
  const q=clean(q0-(wedge?rate*b*c/(b+c):Math.max(0,diff)))
  const mb=clean(p0+(q0-q)/b), mc=clean(p0+(q-q0)/c)
  const pb=limit&&diff>0?a.p:mb
  const ps=wedge?mc:pb
  const gov=clean(rate*q)
  const unitRent=quota?clean(pb-mc):0,rent=clean(unitRent*q)
  // Efficient allocation is assumed for price controls. A free licence
  // belongs to producers, so quota rent is already part of PS.
  const cs=q*q/(2*b)+(mb-pb)*q
  const psGain=q*q/(2*c)+(ps-mc)*q
  const benchmark=q0*q0*(1/b+1/c)/2, loss=clean(Math.abs(q-q0)*Math.abs(mb-mc)/2)
  const total=benchmark-loss
  const buyer=clean(Math.abs(pb-p0)), seller=clean(Math.abs(ps-p0))
  const binding=wedge?legal>0:diff>0
  return {law,wedge,quota,limit,p0,q0,b,c,mb0,mc0,mb,mc,pb,ps,q,
    legal,rate,gov,unitRent,rent,buyer,seller,buyerSum:clean(buyer*q),sellerSum:clean(seller*q),
    status:binding?'binding':(wedge||diff===0)?'edge':'slack',binding,loss,total,benchmark,
    cs,psGain,cs0:q0*q0/(2*b),ps0:q0*q0/(2*c)}
}
export function advancedExercise(mode,id) {
  const base={d:0,s:0}
  if(mode==='elasticity')return {...base,side:id?'s':'d',first:id?6:8,second:10}
  if(mode==='quota')return {...base,law:mode,cap:id?70:40}
  if(mode==='welfare')return {...base,law:id?'subsidy':'tax',unit:id?4:2,comparison:'equal'}
  return {...base,law:mode,unit:2,comparison:id?'steepD':'equal'}
}
export function advancedSolution(mode,sample){
  if(mode==='elasticity'){
    const r=arc(sample)
    return [Number(concise(r.e)),r.demand?r.B.tr:r.B.q]
  }
  const r=allocation(sample)
  if(mode==='quota')return [r.pb,r.rent]
  if(mode==='welfare')return [r.total,r.loss]
  return [r.pb,r.ps]
}
