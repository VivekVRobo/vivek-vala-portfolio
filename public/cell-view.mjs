import * as T from './vendor/three.module.min.js'
import {RoundedBoxGeometry} from './vendor/rounded.js'
import {shells,post} from './clearance.mjs'
import {WRIST,UPPER,FORE} from './robot.mjs'
import {X,Z,TABLE} from './cell.mjs'

const V=T.Vector3, pi=Math.PI
export function createView(canvas){
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false})
  if(!context)return null
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.02,14)
  scene.background=new T.Color(0xeae9e4)
  const hemi=new T.HemisphereLight(0xfffaff,0xe0d8ce,1.12)
  const key=new T.DirectionalLight(0xfff6ee,1.82)
  key.position.set(-2,4,2)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-1.65,right:1.65,bottom:-1.6,top:1.6,near:.1,far:9})
  key.shadow.normalBias=.0016
  key.shadow.bias=-.00025
  key.shadow.mapSize.set(1024,1024)
  const rim=new T.DirectionalLight(0xffffff,.82)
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
  const floor=box(scene,mat(0xb8b8b4,0,.97),0,-.026,0,30,.05,30)
  floor.castShadow=false
  floor.material.envMapIntensity=.18
  steel.envMapIntensity=.35
  const grid=new T.GridHelper(12,48,0x888888,0x888888)
  grid.material.transparent=true
  grid.material.opacity=.15
  scene.add(grid)
  const plate=group(scene,-X,0,Z)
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
  // The bearing axes follow the same offset centres used by collision queries.
  const alloy=mat(0xc4c9ca,.73,.29),cap=mat(0x78bada,.15,.32),satin=mat(0x848c8e,.78,.24)
  const polished=mat(0xd4d6d5,.88,.2),blueLine=mat(0x528dae,.26)
  // Neutral softboxes for reflections along the cylindrical aluminium links.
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
  // Anchored pedestal, base ring and cable gland.
  box(scene,iron,0,.015,0,.28,.03,.28,.008)
  for(const x of [-.112,.112])for(const z of [-.112,.112]){
    cyl(scene,polished,x,.035,z,.013,.012)
    cyl(scene,black,x,.042,z,.006,.002)
  }
  cyl(scene,satin,0,.041,0,.095,.022)
  cyl(scene,alloy,0,.072,0,.093,.05,'y',.085)
  cyl(scene,rubber,0,.098,0,.084,.01)
  cyl(scene,alloy,0,.145,0,.085,.087)
  cyl(scene,polished,0,.113,0,.086,.006)
  hose(scene,[[0,.064,-.075],[0,.06,-.158],[-.045,.018,-.25],[-.12,.01,-.32],[-.16,.008,-.36]],.009)
  box(scene,satin,-.16,.002,-.36,.128,.006,.102,.003)
  cyl(scene,black,-.16,.005,-.36,.022,.012)
  for(const x of [-.21,-.11])for(const z of [-.395,-.325])cyl(scene,iron,x,.006,z,.004,.002)
  cyl(scene,rubber,0,.061,-.097,.02,.047,'z')
  const basis=new V(0,1,0),direction=new V()
  function span(g,a,b){
    g.position.copy(a)
    direction.subVectors(b,a).normalize()
    g.quaternion.setFromUnitVectors(basis,direction)
  }
  function bearing(r,len,side=1){
    const g=group(scene)
    const lip=r>.07?r*.80:r*.94
    const rear=r>.07?r*.65:r*.36
    const face=side===1?len+lip:-lip
    const bottom=side===1?-rear:len+rear
    cyl(g,alloy,0,(face+bottom)/2,0,r,len+lip+rear)
    cyl(g,satin,0,face,0,r*1.01,.007)
    cyl(g,rubber,0,face+side*.005,0,r*.968,.005)
    cyl(g,cap,0,face+side*.014,0,r*.959,.017)
    cyl(g,blueLine,0,face+side*.022,0,r*.84,.002)
    cyl(g,cap,0,face+side*.023,0,r*.81,.002)
    for(let i=0;i<8;i++){
      const a=i*pi/4+.18,x=Math.cos(a)*r*.895,z=Math.sin(a)*r*.895
      cyl(g,iron,x,face+side*.023,z,.0036,.002)
      cyl(g,black,x,face+side*.024,z,.0018,.001)
    }
    cyl(g,satin,0,bottom,0,r*.94,.012)
    cyl(g,alloy,0,bottom-side*.008,0,r*.8,.01)
    return g
  }
  function linkTube(l,r){
    const g=group(scene)
    cyl(g,alloy,0,l/2,0,r,l-.098)
    for(const s of [-1,1]){
      const at=u=>s===1?u:l-u
      cyl(g,alloy,0,at(.072),0,r*1.12,.057)
      cyl(g,polished,0,at(.101),0,r*1.13,.009)
      cyl(g,rubber,0,at(.108),0,r*1.045,.006)
      cyl(g,satin,0,at(.116),0,r*1.02,.008)
      cyl(g,polished,0,at(.123),0,r*1.015,.003)
    }
    return g
  }
  const segments=[null,bearing(.086,.158),linkTube(UPPER,.055),bearing(.078,.09,-1),
    linkTube(FORE,.047),bearing(.06,.10615),bearing(.055,.11985,-1),bearing(.052,WRIST-.038,-1)]
  const nose=segments[7]
  for(const [m,y,r,h] of [[black,.096,.049,.008],[polished,.105,.049,.01],[iron,.113,.041,.007]]){
    cyl(nose,m,0,y,0,r,h)
  }
  const mount=group(scene)
  cyl(mount,black,0,.5,0,.037,1)
  for(const t of [.13,.22,.82])cyl(mount,satin,0,t,0,.038,.045)
  const tool=group(scene)
  box(tool,black,0,.09,0,.175,.04,.068,.006)
  box(tool,steel,0,.071,0,.147,.008,.053,.002)
  box(tool,iron,0,.091,.034,.076,.022,.002)
  box(tool,orange,0,.091,.035,.041,.003,.001)
  for(const x of [-.073,.073])cyl(tool,steel,x,.091,.035,.005,.002,'z')
  const pads=[-1,1].map(s=>{
    const finger=group(scene)
    box(finger,steel,.002*s,.022,0,.012,.1,.062,.002)
    box(finger,rubber,-.006*s,0,0,.004,.06,.062)
    for(const z of [-.017,.017])cyl(finger,iron,.008*s,.048,z,.005,.002,'x')
    return finger
  })
  const obstacle=group(scene,post.pos.x,0,post.pos.z)
  const warning=mat(0xffa41a)
  box(obstacle,warning,0,.49,0,.09,.98,.09,.006)
  for(let i=0;i<5;i++)box(obstacle,black,0,.93-.12*i,0,.091,.05,.091,.002)
  box(obstacle,iron,0,.014,0,.18,.028,.18,.004)
  const envelopes=group(scene)
  const overlay=new T.MeshBasicMaterial({color:0xff5f11,opacity:.25,transparent:true,depthWrite:false})
  const overlays=[]
  function showVolumes(cell){
    envelopes.visible=!!cell.showShapes
    if(!envelopes.visible)return
    const parts=shells(cell.arm,cell.pads.map(b=>b.translation()))
    parts.forEach((s,i)=>{
      if(!overlays[i]){
        const geometry=s.half?new T.BoxGeometry(...s.half.map(n=>n*2)):new T.CapsuleGeometry(s.r,s.a?direction.subVectors(s.b,s.a).length():0,6,18)
        const mesh=new T.Mesh(geometry,overlay)
        envelopes.add(mesh)
        overlays.push(mesh)
      }
      const shape=overlays[i]
      if(s.half)shape.position.copy(s.pos)
      else{
        span(shape,s.a,s.b)
        shape.position.add(s.b).multiplyScalar(.5)
      }
    })
  }
  const cubes=[orange,iron,orange].map(m=>{
    const cube=group(scene)
    box(cube,m,0,0,0,.08,.08,.08,.003)
    for(const s of [-1,1])box(cube,white,0,.012,s*.04,.046,.006,.0005)
    return cube
  })
  const focus=new V(0,.446,.22)
  let w,h
  return (cell,azimuth,elevation,zoom)=>{
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.clientWidth;h=canvas.clientHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
      renderer.setSize(w,h,false)
    }
    const aspect=w/h, size=Math.max(.72,1.19/aspect)/zoom
    Object.assign(camera,{left:-size*aspect,right:size*aspect,top:size,bottom:-size})
    camera.position.setFromSphericalCoords(4,pi/2-elevation,azimuth).add(focus)
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    const {points,tcp}=cell.arm
    for(let i=1;i<segments.length;i++)span(segments[i],points[i],points[i+1])
    const end=new V(tcp.x,tcp.y+.107,tcp.z)
    span(mount,points[8],end)
    mount.scale.y=end.distanceTo(points[8])
    obstacle.visible=cell.obstacle
    warning.color.setHex(cell.fault==='Collision stop'?0xe43510:0xffa41a)
    showVolumes(cell)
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
