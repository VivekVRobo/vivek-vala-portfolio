import {solve,limit,H} from './kinematics.mjs'
const root=document.querySelector('[data-rig]')
if(root){
 const get=s=>root.querySelector(s)
 const svg=get('svg'), reach=get('#reach'),height=get('#height')
 const deg=r=>180*r/Math.PI
 function draw(a,b){
   const [x,z]=limit(a,b)
   const {shoulder,elbow,joint}=solve(x,z)
   get('#upper').setAttribute('transform',`rotate(${-deg(shoulder)})`)
   get('#pivot').setAttribute('transform',`translate(${joint[0]} ${H-joint[1]})`)
   get('#lower').setAttribute('transform',`rotate(${-deg(shoulder+elbow)})`)
   get('#target').setAttribute('transform',`translate(${x} ${H-z})`)
   get('#guides').setAttribute('d',`M0 ${H-z}H${x}V30`)
   for(const [field,n] of [[reach,x],[height,z]]){
     field.value=n
     field.setAttribute('aria-valuetext',n+' millimetres')
     get('output[for="'+field.id+'"]').value=n+' mm'
   }
   get('#pose').textContent='Shoulder '+Math.round(deg(shoulder))+'° · Elbow '+Math.round(deg(elbow))+'°'
 }
 function move(e){
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   draw(pt.x,H-pt.y)
 }
 svg.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   // Off the handle, allow a vertical swipe to scroll past the diagram.
   if(e.pointerType==='touch'&&!get('#target').contains(e.target))return
   svg.setPointerCapture(e.pointerId)
   move(e)
 }
 svg.onpointerup=e=>{
   if(e.isPrimary&&e.pointerType==='touch')move(e)
 }
 svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))move(e)}
 // At the reach envelope, slide along it while keeping the edited axis under the pointer.
 reach.oninput=()=>{const x=+reach.value, h=Math.floor(Math.sqrt(40000-x*x));draw(x,Math.max(H-h,Math.min(H+h,+height.value)))}
 height.oninput=()=>{const z=+height.value;draw(Math.min(+reach.value,Math.floor(Math.sqrt(40000-(z-H)**2))),z)}
 get('#resetPose').onclick=()=>draw(135,85)
 get('.rigControls').hidden=false
 draw(135,85)
}
