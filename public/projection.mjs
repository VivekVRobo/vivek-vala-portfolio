// Software rasterizer for browsers without WebGL2. It shares the actual
// castings, all six axes, camera projections and guards with the GPU path.
export function projection(T,canvas){
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const view=new T.Matrix4(),mvp=new T.Matrix4(),normal=new T.Matrix3()
  const point=new T.Vector3(),eye=new T.Vector3(),sun=new T.Vector3(-2,4,2).normalize()
  const halfway=new T.Vector3(),shadowMatrix=new T.Matrix4()
  const projectToBed=new T.Matrix4().set(1,.5,0,0, 0,0,0,0, 0,-.5,1,0, 0,0,0,1)
  let w,h,dpr,frame,depth,base,baseDepth,key,bytes
  const work=new WeakMap()
  // Test local bounds against the four screen planes before rasterizing
  // the triangle data. Macro views leave most of the arm outside the frame.
  function outside(g,e){
    if(!g.boundingBox)g.computeBoundingBox()
    const {min,max}=g.boundingBox
    for(let i=0;i<2;i++)for(let s=-1;s<=1;s+=2){
      const a=e[3]+s*e[i],b=e[7]+s*e[4+i],c=e[11]+s*e[8+i]
      if(a*(a>0?max.x:min.x)+b*(b>0?max.y:min.y)+c*(c>0?max.z:min.z)+e[15]+s*e[12+i]<0)return true
    }
    return false
  }
  function bed(station){
    const id=station+view.elements.join()
    if(key===id)return false
    key=id
    ctx.fillStyle='#091322'
    ctx.fillRect(0,0,w,h)
    function xy(x,z){
      point.set(x,0,z).applyMatrix4(view)
      ctx.lineTo((1+point.x)*w/2,(1-point.y)*h/2)
    }
    ctx.beginPath()
    xy(-2.4,-2.4);xy(2.4,-2.4);xy(2.4,2.4);xy(-2.4,2.4)
    ctx.fillStyle='#566373'
    ctx.fill()
    ctx.lineWidth=.8*dpr
    ctx.strokeStyle='#2e3e53'
    for(let i=-24;i<=24;i++){
      ctx.beginPath();xy(i/10,-2.4);xy(i/10,2.4);ctx.stroke()
      ctx.beginPath();xy(-2.4,i/10);xy(2.4,i/10);ctx.stroke()
    }
    ctx.beginPath()
    for(const r of [.925,.957]){
      for(let i=0;i<=144;i++)xy(r*Math.cos(i*Math.PI/72),r*Math.sin(i*Math.PI/72))
      ctx.closePath()
    }
    ctx.fillStyle='#dbb641'
    ctx.fill('evenodd')
    bytes.set(ctx.getImageData(0,0,w,h).data)
    depth.fill(0)
    return true
  }
  // Barycentric triangle fill in screen space. Shadow pixels only darken
  // the bed once and are overwritten by every opaque surface.
  function draw(mesh,shadow){
    const g=mesh.geometry,m=mesh.material
    const xyz=g.attributes.position.array,n=g.attributes.normal.array,ix=g.index?.array
    mvp.multiplyMatrices(shadow?shadowMatrix:view,mesh.matrixWorld)
    if(outside(g,mvp.elements))return
    if(!work.has(g))work.set(g,new Float32Array(xyz.length*2))
    const screen=work.get(g)
    normal.getNormalMatrix(mesh.matrixWorld)
    const e=mvp.elements,l=normal.elements
    const color=m.color.getHex(),r=color>>16,green=(color>>8)&255,b=color&255
    const alpha=m.transparent?m.opacity:1
    const glossy=18+70*(m.metalness||0)
    for(let j=0,k=0;j<xyz.length;j+=3,k+=6){
      const x=xyz[j],y=xyz[j+1],z=xyz[j+2]
      const inv=1/(e[3]*x+e[7]*y+e[11]*z+e[15])
      screen[k]=w*.5*(1+(e[0]*x+e[4]*y+e[8]*z+e[12])*inv)
      screen[k+1]=h*.5*(1-(e[1]*x+e[5]*y+e[9]*z+e[13])*inv)
      if(shadow)continue
      screen[k+2]=inv
      const nx=n[j],ny=n[j+1],nz=n[j+2]
      const u=l[0]*nx+l[3]*ny+l[6]*nz,v=l[1]*nx+l[4]*ny+l[7]*nz,t=l[2]*nx+l[5]*ny+l[8]*nz
      const q=1/Math.sqrt(u*u+v*v+t*t)
      const diffuse=Math.max(0,(u*sun.x+v*sun.y+t*sun.z)*q)
      const rim=Math.max(0,(u*.27+v*.54-t*.80)*q)
      let spec=Math.max(0,(u*halfway.x+v*halfway.y+t*halfway.z)*q)
      spec*=spec;spec*=spec;spec*=spec;spec*=spec
      screen[k+3]=m.isMeshBasicMaterial?1:.61+.14*v*q+.44*diffuse+.25*rim
      screen[k+4]=spec*spec*glossy+rim**6*20
    }
    const count=Math.min(g.drawRange.count,ix?ix.length:xyz.length/3)
    for(let i=0;i<count;i+=3){
      const a=6*(ix?ix[i]:i),c=6*(ix?ix[i+1]:i+1),d=6*(ix?ix[i+2]:i+2)
      const x0=screen[a],y0=screen[a+1],x1=screen[c],y1=screen[c+1],x2=screen[d],y2=screen[d+1]
      const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0
      const det=dx*ey-dy*ex
      if(det>=-.00001)continue
      const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),right=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)))
      const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),bottom=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)))
      if(left>right||top>bottom)continue
      const du=ey/det,dv=-dy/det
      for(let y=top;y<=bottom;y++){
        let u=(left-x0)*du-(y-y0)*ex/det,v=(left-x0)*dv+(y-y0)*dx/det
        for(let x=left,p=y*w+left;x<=right;x++,p++,u+=du,v+=dv){
          const f=1-u-v
          if(u<-.00001||v<-.00001||f<-.00001)continue
          const k=p*4
          if(shadow){
            if(depth[p]!==0)continue
            depth[p]=-1
            bytes[k]*=.55;bytes[k+1]*=.59;bytes[k+2]*=.67
            continue
          }
          const z=f*screen[a+2]+u*screen[c+2]+v*screen[d+2]
          if(z<=depth[p])continue
          depth[p]=z
          const value=(f*screen[a+3]+u*screen[c+3]+v*screen[d+3])*alpha
          const shine=(f*screen[a+4]+u*screen[c+4]+v*screen[d+4])*alpha
          bytes[k]=r*value+shine+bytes[k]*(1-alpha)
          bytes[k+1]=green*value+shine+bytes[k+1]*(1-alpha)
          bytes[k+2]=b*value+shine+bytes[k+2]*(1-alpha)
        }
      }
    }
  }
  return {
    shadowMap:{},
    setPixelRatio(value){dpr=value},
    setSize(width,height,moving){
      const maxPixels=moving?310000:950000
      dpr=Math.min(Math.max(dpr,1.25),Math.sqrt(maxPixels/(width*height)))
      w=canvas.width=Math.max(1,Math.round(width*dpr))
      h=canvas.height=Math.max(1,Math.round(height*dpr))
      frame=ctx.createImageData(w,h)
      bytes=frame.data
      depth=new Float32Array(w*h)
      key=null
    },
    render(scene,camera){
      scene.updateMatrixWorld()
      camera.updateMatrixWorld()
      view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      shadowMatrix.multiplyMatrices(view,projectToBed)
      camera.getWorldDirection(eye).negate()
      halfway.addVectors(eye,sun).normalize()
      const refresh=bed(scene.userData.station)
      // Floor shadows do not fall on top of the workpiece. In a close
      // view the fixture fills the shot, so skip the extra floor pass.
      const shadows=camera.fov>5
      const fixed=[],opaque=[],overlays=[]
      scene.traverseVisible(obj=>{
        if(!obj.isMesh||obj.name==='lane'||obj.name==='bed')return
        if(obj.userData.fixed||obj.parent.name==='Pedestal'){
          if(refresh)fixed.push(obj)
        }else if(obj.material.transparent)overlays.push(obj)
        else opaque.push(obj)
      })
      if(refresh){
        if(shadows)for(const obj of fixed)draw(obj,true)
        for(const obj of fixed)draw(obj,false)
        base=bytes.slice()
        baseDepth=depth.slice()
      }else{
        bytes.set(base)
        depth.set(baseDepth)
      }
      if(shadows)for(const obj of opaque)draw(obj,true)
      for(const obj of opaque)draw(obj,false)
      for(const obj of overlays)draw(obj,false)
      ctx.putImageData(frame,0,0)
    }
  }
}
