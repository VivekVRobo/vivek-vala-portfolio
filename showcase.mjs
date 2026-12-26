export const simPath='/projects/pick-and-place'
export const simSummary='Move three blocks from a conveyor onto a pallet. Change the load or the grip and see when a block slips.'
export const simCard=`<a class="project" data-group="Robotics" data-search="pick and place pick-and-place industrial arm robotics physics 3d simulation conveyor three.js rapier javascript kinematics" href="${simPath}">
<div class="preview" aria-hidden="true"><img src="/cell.svg" alt=""></div><div class="projectCopy"><h2>Pick and place</h2><p>Run a six-axis arm and test how much weight its gripper can hold.</p><small>Three.js, Rapier, inverse kinematics</small></div><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H20M12 4L20 12L12 20" stroke="currentColor" stroke-width="1.8" fill="none"/></svg></a>`
const dial=(name,id,min,max,step,value,unit)=>`<label for="${id}">${name}<output id="${id}Value" for="${id}">${value} ${unit}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">`
const metric=(title,id,value)=>`<div><dt>${title}</dt><dd id="${id}">${value}</dd></div>`
export function showcase(full,link){
 return `<section class="cell" aria-label="Interactive pick and place simulation">
 <div class="cellTitle">${full?'<h1>Pick and place</h1>':'<h2>Pick and place</h2>'}
 ${full?link('Source on GitHub','https://github.com/VivekVRobo/vivek-vala-portfolio/blob/main/public/cell.mjs'):link('Full simulation',simPath)}</div>
 <div class="machine">
  <div class="stage">
    <canvas id="scene" tabindex="0" aria-label="Pick and place robot. Drag or use the arrow keys to orbit. Use plus and minus to zoom, Home to reset the view."></canvas>
    <div class="phase"><strong id="phase" role="status">Loading model…</strong><span id="clock">0.0 s</span></div>
    <div class="camera"><button id="zoomOut" aria-label="Zoom out">−</button><button id="zoomIn" aria-label="Zoom in">+</button><button id="view">Reset view</button></div>
    <div id="loadError" hidden>Scene unavailable. <button id="retry">Try again</button></div>
  </div>
  <div class="cellControls">
    <div class="cellActions"><button id="runCell" disabled>Run simulation</button><button id="resetCell" disabled>Reset</button></div>
    <div class="adjust">
    ${dial('Block mass','mass',100,1600,50,400,'g')}
    ${dial('Force per jaw','force',2,25,1,12,'N')}
    ${full?dial('Pad friction (μ)','mu',.15,.85,.05,.55,''):''}
    </div>
    <div class="cellHelp" id="hint">Try lifting 400 g with just 2 N per jaw.</div>
    <dl class="cellStats">${metric('Stacked','stacked','0 / 3')}${metric('Tool speed','speed','0.00 m/s')}${metric('Weight','weight','3.92 N')}${metric('Grip capacity','capacity','13.20 N')}</dl>
    <div class="playback"><label><input id="slow" type="checkbox"> Slow motion (¼×)</label><button id="release" disabled>Open jaws</button></div>
  </div>
 </div>
 ${full?`<details class="telemetry" open><summary>Live measurements</summary>
 <dl class="readings">${metric('Tool centre · X, Y, Z','xyz','—')}${metric('Block speed','blockSpeed','—')}${metric('Jaw opening','gap','—')}${metric('Pads in contact','contacts','—')}</dl>
 <dl class="axes">${['Base','Shoulder','Elbow','Roll','Wrist pitch','Tool yaw'].map((s,i)=>metric(s,'joint'+i,'—')).join('')}</dl></details>
 <div class="explain"><div><h2>When does it slip?</h2>
 <p>Two jaws squeeze an 80 mm cube. At rest, the most friction they can supply together is approximately 2μF, where F is the force per jaw. A 400 g block weighs 3.92 N. At μ = 0.55, a 2 N squeeze on each side gives only 2.20 N of support.</p>
 <p>Try 4 N instead. That clears the static threshold, but accelerating upward requires extra force. You can also open the jaws during transfer and watch the block fall.</p></div>
 <div><h2>Inside the model</h2>
 <p>The arm follows a planned path. Its 450 mm and 420 mm links move about a shoulder 400 mm above the floor. The wrist holds the jaws vertical, with forearm roll fixed. Y points up.</p>
 <p>Rapier solves contact at 240 steps per simulated second with gravity at 9.81 m/s². The jaws, blocks and supporting surfaces interact. The arm links follow inverse kinematics without motor dynamics or link collision checks. Dimensions, loads and friction are simulation inputs. Hardware tests would be needed to validate them.</p></div></div>`:
 `<p class="cellFoot">Drag to orbit. Grip capacity is the estimated static friction limit. ${link('Try the 3-DOF arm solver','/projects/3dof-robotic-arm')}</p>`}
 <script type="module" src="/showcase.mjs"></script>
 </section>`
}
