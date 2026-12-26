// Pivot calibration from flange positions in mm and axis-angle rotations in rad.
// Solve R_i t + p_i = c by eliminating the unknown fixed pivot c. Reserve
// the last pose for validation, so it cannot pull the fitted offset toward it.
import {nominal,vec} from './robot.mjs'
function rotation(x,y,z){
  const a=Math.hypot(x,y,z)
  if(a<1e-12)return [[1,0,0],[0,1,0],[0,0,1]]
  x/=a;y/=a;z/=a
  const c=Math.cos(a),s=Math.sin(a),d=1-c
  return [[c+d*x*x,d*x*y-s*z,d*x*z+s*y],[d*x*y+s*z,c+d*y*y,d*y*z-s*x],[d*x*z-s*y,d*y*z+s*x,c+d*z*z]]
}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const sum=list=>list.reduce((a,b)=>a+b,0)
const mean=list=>sum(list)/list.length
const xyz=[0,1,2]
export function pivot(csv){
  const rows=csv.trim().split(/\r?\n/)
  if(rows.length<4||rows.length>100)throw Error('Use 4 to 100 rows, including one final check pose.')
  const poses=rows.map((line,i)=>{
    const parts=line.split(',').map(s=>s.trim())
    const n=parts.map(Number)
    if(n.length!==6||parts.includes('')||!n.every(Number.isFinite)||Math.hypot(...n.slice(3))>2*Math.PI+.001||Math.hypot(...n.slice(0,3))>3000)
      throw Error('Check row '+(i+1)+'. Use six numbers in mm and radians, without a header.')
    return {p:n.slice(0,3),r:rotation(...n.slice(3))}
  })
  const hold=poses.pop()
  const avgP=xyz.map(i=>mean(poses.map(o=>o.p[i])))
  const avgR=xyz.map(i=>xyz.map(j=>mean(poses.map(o=>o.r[i][j]))))
  const rows4=poses.flatMap(({p,r})=>xyz.map(i=>[...xyz.map(j=>r[i][j]-avgR[i][j]),avgP[i]-p[i]]))
  const A=xyz.map(i=>[0,1,2,3].map(j=>sum(rows4.map(row=>row[i]*row[j]))))
  for(let i=0;i<3;i++){
    let best=i
    for(let j=i+1;j<3;j++)if(Math.abs(A[j][i])>Math.abs(A[best][i]))best=j
    const scale=A[best][i]
    if(Math.abs(scale)<.003*poses.length)throw Error('Insufficient rotation diversity. Use poses about different axes.')
    const swap=A[i]
    A[i]=A[best];A[best]=swap
    A[i]=A[i].map(x=>x/scale)
    for(let j=0;j<3;j++)if(j!==i)A[j]=A[j].map((x,k)=>x-A[j][i]*A[i][k])
  }
  const t=A.map(r=>r[3])
  const centre=xyz.map(i=>avgP[i]+dot(avgR[i],t))
  const error=({p,r})=>Math.hypot(...xyz.map(i=>p[i]+dot(r[i],t)-centre[i]))
  const rms=Math.sqrt(mean(poses.map(p=>error(p)**2)))
  const check=error(hold)
  const repeated=poses.some(o=>Math.hypot(...o.r.flat().map((x,i)=>x-hold.r.flat()[i]))<.05)
  if(repeated)throw Error('Use a different orientation for the last check pose.')
  const valid=rms<=1&&check<=2&&Math.hypot(t[0],t[1])<=20&&t[2]>=160&&t[2]<=215
  return {t,rms,check,valid,tool:vec(...t.map(x=>x/1000))}
}
export function example(){
  const t=[6,-4,178]
  return [[0,0,0],[.55,0,0],[0,-.65,0],[-.45,.55,.1],[.4,.4,-.4]].map((angles,k)=>{
    const p=rotation(...angles).map((r,i)=>+([450,300,260][i]-dot(r,t)+.06*Math.sin(k*3+i)).toFixed(3))
    return p.concat(angles).join(', ')
  }).join('\n')
}
export function setupCalibration(reset){
  const by=id=>document.getElementById(id)
  if(!by('poses'))return
  const area=by('poses'),note=by('fitResult')
  by('sample').onclick=()=>{
    area.value=example()
    note.textContent='Synthetic example loaded. The last row is reserved for checking the fit.'
  }
  by('defaults').onclick=()=>{
    area.value=''
    reset(nominal)
    note.textContent='Nominal tool offset restored to 0, 0, 160 mm.'
  }
  by('applyFit').onclick=()=>{
    try{
      const {tool,t,valid,rms,check}=pivot(area.value)
      const source=area.value.trim()===example()?'Synthetic example':'Entered poses'
      note.textContent=source+' · '+t.map(v=>v.toFixed(2)).join(', ')+' mm · RMS '+rms.toFixed(2)+' mm · Check '+check.toFixed(2)+' mm. '
      if(!valid){note.textContent+='Outside the model limits. Current offset retained.';return}
      reset(tool)
      note.textContent+='Applied to this simulation.'
    }catch(e){note.textContent=e.message+' Current offset retained.'}
  }
}
