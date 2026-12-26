import assert from 'node:assert/strict'
import R from '@dimforge/rapier3d-compat'
import {Cell,DT,G,vec,RADIUS,X,Z,TABLE,HALF} from './public/cell.mjs'
import {forward,inverse,links,local,dynamics,shaft,vec as v,add,length,sub,speeds,torqueMax} from './public/robot.mjs'
import {pivot,example} from './public/calibrate.mjs'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {makeCastings} from './public/castings.mjs'
import {nominal,mul} from './public/robot.mjs'
import {detect,shells,pairGap,checkPairs} from './public/clearance.mjs'
import {jobs,ProcessCell,origin,loop} from './public/jobs.mjs'
await R.init()
const near=(a,b,tol=1e-7)=>assert(Math.abs(a-b)<tol,a+' differs from '+b)
function simulate(params,alter=()=>{}){
  const c=new Cell(R,params)
  try{
    let grips=0
    const phases=new Set()
    for(let i=0;i<40/DT&&!c.done;i++){
      alter(c)
      c.step()
      phases.add(c.phase)
      const {frames,tcp}=c.arm
      if(c.elapsed*DT>=4.8)near(Math.hypot(tcp.x,tcp.z),RADIUS)
      near(frames[6].z.y,-1)
      near(frames[6].x.x,1)
      near(length(sub(frames[3].p,frames[2].p)),.57155)
      near(length(sub(frames[2].p,frames[1].p)),.6127)
      assert(c.speed<1)
      c.qd.forEach((w,i)=>assert(Math.abs(w)*180/Math.PI<=speeds[i]))
      c.tau.forEach((t,i)=>assert(Math.abs(t)<=torqueMax[i]))
      if(c.phase==='Lift'&&c.tick===0){
        assert.equal(c.contacts,2)
        grips++
      }
    }
    assert(c.done,'Cycle timed out')
    return {peak:c.peak,issue:c.issue,grips,phases,placed:c.placed,phase:c.phase,time:c.elapsed*DT,final:c.blocks.map(b=>b.translation())}
  }finally{c.dispose()}
}
let minGap=Infinity, samples=0
const normal=simulate({},c=>{
  const boxes=shells(c.arm,c.pads.map(j=>j.translation()))
  for(const [i,a] of boxes.entries())for(let j=0;j<i;j++){
    if(a.id!==boxes[j].id)minGap=Math.min(minGap,pairGap(a,boxes[j]))
  }
  samples++
})
assert(minGap>.001)
console.log('Minimum inter-body separation bound over '+samples+' samples was '+(minGap*1000).toFixed(3)+' mm.')
assert.equal(normal.phase,'Stack complete')
assert.equal(normal.placed,3)
assert.equal(normal.grips,3)
assert(normal.phases.has('Transfer'))
normal.final.forEach((p,i)=>{
  near(p.x,-X,.003);near(p.z,Z,.003);near(p.y,TABLE+HALF*(1+2*i),.003)
})
for(const settings of [{force:2},{force:4},{force:4,mass:1.6},{mu:.15,force:8}]){
  const failed=simulate(settings)
  assert.equal(failed.phase,'Grip lost')
  assert.equal(failed.placed,0)
}
const drop=simulate({},c=>{if(c.phase==='Transfer'&&c.tick===460)c.stop('Released')})
assert.equal(drop.phase,'Released')
assert.equal(drop.placed,0)
near(drop.final[0].y,HALF,.003)
const c=new Cell(R)
const ball=c.box(R.RigidBodyDesc.dynamic(),vec(-1,1,0),[.04,.04,.04],.4)
near(ball.mass(),.4,.0001)
for(let i=0;i<48;i++)c.step()
near(ball.linvel().y,-G*.2,.002)
near(ball.translation().y,1-.5*G*.2**2,.002)
c.dispose()
console.log('Verified three-block stack in '+normal.time.toFixed(2)+' s, contacts, IK, slip, manual drop and free fall.')
// Independent static torque check from the gradient of gravitational potential.
const q=[.72,-1.65,-.93,-1.21,.7,-.4], payload=1.3
function potential(q){
  const {frames,tcp}=forward(q)
  const U=links.reduce((energy,[,,,m,r],i)=>{
    const f=frames[i+1]
    return energy+m*(f.p.y+local(f,r).y)
  },0)
  return G*(U+payload*tcp.y+1.025*(.48*frames[6].p.y+.52*tcp.y))
}
const staticLoad=dynamics(forward(q),undefined,undefined,payload)
for(let i=0;i<6;i++){
  const pose=delta=>q.map((n,j)=>i===j?n+delta:n)
  near(staticLoad[i],(potential(pose(1e-5))-potential(pose(-1e-5)))/2e-5,1e-6)
}
// Inertia matrix must be symmetric, with positive diagonal.
const arm=forward(q),gravity=dynamics(arm)
const columns=q.map((_,i)=>dynamics(arm,undefined,q.map((_,j)=>+(i===j))).map((t,k)=>t-gravity[k]))
columns.forEach((row,i)=>row.forEach((entry,j)=>{
  near(entry,columns[j][i])
  if(i===j)assert(entry>0)
}))
near(shaft(101,1,1),1);near(shaft(101,-1,.8),.8);near(shaft(-101,-1,.8),-1.25)
assert.throws(()=>inverse(v(4,4,4)),/Unreachable/)
const self=detect(R,forward([0,-1,2.8,0,0,0]),[],[])
assert.deepEqual(self,['Forearm','Shoulder'])
const testPose=inverse(v(X,.55,Z))
const jaws=[-.071,.071].map(x=>add(testPose.tcp,v(x)))
assert.equal(detect(R,testPose,jaws,[]),null)
for(const s of shells(testPose,jaws)){
  const pos=s.pos
  const result=detect(R,testPose,jaws,[{name:'Probe',pos,half:[.002,.002,.002]}])
  assert.equal(result?.[1],'Probe',s.name)
}
// Force interference across adjacent bearings. A neighbour exclusion would miss it.
const atRest=shells(testPose,jaws)
for(const [first,second,distance] of [[1,2,-.03],[2,3,.03],[3,4,-.03]]){
  const a=atRest[first], b=atRest[second]
  const moved={...b,pos:add(b.pos,mul(a.basis.z,distance))}
  assert.deepEqual(checkPairs([a,moved]),[b.name,a.name])
}
const collision=simulate({obstacle:true})
assert.equal(collision.phase,'Collision stop')
assert.equal(collision.issue,'Forearm × Test post')
assert.equal(simulate({budget:30}).phase,'Drive limit')
const fit=pivot(example())
assert(fit.valid&&fit.rms<.1&&fit.check<.2)
fit.t.forEach((v,i)=>near(v,[6,-4,178][i],.15))
assert(!pivot(example().split('\n').map((row,i)=>i!==4?row:'0,0,0,1,1,0').join('\n')).valid)
assert.throws(()=>pivot(Array(4).fill('1,1,1,0,0,0').join('\n')),/rotation diversity/)
assert.throws(()=>pivot('invalid'),/rows/)
const heavier=simulate({tool:fit.tool,mass:1.6,force:25})
assert.equal(heavier.placed,3)
assert(heavier.peak[1]>normal.peak[1])
console.log('Verified drive ceiling, gravity gradient, inertia symmetry, all shells, self-contact, obstruction and held-out tool fit.')

