// Conservative proxy volumes. Test moving geometry before committing a
// 240 Hz command. The jaws' working faces are the intended block contacts.
import {vec,add,sub,mul,length} from './robot.mjs'
const identity={x:0,y:0,z:0,w:1}
export const post={pos:vec(0,.49,.53),half:[.045,.49,.045]}
export function shells(arm,jaws){
  const p=arm.points,t=arm.tcp
  const output=[]
  function capsule(id,name,a,b,r,trim=0){
    const d=mul(sub(b,a),trim/length(sub(b,a)))
    output.push({id,name,a:add(a,d),b:sub(b,d),r})
  }
  function box(id,name,pos,half){
    output.push({id,name,pos,half})
  }
  capsule(0,'Base',vec(0,.089,0),p[1],.088)
  capsule(1,'Shoulder',p[1],p[2],.088)
  capsule(2,'Upper arm',p[2],p[3],.065,.068)
  capsule(3,'Elbow',p[3],p[4],.081)
  capsule(4,'Forearm',p[4],p[5],.055,.061)
  capsule(5,'Wrist 1',p[5],p[6],.062)
  capsule(6,'Wrist 2',p[6],p[7],.056)
  capsule(7,'Wrist 3',p[7],p[8],.055,.012)
  capsule(8,'Tool mount',p[8],add(t,vec(0,.103,0)),.045)
  box(9,'Gripper',add(t,vec(0,.09,0)),[.088,.021,.035])
  jaws.forEach((pos,i)=>box(10+i,i?'Right jaw':'Left jaw',add(pos,vec(0,.021,0)),[.008,.051,.031]))
  return output
}
const axes=['x','y','z']
function volume(R,s){
  if(s.half){
    s.shape=new R.Cuboid(...s.half)
    s.q=s.q||identity
    s.extent=s.rotated?Array(3).fill(Math.hypot(...s.half)):s.half
  }else{
    const d=sub(s.b,s.a),l=length(d)
    s.pos=mul(add(s.a,s.b),.5)
    s.extent=axes.map(k=>Math.abs(d[k])/2+s.r)
    const n=Math.hypot(d.x,d.z,l+d.y)
    s.q=n<1e-10?{x:1,y:0,z:0,w:0}:{x:d.z/n,y:0,z:-d.x/n,w:(l+d.y)/n}
    s.shape=new R.Capsule(l/2,s.r)
  }
  return s
}
function hits(a,b){
  for(let i=0;i<3;i++)if(Math.abs(a.pos[axes[i]]-b.pos[axes[i]])>a.extent[i]+b.extent[i])return false
  return a.shape.intersectsShape(a.pos,a.q,b.shape,b.pos,b.q)
}
export function detect(R,arm,jaws,fixtures){
  const links=shells(arm,jaws).map(s=>volume(R,s))
  const world=fixtures.map(o=>volume(R,{...o}))
  for(let i=0;i<links.length;i++){
    const a=links[i]
    for(const b of world){
      if(b.name==='Mounting plate'&&a.id===0)continue
      if(b.block&&a.id>=10){
        // Rapier resolves the lower 60 mm pad. The slider above it must
        // still be checked for unintended block contact.
        // Compare measured block and finger poses at the same instant.
        const slider=volume(R,{pos:add(b.currentJaws[a.id-10],vec(a.id===10?-.002:.002,.03,0)),half:[.006,.021,.031]})
        if(hits(slider,b))return [a.name,b.name]
        continue
      }
      if(hits(a,b))return [a.name,b.name]
    }
    for(let j=0;j<i;j++){
      const b=links[j]
      // Common bearings, connected shells and carriage fasteners overlap by design.
      if(a.id===b.id+1&&a.id!==11||a.id===11&&b.id===9)continue
      if(hits(a,b))return [a.name,b.name]
    }
  }
  return null
}
export function guard(cell,arm,beltZ){
  const fixtures=[
    {name:'Floor',pos:vec(0,-.04,0),half:[3,.04,3]},
    {name:'Mounting plate',pos:vec(0,.015,0),half:[.14,.015,.14]},
    {name:'Pallet',pos:vec(-cell.x,.11,.32),half:[.19,.11,.19]},
    {name:'Conveyor',pos:vec(cell.x,.101,.16),half:[.166,.101,.35]},
    {name:'Carrier',pos:vec(cell.x,.211,beltZ),half:[.14,.009,.14]},
    ...cell.blocks.map((b,i)=>({name:'Block '+(i+1),pos:b.translation(),q:b.rotation(),rotated:true,block:true,currentJaws:cell.pads.map(p=>p.translation()),half:[.04,.04,.04]}))
  ]
  if(cell.obstacle)fixtures.push({...post,name:'Test post'},{name:'Post foot',pos:vec(0,.014,.53),half:[.09,.014,.09]})
  const delta=sub(arm.tcp,cell.arm.tcp)
  return detect(cell.R,arm,cell.pads.map(b=>add(b.translation(),delta)),fixtures)
}
