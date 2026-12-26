// Compact technical illustrations used as navigation, independent of project evidence.
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const svg=(bg,fg,body)=>`<svg aria-hidden="true" viewBox="0 0 320 208" fill="none" stroke="${fg}" style="background:${bg};color:${fg}" stroke-width="1.5" stroke-linejoin="round">${body}</svg>`
const rotate=(x,y,a,b)=>`<g transform="rotate(${a} ${x} ${y})">${b}</g>`
const disk=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const paper='#faf4e5',ink='#232425',orange='#ff591c'
const pivot=(x,y)=>disk(x,y,12,paper)+disk(x,y,8,ink)+disk(x,y,3,paper)
const diagrams={
'3dof-robotic-arm':svg('#efdfc4',ink,
  series(6,i=>`<circle cx="99" cy="165" r="${(i+1)*26}" opacity=".26" stroke-dasharray="3 3"/>`)+
  `<path d="M35 181h250M99 165V16m0 149h162" stroke-width="1"/>`+
  series(7,i=>rotate(99,165,i*8-32,`<path d="M99 165L135 62 236 105" stroke-width="1" opacity=".4"/>`))+
  `<path d="M77 181l13-20h18l13 20Z" fill="currentColor"/><path d="M99 165L135 62 236 105" stroke-width="16"/><path d="M99 165L135 62 236 105" stroke="${paper}" stroke-width="11"/>`+pivot(99,165)+pivot(135,62)+disk(236,105,9,orange)),
'cv-object-sorter':svg('#24353f',paper,
  series(25,i=>`<path d="M${i*14} 52v104" stroke-width="9" opacity=".09"/>`)+
  `<path d="M0 44H320M0 164H320"/><path d="M170 12V196M212 12V196" stroke-dasharray="5 4"/><g stroke="none">${disk(35,104,26,'#96cbb4')}${disk(116,104,26,orange)}${disk(259,104,26,'#f3ce5b')}</g><path d="M81 83V69h14m42 0h14v14m0 42v14h-14m-42 0H81v-14" stroke-width="3"/>`),
'custom-pcb-motor-driver':svg('#244737','#d7c79b',
  series(8,i=>`<path d="M0 ${8+i*27}h${55-i*4}L105 ${55+i*14}h19M320 ${8+i*27}h-${55-i*4}L215 ${55+i*14}h-19" stroke-width="2"/>`)+
  `<rect x="118" y="33" width="84" height="142" rx="6" fill="#191e1b"/>`+
  series(8,i=>`<path stroke-width="7" d="M103 ${55+i*14}h23m68 0h23"/>`)+
  disk(136,46,3,paper)+`<text transform="translate(155 145) rotate(-90)" stroke="none" fill="${paper}" font-family="monospace" font-size="18">DRV8848</text>`),
'robotic-character-interface':svg('#e4dfd6',ink,
  series(20,i=>rotate(160,104,i*4-38,`<ellipse cx="160" cy="104" rx="48" ry="85" opacity=".5"/>`))+
  `<rect x="94" y="70" width="132" height="68" rx="34" fill="${ink}"/><path d="M129 92v24m62-24v24" stroke-linecap="round" stroke="${orange}" stroke-width="12"/>`),
'aurelia-chan':svg('#593963','#f4d5c6',
  series(28,i=>rotate(160,104,i*12.86,`<ellipse cx="160" cy="69" rx="26" ry="54" opacity=".65"/>`))+disk(160,104,15,'#ffd8bd')),
'http-server-from-scratch':svg('#252427','#f8e9cf',
  series(9,i=>`<path opacity=".3" d="M30 ${32+i*18}H290"/><path stroke="${i%3===1?'#ff7840':'#d7d9bd'}" stroke-width="9" d="M${30+(i*37)%164} ${32+i*18}h${20+(i*29)%62}m7 0h14"/>`)),
'line-following-robot':svg('#ffbd46',ink,`<path d="M58 -20C34 54 215 75 172 132S69 181 92 236" stroke-width="30"/>
 <rect x="33" y="82" width="254" height="44" rx="6" fill="${ink}"/>`+
 series(5,i=>disk(62+49*i,104,13,i===2?orange:paper)+disk(62+49*i,104,7,i===2?paper:ink))),
'jarvis':svg('#693124','#ffdbc7',series(59,i=>{
 const h=3+75*Math.abs(Math.sin(i*.192)*Math.sin(i*.68)*Math.sin(i*Math.PI/58))
 return `<path d="M${15+i*5} ${104-h}v${2*h}" stroke-width="3" stroke-linecap="round"/>`
}))
}
export const art=(p,i,covers)=>i<3?covers[i]:diagrams[p.id]
