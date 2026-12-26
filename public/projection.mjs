// Accessible on machines with WebGL disabled. Project the same rigid-body
// poses onto a canvas with a simplified arm and support geometry.
import {X,Z,vec} from './cell.mjs'
export function projection(canvas){
 const ctx=canvas.getContext('2d')
 return (cell,az,alt,zoom)=>{
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  ctx.setTransform(d,0,0,d,0,0)
  ctx.fillStyle='#e7e6df'
  ctx.fillRect(0,0,w,h)
  const scale=zoom*Math.min(w/2.42,h/1.488)
  function project({x,y,z}){
    z-=.22;y-=.446
    const u=x*Math.cos(az)-z*Math.sin(az),v=x*Math.sin(az)+z*Math.cos(az)
    return [w/2+scale*u,h/2+scale*(v*Math.sin(alt)-y*Math.cos(alt)),v*Math.cos(alt)+y*Math.sin(alt)]
  }
  function line(p,q,color,width){
    ctx.lineWidth=width*scale;ctx.strokeStyle=color;ctx.lineCap='round'
    ctx.beginPath();ctx.moveTo(...project(p));ctx.lineTo(...project(q));ctx.stroke()
  }
  const black='#24292e',orange='#f85d13',steel='#adb3b8'
  const items=[]
  function cuboid(p,w,h,d,color,q){
    const pts=[]
    for(let i=0;i<8;i++){
      let x=i&1?w/2:-w/2,y=i&2?h/2:-h/2,z=i&4?d/2:-d/2
      if(q){
        const a=2*(q.y*z-q.z*y),b=2*(q.z*x-q.x*z),c=2*(q.x*y-q.y*x)
        x+=q.w*a+q.y*c-q.z*b;y+=q.w*b+q.z*a-q.x*c;z+=q.w*c+q.x*b-q.y*a
      }
      pts.push(project(vec(p.x+x,p.y+y,p.z+z)))
    }
    const faces=[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[2,3,7,6],[0,1,5,4]]
    faces.forEach((face,i)=>{
      items.push([face.reduce((n,j)=>n+pts[j][2],0)/4,()=>{
        ctx.beginPath()
        for(const j of face)ctx.lineTo(pts[j][0],pts[j][1])
        ctx.closePath();ctx.fillStyle=color;ctx.fill()
        ctx.fillStyle=i===4?'#ffffff27':i<2?'#00000012':'#00000039';ctx.fill()
      }])
    })
  }
  for(let i=-50;i<51;i++){
    line(vec(i/10,0,-5),vec(i/10,0,5),'#d4d4ce',.0015)
    line(vec(-5,0,i/10),vec(5,0,i/10),'#d4d4ce',.0015)
  }
  function flush(){items.sort(([a],[b])=>a-b).forEach(([,paint])=>paint());items.length=0}
  cuboid(vec(-X,.11,Z),.38,.22,.38,steel)
  cuboid(vec(X,.101,.16),.31,.202,.70,'#777c80')
  flush()
  cuboid(cell.belt.translation(),.28,.018,.28,black)
  flush()
  const {tcp,points}=cell.arm
  if(cell.obstacle)cuboid(vec(0,.49,.53),.09,.98,.09,'#ffae10')
  flush()
  for(let i=0;i<8;i++)line(points[i],points[i+1],steel,[.173,.17,.11,.155,.094,.12,.11,.1][i])
  line(points[8],vec(tcp.x,tcp.y+.1,tcp.z),black,.065)
  for(const [i,r] of [[2,.17],[3,.155],[6,.116],[7,.105]]){
    for(const [m,f] of [[black,1],['#75b3d6',.9],['#91c1da',.76]])line(points[i],points[i],m,r*f)
  }
  cuboid(vec(tcp.x,tcp.y+.09,tcp.z),.17,.04,.065,black)
  for(const b of cell.pads){
    const p=b.translation()
    cuboid(vec(p.x,p.y+.022,p.z),.016,.104,.062,black)
  }
  cell.blocks.forEach((b,i)=>cuboid(b.translation(),.08,.08,.08,i===1?'#535862':'#ff580c',b.rotation()))
  flush()
 }
}
