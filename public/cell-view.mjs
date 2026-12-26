import * as T from './vendor/three.module.min.js'
import {RoundedBoxGeometry} from './vendor/rounded.js'
import {X,Z,TABLE,BASE,FORE,UPPER,WRIST} from './cell.mjs'

const V=T.Vector3, pi=Math.PI
export function createView(canvas){
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false})
  if(!context)return null
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.02,14)
  scene.background=new T.Color(0xeae9e4)
  const hemi=new T.HemisphereLight(0xfffaff,0xe0d8ce,1.85)
  const key=new T.DirectionalLight(0xfff6ee,2.05)
  key.position.set(-2,4,2)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-1.65,right:1.65,bottom:-1.6,top:1.6,near:.1,far:9})
  key.shadow.normalBias=.0016
  key.shadow.bias=-.00025
  key.shadow.mapSize.set(1024,1024)
  const rim=new T.DirectionalLight(0xffffff,1.35)
  rim.position.set(1,2,-3)
  scene.add(hemi,key,rim)
  const mat=(color,metalness=.1,roughness=.4)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const orange=mat(0xff590b,.14,.32),edge=mat(0xd84107),black=mat(0x24292e,.3),rubber=mat(0x181b20,.05,.8)
  const steel=mat(0xbec4c8,.43,.3),iron=mat(0x60676c,.4),white=mat(0xf6f5eb),blue=mat(0x2275c7,.18)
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
  function hose(parent,points,r=.009){
    const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
    return part(parent,new T.TubeGeometry(path,32,r,9,false),rubber,0,0,0)
  }
  // Machine bed, anchor feet and indexed roller conveyor.
  const floor=box(scene,mat(0xd7d6d1,0,.97),0,-.026,0,30,.05,30)
  floor.castShadow=false
  const grid=new T.GridHelper(12,120,0x989894,0x989894)
  grid.material.transparent=true
  grid.material.opacity=.19
  scene.add(grid)
  const plate=group(scene,-X,0,Z)
  for(const x of [-.144,.144])for(const z of [-.144,.144]){
    cyl(plate,black,x,.013,z,.028,.025)
    box(plate,steel,x,.1,z,.045,.17,.045,.003)
    box(plate,iron,x,.1,z+.023,.012,.16,.003)
  }
  box(plate,black,0,.183,0,.377,.044,.377,.006)
  box(plate,steel,0,.211,0,.38,.018,.38,.004)
  for(const x of [-1,1])for(const z of [-1,1]){
    cyl(plate,iron,x*.162,TABLE,z*.162,.008,.002)
    box(plate,orange,x*.066,TABLE,z*.045,.007,.002,.05)
    box(plate,orange,x*.045,TABLE,z*.066,.05,.002,.007)
  }
  for(const s of [-1,1]){
    for(const z of [-.14,.46]){
      box(scene,black,X+s*.13,.081,z,.035,.162,.036,.003)
      cyl(scene,iron,X+s*.13,.01,z,.033,.02)
    }
    box(scene,iron,X+s*.154,.168,.16,.02,.064,.71,.005)
    box(scene,steel,X+s*.154,.197,.16,.022,.007,.71)
    for(let i=0;i<16;i++)cyl(scene,black,X+s*.165,.182,-.17+i*.044,.006,.004,'x')
  }
  for(let i=0;i<16;i++)cyl(scene,steel,X,.182,-.17+i*.044,.02,.29,'x')
  const carrier=group(scene,X,TABLE-.009,0)
  box(carrier,rubber,0,0,0,.28,.018,.28,.004)
  for(const side of [-1,1])box(carrier,orange,side*.113,.009,0,.006,.001,.25)
  // Fixing flange and rotating turret.
  box(scene,black,0,.016,0,.32,.032,.32,.014)
  for(const x of [-.13,.13])for(const z of [-.13,.13])cyl(scene,steel,x,.037,z,.013,.013)
  cyl(scene,iron,0,.045,0,.155,.028)
  cyl(scene,black,0,.118,0,.145,.125,'y',.121)
  cyl(scene,steel,0,.185,0,.121,.015)
  const yaw=group(scene)
  cyl(yaw,orange,0,.219,0,.126,.054)
  cyl(yaw,edge,0,.255,0,.106,.021)
  box(yaw,orange,0,.33,0,.194,.195,.166,.039)
  box(yaw,black,0,.298,-.083,.13,.069,.039,.012)
  function pivot(parent,r,w){
    cyl(parent,orange,0,0,0,r,w,'x')
    for(const side of [-1,1]){
      const x=side*w/2
      cyl(parent,black,x,0,0,r*.83,.022,'x')
      cyl(parent,steel,x+side*.013,0,0,r*.66,.007,'x')
      cyl(parent,iron,x+side*.017,0,0,r*.41,.004,'x')
      for(let i=0;i<8;i++){
        const a=i*pi/4
        cyl(parent,rubber,x+side*.018,Math.sin(a)*r*.54,Math.cos(a)*r*.54,r*.056,.004,'x')
      }
    }
  }
  const shoulder=group(yaw,0,BASE,0)
  pivot(shoulder,.099,.218)
  const elbow=group(shoulder,0,0,UPPER)
  pivot(elbow,.08,.182)
  box(shoulder,orange,0,0,UPPER/2,.14,.14,UPPER,.042)
  for(const s of [-1,1]){
    box(shoulder,edge,s*.07,0,.218,.006,.085,.243,.003)
    box(shoulder,orange,s*.074,0,.218,.006,.065,.218,.003)
    for(let i=0;i<4;i++)box(shoulder,black,s*.078,0,.145+i*.016,.002,.035,.006)
  }
  hose(shoulder,[[.04,.065,.034],[.048,.118,.089],[.045,.093,.23],[.025,.106,.375],[.02,.07,.46]],.012)
  box(elbow,orange,0,0,.08,.123,.12,.25,.032)
  cyl(elbow,black,0,0,.191,.066,.035,'z')
  cyl(elbow,steel,0,0,.21,.063,.012,'z')
  cyl(elbow,orange,0,0,.303,.054,.18,'z',.045)
  cyl(elbow,edge,0,0,.368,.052,.013,'z')
  box(elbow,orange,0,0,.401,.11,.094,.09,.02)
  box(elbow,black,0,.039,-.081,.104,.094,.13,.02)
  for(let i=0;i<5;i++)box(elbow,iron,0,.086,-.115+i*.015,.071,.004,.006)
  hose(elbow,[[.02,.08,-.09],[.02,.132,-.04],[.02,.087,.09],[.02,.079,.16],[.02,.056,.19]])
  const wrist=group(elbow,0,0,FORE)
  pivot(wrist,.051,.115)
  cyl(wrist,orange,0,0,.055,.043,.092,'z')
  cyl(wrist,black,0,0,.099,.045,.019,'z')
  cyl(wrist,steel,0,0,.114,.044,.012,'z')
  const tool=group(scene)
  box(tool,black,0,.09,0,.175,.04,.068,.006)
  box(tool,steel,0,.071,0,.147,.008,.053,.002)
  box(tool,iron,0,.091,.034,.076,.022,.002)
  const pads=[-1,1].map(s=>{
    const finger=group(scene)
    box(finger,steel,.002*s,.022,0,.012,.1,.062,.002)
    box(finger,rubber,-.006*s,0,0,.004,.06,.062)
    return finger
  })
  const cubes=[blue,white,blue].map(m=>{
    const cube=group(scene)
    box(cube,m,0,0,0,.08,.08,.08,.003)
    for(const s of [-1,1])box(cube,m===white?iron:white,0,.012,s*.04,.046,.006,.0005)
    return cube
  })
  const focus=new V(0,.452,.17)
  let w,h
  return (cell,azimuth,elevation,zoom)=>{
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.clientWidth;h=canvas.clientHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
      renderer.setSize(w,h,false)
    }
    const aspect=w/h, size=Math.max(.72,1.04/aspect)/zoom
    Object.assign(camera,{left:-size*aspect,right:size*aspect,top:size,bottom:-size})
    camera.position.setFromSphericalCoords(4,pi/2-elevation,azimuth).add(focus)
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    const a=cell.arm.angles
    yaw.rotation.y=a[0]
    shoulder.rotation.x=-a[1]
    elbow.rotation.x=-a[2]
    wrist.rotation.x=-a[4]
    tool.position.copy(cell.arm.tcp)
    carrier.position.z=cell.belt.translation().z
    pads.forEach((pad,i)=>pad.position.copy(cell.pads[i].translation()))
    cubes.forEach((cube,i)=>{
      const b=cell.blocks[i]
      cube.visible=!!b
      if(b){cube.position.copy(b.translation());cube.quaternion.copy(b.rotation())}
    })
    renderer.render(scene,camera)
  }
}
