// Minimise squared label displacement while keeping neighbouring labels apart.
// Subtract the required spacing, pool adjacent inversions, then add it back.
export function arrange(values,coord,lo,hi,vertical=false) {
  const items=values.filter(([v],i)=>values.findIndex(([x])=>x===v)===i)
    .map(([v,key])=>({v,key,axis:coord(v),length:vertical?21:Math.max(28,12+String(v).length*8)}))
    .sort((a,b)=>a.axis-b.axis)
  const groups=[]
  for(const [i,item] of items.entries()){
    const prev=items[i-1]
    item.offset=i?prev.offset+prev.length/2+item.length/2+3:0
    let sum=item.axis-item.offset,n=1
    while(groups.length&&groups.at(-1).value>sum/n){
      const prior=groups.pop()
      sum+=prior.sum;n+=prior.n
    }
    groups.push({value:sum/n,n,sum})
  }
  const last=items.at(-1)
  if(!last)return []
  const lower=lo+items[0].length/2,upper=hi-last.offset-last.length/2
  let i=0
  for(const {value,n} of groups){
    for(let j=0;j<n;j++){
      const item=items[i++]
      item.at=item.offset+Math.min(upper,Math.max(lower,value))
    }
  }
  return items
}
export const fits=(items,x,width)=>items.every(t=>Math.abs(t.at-x)>t.length/2+width/2+3)
