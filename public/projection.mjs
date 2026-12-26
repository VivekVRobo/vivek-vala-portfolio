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
  ctx.fillStyle='#536071'
  ctx.fillRect(0,0,w,h)
  const scale=zoom*Math.min(w/2.58,h/1.78)
  function project({x,y,z}){
    z-=.13;y-=.635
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
    line(vec(i/10,0,-5),vec(i/10,0,5),'#394353',.0015)
    line(vec(-5,0,i/10),vec(5,0,i/10),'#394353',.0015)
  }
  function flush(){items.sort(([a],[b])=>a-b).forEach(([,paint])=>paint());items.length=0}
  for(let i=0;i<128;i++){
    const p=t=>vec(.94*Math.cos(t*Math.PI/64),0,.94*Math.sin(t*Math.PI/64))
    line(p(i),p(i+1),'#d7b43d',.027)
  }
  cuboid(vec(0,.08,0),.4,.16,.4,black)
  cuboid(vec(0,.20,0),.34,.08,.34,'#e8a612')
  cuboid(vec(-X,.11,Z),.38,.22,.38,steel)
  cuboid(vec(X,.101,.16),.34,.202,1.36,'#777c80')
  flush()
  cuboid(cell.belt.translation(),.28,.018,.28,black)
  flush()
  const {tcp,points}=cell.arm
  if(cell.obstacle)cuboid(vec(0,.55,.53),.09,1.1,.09,'#ffae10')
  flush()
  const yellow='#ffbe10'
  for(let i=0;i<8;i++){
    const a=points[i],b=points[i+1],diameter=[.19,.20,.21,.18,.15,.113,.094,.087][i]
    const lerp=t=>vec(a.x*(1-t)+b.x*t,a.y*(1-t)+b.y*t,a.z*(1-t)+b.z*t)
    line(a,b,'#ac7610',diameter)
    line(a,b,yellow,diameter*.91)
    if(i===2||i===4)line(lerp(.28),lerp(.71),black,.034)
  }
  line(points[8],vec(tcp.x,tcp.y+.1,tcp.z),black,.065)
  for(const [i,r] of [[1,.22],[4,.197],[5,.118],[7,.091]]){
    for(const [m,f] of [[yellow,1],[black,.74],['#3d4149',.52],[steel,.18]])line(points[i],points[i],m,r*f)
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
