// Process fixtures use the same metre-space datum and paths as the planner.
import {origin} from './jobs.mjs'
import {seams,contour} from './profiles.mjs'
import {DT} from './cell.mjs'
export function workstation(T,{group,mat,box,cyl,part,steel,iron,black,orange},scene,job,profile){
  const root=group(scene,origin.x,origin.y,origin.z),bed=group(root)
  const lit=color=>new T.MeshBasicMaterial({color})
  const copper=mat(0xe3a047,.45,.28),blue=mat(0x15617b,.3),dark=mat(0x252d35,.42)
  const silver=mat(0x8997a4,.68,.31),ivory=mat(0xf2eedc),baked=mat(0x544138,.45)
  const board=job==='solder',weld=job==='weld',laser=job==='laser',seal=job==='seal'
  // Welded frame, adjustable feet, recessed tray and bolted cross rails.
  for(const side of [-1,1]){
    for(const z of [-.115,.115]){
      const x=.177*side
      cyl(bed,black,x,-.291,z,.027,.018)
      box(bed,iron,x,-.171,z,.035,.227,.034,.003)
      box(bed,black,x,-.17,z+.017,.008,.207,.002)
    }
    box(bed,dark,.178*side,-.051,0,.06,.076,.296,.003)
    box(bed,silver,.18*side,-.012,0,.056,.012,.296,.002)
    box(bed,iron,0,-.061,side*.131,.4,.055,.036,.002)
    box(bed,blue,0,-.030,side*.131,.30,.014,.036)
    for(let j=-4;j<=4;j++)cyl(bed,black,.032*j,-.022,side*.131,.004,.002)
  }
  box(bed,dark,0,-.095,0,.39,.019,.245,.003)
  box(bed,orange,-.124,-.06,.149,.058,.010,.001)
  const test=box(root,orange,0,.035,0,.024,.07,.024,.001)
  const holder=group(root),clamps=group(holder)
  const deck=group(holder)
  if(!laser){
    box(deck,iron,0,-.039,0,.33,.046,.209,.002)
    for(let i=-8;i<=8;i++){
      box(deck,silver,i*.018,-.011,0,.016,.01,.197,.001)
      for(const z of [-.09,.09])cyl(deck,dark,i*.018,-.006,z,.003,.0005)
    }
  }
  for(const side of [-1,1]){
    const x=side*(board?.092:.135),span=board?.036:.062
    for(const z of [-span,span]){
      box(clamps,black,x+.005*side,-.002,z,.017,.011,.026,.002)
      box(clamps,blue,x,.009,z,.034,.012,.028,.002)
      cyl(clamps,iron,x+.005*side,.017,z,.008,.005)
      cyl(clamps,steel,x+.005*side,.022,z,.006,.006)
      cyl(clamps,black,x+.005*side,.025,z,.003,.001)
      box(clamps,dark,x-.012*side,.0015,z,.009,.003,.023)
    }
  }
  const marks=[],guide=[],lands=[],fillets=[],nets=[],welds=[]
  // Extrusions lie in the XZ fixture plane with the top face at the datum.
  function extrude(outline,material,depth,parent=deck){
    const g=new T.ExtrudeGeometry(outline,{bevelEnabled:false,depth})
    g.rotateX(-Math.PI/2)
    return part(parent,g,material,0,-depth,0)
  }
  function outline(curve){
    const path=new T.Shape()
    for(let i=0;i<128;i++){
      const [x,z]=curve.at(i/128)
      if(i===0)path.moveTo(x,-z)
      else path.lineTo(x,-z)
    }
    path.closePath()
    return path
  }
  const gasket=mat(0x00bca9,.08,.3)
  let sealPath
  const route=laser||seal?contour(profile):null
  const gold=mat(0xffb438,.39,.38),tin=mat(0xd4dce3,.65,.21)
  const hot=lit(0xff7d17),ice=lit(0x7deaff),white=lit(0xfffff0),mark=mat(0x313032,.16)
  let slug,sheet,trace,light,spot,contact,wire,glow
  const sparks=[]
  if(board){
    const resin=mat(0x075942,.09,.54),traceMat=mat(0x54a580,.1,.5)
    box(deck,dark,0,-.0046,0,.168,.0028,.103)
    box(deck,resin,0,-.0024,0,.17,.0016,.105,.0007)
    for(const s of [-1,1]){
      box(deck,ivory,0,-.00155,s*.049,.157,.00012,.00045)
      box(deck,ivory,s*.079,-.00155,0,.00045,.00012,.098)
      for(const z of [-.041,.041]){
        cyl(deck,copper,s*.072,-.0015,z,.004,.0003)
        cyl(deck,black,s*.072,-.0013,z,.002,.0003)
      }
      const x=s*.057
      for(let j=0;j<2;j++){
        cyl(deck,iron,x,.004,-.033+j*.017,.0065,.011)
        cyl(deck,silver,x,.0096,-.033+j*.017,.006,.0004)
        box(deck,black,x,.010,-.033+j*.017,.008,.00035,.0007)
      }
      for(let j=0;j<4;j++){
        box(deck,ivory,s*.036,-.0008,-.038+j*.009,.011,.0018,.004)
        box(deck,baked,s*.036,0,-.038+j*.009,.006,.001,.004)
      }
    }
    box(deck,black,0,.0005,-.025,.042,.004,.023,.0015)
    box(deck,iron,0,.0026,-.025,.022,.0003,.001)
    cyl(deck,ivory,-.017,.0026,-.032,.0014,.0003)
    for(let i=0;i<12;i++)for(const s of [-1,1]){
      box(deck,steel,(i-5.5)*.0033,-.00075,-.025+s*.013,.0013,.0016,.004)
    }
    for(let i=0;i<8;i++){
      const network=group(holder)
      nets.push(network)
      // The dual row routes the second bank towards the edge contacts.
      box(network,traceMat,0,-.0015,.012,.0012,.00016,.045)
      box(network,ivory,0,-.0014,.004,.006,.00015,.0008)
      for(let j=0;j<3;j++)box(network,copper,(j-1)*.003,-.0014,.042,.0016,.0002,.009)
      lands.push(cyl(network,gold,0,-.0008,0,.004,.0016))
      fillets.push(cyl(network,tin,0,.0008,0,.0039,.0016,'y',.0016))
    }
    wire=cyl(root,tin,0,.00165,0,.00043,.0036)
    wire.rotation.z=-.57
    contact=lit(0xff8833)
    spot=cyl(root,contact,0,.0002,0,.003,.0004)
  }else{
    if(weld){
      const cuts=seams(profile,160)
      const ends=cuts.map(({angle,z})=>[z-.13*Math.tan(angle),z+.13*Math.tan(angle)])
      const edges=[[-.085,-.085],...ends,[.085,.085]]
      for(let j=1;j<edges.length;j++){
        const shape=new T.Shape()
        const [a,b]=edges[j-1],[c,d]=edges[j]
        const low=j===1?0:.001,high=j===edges.length-1?0:.001
        shape.moveTo(-.13,-a-low)
        shape.lineTo(.13,-b-low)
        shape.lineTo(.13,-d+high)
        shape.lineTo(-.13,-c+high)
        shape.closePath()
        extrude(shape,silver,.006)
      }
      for(const [index,cut] of cuts.entries()){
        const line=group(root,0,0,cut.z)
        line.rotation.y=-cut.angle+Math.PI*index
        box(line,black,0,-.004,0,.26/Math.cos(cut.angle),.002,.002)
        const tint=[0x88705a,0x60596b,0x485065].map(color=>box(line,mat(color,.42,.5),0,0,0,1,.00012,1))
        const bead=cyl(line,iron,0,.0002,0,.5,1,'x')
        const ripples=Array.from({length:100},(_,i)=>cyl(line,i%3?steel:silver,0,.0002,0,.5,1,'x'))
        welds.push({tint,bead,ripples})
      }
    }else if(seal){
      const flange=new T.Shape()
      flange.moveTo(-.12,.079)
      for(const [x,y] of [[.12,.079],[.13,.069],[.13,-.069],[.12,-.079],[-.12,-.079],[-.13,-.069],[-.13,.069]])flange.lineTo(x,y)
      flange.closePath()
      flange.holes.push(outline(contour(profile,.011)))
      for(const side of [-1,1]){
        for(const x of [-.095,0,.095]){
          const hole=new T.Path()
          hole.absarc(x,side*.061,.0055,0,2*Math.PI,false)
          flange.holes.push(hole)
          cyl(deck,black,x,-.006,side*.061,.0055,.0003)
        }
        for(const x of [-.095,.095]){
          cyl(deck,iron,x,-.006,0,.006,.0004)
          const hole=new T.Path()
          hole.absarc(x,0,.006,0,2*Math.PI,false)
          flange.holes.push(hole)
        }
      }
      extrude(flange,mat(0xb0bbc3,.58,.34),.006)
      // A continuous half-tube with a circular crown, following the valve.
      // The cross-section is updated when flow or travel speed changes.
      const count=192, sides=8
      const geometry=new T.BufferGeometry()
      const xyz=new T.BufferAttribute(new Float32Array((count+1)*(sides+1)*3),3)
      const indices=[]
      for(let j=0;j<count;j++)for(let k=0;k<sides;k++){
        const i=j*(sides+1)+k
        indices.push(i,i+sides+1,i+1,i+1,i+sides+1,i+sides+2)
      }
      geometry.setAttribute('position',xyz)
      geometry.setIndex(indices)
      const bead=part(root,geometry,gasket,0,.00002,0)
      let width
      sealPath=(dia,done)=>{
        if(dia!==width){
          width=dia
          for(let j=0;j<=count;j++){
            const t=j/count,[x,z]=route.at(t)
            const [x0,z0]=route.at((t+1-.0001)%1),[x1,z1]=route.at((t+.0001)%1)
            const a=Math.atan2(z1-z0,x1-x0)
            for(let k=0;k<=sides;k++){
              const phi=Math.PI*k/sides,r=dia/2*Math.cos(phi)
              xyz.setXYZ(j*(sides+1)+k,x-r*Math.sin(a),dia/2*Math.sin(phi),z+r*Math.cos(a))
            }
          }
          xyz.needsUpdate=true
          geometry.computeVertexNormals()
          geometry.computeBoundingBox()
          geometry.computeBoundingSphere()
        }
        geometry.setDrawRange(0,Math.round(count*done)*sides*6)
        bead.visible=done>0
      }
    }else{
      // Slats leave the whole slot clear. A released slug falls to the tray.
      for(const s of [-1,1]){
        box(deck,iron,0,-.038,s*.070,.31,.076,.012)
        box(deck,iron,s*.114,-.038,0,.012,.076,.17)
      }
      box(deck,dark,0,-.0715,0,.185,.009,.11)
      const shape=new T.Shape()
      shape.moveTo(-.13,-.085);shape.lineTo(.13,-.085);shape.lineTo(.13,.085);shape.lineTo(-.13,.085);shape.closePath()
      const insert=outline(route)
      shape.holes.push(insert)
      sheet=extrude(shape,silver,1,root)
      sheet.userData.fixed=true
      slug=extrude(insert,silver,1,root)
      for(let i=0;i<128;i++){
        const [x,z]=route.at(i/128),[u,v]=route.at((i+1)/128)
        const segment=box(root,mark,(x+u)/2,.00012,(z+v)/2,Math.hypot(u-x,v-z)+.0002,.00032,.0015)
        segment.rotation.y=-Math.atan2(v-z,u-x)
        marks.push(segment)
      }
    }
    for(let i=0;i<(welds.length||1)*48;i++)guide.push(cyl(root,blue,0,.0001,0,.0009,.0003))
    trace=group(root)
    if(seal){
      cyl(trace,gasket,0,.0025,0,.0012,.005)
    }else{
      const h=weld?.004:.002
      glow=cyl(trace,new T.MeshBasicMaterial({color:weld?0x53cafa:0xff6f1f,opacity:.35,
        transparent:true,depthWrite:false}),0,.00065,0,weld?.009:.004,.0003)
      glow.castShadow=false
      cyl(trace,white,0,h/2,0,.0009,h)
      cyl(trace,weld?ice:hot,0,.00065,0,weld?.0048:.0027,.0009)
      cyl(trace,white,0,.0012,0,weld?.003:.0015,.0005)
      light=new T.PointLight(weld?0x65d8ff:0xff9528,.02,.072,2)
      light.position.y=.007
      trace.add(light)
      for(let i=0;i<18;i++){
        const spark=box(trace,i%3?hot:white,0,0,0,.0006,.0038,.0006)
        spark.castShadow=false
        sparks.push(spark)
      }
    }
  }
  for(const g of [bed,deck,clamps])g.traverse(o=>{if(o.isMesh)o.userData.fixed=true})
  return {root,update(c){
    const {tcp}=c.arm,[size]=c.params,t=c.elapsed*DT
    const stop=c.fixtures.find(b=>b.test)
    test.visible=!!stop
    if(stop)test.position.set(stop.pos.x-origin.x,.035,stop.pos.z-origin.z)
    if(board){
      for(let i=0;i<8;i++){
        const p=c.lands[i]
        nets[i].visible=!!p
        if(!p)continue
        nets[i].position.x=p.x-origin.x
        lands[i].position.z=fillets[i].position.z=p.z-origin.z
        // Shared traces are drawn once on boards with aligned pairs.
        for(const item of nets[i].children)if(item!==lands[i]&&item!==fillets[i]){
          item.visible=profile!=='dual'||i<size/2
        }
        const f=c.fill[i]
        fillets[i].visible=f>0
        fillets[i].scale.setScalar(Math.max(.01,Math.cbrt(f)))
        fillets[i].position.y=.0008*fillets[i].scale.y
        lands[i].material=c.heat[i]>217?hot:gold
      }
      wire.visible=c.active&&c.heat[c.pad]>=220&&c.fill[c.pad]<1
      wire.position.x=tcp.x-origin.x+.00148
      wire.position.z=tcp.z-origin.z
      spot.position.x=tcp.x-origin.x
      spot.position.z=tcp.z-origin.z
      spot.visible=c.active&&c.fill[c.pad]<.05
      contact.color.setHex(c.heat[c.pad]>217?0xffec9d:0xe67831)
      return
    }
    const done=c.dry?0:c.progress
    if(laser){
      const depth=size/1000
      sheet.position.y=-depth
      slug.position.y=-depth-c.drop
      // Keep the released insert clear of the aperture as it drops.
      slug.scale.x=c.separated?1-.00016/route.halfWidth:1
      slug.scale.z=c.separated?1-.00016/route.halfDepth:1
      sheet.scale.y=slug.scale.y=depth
      deck.position.y=-depth
      marks.forEach((m,i)=>{
        m.visible=(i+.5)/marks.length<=done
        m.material=c.enough?mark:baked
      })
    }else if(seal){
      sealPath(c.width/1000,done)
    }else{
      const len=size/1000,dia=c.width/1000
      welds.forEach(({tint,bead,ripples},pass)=>{
        const fill=Math.min(1,Math.max(0,done*welds.length-pass))
        tint.forEach((m,i)=>{
          m.visible=fill>0
          m.position.set((fill-1)*len/2,.00009+i*.00009,0)
          m.scale.set(Math.max(.00001,fill*len),1,dia+(.010-.003*i)*Math.sqrt(c.input/.224))
        })
        bead.visible=fill>0
        bead.position.x=(fill-1)*len/2
        bead.scale.set(dia,Math.max(.00001,fill*len),dia)
        ripples.forEach((m,i)=>{
          m.visible=(i+1)*.002<=fill*len
          if(!m.visible)return
          m.position.x=-len/2+.001+.002*i
          m.scale.set(dia*1.08,.0012,dia*1.08)
          m.material=c.active&&pass===c.pass&&fill*len-.002*i<.006?hot:i%3?steel:silver
        })
      })
    }
    guide.forEach((g,i)=>{
      const u=i/guide.length,[x,z]=c.paths[Math.floor(i/48)].at((i%48)/48)
      g.visible=done===0||u>done
      g.position.set(x,.00014,z)
    })
    trace.visible=c.active
    if(!c.active)return
    trace.position.set(tcp.x-origin.x,0,tcp.z-origin.z)
    if(seal)return
    const intensity=weld?c.input/.224:Math.min(1.5,c.line/14)
    glow.scale.setScalar(Math.min(1.6,Math.sqrt(intensity)))
    light.intensity=.018*intensity
    sparks.forEach((s,i)=>{
      const age=(t+i*.0217)%.14
      const a=i*2.4,vy=.32+.065*(i%6),v=.17+.05*(i%5)
      const height=vy*age-4.905*age*age
      s.visible=height>.001&&i<Math.min(18,intensity*14)
      s.position.set(Math.cos(a)*age*v,height,Math.sin(a)*age*v)
      s.rotation.set(a,0,1.1)
    })
  }}
}
