import assert from 'node:assert/strict'
import R from '@dimforge/rapier3d-compat'
import {Cell,DT,G,vec,BASE,UPPER,FORE,WRIST,TOOL,X,Z,TABLE,HALF} from './public/cell.mjs'
await R.init()
const near=(a,b,tol=1e-7)=>assert(Math.abs(a-b)<tol,a+' differs from '+b)
function simulate(params,alter=()=>{}){
  const c=new Cell(R,params)
  try{
    let grips=0
    const phases=new Set()
    for(let i=0;i<30/DT&&!c.done;i++){
      alter(c)
      c.step()
      phases.add(c.phase)
      const {angles:[a,b,e,roll,pitch,yaw],tcp}=c.arm
      const r=UPPER*Math.cos(b)+FORE*Math.cos(b+e)
      near(r*Math.sin(a),tcp.x)
      near(r*Math.cos(a),tcp.z)
      near(BASE+UPPER*Math.sin(b)+FORE*Math.sin(b+e)-WRIST-TOOL,tcp.y)
      near(b+e+pitch,-Math.PI/2)
      near(roll,0)
      near(a+yaw,0)
      if(c.phase==='Lift'&&c.tick===0){
        assert.equal(c.contacts,2)
        grips++
      }
    }
    assert(c.done,'Cycle timed out')
    return {grips,phases,placed:c.placed,phase:c.phase,time:c.elapsed*DT,final:c.blocks.map(b=>b.translation())}
  }finally{c.dispose()}
}
const normal=simulate({})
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
const drop=simulate({},c=>{if(c.phase==='Transfer'&&c.tick===230)c.stop('Released')})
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
