export const simPath='/projects/pick-and-place'
export const simSummary='Choose a part and watch the same six-axis arm stack blocks, weld seams, solder a PCB, laser-cut sheet metal or seal a flange.'
export const simCard=`<a class="project" data-group="Robotics" data-search="pick and place pick-and-place welding soldering laser cutting sealant dispensing flange workcell ur10e industrial arm torque robotics physics 3d simulation conveyor three.js rapier javascript kinematics" href="${simPath}">
<div class="preview" aria-hidden="true"><img src="/cell.svg" alt=""></div><div class="projectCopy"><h2>Industrial robot simulator</h2><p>Try five jobs on one six-axis arm, from stacking blocks to laying a seal around a flange.</p><small>Three.js, Rapier, inverse kinematics</small></div><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H20M12 4L20 12L12 20" stroke="currentColor" stroke-width="1.8" fill="none"/></svg></a>`
const dial=(name,id,min,max,step,value,unit)=>`<label for="${id}">${name}<output id="${id}Value" for="${id}">${value} ${unit}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">`
const metric=(title,id,value)=>`<div><dt${id==='speed'?' id="speedName"':id==='blockSpeed'?' id="blockName"':''}>${title}</dt><dd id="${id}">${value}</dd></div>`
const workpieces=[
 ['pick','Blocks','Pick and place','M3 8l9-5 9 5v9l-9 5-9-5z M3 8l9 5 9-5m-9 5v9M8 5.5l9 5'],
 ['weld','Steel plates','MIG welding','M2 5h7v15H2zM15 5h7v15h-7zM12 6v1m0 3v1m0 3v1m0 3v1'],
 ['solder','Circuit board','Soldering','M2 4h20v16H2zM6 8h6v5H6zM16 8h2m-2 4h2M6 16v1m4-1v1m4-1v1m4-1v1'],
 ['laser','Sheet metal','Laser cutting','M2 5h20v14H2zM9 9h6a3 3 0 0 1 0 6H9a3 3 0 0 1 0-6z'],
 ['seal','Flange','Dispensing','M5 2.5h14l2.5 2.5v14L19 21.5H5L2.5 19V5z M12 6.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11zM6 6h.2M6 18h.2M18 6h.2M18 18h.2']
]
const switcher=workpieces.map(([id,label,title,path])=>`<button type="button" data-job="${id}" aria-label="${label} ${title}" aria-pressed="${id==='pick'}" disabled>
<svg width="28" height="28" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.45"><path d="${path}"/></svg>
<span>${label}<small>${title}</small></span></button>`).join('')
export function showcase(full,link){
 return `<section class="cell" aria-label="Industrial robot simulator">
 <div class="cellTitle">${full?'<h1>Industrial robot simulator</h1>':'<h2>Industrial robot simulator</h2>'}
 ${full?'':link('Full simulation',simPath)}</div>
 <div class="workpieces" role="group" aria-label="Select a workpiece">${switcher}</div>
 <div class="machine">
  <div class="stage">
    <canvas id="scene" tabindex="0" aria-label="Industrial robot. Drag or use the arrow keys to orbit. Use plus and minus to zoom, Home to reset the view."></canvas>
    <div class="phase"><strong id="phase" role="status">Loading model…</strong><span id="clock">0.0 s</span></div>
    <select id="inspect" aria-label="Camera view"><option value="auto" hidden>Auto view</option><option value="piece" hidden>Workpiece</option><option value="all" selected>Workcell</option><option value="shoulder">Shoulder</option><option value="elbow">Elbow</option><option value="wrist">Wrist</option><option value="jaws">Gripper</option></select>
    <div class="liveLoad" id="loadMeter">Shoulder torque</div><div class="camera"><button id="zoomOut" aria-label="Zoom out">−</button><button id="zoomIn" aria-label="Zoom in">+</button><button id="view" aria-label="Reset view" title="Reset view"><span>Reset view</span><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M4 10a8.25 8.25 0 1 1 1 6M4 4v6h6"/></svg></button></div>
    <div id="cycleLine" hidden><div></div></div>
    <div id="loadError" hidden>Scene unavailable. <button id="retry">Try again</button></div>
  </div>
  <div class="cellControls">
    <div class="partChoices" id="partChoices" role="group" aria-label="Workpiece profile" hidden></div>
    <div class="cellActions"><button id="runCell" disabled>Run simulation</button><button id="resetCell" disabled>Reset</button></div>
    <div class="adjust" id="pickAdjust">
    ${dial('Block mass','mass',100,1600,50,400,'g')}
    ${dial('Force per jaw','force',2,25,1,12,'N')}
    ${full?dial('Pad friction (μ)','mu',.15,.85,.05,.55,''):''}
    </div>
    <div class="adjust" id="jobAdjust" hidden></div>
    <div class="cellHelp" id="hint">Try lifting 400 g with just 2 N per jaw.</div>
    <dl class="cellStats" id="pickReadings">${metric('Stacked','stacked','0 / 3')}${metric('Tool speed','speed','0.00 m/s')}${metric('Weight','weight','3.92 N')}${metric('Grip capacity','capacity','13.20 N')}</dl>
    <dl class="cellStats" id="jobReadings" hidden></dl>
    <div class="playback"><label>Playback <select id="rate" aria-label="Playback speed"><option value=".25">¼×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select></label>
    <label id="dryLabel" hidden><input id="dry" type="checkbox"> Dry run</label><button id="release" disabled>Open jaws</button></div>
  </div>
 </div>
 ${full?` <div class="scenarios">
   <div><label><input type="checkbox" id="post"> <span id="obstacleName">Add test post</span></label>
   <label><input type="checkbox" id="volumes"> Collision shapes</label>
   <label><input type="checkbox" id="derate"> <span id="derateName">Limit drives to 30%</span></label></div>
   <span id="guardStatus">Clear path</span>
 </div>
 <details class="telemetry" open><summary>Drive loads</summary>
 <div class="drives">
 <div><p>Estimated torque in N·m</p>
 <table><thead><tr><th>Axis</th><th>Angle</th><th>Joint</th><th>Motor</th><th>Peak joint</th></tr></thead>
 <tbody>${['Base','Shoulder','Elbow','Wrist 1','Wrist 2','Wrist 3'].map((name,i)=>`<tr><th scope="row">${name}</th><td id="joint${i}">—</td><td id="tau${i}">—</td><td id="shaft${i}">—</td><td><span id="peak${i}">—</span><i><b id="bar${i}"></b></i></td></tr>`).join('')}</tbody></table>
 </div>
 <div><p>Model settings</p>
 <div class="adjust">${dial('Gear efficiency','eff',60,100,1,100,'%')}${dial('Tool mass','toolMass',600,2000,25,1025,'g')}</div>
 <p class="fine">The motor estimate uses a 101:1 reduction. The default assumes a lossless drive. The bars compare peak joint demand with the published component maxima of 330, 150 and 54 N·m. These values are unsuitable as operating limits.</p></div>
 </div>
 <dl id="pickDetails" class="readings">${metric('Tool centre · X, Y, Z','xyz','—')}${metric('Block speed','blockSpeed','—')}${metric('Jaw opening','gap','—')}${metric('Pads in contact','contacts','—')}</dl>
 <dl id="jobDetails" class="readings" hidden>${metric('Tool centre · X, Y, Z','jobXYZ','—')}${metric('End effector','jobTool','—')}${metric('Tool speed','jobSpeed','—')}${metric('TCP offset','jobTCP','—')}</dl>
 </details>
 <details class="telemetry calibration" id="calibration"><summary>Tool calibration</summary>
 <div class="drives">
 <div><p>Find the tool centre</p><p class="fine">Use flange poses recorded at one fixed tip position with varied orientations. Enter at least four rows. The last pose checks the fit independently. Data stays in this tab.</p>
 <label for="poses">X, Y, Z (mm), Rx, Ry, Rz (rotation vector in radians)</label>
 <textarea id="poses" spellcheck="false" rows="5" maxlength="12000" placeholder="Paste the recorded flange poses without a header"></textarea>
 <div class="fitActions"><button id="sample">Load synthetic example</button><button id="applyFit">Fit and apply</button><button id="defaults">Restore nominal</button></div></div>
 <div><p>Active tool offset</p><strong id="toolOffset">0, 0, 160 mm</strong><p id="fitResult" role="status">Nominal gripper geometry. No measured calibration loaded.</p>
 <p class="fine">Applying a fit resets the simulation. This model accepts a 160–215 mm axial offset, up to 20 mm lateral offset, at most 1 mm RMS error and 2 mm check error. These are simulator checks only.</p>
 <p class="fine">This estimates tool translation. Individual arm geometry and encoder corrections require the robot’s own factory calibration.</p></div>
 </div></details>
 <div class="explain" id="jobInfo" hidden></div>
 <div class="explain" id="pickInfo"><div><h2>When does it slip?</h2>
 <p>Both jaws press against an 80 mm cube. At rest, the maximum upward friction is approximately 2μF. A 400 g cube weighs 3.92 N. At μ = 0.55, 2 N per jaw gives only 2.20 N of support.</p>
 <p>Try 4 N. The grip can hold the cube still, but the extra force needed to accelerate it upwards can make it slip.</p></div>
 <div><h2>What stops the arm?</h2>
 <p>Add the test post and run the transfer. The solver checks the next pose against the workcell, the blocks and the arm itself 240 times per simulated second. A predicted overlap freezes the last clear pose.</p>
 <p>Alternatively, limit the drives to 30% to see when the planned motion requires more torque than the simulated drive can supply. Changing either test restarts the cycle.</p></div></div>
 <details class="telemetry sources"><summary>Model assumptions and sources</summary>
 <p>I designed a custom industrial housing on a 240 mm pedestal. The joint geometry, masses and inertias come from the UR10e. The two main links measure 612.7 and 571.55 mm. Gravity is 9.81 m/s². The view uses Y up. The tool offset uses flange coordinates.</p>
 <p>Newton–Euler inverse dynamics estimates the torque needed to follow each pose using link masses, centres of mass, inertia tensors, gravity and acceleration. The tool mass acts at 52% of the tool offset. The gripped block acts at the tip during lift, transfer and placement. The shaft estimate applies the selected efficiency during motion and ideal gearing at rest. Rotor inertia, controller response, thermal effects, joint friction and impact loads are omitted.</p>
 <p>At 240 Hz, the simulator checks oriented boxes around every moving assembly, including adjacent shoulder, elbow and wrist housings. A 1 mm clearance guard can stop the arm before the visible surfaces touch. Rapier handles jaw contact and falling blocks. The simulator pauses on a predicted collision or drive limit, without modelling braking distance. The custom parallel gripper uses a reference mass from the 2F-140. The jaw forces and pad friction are adjustable assumptions. This model has no connection to physical hardware.</p>
 <p>Changing workpieces loads a fresh fixture and tool at rest. Tool lengths and masses for the four process heads are examples. Each uses its own fixed offset. The teaching model omits tool exchange motion, cables, process forces, shielding and safety enclosures. The gripper calibration applies only to the blocks.</p>
 <p>The process models illustrate energy and timing. They do not predict joint quality or provide machine settings. Heat, wire feed and sealant volume per millimetre are held constant through the acceleration ramps. Cut lines and light effects are enlarged for visibility.</p>
 <ul>
 <li><a href="https://www.twi-global.com/technical-knowledge/faqs/faq-what-is-the-difference-between-heat-input-and-arc-energy">TWI · Arc energy and MIG efficiency</a></li>
 <li><a href="https://www.aimsolder.com/products/sac305-lead-free-solder-alloy/">AIM Solder · SAC305 melting range</a></li>
 <li><a href="https://www.hakko.com/english/hikaru/pages/topic1.html">Hakko · Solder feed and contact time</a></li>
 <li><a href="https://emanuals.nordson.com/automotive/zfiles/1062961.pdf#page=5">Nordson · Proportional flow control</a></li>
 <li><a href="https://www.trumpf.com/en_US/solutions/applications/laser-cutting/">TRUMPF · Laser cutting principles</a></li>
 <li><a href="https://web.cecs.pdx.edu/~wernc/ME240F20/files/ME240%20Lecture%207%208ed.pdf#page=26">Manufacturing Engineering and Technology · Melting energy, table 30.2</a></li>
 <li><a href="https://www.universal-robots.com/developer/hardware-and-motion/robot-motion-dh-parameters/">Universal Robots · Link geometry and inertia</a></li>
 <li><a href="https://www.universal-robots.com/manuals/EN/HTML/SW10_9/Content/prod-usr-man/complianceUR10e/H_g5_sections/appendix_g5/tech_spec_sheet.htm">UR10e · Joint ranges and speed</a></li>
 <li><a href="https://www.universal-robots.com/articles/ur/robot-care-maintenance/max-joint-torques-cb3-and-e-series/">Universal Robots · Component torque maxima</a></li>
 <li><a href="https://people.ohio.edu/williams/html/PDF/UniversalRobotKinematics.pdf#page=8">Ohio University · Gear ratios</a></li>
 <li><a href="https://modernrobotics.northwestern.edu/nu-gm-book-resource/8-3-newton-euler-inverse-dynamics/">Modern Robotics · Newton–Euler inverse dynamics</a></li>
 <li><a href="https://blog.robotiq.com/hubfs/support-files/2F-85_2F-140_UR_PDF_2026-03-17.pdf#page=125">Robotiq · Gripper mass, Table 5-1</a></li>
 <li><a href="https://www.universal-robots.com/manuals/EN/HTML/SW10_10/Content/prod-usr-man/software/PolyScopeX/polyx-application/polyx-TCP_Position.htm">Universal Robots · Tool centre measurement</a></li>
 <li><a href="https://docs.universal-robots.com/Universal_Robots_ROS2_Documentation/doc/ur_robot_driver/ur_calibration/doc/usage.html">UR ROS 2 driver · Factory calibration</a></li>
 </ul></details>
`:
 `<p class="cellFoot">Choose a part, then run the arm. Drag to orbit. ${link('Try the 3-DOF arm solver','/projects/3dof-robotic-arm')}</p>`}
 <script type="module" src="/showcase.mjs"></script>
 </section>`
}
