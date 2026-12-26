// A housing belongs to exactly one rigid link. Each row bounds the complete
// exterior of that link in local millimetres, including covers and fasteners.
// X is along the casting, Z is the hinge axis on both long links.
import {vec,add,mul,cross,local,UPPER,FORE,WRIST,SIDE,OFFSET} from './robot.mjs'
const neg=v=>mul(v,-1)
const fixed={x:vec(1),y:vec(0,1),z:vec(0,0,1)}
const frame=(p,x,y,z)=>({p,x,y,z})
export const bodyNames=['Pedestal','Shoulder','Upper arm','Forearm','Wrist 1','Wrist 2','Tool mount','Left jaw','Right jaw']
export function mounts({frames:f,tcp},jaws=[]){
  const along=i=>frame(f[i-1].p,neg(f[i].x),neg(f[i].y),f[i].z)
  return [
    {...fixed,p:vec()},
    f[1],
    along(2),along(3),
    frame(f[3].p,f[4].z,f[4].x,f[4].y),
    frame(f[5].p,f[4].z,neg(f[5].z),cross(f[5].z,f[4].z)),
    frame(tcp,f[6].x,neg(f[6].z),f[6].y),
    ...jaws.map(p=>({...fixed,p}))
  ]
}
const U=UPPER*1000,F=FORE*1000,W=WRIST*1000,S=SIDE*1000,O=OFFSET*1000
// Flat bearing lands split moving subassemblies. Bars within a single
// casting may share material, never separate bodies.
export function bounds(tool){
  const layout=[
    [[-232,0,-232,232,239,232]],
    [[-141,-178,-123,141,108,80]],
    [[-121,-122,85,U+108,122,269]],
    [[-139,-103,-99,F+69,103,80]],
    [[-61,-61,85,58,61,S+53]],
    [[62-O,-81,-48,50,54,48]],
    [[-91,66,-37,91,111,37],[-62,105,-62,62,tool.z*1000+W-85,62]],
    [[-10,-30,-31,8,63,31]],
    [[-8,-30,-31,10,63,31]]
  ]
  if(tool.job){
    layout.length=7
    const r=tool.job==="solder"?10:22
    layout[6]=[[-48,55,-48,48,tool.z*1000+W-85,48],
      [-r,9,-r,r,90,r],[-9,0,-6,9,tool.job==="seal"?15:14,6]]
  }
  return layout
}
export function shells(arm,jaws){
  const limits=bounds(arm.tool)
  return mounts(arm,jaws).flatMap((basis,id)=>limits[id].map(([a,b,c,d,e,f],piece)=>{
    const pos=add(basis.p,local(basis,[(a+d)/2000,(b+e)/2000,(c+f)/2000]))
    const half=[(d-a)/2000,(e-b)/2000,(f-c)/2000]
    const head=id===6&&arm.tool.job
    return {id,name:head?arm.tool.title:bodyNames[id],pos,half,basis,tip:!!head&&piece===2}
  }))
}
