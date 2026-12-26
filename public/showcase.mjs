import {setupCalibration} from './calibrate.mjs'
import {torqueMax,shaft,nominal} from './robot.mjs'
import {jobs,ProcessCell} from './jobs.mjs'
import {partFor} from './profiles.mjs'
import {configurePanel,configureProfiles,displayJob} from './job-panel.mjs'
let tool=nominal
import {Cell,DT,G,length} from './cell.mjs'
const el=id=>document.getElementById(id)
const canvas=el('scene')
const say=(id,text)=>{
  const node=el(id)
  if(node&&node.textContent!==text)node.textContent=text
}
const settings=()=>({mass:Number(el('mass').value)/1000,force:Number(el('force').value),mu:Number(el('mu')?.value??.55),
  obstacle:!!el('post')?.checked,budget:el('derate')?.checked?30:100,toolMass:Number(el('toolMass')?.value??1025)/1000,tool})
async function load(){
  const [{default:R},{createView}]=await Promise.all([import('./vendor/rapier.mjs'),import('./cell-view.mjs')])
  await R.init()
  let render
  try{render=createView(canvas)}catch(e){console.warn('3D scene unavailable',e)}
  if(!render){
    const {projection}=await import('./projection.mjs')
    render=createView(canvas,projection)
  }
  let cell,running=false,frame=0,prev=0,debt=0,visible=true,az=.47,alt=.32,zoom=1,drag
  const full=!!el('xyz')
  const search=new URL(location.href).searchParams
  const query=search.get('job')
  const parts=Object.fromEntries(Object.keys(jobs).map(key=>[key,partFor(key,key===query?search.get('part'):null)]))
  let job='pick'
  const params=Object.fromEntries(Object.entries(jobs).map(([key,spec])=>[key,spec.controls.map(row=>row[4])]))
  const massByTool={pick:1025,...Object.fromEntries(Object.entries(jobs).map(([key,spec])=>[key,spec.grams]))}
  const draw=()=>render(cell,az,alt,zoom,el("inspect").value,running)
  function display(){
    say('phase',cell.elapsed||cell.fault?cell.phase:'Ready')
    say('loadMeter','Shoulder\n'+cell.tau[1].toFixed(1)+' N·m')
    say('clock',(cell.elapsed*DT).toFixed(1)+' s')
    if(cell.job)displayJob(cell,say)
    else{
      say('speed',cell.speed.toFixed(2)+' m/s')
      say('speedName',cell.issue?'Pre-stop speed':'Tool speed')
      say('stacked',cell.placed+' / 3')
      say('weight',(cell.mass*G).toFixed(2)+' N')
      say('capacity',(2*cell.mu*cell.force).toFixed(2)+' N')
      say('massValue',Math.round(cell.mass*1000)+' g')
      say('forceValue',cell.force+' N')
      say('muValue',cell.mu.toFixed(2))
    }
    say('runCell',cell.done?'Run again':running?'Pause':cell.elapsed?'Resume':'Run simulation')
    el('mass').disabled=!!cell.elapsed&&!cell.done
    el('release').disabled=cell.stage<3||cell.stage>5||!!cell.fault||cell.done
    if(el('xyz')){
      say(cell.job?'jobXYZ':'xyz',Object.values(cell.arm.tcp).map(n=>Math.round(n*1000)).join(', ')+' mm')
      if(!cell.job){
        say('contacts',cell.contacts+' / 2')
        say('gap',Math.round((cell.pads[1].translation().x-cell.pads[0].translation().x-.016)*1000)+' mm')
        say('blockSpeed',length(cell.block.linvel()).toFixed(2)+' m/s')
        say('blockName',cell.issue?'Block at stop':'Block speed')
      }
      const efficiency=Number(el('eff').value)/100
      say('effValue',el('eff').value+' %')
      say('toolMassValue',el('toolMass').value+' g')
      say('guardStatus',cell.issue||'No collision detected')
      el('guardStatus').classList.toggle('blocked',!!cell.issue)
      el('toolMass').disabled=!!cell.elapsed&&!cell.done
      cell.arm.angles.forEach((v,i)=>{
        say('joint'+i,Math.round(v*180/Math.PI)+'°')
        say('tau'+i,cell.tau[i].toFixed(2))
        say('shaft'+i,shaft(cell.tau[i],cell.qd[i],efficiency).toFixed(3))
        say('peak'+i,cell.peak[i].toFixed(1))
        el('bar'+i).style.width=Math.min(100,cell.peak[i]/torqueMax[i]*100)+'%'
      })
    }
    if(!cell.job){
      const hint=cell.issue?cell.issue+' · Last clear pose shown.':cell.fault?cell.fault==='Released'?'You opened the jaws. Reset to try again.':
        cell.fault==='Off target'?'The block did not settle on target. Reset to try again.':
        'The block slipped. Increase jaw force or reset for a lighter load.':
        cell.done?'Three stable placements. Reset to change the mass.':
        cell.obstacle?'Test post in the transfer path. Watch the forearm.':
        cell.budget<100?'Drive test active. Torque is capped at 30% of component maxima.':
        2*cell.mu*cell.force<cell.mass*G?'The grip cannot support this weight. Watch the lift.':
        cell.elapsed?'Adjust grip live. Reset to change the block mass.':'Try lifting '+Math.round(cell.mass*1000)+' g with just 2 N per jaw.'
      say('hint',hint)
    }
    draw()
  }
  function reset(){
    running=false
    debt=prev=0
    cell?.dispose()
    const input=settings()
    if(job==='pick')cell=new Cell(R,input)
    else cell=new ProcessCell(job,{profile:parts[job],params:[...params[job]],toolMass:massByTool[job]/1000,
      obstacle:input.obstacle,budget:input.budget===100?100:25,dry:el('dry').checked})
    cell.showShapes=!!el('volumes')?.checked
    display()
  }
  function schedule(){
    if(!frame&&running&&visible&&!document.hidden)frame=requestAnimationFrame(animate)
  }
  function animate(now){
    frame=0
    if(!running||!visible||document.hidden)return
    if(prev)debt+=Math.min(.32,(now-prev)/1000)*Number(el('rate').value)
    prev=now
    while(debt>=DT&&!cell.done){
      cell.step()
      debt-=DT
    }
    if(cell.done)running=false
    display()
    schedule()
  }
  function reflectSelection(){
    const url=new URL(full?location.href:'/projects/pick-and-place',location.href)
    if(job==='pick')url.searchParams.delete('job')
    else url.searchParams.set('job',job)
    if(parts[job]===partFor(job))url.searchParams.delete('part')
    else url.searchParams.set('part',parts[job])
    if(!full)document.querySelector('.cellTitle a').href=url.href
    else if(url.href!==location.href)history.replaceState(null,'',url)
  }
  function selectJob(next){
    job=next
    if(full){
      el('post').checked=el('derate').checked=false
      el('toolMass').value=massByTool[job]
    }
    reflectSelection()
    configureProfiles(job,parts[job],id=>{
      parts[job]=id
      reflectSelection()
      if(el('inspect').value==='auto'){
        el('inspect').value='piece'
        zoom=1
      }
      reset()
    })
    el('dry').checked=false
    configurePanel(job,params[job],reset)
    setCamera()
    reset()
  }
  function setCamera(){
    const process=job!=='pick'
    el('inspect').value=process?'auto':'all'
    az=process?-.55:.47
    alt=process?.39:.32
    zoom=1
  }
  selectJob(Object.hasOwn(jobs,query)?query:'pick')
  for(const b of document.querySelectorAll('[data-job]')){
    b.disabled=false
    b.onclick=()=>{if(b.dataset.job!==job)selectJob(b.dataset.job)}
  }
  el('dry').onchange=reset
  el('runCell').disabled=el('resetCell').disabled=false
  el('runCell').onclick=()=>{
    if(cell.done)reset()
    running=!running
    // After adjusting the lower controls on a phone, keep both the tool and
    // the Pause button in reach. Leave a fully visible scene in place.
    if(running&&matchMedia('(max-width: 700px)').matches){
      const scene=canvas.getBoundingClientRect()
      const bottom=el('runCell').getBoundingClientRect().bottom
      if(scene.top<0&&bottom-scene.top+22<=innerHeight){
        canvas.scrollIntoView({block:'start',behavior:'instant'})
      }
    }
    prev=0
    display()
    schedule()
  }
  el('resetCell').onclick=reset
  el('release').onclick=()=>{cell.stop('Released');running=true;prev=0;display();schedule()}
  el('mass').oninput=reset
  if(el('xyz')){
    el('post').onchange=()=>{el('derate').checked=false;reset()}
    el('derate').onchange=()=>{el('post').checked=false;reset()}
    el('volumes').onchange=()=>{cell.showShapes=el('volumes').checked;draw()}
    el('eff').oninput=display
    el('toolMass').oninput=()=>{massByTool[job]=Number(el('toolMass').value);reset()}
    setupCalibration(offset=>{
      tool=offset
      say('toolOffset',Object.values(tool).map(n=>(1000*n).toFixed(2)).join(', ')+' mm')
      reset()
    })
  }
  for(const input of [el('force'),el('mu')].filter(Boolean))input.oninput=()=>{
    const {force,mu}=settings()
    cell.force=force
    cell.mu=mu
    for(const b of [...cell.pads,...cell.blocks])b.collider(0).setFriction(mu)
    display()
  }
  function orbit(yaw,pitch,scale=1){
    az+=yaw
    alt=Math.min(1.46,Math.max(.09,alt+pitch))
    zoom=Math.max(.65,Math.min(2.5,zoom*scale))
    draw()
  }
  const home=()=>{setCamera();el('inspect').value='all';draw()}
  el('inspect').onchange=()=>{zoom=1;draw()}
  const keys={ArrowLeft:()=>orbit(-.18,0),ArrowRight:()=>orbit(.18,0),ArrowUp:()=>orbit(0,.12),
    ArrowDown:()=>orbit(0,-.12),'+':()=>orbit(0,0,1.18),'-':()=>orbit(0,0,1/1.18),Home:home}
  el('view').onclick=home
  el('zoomIn').onclick=keys['+']
  el('zoomOut').onclick=keys['-']
  canvas.onkeydown=e=>{if(Object.hasOwn(keys,e.key)){e.preventDefault();keys[e.key]()}}
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    drag=e
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.pointerId)return
    orbit((drag.clientX-e.clientX)*.009,(e.clientY-drag.clientY)*.007)
    drag=e
  }
  canvas.onlostpointercapture=()=>{drag=null}
  new ResizeObserver(draw).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;prev=0;schedule()}).observe(canvas.closest(".cell"))
  document.addEventListener('visibilitychange',()=>{prev=0;schedule()})
}
const loader=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  loader.disconnect()
  load().catch(error=>{
    console.error(error)
    el('loadError').hidden=false
    say('phase','Could not load')
    el('retry').onclick=()=>location.reload()
  })
},{rootMargin:'450px'})
loader.observe(canvas)
