import {solve} from './public/kinematics.mjs'
const joint=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#252524" stroke="#b6b7ae" stroke-width=".7"/><circle cx="${x}" cy="${y}" r="${r*.71}" fill="url(#alloy)" stroke="#111"/><circle cx="${x}" cy="${y}" r="${r*.34}" fill="#252524"/>`
const strut=(id,angle,w)=>`<g id="${id}" transform="rotate(${angle})">
 <path d="M0 -${w} L100 -${w*.68} a${w*.68} ${w*.68} 0 0 1 0 ${w*1.36} L0 ${w} A${w} ${w} 0 0 1 0 -${w}" fill="url(#alloy)" stroke="#181817" stroke-width="1"/>
 <path d="M19 -4 L83 -2 Q87 0 83 2 L19 4 Q14 0 19 -4" fill="#353533" stroke="#1a1a19" stroke-width=".7"/>
 <path d="M20 3 L82 1" stroke="#a7a9a2" stroke-width=".55"/>
 ${[13,90].map(x=>`<circle cx="${x}" r="1.45" fill="#222"/>`).join('')}
 ${joint(0,0,w)}
</g>`
const pos=solve(135,85),deg=r=>180*r/Math.PI
export const rig=`<div class="rig" data-rig>
<svg class="mechanism" viewBox="-100 -225 330 270" role="img" aria-label="Side view of the arm with two 100 millimetre links. Move the orange target to reposition its tip.">
<defs>
 <pattern id="points" width="12.5" height="12.5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#77766f"/></pattern>
 <linearGradient id="alloy" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffef6"/><stop offset=".19" stop-color="#cecec8"/><stop offset=".56" stop-color="#92948e"/><stop offset=".9" stop-color="#dddcd6"/><stop offset="1" stop-color="#73736f"/></linearGradient>
</defs>
<rect x="-100" y="-225" width="330" height="270" fill="url(#points)"/>
<g fill="none" stroke="#888982" stroke-width=".55">
 <path d="M-44 30H225 M0 30V-201" stroke-dasharray="2 3"/>
 <path d="M0 -200A200 200 0 0 1 200 0" stroke-dasharray="3 3"/>
 <path d="M-44 30H225" stroke-width="1"/>
 <path id="guides" stroke="#ffa17a" d="M0 -55H135V30" stroke-dasharray="2 2"/>
</g>
<g fill="url(#alloy)" stroke="#161615"><path d="M-16 24L-11 -3H11L16 24Z"/><rect x="-21" y="20" width="42" height="6" rx="1"/><rect x="-25" y="26" width="50" height="4" rx="1"/></g>
${strut('upper',-deg(pos.shoulder),12)}
<g id="pivot" transform="translate(${pos.joint[0]} ${30-pos.joint[1]})">${strut('lower',-deg(pos.shoulder+pos.elbow),9)}</g>
<g id="target" transform="translate(135 -55)"><circle r="28" fill="transparent"/><circle r="13" stroke="#ff703b" fill="#ff561830"/><circle r="7" fill="#ff591e" stroke="#fff2df" stroke-width="1.5"/><path d="M-3 0H3M0 -3V3" stroke="white"/></g>
</svg>
<div class="rigControls" hidden>
 <label>Reach <output for="reach">135 mm</output><input id="reach" type="range" min="20" max="200" value="135"></label>
 <label>Height <output for="height">85 mm</output><input id="height" type="range" min="10" max="225" value="85"></label>
 <div><span id="pose">Shoulder 65° · Elbow −86°</span><button type="button" id="resetPose">Reset</button></div>
</div></div>`