// Every render triangle must fit a single convex envelope of its own body.
// Also check the transforms that carry them through the scene.
for(const tool of [nominal,fit.tool,v(.02,0,.215),v(0,-.02,.16),...Object.values(jobs).map(j=>j.tool)]){
  const model=makeCastings(T,RoundedBoxGeometry,new T.Scene(),tool)
  const arm=inverse(v(X,.55,Z),tool)
  const fingers=tool.job?[]:jaws
  model.update(arm,fingers)
  const parts=shells(arm,fingers)
  for(const [i,body] of model.bodies.entries()){
    const basis=parts.find(a=>a.id===i).basis
    for(const k of ['x','y','z']){
      const unit=new T.Vector3()
      unit[k]=1
      near(length(sub(unit.applyQuaternion(body.quaternion),basis[k])),0)
    }
    for(const mesh of body.children){
      const xyz=mesh.geometry.attributes.position.array
      for(let j=0;j<xyz.length;j+=9){
        const inside=model.layouts[i].some(box=>{
          for(let n=0;n<9;n++){
            if(xyz[j+n]<box[n%3]-.001||xyz[j+n]>box[n%3+3]+.001)return false
          }
          return true
        })
        assert(inside,body.name+' triangle outside collision shell')
      }
    }
  }
  model.dispose()
}
console.log('Verified adjacent bearing guards and all rendered triangles for all heads and gripper offsets.')

