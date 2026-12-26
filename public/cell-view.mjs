import * as T from './vendor/three.module.min.js'
import {RoundedBoxGeometry} from './vendor/rounded.js'
import {shells,post} from './clearance.mjs'
import {makeCastings} from './castings.mjs'
import {X,Z,TABLE,DT} from './cell.mjs'
import {origin} from './jobs.mjs'
import {workstation} from './stations.mjs'

const V=T.Vector3, pi=Math.PI
export function createView(canvas,software){
  const context=!software&&canvas.getContext('webgl2',{antialias:true,alpha:false})
  if(!context&&!software)return null
  const renderer=software?software(T,canvas):new T.WebGLRenderer({canvas,context,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.02,18)
  scene.background=new T.Color(0x091322)
  const hemi=new T.HemisphereLight(0xfffaff,0xa6b8d0,1.08)
  const key=new T.DirectionalLight(0xfff6ee,1.82)
  key.position.set(-2,4,2)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-1.65,right:1.65,bottom:-1.6,top:1.6,near:.1,far:9})
  key.shadow.normalBias=.0016
  key.shadow.bias=-.00025
  key.shadow.mapSize.set(1024,1024)
  const rim=new T.DirectionalLight(0xc6deff,1.25)
  rim.position.set(1,2,-3)
  scene.add(hemi,key,rim)
  const mat=(color,metalness=.1,roughness=.4)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const orange=mat(0xff590b,.14,.32),black=mat(0x24292e,.3),rubber=mat(0x181b20,.05,.8)
  const steel=mat(0xbec4c8,.43,.3),iron=mat(0x60676c,.4),white=mat(0xf6f5eb)
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group()
    g.position.set(x,y,z)
    parent.add(g)
    return g
  }
  const cache=new Map()
  function part(parent,shape,m,x,y,z){
    const mesh=new T.Mesh(shape,m)
    mesh.position.set(x,y,z)
    mesh.castShadow=mesh.receiveShadow=true
    parent.add(mesh)
    return mesh
  }
  function box(parent,m,x,y,z,w,h,d,r=0){
    const id=[w,h,d,r].join()
    if(!cache.has(id))cache.set(id,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d))
    return part(parent,cache.get(id),m,x,y,z)
  }
  function cyl(parent,m,x,y,z,r,h,axis='y',top=r){
    const id=[r,h,top].join()
    if(!cache.has(id))cache.set(id,new T.CylinderGeometry(top,r,h,r<.012?8:36))
    const c=part(parent,cache.get(id),m,x,y,z)
    if(axis==='x')c.rotation.z=pi/2
    if(axis==='z')c.rotation.x=pi/2
    return c
  }
  // 100 mm grid, painted operating lane and anchored fixtures.
  const floor=box(scene,mat(0x566373,0,.95),0,-.026,0,4.8,.05,4.8)
  floor.name="bed"
  floor.castShadow=false
  floor.material.envMapIntensity=.14
  steel.envMapIntensity=.35
  const grid=new T.GridHelper(4.8,48,0x142237,0x172335)
  grid.material.transparent=true
  grid.material.opacity=.55
  scene.add(grid)
  const stripe=new T.MeshBasicMaterial({color:0xfccc3c,transparent:true,opacity:.74,side:T.DoubleSide})
  const ring=new T.Mesh(new T.RingGeometry(.925,.957,144),stripe)
  ring.position.y=.001
  ring.rotation.x=-pi/2
  ring.name="lane"
  scene.add(ring)
  const safety=mat(0xffc128,.22,.36)
  const transfer=group(scene)
  const plate=group(transfer,-X,0,Z)
  for(const x of [-.144,.144])for(const z of [-.144,.144]){
    cyl(plate,black,x,.013,z,.028,.025)
    box(plate,steel,x,.1,z,.045,.17,.045,.003)
    box(plate,iron,x,.1,z+.023,.012,.16,.003)
  }
  box(plate,black,0,.183,0,.377,.044,.377,.006)
  box(plate,mat(0x92999c,.44,.58),0,.211,0,.38,.018,.38,.004)
  for(const x of [-1,1])for(const z of [-1,1]){
    cyl(plate,iron,x*.162,TABLE,z*.162,.008,.002)
    box(plate,orange,x*.066,TABLE,z*.045,.007,.002,.05)
    box(plate,orange,x*.045,TABLE,z*.066,.05,.002,.007)
  }
  for(const s of [-1,1]){
    for(const z of [-.43,.74]){
      box(transfer,black,X+s*.13,.081,z,.035,.162,.036,.003)
      box(transfer,iron,X+s*.148,.089,z,.003,.117,.017)
      cyl(transfer,iron,X+s*.13,.01,z,.033,.02)
    }
    box(transfer,iron,X+s*.154,.168,.16,.026,.064,1.36,.005)
    box(transfer,steel,X+s*.154,.197,.16,.026,.007,1.36)
    box(transfer,safety,X+s*.149,.201,.16,.013,.001,1.35)
    for(let i=0;i<31;i++)cyl(transfer,black,X+s*.168,.18,-.5+i*.044,.006,.004,'x')
  }
  for(const z of [-.43,.74])box(transfer,iron,X,.085,z,.26,.022,.022)
  for(let i=0;i<31;i++)cyl(transfer,steel,X,.182,-.5+i*.044,.02,.28,'x')
  scene.traverse(obj=>{if(obj.isMesh)obj.userData.fixed=true})
  const carrier=group(transfer,X,TABLE-.009,0)
  box(carrier,rubber,0,0,0,.28,.018,.28,.004)
  for(const side of [-1,1])box(carrier,orange,side*.113,.009,0,.006,.001,.25)
  // Softbox reflections on enamel and machined edges.
  const pixels=new Uint8Array(256*128*4)
  for(let j=0;j<128;j++)for(let i=0;i<256;i++){
    const strip=(i>16&&i<39||i>91&&i<144||i>195&&i<219)&&j>57&&j<108
    const l=strip||j>112?253:j<52?118:j<64?48:148
    pixels.set([l,l,Math.min(l+4,255),255],(j*256+i)*4)
  }
  const studio=new T.DataTexture(pixels,256,128)
  studio.mapping=T.EquirectangularReflectionMapping
  studio.colorSpace=T.SRGBColorSpace
  studio.needsUpdate=true
  scene.environment=studio
  scene.environmentIntensity=1.25
  let castings, fitted
  const basis=new T.Matrix4(),vx=new V(),vy=new V(),vz=new V()
  const obstacle=group(scene,post.pos.x,0,post.pos.z)
  const warning=mat(0xffa41a)
  box(obstacle,warning,0,.55,0,.09,1.1,.09,.006)
  for(let i=0;i<5;i++)box(obstacle,black,0,1.04-.12*i,0,.091,.05,.091,.002)
  box(obstacle,iron,0,.014,0,.18,.028,.18,.004)
  const envelopes=group(scene)
  const overlay=new T.MeshBasicMaterial({color:0x45e6fc,opacity:.24,transparent:true,depthWrite:false})
  const overlays=[]
  function showVolumes(cell){
    envelopes.visible=!!cell.showShapes
    if(!envelopes.visible)return
    const parts=shells(cell.arm,cell.pads.map(b=>b.translation()))
    overlays.forEach((m,i)=>m.visible=i<parts.length)
    parts.forEach((s,i)=>{
      if(!overlays[i]){
        const mesh=new T.Mesh(new T.BoxGeometry(),overlay)
        envelopes.add(mesh)
        overlays.push(mesh)
      }
      const shape=overlays[i]
      shape.position.copy(s.pos)
      shape.scale.set(...s.half.map(n=>2*n))
      shape.quaternion.setFromRotationMatrix(basis.makeBasis(vx.copy(s.basis.x),vy.copy(s.basis.y),vz.copy(s.basis.z)))
    })
  }
  const cubes=[orange,iron,orange].map(m=>{
    const cube=group(scene)
    box(cube,m,0,0,0,.08,.08,.08,.003)
    for(const s of [-1,1])box(cube,white,0,.012,s*.04,.046,.006,.0005)
    return cube
  })
  const focus=new V(0,.60,.20)
  const stations=new Map()
  let w,h,playing
  return (cell,azimuth,elevation,zoom,inspect,running=false)=>{
    if(w!==canvas.clientWidth||h!==canvas.clientHeight||(software&&playing!==running)){
      playing=running
      w=canvas.clientWidth;h=canvas.clientHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
      renderer.setSize(w,h,software?running:false)
    }
    const aspect=w/h,{points,tcp}=cell.arm
    const job=cell.job
    const detail={
      shoulder:[points[1],points[2],.42],elbow:[points[3],points[4],.36],
      wrist:[points[5],points[8],.29],jaws:[points[8],tcp,job?.172:.25]
    }[inspect]
    let size
    if(detail){
      focus.copy(detail[0]).lerp(detail[1],.5)
      size=detail[2]*Math.max(1,1/aspect)
    }else if(job){
      const f=inspect==='piece'?1:inspect==='auto'?Math.min(1,cell.elapsed*DT/1.45):0
      const mix=f*f*(3-2*f)
      const board=job==='solder'
      focus.set(.247,.496,.248).lerp(new V(origin.x,origin.y+(board?.015:.03),origin.z),mix)
      const full=Math.max(.78,.94/aspect)
      const close=board?Math.max(.083,.117/aspect):Math.max(.135,.178/aspect)
      size=full*(close/full)**mix
      elevation=Math.min(1.52,elevation+mix*.44)
      azimuth+=mix*.37
    }else{
      focus.set(0,.60,.20)
      size=Math.max(.98,1.29/aspect)
    }
    size/=zoom
    camera.aspect=aspect
    camera.fov=2*Math.atan(size/4)*180/pi
    camera.position.setFromSphericalCoords(4,pi/2-elevation,azimuth).add(focus)
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    if(!castings||fitted!==cell.tool){
      castings?.dispose()
      fitted=cell.tool
      castings=makeCastings(T,RoundedBoxGeometry,scene,fitted)
    }
    castings.update(cell.arm,cell.pads.map(p=>p.translation()))
    transfer.visible=!job
    const station=job?job+'/'+cell.profile:'transfer'
    scene.userData.station=job?station+cell.params[0]:station
    if(job&&!stations.has(station)){
      stations.set(station,workstation(T,{group,mat,box,cyl,part,steel,iron,black,orange},scene,job,cell.profile))
    }
    for(const [name,fixture] of stations){
      fixture.root.visible=station===name
      if(fixture.root.visible)fixture.update(cell)
    }
    obstacle.visible=!job&&cell.obstacle
    warning.color.setHex(cell.fault==='Collision stop'?0xe43510:0xffa41a)
    showVolumes(cell)
    if(!job)carrier.position.z=cell.belt.translation().z
    cubes.forEach((cube,i)=>{
      const b=cell.blocks[i]
      cube.visible=!!b
      if(b){cube.position.copy(b.translation());cube.quaternion.copy(b.rotation())}
    })
    renderer.render(scene,camera)
  }
}
