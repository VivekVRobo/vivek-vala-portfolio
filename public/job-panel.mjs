import {jobs} from './jobs.mjs'
const el=id=>document.getElementById(id)
const explain={
  weld:[
    ['What changes the bead?', 'The torch follows the seam between two 6 mm plates. A fixed wire feed puts more metal into each millimetre when travel is slower. The bead is drawn as a semicircle using 1 mm wire fed at 4 m/min.'],
    ['Heat along the seam','The model uses 20 V and estimates heat input as 0.8 × voltage × current ÷ speed in J/mm. Current changes heat input independently of the assumed wire feed. The model omits penetration, distortion and weld strength.']
  ],
  solder:[
    ['When does solder flow?', 'The iron touches each raised pad, waits for heat to transfer, then lifts before moving to the next pad. SAC305 melts between 217 and 220 °C. This example needs 0.35 s at or above 220 °C to form a full deposit.'],
    ['Try a shorter contact','The pad starts at 25 °C and approaches the tip temperature exponentially. The assumed time constants are 0.67 s for heating and 3.8 s for cooling. The estimate omits wetting, flux and electrical continuity.']
  ],
  laser:[
    ['Will the slot open?', 'The head follows two straight runs and two tangent semicircles with a 2 mm gap above the sheet. The insert drops only after the full loop has been traced with enough energy.'],
    ['Energy along the cut','The model compares 20% of laser power divided by speed with 9.7 J/mm³ × a 0.16 mm kerf × sheet thickness. The energy density is a representative steel value. Coupling and kerf are assumptions. The model omits piercing, assist gas and heat diffusion.']
  ]
}
export function configurePanel(job,values,reset){
  const spec=jobs[job],active=!!spec
  for(const id of ['pickAdjust','pickReadings','pickDetails','calibration','pickInfo','release']){
    if(el(id))el(id).hidden=active
  }
  for(const id of ['jobAdjust','jobReadings','jobDetails','jobInfo','cycleLine','dryLabel']){
    if(el(id))el(id).hidden=!active
  }
  for(const b of document.querySelectorAll('[data-job]'))b.setAttribute('aria-pressed',String(b.dataset.job===job))
  const opts=el('inspect').options
  opts[0].hidden=opts[1].hidden=!active
  opts[opts.length-1].textContent=active?'Tool':'Gripper'
  if(el('post')){
    el('obstacleName').textContent=active?'Block approach':'Add test post'
    el('derateName').textContent=active?'Limit drives to 25%':'Limit drives to 30%'
  }
  if(!active)return
  el('jobAdjust').innerHTML=spec.controls.map(([name,min,max,step,,unit],i)=>
    `<label for="param${i}">${name}<output id="paramOut${i}" for="param${i}">${values[i]} ${unit}</output></label>
     <input type="range" id="param${i}" min="${min}" max="${max}" step="${step}" value="${values[i]}">`).join('')
  spec.controls.forEach((row,i)=>{
    el('param'+i).oninput=e=>{
      values[i]=Number(e.target.value)
      el('paramOut'+i).textContent=values[i]+' '+row[5]
      reset()
    }
  })
  el('jobReadings').innerHTML=spec.readings.map((label,i)=>`<div><dt>${label}</dt><dd id="result${i}"></dd></div>`).join('')
  if(el('jobInfo'))el('jobInfo').innerHTML=explain[job].map(([title,body])=>`<div><h2>${title}</h2><p>${body}</p></div>`).join('')
}
export function displayJob(c,say){
  const [size]=c.params
  const {job,done,dry,progress:p}=c
  const path=(p*c.distance).toFixed(0)+' mm'
  const kJ=(c.energy/1000).toFixed(2)+' kJ'
  let hint,readings
  if(job==='weld'){
    readings=[dry?'0 mm':path,dry?'Off':c.input.toFixed(3)+' kJ/mm',kJ,dry?'—':c.width.toFixed(1)+' mm']
    hint=done?'Seam finished. Try a slower pass to widen the bead.':'MIG torch · Slower travel deposits more wire per millimetre.'
  }else if(job==='laser'){
    readings=[path,dry?'Off':c.line.toFixed(1)+' J/mm',kJ,dry?'Off':c.enough?'Through':'Shallow']
    hint=c.separated?'The slot opened and the insert fell into the tray.':c.enough?'Laser head · The insert drops when the path closes.':'Too little energy for this thickness. The insert stays in place.'
  }else{
    readings=[c.formed+' / '+size,Math.round(c.heat[c.pad])+' °C',(c.pad+1)+' / '+size,Math.round(c.hottest)+' °C']
    hint=done?(c.formed===size?'All pads received a full solder deposit.':'Some pads cooled before a full deposit formed. Try a longer contact.'):'Soldering iron · Hold each pad at 220 °C for 0.35 s to fill it.'
  }
  if(dry)hint=done?'Dry run complete. The workpiece is unchanged.':'Dry run · Motion only. Process power is off.'
  if(c.obstacle)hint='A stop blocks the tool on approach. Watch the clearance guard.'
  if(c.budget<100)hint='Drive test · Each joint is limited to 25% of its component maximum.'
  say('hint',c.issue?c.issue+' · Last clear pose shown.':hint)
  readings.forEach((value,i)=>say('result'+i,value))
  for(let i=0;i<3;i++)el('param'+i).disabled=!!c.elapsed&&!done
  el('cycleLine').firstElementChild.style.transform='scaleX('+c.elapsed/c.total+')'
  say('jobTool',c.tool.title)
  say('jobSpeed',(c.speed*1000).toFixed(1)+' mm/s')
  say('jobTCP',Math.round(c.tool.z*1000)+' mm')
}