function processRun(job,opts={}){
  const c=new ProcessCell(job,opts)
  let lengthMM=0
  for(let k=0;k<c.total&&!c.done;k++){
    const last=c.arm
    c.step()
    if(c.fault){
      assert.equal(last,c.arm,'Rejected pose was committed')
      assert.equal(c.active,false)
      break
    }
    assert(c.qd.every((w,i)=>Math.abs(w)*180/Math.PI<=speeds[i]))
    assert(c.tau.every((t,i)=>Math.abs(t)<=torqueMax[i]))
    if(c.profile==='twin'&&['Lift','Traverse','Lower'].includes(c.phase)){
      assert(!c.active)
      near(c.progress,.5)
      near(c.energy,c.line*c.params[0])
      if(c.phase==='Traverse')near(c.arm.tcp.y,origin.y+jobs.weld.clearance+.035)
    }
    if(c.active){
      near(c.arm.tcp.y,origin.y+jobs[job].clearance)
      if(c.lands)near(length(sub(c.arm.tcp,c.lands[c.pad])),0)
      else lengthMM+=length(sub(c.arm.tcp,last.tcp))*1000
    }
  }
  assert(c.done)
  if(!opts.obstacle&&!opts.budget){
    assert(!c.fault,c.issue)
    near(c.progress,1)
    if(c.distance&&!c.dry)near(lengthMM,c.distance,.005)
  }
  return c
}
for(const job of Object.keys(jobs)){
  const stopped=processRun(job,{obstacle:true})
  assert.equal(stopped.fault,'Collision stop')
  assert.equal(stopped.issue,jobs[job].tool.title+' × Test stop')
  assert.equal(stopped.energy,0)
  assert.equal(processRun(job,{budget:25}).fault,'Drive limit')
  const dry=processRun(job,{dry:true})
  assert.equal(dry.phase,'Dry run complete')
  assert.equal(dry.energy+dry.drop+dry.formed+dry.dispensed,0)
  assert.equal(dry.hottest,25)
}
const weld=processRun('weld')
near(weld.input,.224)
near(weld.energy,44800)
const slow=processRun('weld',{params:[100,5,140]})
near(slow.input,weld.input*2)
near(slow.width,weld.width*Math.sqrt(2))
assert.equal(processRun('weld',{params:[200,15,200]}).phase,'Seam complete')
const circuit=processRun('solder')
assert.equal(circuit.formed,6)
near(circuit.hottest,350-(350-25)*Math.exp(-1.5/.67))
assert.equal(processRun('solder',{params:[4,350,.4]}).formed,0)
assert.equal(processRun('solder',{params:[8,380,1.2]}).formed,8)
const contact=circuit.lands.at(-1)
for(const [offset,blocked] of [[v(),false],[v(0,-.0002,0),true],[v(.002),true]]){
  const pose=inverse(add(contact,offset),circuit.tool)
  assert.equal(!!detect(null,pose,[],circuit.fixtures),blocked)
}
const cut=processRun('laser')
near(cut.energy,800/60*1000*loop)
near(cut.drop,.067)
near(cut.required,2.328)
const scored=processRun('laser',{params:[3,100,200]})
assert.equal(scored.phase,'Sheet intact')
assert.equal(scored.drop,0)
const diagonal=processRun('weld',{profile:'bias'})
near(diagonal.paths[0].at(1)[1]/diagonal.paths[0].at(1)[0],.2)
const twin=processRun('weld',{profile:'twin'})
near(twin.distance,320)
near(twin.energy,89600)
near(twin.paths[0].at(1)[0],twin.paths[1].at(0)[0])
near(twin.paths[1].at(0)[1]-twin.paths[0].at(1)[1],.046)
for(const profile of ['stagger','dual']){
  const board=processRun('solder',{profile})
  assert.equal(board.formed,6)
  assert.equal(new Set(board.lands.map(p=>p.z)).size,2)
  assert.equal(new Set(board.lands.map(p=>p.x)).size,profile==='dual'?3:6)
}
for(const [profile,mm] of [['round',92*Math.PI],['window',324+30*Math.PI],['slot',144+76*Math.PI]]){
  const opening=profile==='slot'?cut:processRun('laser',{profile})
  assert(opening.separated)
  near(opening.distance,mm)
  const bead=processRun('seal',{profile})
  near(bead.distance,mm)
  near(bead.dispensed,12/60*mm/40)
  near(bead.width,Math.sqrt(40/Math.PI))
  assert.equal(bead.phase,'Bead complete')
  const {at}=bead.paths[0]
  near(at(0)[0],at(1)[0])
  near(at(0)[1],at(1)[1])
}
const thin=processRun('seal',{profile:'round',params:[3.5,80,12]})
assert.equal(thin.phase,'Off target')
near(thin.dispensed,12/60*92*Math.PI/80)
near(thin.width,Math.sqrt(20/Math.PI))
for(const [job,id] of Object.entries({weld:'straight',laser:'slot',seal:'window',solder:'row'}))assert.equal(new ProcessCell(job).profile,id)
assert.equal(new ProcessCell('laser',{profile:'unknown'}).profile,'slot')
console.log('Verified 12 profiles on four process heads, dry runs, drive and contact stops, twin-pass retraction, solder heating, insert release and sealant volume.')
