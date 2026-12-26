import {vec,length,G,nominal,inverse,forward,dynamics,torqueMax,speeds,names} from './robot.mjs'
import {guard,post} from './clearance.mjs'
export {vec,length,G}
export const DT=1/240, TABLE=.22, HALF=.04, X=.805, Z=.32
export const RADIUS=Math.hypot(X,Z), YAW=Math.atan2(X,Z)
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const smooth=t=>t*t*t*(10+t*(-15+6*t))
const high=.55, low=TABLE+HALF
const stages=[
  ['Feed',1.1],['Lower',.85],['Grip',.36],['Lift',.86],['Transfer',4.0],
  ['Place',.9],['Release',.35],['Retract',.8],['Return',4.0]
].map(([name,t])=>[name,Math.round(t/DT)])
export function plan(stage,u,level,tool=nominal){
  // Leave the folded park pose before the first pick. Turn with the arm
  // tucked in, then extend towards the carrier. Both transitions stop at rest.
  if(stage===0&&level===0){
    const park=inverse(vec(-.328,.92,-.124),tool).angles
    const ready=inverse(vec(X,high,Z),tool).angles
    const turn=smooth(clamp(u*4.8/3,0,1))
    const reach=smooth(clamp((u*4.8-3)/1.8,0,1))
    return forward(park.map((a,i)=>a+(ready[i]-a)*([0,5].includes(i)?turn:reach)),tool)
  }
  const f=smooth(u),v=-YAW
  const drop=low+level*2*HALF+.004
  const yaw=stage<4?YAW:stage===4?YAW-2*YAW*f:stage===8?v+2*YAW*f:v
  const y=[high,high+(low-high)*f,low,low+(high-low)*f,high,high+(drop-high)*f,
    drop,drop+(high-drop)*f,high][stage]
  return inverse(vec(RADIUS*Math.sin(yaw),y,RADIUS*Math.cos(yaw)),tool)
}
// Both handling and fixed-fixture jobs commit only a checked pose.
export function advanceArm(cell,next,after,payload,clearance){
  const q=next.angles
  const v=q.map((_,i)=>(after.angles[i]-cell.arm.angles[i])/(2*DT))
  const acc=q.map((angle,i)=>(after.angles[i]-2*angle+cell.arm.angles[i])/(DT*DT))
  const tau=dynamics(next,v,acc,payload,cell.toolMass)
  const axis=q.findIndex((angle,i)=>Math.abs(angle)>Math.PI*(i===2?160:360)/180||
    Math.abs(v[i])>speeds[i]*Math.PI/180||Math.abs(tau[i])>torqueMax[i]*cell.budget/100)
  if(axis>=0){
    const required=Math.abs(tau[axis]),limit=torqueMax[axis]*cell.budget/100
    cell.issue=names[axis]+(required>limit?' needs '+required.toFixed(2)+' N·m, limit '+limit.toFixed(2)+' N·m.':' exceeds the joint range or speed limit.')
    cell.stop('Drive limit',true)
    return false
  }
  const collision=clearance()
  if(collision){
    cell.issue=collision.join(' × ')
    cell.stop('Collision stop',true)
    return false
  }
  cell.arm=next
  cell.qd=v
  cell.tau=tau
  cell.peak=tau.map((t,i)=>Math.max(Math.abs(t),cell.peak[i]))
  return true
}
export class Cell {
  constructor(R,{mass=.4,force=12,mu=.55,tool=nominal,obstacle=false,budget=100,toolMass=1.025}={}){
    this.R=R
    this.x=X
    this.tool=tool
    this.toolMass=toolMass
    this.obstacle=obstacle
    this.budget=budget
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
    this.world.createCollider(R.ColliderDesc.cylinder(.119,.226).setTranslation(0,.119,0))
    if(obstacle)this.box(R.RigidBodyDesc.fixed(),post.pos,post.half)
    this.belt=this.box(R.RigidBodyDesc.kinematicPositionBased(),vec(X,TABLE-.009,0),[.14,.009,.14])
    this.box(R.RigidBodyDesc.fixed(),vec(X,.101,.16),[.17,.101,.68])
    this.arm=plan(0,0,0,tool)
    this.qd=Array(6).fill(0)
    this.tau=dynamics(this.arm,this.qd,this.qd,0,toolMass)
    this.peak=this.tau.map(Math.abs)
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
    const duration=k===0&&this.level===0?Math.round(4.8/DT):stages[k][1],u=++this.tick/duration
    const beltZ=k===0?Z*smooth(Math.min(1,this.tick/stages[0][1])):k<4?Z:k===4?Z*(1-smooth(u)):0
    const before=this.arm.tcp
    if(!this.fault){
      const next=plan(k,u,this.level,this.tool)
      const after=plan(k,Math.min(1,u+1/duration),this.level,this.tool)
      const held=this.contacts===2&&k>=3&&k<=5
      if(!advanceArm(this,next,after,held?this.mass:0,()=>guard(this,next,beltZ)))return
    }
    const p=this.arm.tcp
    this.speed=Math.hypot(p.x-before.x,p.z-before.z,p.y-before.y)/DT
    this.elapsed++
    this.head.setNextKinematicTranslation(p)
    // An indexed conveyor moves the load by friction. Rewind the empty
    // carrier below the lifted part, without moving any payload directly.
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
  stop(reason,freeze=false){
    this.done=freeze
    if(!freeze){
      this.qd.fill(0)
      this.tau=dynamics(this.arm,this.qd,this.qd,0,this.toolMass)
    }
    this.fault=reason
    this.phase=reason
    this.settle=0
  }
  dispose(){this.world.free()}
}
