// UR10e, standard DH frames. Base XYZ correspond to renderer ZXY.
// Source: https://www.universal-robots.com/developer/hardware-and-motion/robot-motion-dh-parameters/
export const G=9.81, BASE=.1807, UPPER=.6127, FORE=.57155, SIDE=.17415, OFFSET=.11985, WRIST=.11655
export const vec=(x=0,y=0,z=0)=>({x,y,z})
export const add=(a,b)=>vec(a.x+b.x,a.y+b.y,a.z+b.z)
export const sub=(a,b)=>vec(a.x-b.x,a.y-b.y,a.z-b.z)
export const mul=(a,s)=>vec(a.x*s,a.y*s,a.z*s)
export const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z
export const length=a=>Math.sqrt(dot(a,a))
export const cross=(a,b)=>vec(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x)
export const RISER=.24
const pi=Math.PI,zero=vec(),up=vec(0,1,0)
export const nominal=vec(0,0,.16)
export const torqueMax=[330,330,150,54,54,54]
export const speeds=[120,120,180,180,180,180]
export const names=['Base','Shoulder','Elbow','Wrist 1','Wrist 2','Wrist 3']
export const ratio=101
// a, d, alpha (quarter turns), mass, local COM, symmetric central inertia [xx,yy,zz,xy,xz,yz].
export const links=[
 [0,BASE,1,7.369,[.021,0,.027],[.0341,.0353,.0216,0,-.0043,.0001]],
 [-UPPER,0,0,13.051,[.38,0,.158],[.0281,.7707,.7694,.0001,-.0156,0]],
 [-FORE,0,0,3.989,[.24,0,.068],[.0101,.3093,.3065,.0001,.0092,0]],
 [0,SIDE,1,2.1,[0,.007,.018],[.003,.0022,.0026,0,0,-.0002]],
 [0,OFFSET,-1,1.98,[0,.007,.018],[.003,.0022,.0026,0,0,-.0002]],
 [0,WRIST,0,.615,[0,0,-.026],[0,.0004,.0003,0,0,0]]
]
export const local=(f,[x,y,z])=>add(add(mul(f.x,x),mul(f.y,y)),mul(f.z,z))
export function forward(angles,tool=nominal){
  let f={x:vec(0,0,1),y:vec(1,0,0),z:up,p:vec(0,RISER,0)}
  const frames=[f]
  for(let i=0;i<6;i++){
    const [a,d,t]=links[i],s=Math.sin(angles[i]),c=Math.cos(angles[i])
    const x=add(mul(f.x,c),mul(f.y,s)), y=sub(mul(f.y,c),mul(f.x,s))
    f={x,y:t?mul(f.z,t):y,z:t?mul(y,-t):f.z,p:add(f.p,add(mul(x,a),mul(f.z,d)))}
    frames.push(f)
  }
  const tcp=add(f.p,local(f,[tool.x,tool.y,tool.z]))
  // Shell offsets along the parallel bearing axes approximate the joint housings.
  const axis=frames[1].z
  const offset=(i,d)=>add(frames[i].p,mul(axis,d))
  const points=[frames[0].p,frames[1].p,offset(1,.17),offset(2,.17),offset(2,.01),
    offset(3,.01),frames[4].p,frames[5].p,f.p]
  return {frames,points,angles,tcp,tool}
}
// Downward tool, fixed jaw orientation. Select one continuous elbow-up branch.
export function inverse(target,tool=nominal){
  const x=target.x-tool.x,z=target.z-tool.y
  const r=Math.sqrt(x*x+z*z-SIDE*SIDE)-OFFSET
  const h=target.y+tool.z+WRIST-BASE-RISER
  const c=(r*r+h*h-UPPER*UPPER-FORE*FORE)/(2*UPPER*FORE)
  if(!Number.isFinite(c)||Math.abs(c)>1)throw RangeError('Unreachable tool centre')
  const a=Math.atan2(x,z)+Math.atan2(SIDE,r+OFFSET)
  const e=-Math.acos(c)
  const b=Math.atan2(h,r)-Math.atan2(FORE*Math.sin(e),UPPER+FORE*c)-pi
  return forward([a,b,e,-1.5*pi-b-e,pi/2,a-pi],tool)
}
function inertia(f,[xx,yy,zz,xy,xz,yz],v){
  const x=dot(f.x,v),y=dot(f.y,v),z=dot(f.z,v)
  return local(f,[xx*x+xy*y+xz*z,xy*x+yy*y+yz*z,xz*x+yz*y+zz*z])
}
const shifted=(acc,w,alpha,r)=>add(acc,add(cross(alpha,r),cross(w,cross(w,r))))
// World-frame recursive Newton–Euler. The carriage and held object are
// lumped loads at fixed offsets during a grasp. No position override in Rapier.
export function dynamics(arm,qd=Array(6).fill(0),qdd=Array(6).fill(0),payload=0,toolMass=1.025){
  const frames=arm.frames
  let w=zero,alpha=zero,acc=mul(up,G)
  const forces=[],moments=[]
  for(let i=0;i<6;i++){
    const prev=frames[i],f=frames[i+1],rate=mul(prev.z,qd[i])
    alpha=add(alpha,add(mul(prev.z,qdd[i]),cross(w,rate)))
    w=add(w,rate)
    acc=shifted(acc,w,alpha,sub(f.p,prev.p))
    const [,,,mass,com,I]=links[i],r=local(f,com)
    const force=mul(shifted(acc,w,alpha,r),mass)
    forces.push(force)
    moments.push(add(cross(r,force),add(inertia(f,I,alpha),cross(w,inertia(f,I,w)))))
  }
  let force=zero,moment=zero
  const toolOffset=sub(arm.tcp,frames[6].p)
  for(const [mass,r] of [[toolMass,mul(toolOffset,.52)],[payload,toolOffset]]){
    const load=mul(shifted(acc,w,alpha,r),mass)
    force=add(force,load)
    moment=add(moment,cross(r,load))
  }
  const tau=[]
  for(let i=5;i>=0;i--){
    force=add(force,forces[i])
    moment=add(add(moment,moments[i]),cross(sub(frames[i+1].p,frames[i].p),force))
    tau[i]=dot(frames[i].z,moment)
  }
  return tau
}
export function shaft(tau,velocity,efficiency){
  const scale=Math.abs(velocity)<1e-6?1:tau*velocity>0?1/efficiency:efficiency
  return tau*scale/ratio
}
