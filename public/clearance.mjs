import {vec,add,sub,dot,cross} from './robot.mjs'
import {shells} from './assembly.mjs'
export {shells}
export const post={pos:vec(0,.55,.53),half:[.045,.55,.045]}
const world=[vec(1),vec(0,1),vec(0,0,1)]
function axes(s){
  if(s.basis)return [s.basis.x,s.basis.y,s.basis.z]
  if(!s.q)return world
  const {x,y,z,w}=s.q
  return [vec(1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)),
    vec(2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)),
    vec(2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y))]
}
function volume(s){
  const frame=axes(s),[a,b,c]=frame,[u,v,w]=s.half
  const extent=k=>Math.abs(a[k])*u+Math.abs(b[k])*v+Math.abs(c[k])*w
  return {...s,frame,extent:[extent('x'),extent('y'),extent('z')]}
}
function radius(s,n){
  return Math.abs(dot(n,s.frame[0]))*s.half[0]+Math.abs(dot(n,s.frame[1]))*s.half[1]+Math.abs(dot(n,s.frame[2]))*s.half[2]
}
// Oriented-box separating axis test, including the nine edge-cross-edge axes.
// A positive separation is a lower bound on surface clearance.
export function separation(a,b,cutoff=Infinity){
  const delta=sub(a.pos,b.pos)
  let best=-Infinity
  for(const set of [a.frame,b.frame])for(const n of set){
    best=Math.max(best,Math.abs(dot(delta,n))-radius(a,n)-radius(b,n))
    if(best>cutoff)return best
  }
  for(const x of a.frame)for(const y of b.frame){
    const n=cross(x,y),n2=dot(n,n)
    if(n2<1e-16)continue
    best=Math.max(best,(Math.abs(dot(delta,n))-radius(a,n)-radius(b,n))/Math.sqrt(n2))
    if(best>cutoff)return best
  }
  return best
}
export function pairGap(a,b){return separation(volume(a),volume(b))}
function hits(a,b,margin){
  if(Math.abs(a.pos.x-b.pos.x)>a.extent[0]+b.extent[0]+margin||
     Math.abs(a.pos.y-b.pos.y)>a.extent[1]+b.extent[1]+margin||
     Math.abs(a.pos.z-b.pos.z)>a.extent[2]+b.extent[2]+margin)return false
  return separation(a,b,margin)<=margin
}
export function checkPairs(links,margin=.001){
  const parts=links.map(volume)
  for(let i=0;i<parts.length;i++){
    const a=parts[i]
    for(let j=0;j<i;j++){
      const b=parts[j]
      if(a.id!==b.id&&hits(a,b,margin))return [a.name,b.name]
    }
  }
  return null
}
export function detect(R,arm,jaws,fixtures){
  const volumes=shells(arm,jaws)
  const self=checkPairs(volumes)
  if(self)return self
  const surroundings=fixtures.map(volume)
  for(const part of volumes){
    const a=volume(part)
    for(const b of surroundings){
      if(a.id===0&&b.name==='Floor')continue
      // The final iron tip alone may touch the selected copper land.
      // Reject penetration, off-target contact and other tools.
      if(a.tip&&b.land&&arm.tool.job==='solder'&&b.selected&&
          Math.hypot(arm.tcp.x-b.pos.x,arm.tcp.z-b.pos.z)<.0001&&
          arm.tcp.y>=b.pos.y+b.half[1]-1e-9)continue
      if(b.block&&a.id>=7){
        // Pad faces are solved by Rapier. Compare the upper slider to the
        // block at the same time, before advancing either one.
        const origin=b.currentJaws[a.id-7]
        const slider=volume({pos:add(origin,vec(a.id===7?-.002:.002,.0465,0)),half:[.006,.0165,.031]})
        if(hits(slider,b,0))return [a.name,b.name]
        continue
      }
      if(hits(a,b,.001))return [a.name,b.name]
    }
  }
  return null
}
export function guard(cell,arm,beltZ){
  const currentJaws=cell.pads.map(p=>p.translation())
  const fixtures=[
    {name:'Floor',pos:vec(0,-.04,0),half:[3,.04,3]},
    {name:'Pallet',pos:vec(-cell.x,.11,.32),half:[.19,.11,.19]},
    {name:'Conveyor',pos:vec(cell.x,.101,.16),half:[.17,.101,.68]},
    {name:'Carrier',pos:vec(cell.x,.211,beltZ),half:[.14,.009,.14]},
    ...cell.blocks.map((b,i)=>({name:'Block '+(i+1),pos:b.translation(),q:b.rotation(),block:true,currentJaws,half:[.04,.04,.04]}))
  ]
  if(cell.obstacle)fixtures.push({...post,name:'Test post'},{name:'Post foot',pos:vec(0,.014,.53),half:[.09,.014,.09]})
  const delta=sub(arm.tcp,cell.arm.tcp)
  return detect(cell.R,arm,currentJaws.map(p=>add(p,delta)),fixtures)
}
