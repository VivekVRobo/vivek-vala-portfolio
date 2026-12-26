export const simPath='/projects/pick-and-place'
export const simSummary='Move three blocks from a conveyor onto a pallet. Change the load or the grip and see when a block slips.'
export const simCard=`<a class="project" data-group="Robotics" data-search="pick and place pick-and-place ur10e industrial arm torque robotics physics 3d simulation conveyor three.js rapier javascript kinematics" href="${simPath}">
<div class="preview" aria-hidden="true"><img src="/cell.svg" alt=""></div><div class="projectCopy"><h2>Pick and place</h2><p>Adjust the grip and payload on a six-axis arm and watch the motor loads change.</p><small>Three.js, Rapier, inverse kinematics</small></div><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H20M12 4L20 12L12 20" stroke="currentColor" stroke-width="1.8" fill="none"/></svg></a>`
const dial=(name,id,min,max,step,value,unit)=>`<label for="${id}">${name}<output id="${id}Value" for="${id}">${value} ${unit}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">`
const metric=(title,id,value)=>`<div><dt${id==='speed'?' id="speedName"':id==='blockSpeed'?' id="blockName"':''}>${title}</dt><dd id="${id}">${value}</dd></div>`
export function showcase(full,link){
 return `<section class="cell" aria-label="Interactive pick and place simulation">
 <div class="cellTitle">${full?'<h1>Industrial pick and place</h1>':'<h2>Pick and place</h2>'}
 ${full?link('Source on GitHub','https://github.com/VivekVRobo/vivek-vala-portfolio/blob/main/public/robot.mjs'):link('Full simulation',simPath)}</div>
 <div class="machine">
  <div class="stage">
    <canvas id="scene" tabindex="0" aria-label="Pick and place robot. Drag or use the arrow keys to orbit. Use plus and minus to zoom, Home to reset the view."></canvas>
    <div class="phase"><strong id="phase" role="status">Loading model…</strong><span id="clock">0.0 s</span></div>
    <select id="inspect" aria-label="Follow a joint"><option value="all">Workcell</option><option value="shoulder">Shoulder</option><option value="elbow">Elbow</option><option value="wrist">Wrist</option><option value="jaws">Gripper</option></select>
    <div class="liveLoad" id="loadMeter">Shoulder torque</div><div class="camera"><button id="zoomOut" aria-label="Zoom out">−</button><button id="zoomIn" aria-label="Zoom in">+</button><button id="view">Reset view</button></div>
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
 ${full?` <div class="scenarios">
   <div><label><input type="checkbox" id="post"> Add test post</label>
   <label><input type="checkbox" id="volumes"> Collision shapes</label>
   <label><input type="checkbox" id="derate"> Limit drives to 30%</label></div>
   <span id="guardStatus">Clear path</span>
 </div>
 <details class="telemetry" open><summary>Drive loads</summary>
 <div class="drives">
 <div><p>Estimated torque in N·m</p>
 <table><thead><tr><th>Axis</th><th>Angle</th><th>Joint</th><th>Motor</th><th>Peak joint</th></tr></thead>
 <tbody>${['Base','Shoulder','Elbow','Wrist 1','Wrist 2','Wrist 3'].map((name,i)=>`<tr><th scope="row">${name}</th><td id="joint${i}">—</td><td id="tau${i}">—</td><td id="shaft${i}">—</td><td><span id="peak${i}">—</span><i><b id="bar${i}"></b></i></td></tr>`).join('')}</tbody></table>
 </div>
 <div><p>Model settings</p>
 <div class="adjust">${dial('Gear efficiency','eff',60,100,1,100,'%')}${dial('Gripper mass','toolMass',600,2000,25,1025,'g')}</div>
 <p class="fine">The motor estimate uses a 101:1 reduction. The default assumes a lossless drive. The bars compare peak joint demand with the published component maxima of 330, 150 and 54 N·m. These values are unsuitable as operating limits.</p></div>
 </div>
 <dl class="readings">${metric('Tool centre · X, Y, Z','xyz','—')}${metric('Block speed','blockSpeed','—')}${metric('Jaw opening','gap','—')}${metric('Pads in contact','contacts','—')}</dl>
 </details>
 <details class="telemetry calibration"><summary>Tool calibration</summary>
 <div class="drives">
 <div><p>Find the tool centre</p><p class="fine">Use flange poses recorded at one fixed tip position with varied orientations. Enter at least four rows. The last pose checks the fit independently. Data stays in this tab.</p>
 <label for="poses">X, Y, Z (mm), Rx, Ry, Rz (rotation vector in radians)</label>
 <textarea id="poses" spellcheck="false" rows="5" maxlength="12000" placeholder="Paste the recorded flange poses without a header"></textarea>
 <div class="fitActions"><button id="sample">Load synthetic example</button><button id="applyFit">Fit and apply</button><button id="defaults">Restore nominal</button></div></div>
 <div><p>Active tool offset</p><strong id="toolOffset">0, 0, 160 mm</strong><p id="fitResult" role="status">Nominal gripper geometry. No measured calibration loaded.</p>
 <p class="fine">Applying a fit resets the simulation. This model accepts a 160–215 mm axial offset, up to 20 mm lateral offset, at most 1 mm RMS error and 2 mm check error. These are simulator checks only.</p>
 <p class="fine">This estimates tool translation. Individual arm geometry and encoder corrections require the robot’s own factory calibration.</p></div>
 </div></details>
 <div class="explain"><div><h2>When does it slip?</h2>
 <p>Both jaws press against an 80 mm cube. At rest, the maximum upward friction is approximately 2μF. A 400 g cube weighs 3.92 N. At μ = 0.55, 2 N per jaw gives only 2.20 N of support.</p>
 <p>Try 4 N. The grip can hold the cube still, but the extra force needed to accelerate it upwards can make it slip.</p></div>
 <div><h2>What stops the arm?</h2>
 <p>Add the test post and run the transfer. The solver checks the next pose against the workcell, the blocks and the arm itself 240 times per simulated second. A predicted overlap freezes the last clear pose.</p>
 <p>Alternatively, limit the drives to 30% to see when the planned motion requires more torque than the simulated drive can supply. Changing either test restarts the cycle.</p></div></div>
 <details class="telemetry sources"><summary>Model assumptions and sources</summary>
 <p>I designed a custom industrial housing on a 240 mm pedestal. The joint geometry, masses and inertias come from the UR10e. The two main links measure 612.7 and 571.55 mm. Gravity is 9.81 m/s². The view uses Y up. The tool offset uses flange coordinates.</p>
 <p>Newton–Euler inverse dynamics estimates the torque needed to follow each pose using link masses, centres of mass, inertia tensors, gravity and acceleration. The gripper mass acts at 52% of the tool offset. The gripped block acts at the tip during lift, transfer and placement. The shaft estimate applies the selected efficiency during motion and ideal gearing at rest. Rotor inertia, controller response, thermal effects, joint friction and impact loads are omitted.</p>
 <p>At 240 Hz, the simulator checks oriented boxes around every moving assembly, including adjacent shoulder, elbow and wrist housings. A 1 mm clearance guard can stop the arm before the visible surfaces touch. Rapier handles jaw contact and falling blocks. The simulator pauses on a predicted collision or drive limit, without modelling braking distance. The custom parallel gripper uses a reference mass from the 2F-140. The jaw forces and pad friction are adjustable assumptions. This model has no connection to physical hardware.</p>
 <ul>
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
 `<p class="cellFoot">Drag to orbit. Grip capacity is the estimated static friction limit. ${link('Try the 3-DOF arm solver','/projects/3dof-robotic-arm')}</p>`}
 <script type="module" src="/showcase.mjs"></script>
 </section>`
}
