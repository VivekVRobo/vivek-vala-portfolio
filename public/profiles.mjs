// All presets use local metres in the fixture plane. The same parameterized
// curves drive the motion, 3D cutouts, deposits and the selector previews.
export const profiles={
  weld:[['straight','Straight'],['bias','Diagonal'],['twin','Twin seams']],
  solder:[['row','Single row'],['stagger','Offset'],['dual','Two rows']],
  laser:[['slot','Slot'],['round','Round'],['window','Window']],
  seal:[['window','Window'],['round','Round'],['slot','Slot']]
}
export function partFor(job,id){
  const list=profiles[job]
  return list?.find(([key])=>key===id)?.[0]??list?.[0]?.[0]
}
export function terminals(id,n){
  const half=n/2
  return Array.from({length:n},(_,i)=>{
    if(id==='dual'){
      const j=i<half?i:n-i-1
      return [(j-(half-1)/2)*.022,i<half?.012:.032]
    }
    return [(i-(n-1)/2)*.016,id==='stagger'?(.012+(i%2)*.016):.014]
  })
}
export function seams(id,mm){
  const a=id==='bias'?Math.atan(.2):0
  const dx=mm/1000*Math.cos(a),dz=mm/1000*Math.sin(a)
  return (id==='twin'?[-.023,.023]:[0]).map((z,i)=>({
    z,angle:a,
    at(t){
      const k=i?.5-t:t-.5
      return [k*dx,z+k*dz]
    }
  }))
}
// Rounded rectangles include slots and circles as limiting cases. Distance
// along the perimeter is the parameter, including through all four bends.
export function contour(id,inset=0){
  const [w,h,r]=id==='round'?[.046,.046,.046]:id==='window'?[.069,.042,.015]:[.074,.038,.038]
  const x=w-r,z=h-r,R=r-inset
  const parts=[]
  function line(a,b,c,d){
    const length=Math.hypot(c-a,d-b)
    if(length>1e-10)parts.push({length,at:f=>[a+f*(c-a),b+f*(d-b)]})
  }
  function bend(a,b,q){
    parts.push({length:R*Math.PI/2,at:f=>{
      const theta=(q+f)*Math.PI/2
      return [a+R*Math.cos(theta),b+R*Math.sin(theta)]
    }})
  }
  line(-x,-z-R,x,-z-R);bend(x,-z,-1)
  line(x+R,-z,x+R,z);bend(x,z,0)
  line(x,z+R,-x,z+R);bend(-x,z,1)
  line(-x-R,z,-x-R,-z);bend(-x,-z,2)
  const length=parts.reduce((s,p)=>s+p.length,0)
  const at=t=>{
    let d=t*length
    for(const p of parts){
      if(d<=p.length)return p.at(d/p.length)
      d-=p.length
    }
    return parts[0].at(0)
  }
  return {length,at,halfWidth:w-inset,halfDepth:h-inset}
}
