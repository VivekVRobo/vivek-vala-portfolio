// All machining dimensions here are millimetres in rigid mounting frames.
// The same mounts and local limits are used by the renderer and interlock.
import {mounts,bounds,bodyNames} from './assembly.mjs'
import {UPPER,FORE,WRIST} from './robot.mjs'
export function makeCastings(T,Round,scene,tool){
  const pi=Math.PI,U=UPPER*1000,F=FORE*1000
  const paint=(color,metalness=.12,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const yellow=paint(0xffbd04,.15,.28),gold=paint(0xe28c00,.16,.4),light=paint(0xffda43,.2,.29)
  const graphite=paint(0x242931,.49,.34),black=paint(0x0e1216,.18,.5),iron=paint(0x525a60,.69,.36)
  const nickel=paint(0xc3c9cd,.79,.28),chrome=paint(0xedebe4,.8,.2),ice=paint(0x42cce4)
  const copper=paint(0xc97b48,.58,.26),ceramic=paint(0xe5e1d6),teal=paint(0x187c94,.3,.27)
  const materials=[copper,ceramic,teal,yellow,gold,light,graphite,black,iron,nickel,chrome,ice]
  const bodies=(tool.job?[...bodyNames.slice(0,6),tool.title]:bodyNames).map(name=>{
    const part=new T.Group()
    part.name=name
    part.scale.setScalar(.001)
    return part
  })
  const cache=new Map()
  let root
  function mesh(key,make,m,x,y,z){
    if(!cache.has(key))cache.set(key,make())
    const obj=new T.Mesh(cache.get(key),m)
    obj.position.set(x,y,z)
    root.add(obj)
    return obj
  }
  function box(m,x,y,z,w,h,d,r=0){
    return mesh(['b',w,h,d,r].join(),()=>r?new Round(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
  }
  function cyl(m,x,y,z,r,d,axis='z',top=r,segments=r<7?10:48){
    const obj=mesh(['c',r,d,top,segments].join(),()=>new T.CylinderGeometry(top,r,d,segments),m,x,y,z)
    if(axis==='z')obj.rotation.x=pi/2
    if(axis==='x')obj.rotation.z=-pi/2
    return obj
  }
  // Chamfered, non-circular sections for cast links, inspection covers and ribs.
  function cast(m,coords,z0,z1,bevel=3){
    const shape=new T.Shape(coords.map(([x,y])=>new T.Vector2(x,y)))
    return mesh(['p',coords,z0,z1,bevel].join(),()=>new T.ExtrudeGeometry(shape,{
      depth:z1-z0-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,steps:1
    }),m,0,0,z0+bevel)
  }
  function head(x,y,z,r,side=1){
    cyl(nickel,x,y,z,r,2)
    cyl(black,x,y,z+side*1.05,r*.55,.4,'z',r*.55,6)
  }
  function hub(x,y,z,side,r){
    cyl(gold,x,y,z+side*1,r,3)
    cyl(black,x,y,z+side*4,r*.96,5)
    cyl(graphite,x,y,z+side*9,r*.90,7)
    cyl(iron,x,y,z+side*13,r*.64,2)
    cyl(black,x,y,z+side*14,r*.58,2)
    cyl(graphite,x,y,z+side*15,r*.49,2)
    cyl(nickel,x,y,z+side*16,r*.24,1.5)
    cyl(black,x,y,z+side*17,r*.155,2,'z',r*.155,6)
    for(let i=0;i<8;i++){
      const a=i*pi/4+.18
      head(x+Math.cos(a)*r*.77,y+Math.sin(a)*r*.77,z+side*13,r*.051,side)
    }
    box(light,x,y+r*.48,z+side*16,4,r*.15,1)
  }
  // Cast plinth, radial reinforcing webs, anchor bosses and slew bearing.
  root=bodies[0]
  cyl(black,0,11,0,226,22,'y')
  cyl(iron,0,25,0,224,8,'y')
  cyl(graphite,0,87,0,205,120,'y',170)
  for(let j=0;j<14;j++){
    const a=j*2*pi/14
    const rib=cast(yellow,[[171,34],[216,34],[182,143],[156,143]],-8,8,3)
    rib.rotation.y=a
    rib.position.set(-5*Math.sin(a),0,-5*Math.cos(a))
    const x=201*Math.cos(a+pi/14),z=-201*Math.sin(a+pi/14)
    cyl(nickel,x,33,z,11,9,'y')
    cyl(black,x,38,z,5,3,'y',5,6)
  }
  cyl(gold,0,146,0,183,12,'y')
  cyl(yellow,0,174,0,184,49,'y',164)
  cyl(yellow,0,203,0,164,12,'y')
  for(let i=0;i<16;i++){
    const a=i*pi/8,x=150*Math.cos(a),z=150*Math.sin(a)
    cyl(iron,x,211,z,7,6,'y',7,6)
    cyl(black,x,214,z,3,1,'y',3,6)
  }
  cyl(black,0,216,0,136,14,'y')
  cyl(nickel,0,224,0,132,4,'y')
  cyl(graphite,0,232,0,131,12,'y')
  // Turntable and fixed side of the shoulder bearing.
  root=bodies[1]
  cyl(yellow,0,-164,-21,99,26,'y',97)
  cast(yellow,[[-106,-152],[99,-152],[93,-60],[77,41],[20,85],[-70,63],[-114,-56]],-101,66,10)
  cyl(yellow,0,0,-19,103,167)
  cyl(gold,0,0,67,98,7)
  cyl(black,0,0,75,89,9)
  hub(0,0,-103,-1,76)
  box(graphite,-108,-89,-30,26,67,94,7)
  for(let j=0;j<4;j++)box(iron,-122,-110+j*14,-30,3,5,66,1)
  // Upper link. Two disjoint layers meet at the bearing lands.
  root=bodies[2]
  cyl(iron,0,0,91,89,11)
  cyl(yellow,0,0,164,116,135)
  cyl(yellow,0,0,238,109,15)
  hub(0,0,246,1,81)
  cast(yellow,[[0,-103],[136,-108],[400,-83],[U-32,-82],[U+6,-42],[U+4,50],[U-60,85],[176,106],[10,103]],99,234,13)
  cyl(yellow,U,0,164,102,134)
  cyl(black,U,0,91,78,11)
  cyl(iron,U,0,234,92,7)
  hub(U,0,238,1,79)
  for(const s of [-1,1]){
    const z=s===1?234:99
    const panel=[[124,-56],[165,-70],[462,-52],[494,-31],[464,42],[154,59],[124,43]]
    cast(gold,panel,s===1?z-1:z-6,s===1?z+6:z+1,2)
    cast(yellow,[[131,-51],[165,-63],[460,-45],[485,-29],[460,35],[158,52],[131,39]],s===1?z+4:z-10,s===1?z+10:z-4,1.8)
    box(black,313,-14,z+s*11,289,27,3,1)
    box(iron,313,-15,z+s*13,264,9,1)
    box(light,205,18,z+s*11,67,5,2)
    for(const [x,y] of [[149,34],[149,-40],[454,23],[455,-34]])head(x,y,z+s*11,4,s)
  }
  // Elbow gearbox and stepped forearm. Cast end cap and motor on the back.
  root=bodies[3]
  cyl(iron,0,0,75,75,9)
  cyl(yellow,0,0,4,99,132)
  hub(0,0,-62,-1,80)
  box(yellow,-88,0,-2,88,121,121,19)
  box(black,-132,0,-2,8,85,85,4)
  cast(yellow,[[8,-87],[187,-87],[267,-62],[F-58,-51],[F-16,-40],[F-16,41],[F-78,56],[126,82],[8,86]],-57,64,10)
  for(const s of [-1,1]){
    const z=s>0?64:-57
    box(graphite,244,1,z+s*1.5,256,35,4,2)
    box(black,244,0,z+s*4,238,18,2)
    for(let j=0;j<4;j++)box(iron,135+j*11,0,z+s*5,4,14,1)
    box(light,338,0,z+s*5,23,4,1)
  }
  cyl(gold,F-120,0,7,63,11,'x')
  cyl(graphite,F-88,0,7,64,55,'x',61)
  cyl(nickel,F-68,0,7,62,5,'x')
  cyl(yellow,F,0,3,61,130)
  cyl(black,F,0,74,46,11)
  hub(F,0,-62,-1,48)
  // Each of the three wrist axes has its own body and mating plane.
  root=bodies[4]
  cyl(iron,0,0,91,47,11)
  cyl(yellow,0,0,150,56,107)
  hub(0,0,204,1,44)
  cyl(graphite,40,0,166,43,34,'x')
  root=bodies[5]
  cyl(nickel,-52,0,0,39,10,'x')
  cyl(graphite,-34,0,0,42,26,'x')
  cyl(yellow,0,-3,0,47,87,'y')
  cyl(black,0,45,0,39,9,'y')
  cyl(iron,0,51,0,29,4,'y')
  cyl(black,0,-57,0,43,23,'y')
  cyl(nickel,0,-74,0,44,12,'y')
  // Tool flange, adaptor, carriage and two independent jaw slides.
  root=bodies[6]
  const top=tool.z*1000+WRIST*1000-86
  const tx=-tool.x*1000,tz=-tool.y*1000
  cyl(iron,tx,top-6,tz,40,12,'y')
  cyl(black,tx,top-17,tz,38,10,'y')
  cyl(nickel,tx,top-24,tz,37,5,'y')
  if(tool.job){
    // In this mounting frame y = 0 is the wire end, iron tip or nozzle.
    const shaft=(m,lo,hi,r,r2=r)=>cyl(m,0,(hi+lo)/2,0,r,hi-lo,'y',r2)
    shaft(iron,top-46,top-25,29,36)
    if(tool.job==='weld'){
      shaft(copper,0,10,.6)
      shaft(chrome,9,19,4)
      shaft(copper,13,41,9,13)
      shaft(iron,41,47,13)
      shaft(black,47,86,14,16)
      shaft(nickel,86,99,18)
      shaft(graphite,99,top-45,23,29)
      for(let i=0;i<6;i++)shaft(black,114+8*i,118+8*i,28)
      shaft(yellow,174,197,30)
      for(const s of [-1,1])box(iron,25*s,159,0,12,86,23,4)
    }else if(tool.job==='solder'){
      shaft(chrome,0,13,.9,3)
      shaft(copper,13,21,3)
      shaft(nickel,21,64,4.5,6)
      shaft(iron,64,76,9)
      shaft(teal,76,top-44,12,15)
      for(let j=0;j<5;j++)shaft(black,79+j*5,81+j*5,13)
      shaft(copper,113,118,13)
      box(graphite,12,145,0,42,44,35,4)
      box(iron,22,106,0,12,50,18,3)
      cyl(copper,22,144,17,12,6)
      cyl(black,22,144,21,5,3)
      // Fine solder guide alongside the heater.
      cyl(iron,13,75,0,2,31,'y').rotation.z=-.38
      cyl(nickel,7,36,0,1.4,54,'y')
      cyl(copper,4.7,6.7,0,.5,8.6,'y').rotation.z=-.57
    }else if(tool.job==='seal'){
      // Metering valve with a replaceable conical nozzle and feed cartridge.
      shaft(nickel,0,15,1.6,3)
      shaft(ceramic,15,37,5,11)
      shaft(teal,37,47,12)
      shaft(iron,47,61,15,16)
      shaft(nickel,61,83,16)
      shaft(graphite,83,102,21)
      shaft(ceramic,102,176,20)
      shaft(teal,176,191,24)
      shaft(black,191,top-45,27)
      box(iron,-25,137,0,11,114,24,4)
      box(graphite,-24,100,0,24,31,34,5)
      cyl(copper,-37,101,0,8,14,'x')
      for(let j=0;j<7;j++)box(teal,-5,113+j*9,20,j%2?6:12,1.6,1.6)
      for(const y of [91,184])shaft(nickel,y,y+3,24)
    }else{
      shaft(copper,0,12,3,6)
      shaft(ceramic,12,24,9,13)
      shaft(nickel,24,37,14)
      shaft(black,37,55,19)
      shaft(teal,55,66,21)
      shaft(iron,66,96,26)
      box(graphite,0,156,0,66,134,62,6)
      for(const s of [-1,1]){
        box(teal,0,157,s*31,59,112,5,2)
        box(iron,0,183,s*34,37,29,3)
        box(ice,0,182,s*36,17,3,1)
        for(let i=0;i<5;i++)box(black,0,117+i*6,s*34,38,3,2)
        cyl(copper,35*s,160,0,8,13,'x')
      }
      shaft(black,222,top-45,31)
    }
  }else{
    cyl(graphite,tx,(top-24+107)/2,tz,31,top-24-107,'y')
    cyl(iron,0,110,0,39,9,'y')
    box(graphite,0,90,0,177,40,70,6)
    box(iron,0,70,0,158,7,55,2)
    for(const s of [-1,1]){
      box(black,0,90,35*s,108,26,3,1)
      box(ice,0,91,36*s,37,3,1)
      for(const x of [-75,75])head(x,90,35*s,4,s)
    }
    for(const s of [-1,1]){
      root=bodies[s===1?8:7]
      box(nickel,2*s,17,0,12,92,60,2)
      box(black,-6*s,0,0,4,60,62)
      for(const z of [-16,16])cyl(graphite,s*8,49,z,5,3,'x',5,6)
    }
  }
  // Batch machined details per rigid link and material to bound draw calls.
  const layouts=bounds(tool)
  for(const [index,body] of bodies.entries()){
    const sets=new Map()
    for(const child of body.children){
      child.updateMatrix()
      const src=child.geometry
      const g=src.index?src.toNonIndexed():src.clone()
      g.applyMatrix4(child.matrix)
      if(!sets.has(child.material))sets.set(child.material,[])
      sets.get(child.material).push(g)
    }
    body.clear()
    for(const [material,geos] of sets){
      const merged=new T.BufferGeometry()
      for(const key of ['position','normal']){
        const buffer=new Float32Array(geos.reduce((n,g)=>n+g.attributes[key].array.length,0))
        let offset=0
        for(const geo of geos){
          buffer.set(geo.attributes[key].array,offset)
          offset+=geo.attributes[key].array.length
        }
        merged.setAttribute(key,new T.BufferAttribute(buffer,3))
      }
      const group=new T.Mesh(merged,material)
      group.castShadow=group.receiveShadow=true
      body.add(group)
      for(const geo of geos)geo.dispose()
    }
    scene.add(body)
  }
  for(const g of cache.values())g.dispose()
  const basis=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  return {bodies,layouts,update(arm,jaws){
    mounts(arm,jaws).forEach(({p,x,y,z},i)=>{
      bodies[i].position.copy(p)
      bodies[i].quaternion.setFromRotationMatrix(basis.makeBasis(a.copy(x),b.copy(y),c.copy(z)))
    })
  },dispose(){
    for(const g of bodies){scene.remove(g);for(const m of g.children)m.geometry.dispose()}
    for(const m of materials)m.dispose()
  }}
}
