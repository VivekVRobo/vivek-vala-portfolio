// SI units. Y points up, Z toward the viewer. Dimensions converted from
// vivekv-site/assets/js/sim-3d-arm.js (100 mm/unit). Not a vendor model.
export const DT=1/240, G=9.81, TABLE=.22, HALF=.04, X=.54, Z=.32
export const BASE=.4, UPPER=.45, FORE=.42, WRIST=.12, TOOL=.11
export const RADIUS=Math.hypot(X,Z), YAW=Math.atan2(X,Z)
export const vec=(x=0,y=0,z=0)=>({x,y,z})
export const length=v=>Math.hypot(v.x,v.y,v.z)
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const smooth=t=>t*t*t*(10+t*(-15+6*t))
const high=.55, low=TABLE+HALF
// Choose elbow-up, zero forearm roll. Wrist axes keep both pads vertical
// and parallel to the X-normal faces of the block throughout the swing.
export function pose(yaw,y){
  const h=y+TOOL+WRIST-BASE
  const c=(RADIUS**2+h*h-UPPER**2-FORE**2)/(2*UPPER*FORE)
  if(Math.abs(c)>1)throw RangeError('Target outside reach')
  const elbow=-Math.acos(c)
  const shoulder=Math.atan2(h,RADIUS)-Math.atan2(FORE*Math.sin(elbow),UPPER+FORE*c)
  const point=(r,y)=>vec(Math.sin(yaw)*r,y,Math.cos(yaw)*r)
  return {tcp:point(RADIUS,y),joint:point(UPPER*Math.cos(shoulder),BASE+UPPER*Math.sin(shoulder)),
    wrist:point(RADIUS,y+TOOL+WRIST),angles:[yaw,shoulder,elbow,0,-Math.PI/2-shoulder-elbow,-yaw]}
}
const stages=[
  ['Feed',1.1],['Lower',.85],['Grip',.36],['Lift',.86],['Transfer',1.95],
  ['Place',.9],['Release',.35],['Retract',.8],['Return',1.95]
].map(([name,t])=>[name,Math.round(t/DT)])
export function plan(stage,u,level){
  const f=smooth(u),v=-YAW
  const drop=low+level*2*HALF+.004
  const yaw=stage<4?YAW:stage===4?YAW-2*YAW*f:stage===8?v+2*YAW*f:v
  const y=[high,high+(low-high)*f,low,low+(high-low)*f,high,high+(drop-high)*f,
    drop,drop+(high-drop)*f,high][stage]
  return pose(yaw,y)
}
export class Cell {
  constructor(R,{mass=.4,force=12,mu=.55}={}){
    this.R=R
    this.mass=mass
    this.force=force
    this.mu=mu
    this.elapsed=0
    this.level=0
    this.done=false
    this.placed=0
    this.blocks=[]
    this.world=new R.World(vec(0,-G,0))
    this.world.timestep=DT
    this.world.numSolverIterations=12
    this.world.numInternalPgsIterations=2
    this.world.lengthUnit=.1
    this.world.integrationParameters.contact_natural_frequency=500
    this.box(R.RigidBodyDesc.fixed(),vec(0,-.04,0),[3,.04,3])
    this.box(R.RigidBodyDesc.fixed(),vec(-X,TABLE/2,Z),[.19,TABLE/2,.19])
    this.box(R.RigidBodyDesc.fixed(),vec(0,.15,0),[.13,.15,.13])
    this.belt=this.box(R.RigidBodyDesc.kinematicPositionBased(),vec(X,TABLE-.009,0),[.14,.009,.14])
    this.box(R.RigidBodyDesc.fixed(),vec(X,.101,.16),[.155,.101,.35])
    this.arm=plan(0,0,0)
    const {x,y,z}=this.arm.tcp
    this.head=this.world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(x,y,z))
    this.pads=[-1,1].map(sign=>{
      const body=this.box(R.RigidBodyDesc.dynamic().setCanSleep(false),vec(x+sign*.071,y,z),[.008,.03,.031],.16,mu)
      const rail=this.world.createImpulseJoint(R.JointData.prismatic(vec(),vec(),vec(sign,0,0)),this.head,body,true)
      rail.setLimits(.014,.071)
      return body
    })
    this.feed()
  }
  box(desc,p,dims,mass,friction=.72){
    const body=this.world.createRigidBody(desc.setTranslation(p.x,p.y,p.z))
    const shape=this.R.ColliderDesc.cuboid(...dims).setFriction(friction).setRestitution(.02)
    if(mass)shape.setMass(mass)
    this.world.createCollider(shape,body)
    return body
  }
  feed(){
    this.stage=this.tick=0
    this.phase=stages[0][0]
    this.speed=0
    this.contacts=0
    this.block=this.box(this.R.RigidBodyDesc.dynamic().setCcdEnabled(true),vec(X,low+.001,0),
      [HALF,HALF,HALF],this.mass,this.mu)
    this.blocks.push(this.block)
  }
  gripping(){
    let count=0
    for(const pad of this.pads){
      let touch=false
      this.world.contactPair(pad.collider(0),this.block.collider(0),m=>{
        for(let i=0;i<m.numContacts();i++) if(m.contactImpulse(i)>0) touch=true
      })
      if(touch)count++
    }
    return count
  }
  stacked(){
    return this.blocks.every((b,i)=>{
      const p=b.translation()
      return Math.hypot(p.x+X,p.z-Z)<.012 && Math.abs(p.y-low-2*i*HALF)<.005 &&
        length(b.linvel())<.015 && length(b.angvel())<.15
    })
  }
  step(){
    if(this.done)return
    const k=this.stage
    const duration=stages[k][1],u=++this.tick/duration
    const before=this.arm.tcp
    if(!this.fault)this.arm=plan(k,u,this.level)
    const p=this.arm.tcp
    this.speed=Math.hypot(p.x-before.x,p.z-before.z,p.y-before.y)/DT
    this.elapsed++
    this.head.setNextKinematicTranslation(p)
    // An indexed conveyor moves the load by friction. Rewind the empty
    // carrier below the lifted part, without moving any payload directly.
    const beltZ=k===0?Z*smooth(u):k<4?Z:k===4?Z*(1-smooth(u)):0
    if(!this.fault)this.belt.setNextKinematicTranslation(vec(X,TABLE-.009,beltZ))
    const close=k>=2&&k<6&&!this.fault
    // Centre the pair like a rack-and-pinion parallel gripper. Common
    // drive translates the jaws, differential drive squeezes the object.
    const [a,bJaw]=this.pads
    const error=before.x-(a.translation().x+bJaw.translation().x)/2
    const velocity=(a.linvel().x+bJaw.linvel().x)/2
    const centre=clamp(2600*error+35*((p.x-before.x)/DT-velocity),-12,12)
    this.pads.forEach((pad,i)=>{
      const s=i*2-1
      const relative=(pad.linvel().x-velocity)*s
      // Force-limited drive with viscous damping and a closing speed cap.
      const drive=close?-this.force:8
      const damping=Math.abs(drive)/.17
      const force=clamp(drive-relative*damping,-Math.abs(drive),Math.abs(drive))
      pad.resetForces(true)
      pad.addForce(vec(centre+s*force),true)
    })
    this.world.step()
    this.contacts=this.gripping()
    if(this.fault){
      if(++this.settle>360)this.done=true
      return
    }
    const b=this.block.translation()
    if((k===3||k===4||k===5)&&Math.hypot(b.x-p.x,b.y-p.y,b.z-p.z)>.022){
      this.stop('Grip lost')
    }else if(this.tick===duration){
      if(k===2&&this.contacts!==2)return this.stop('Missed grip')
      if(k===7){
        if(!this.stacked())return this.stop('Off target')
        this.placed++
        if(this.placed===3){
          this.done=true
          this.phase='Stack complete'
          return
        }
      }
      if(k===8){
        this.level++
        this.feed()
      }else{
        this.stage++
        this.phase=stages[this.stage][0]
        this.tick=0
      }
    }
  }
  stop(reason){
    this.fault=reason
    this.phase=reason
    this.settle=0
  }
  dispose(){this.world.free()}
}
