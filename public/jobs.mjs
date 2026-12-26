// Workpiece coordinates are in metres. UI dimensions and travel rates are
// millimetres and mm/s. Tools are illustrative, with separate TCPs and masses.
import {vec,inverse,dynamics,sub,length,G} from './robot.mjs'
import {DT,advanceArm} from './cell.mjs'
import {detect} from './clearance.mjs'
export const origin=vec(.53,.30,.52)
const {x:X,y:Y,z:Z}=origin
export const jobs={
  weld:{tool:{...vec(0,0,.23),job:'weld',title:'MIG torch'},grams:1350,clearance:.004,
    controls:[['Seam length',100,200,10,160,'mm'],['Travel speed',5,15,1,10,'mm/s'],['Arc current',90,200,5,140,'A']],
    readings:['Welded','Heat input','Arc energy','Bead width']},
  solder:{tool:{...vec(0,0,.19),job:'solder',title:'Soldering iron'},grams:750,clearance:0,
    controls:[['Board pads',4,8,2,6,'pads'],['Tip temperature',240,400,5,350,'°C'],['Contact time',.4,2.4,.1,1.5,'s']],
    readings:['Joints formed','Pad temperature','Pad in cycle','Peak temperature']},
  laser:{tool:{...vec(0,0,.245),job:'laser',title:'Laser head'},grams:1850,clearance:.002,
    controls:[['Sheet thickness',1,3,.5,1.5,'mm'],['Cut speed',25,100,5,60,'mm/s'],['Laser power',200,1200,50,800,'W']],
    readings:['Path traced','Energy per mm','Energy used','Melt estimate']}
}
const smooth=t=>t**3*(10-15*t+6*t*t)
const motion=(a,b)=>u=>{const f=smooth(u);return vec(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f)}
export const radius=.038,straight=.072,loop=straight*2+2*Math.PI*radius
// Racetrack with tangent arcs. Parameter is distance along the centreline.
export function slot(t){
  const d=loop*t, h=straight/2, end=Math.PI*radius
  if(d<straight)return [-h+d,-radius]
  if(d<straight+end){
    const a=(d-straight)/radius
    return [h+radius*Math.sin(a),-radius*Math.cos(a)]
  }
  if(d<2*straight+end)return [h-(d-straight-end),radius]
  const a=(d-2*straight-end)/radius
  return [-h-radius*Math.sin(a),radius*Math.cos(a)]
}
function program(c){
  const [size,rate,setting]=c.params, steps=[]
  const stage=(label,time,at,extra={})=>steps.push({label,ticks:Math.round(time/DT),at,...extra})
  const hover=(p,h)=>vec(p.x,p.y+h,p.z)
  if(c.job==='solder'){
    const lands=Array.from({length:size},(_,i)=>vec(X+(i-(size-1)/2)*.016,Y,Z+.014))
    c.lands=lands
    c.heat=lands.map(()=>25)
    c.fill=lands.map(()=>0)
    lands.forEach((p,i)=>{
      const info={i}
      if(i)stage('Index',.32,motion(hover(lands[i-1],.018),hover(p,.018)),info)
      stage(i?'Lower':'Approach',i?.32:1.6,motion(hover(p,i?.018:.145),p),info)
      stage('Heat pad',setting,()=>p,{i,active:true})
      stage(i===size-1?'Retract':'Lift',i===size-1?1.15:.32,motion(p,hover(p,i===size-1?.13:.018)),info)
    })
  }else{
    const welding=c.job==='weld'
    c.path=welding?t=>[(t-.5)*size/1000,0]:slot
    c.distance=welding?size:loop*1000
    const point=t=>{
      const [x,z]=c.path(t)
      return vec(X+x,Y+jobs[c.job].clearance,Z+z)
    }
    const first=point(0),last=point(1)
    stage('Approach',1.6,motion(hover(first,.145),first))
    // Integrated cubic velocity ramps at both ends. Scale delivered
    // energy with actual travel to avoid a singularity at zero speed.
    const ramp=.2,total=Math.ceil((c.distance/rate+ramp)/DT)*DT
    const area=t=>t**3/ramp**2*(1-.5*t/ramp)
    function fraction(u){
      const t=u*total
      return t<ramp?area(t)/(total-ramp):t>total-ramp?1-area(total-t)/(total-ramp):(t-ramp/2)/(total-ramp)
    }
    stage(welding?'Welding':'Cutting',total,u=>point(fraction(u)),{active:true,fraction})
    stage('Retract',1.15,motion(last,hover(last,.13)))
    if(welding){
      // TWI GMAW efficiency, 20 V example. Wire volume is represented
      // as a semicircular bead with fixed 1 mm wire at 4 m/min.
      c.line=20*setting/rate
      c.input=.8*c.line/1000
      c.width=2*Math.sqrt(2*Math.PI*.5**2*(4000/60)/rate/Math.PI)
    }else{
      c.line=setting/rate
      c.required=9.7*.16*size
      c.enough=.2*c.line>=c.required
    }
  }
  return steps
}
function fixtures(c){
  const blocks=[]
  const box=(name,x,y,z,w,h,d,meta={})=>blocks.push({name,pos:vec(X+x,Y+y,Z+z),half:[w/2,h/2,d/2],...meta})
  box('Floor',-X,-Y-.04,-Z,6,.08,6)
  const board=c.job==='solder'
  const bottom=board?-.0032:c.job==='laser'?-c.params[0]/1000:-.006
  box('Fixture',0,(bottom-Y)/2,0,.42,Y+bottom,.30)
  if(board){
    box('Circuit board',0,-.0024,0,.17,.0016,.105)
    c.lands.forEach((p,i)=>box('Pad '+(i+1),p.x-X,-.0008,p.z-Z,.008,.0016,.008,{land:true,i}))
    box('Components',0,.006,-.024,.15,.016,.044)
  }else box('Steel',0,bottom/2,0,.26,-bottom,.17)
  for(const side of [-1,1])for(const z of [-1,1]){
    box('Clamp',side*(board?.092:.135),.012,z*(board?.036:.062),.034,.038,.028)
  }
  if(c.obstacle){
    const start=c.steps[0].at(1)
    box('Test stop',start.x-X,.035,start.z-Z,.024,.07,.024,{test:true})
  }
  return blocks
}
export class ProcessCell {
  constructor(job,{params,toolMass,obstacle=false,budget=100,dry=false}={}){
    const spec=jobs[job]
    this.job=job
    this.tool=spec.tool
    this.toolMass=toolMass??spec.grams/1000
    this.params=params??spec.controls.map(row=>row[4])
    this.obstacle=obstacle
    this.dry=dry
    this.budget=budget
    this.pads=[]
    this.blocks=[]
    this.elapsed=this.tick=this.index=this.speed=this.progress=this.energy=this.pad=this.formed=0
    this.drop=0
    this.hottest=25
    this.done=this.active=this.separated=false
    this.steps=program(this)
    this.fixtures=fixtures(this)
    this.total=this.steps.reduce((n,s)=>n+s.ticks,0)
    this.phase=this.steps[0].label
    this.arm=inverse(this.steps[0].at(0),this.tool)
    this.qd=Array(6).fill(0)
    this.tau=dynamics(this.arm,this.qd,this.qd,0,this.toolMass)
    this.peak=this.tau.map(Math.abs)
  }
  stop(reason){
    this.phase=this.fault=reason
    this.active=false
    this.done=true
  }
  dispose(){}
  step(){
    if(this.done)return
    const s=this.steps[this.index],u=(this.tick+1)/s.ticks
    const before=this.arm.tcp
    const next=inverse(s.at(u),this.tool)
    const after=inverse(s.at(Math.min(1,u+1/s.ticks)),this.tool)
    for(const b of this.fixtures)if(b.land)b.selected=b.i===s.i
    if(!advanceArm(this,next,after,0,()=>detect(null,next,[],this.fixtures)))return
    this.elapsed++
    this.tick++
    this.phase=s.label
    this.speed=length(sub(next.tcp,before))/DT
    this.active=!!s.active&&!this.dry
    if(this.job==='solder'){
      this.pad=s.i
      const [count,temp]=this.params
      for(let i=0;i<count;i++){
        const on=this.active&&this.pad===i
        const target=on?temp:25
        this.heat[i]=target+(this.heat[i]-target)*Math.exp(-DT/(on?.67:3.8))
        this.hottest=Math.max(this.hottest,this.heat[i])
        if(on&&this.heat[i]>=220){
          this.phase='Feed solder'
          this.fill[i]=Math.min(1,this.fill[i]+DT/.35)
        }
      }
      this.formed=this.fill.filter(f=>f>=1).length
      this.progress=(s.i+(s.active?u:((s.label==='Lift'||s.label==='Retract')?1:0)))/count
    }else if(s.active){
      this.progress=s.fraction(u)
      this.energy=this.dry?0:this.line*this.distance*this.progress
      if(this.active&&this.job==='laser'&&this.tick===s.ticks&&this.enough){
        this.separated=true
        this.released=this.elapsed
      }
    }
    if(this.separated)this.drop=Math.min(.067,.5*G*((this.elapsed-this.released)*DT)**2)
    if(this.tick===s.ticks){
      this.tick=0
      if(++this.index===this.steps.length){
        this.done=true
        this.active=false
        this.phase=this.dry?'Dry run complete':this.job==='laser'?(this.separated?'Cut complete':'Sheet intact'):
          this.job==='solder'?(this.formed===this.lands.length?'Board complete':'Incomplete joints'):'Seam complete'
      }
    }
  }
}
