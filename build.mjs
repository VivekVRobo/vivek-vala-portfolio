import {showcase,simCard,simPath,simSummary} from './showcase.mjs'
import {rig} from './arm.mjs'
import {art} from './previews.mjs'
import {cpSync,readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {work,notes} from './work.mjs'
const host='https://vivek-vala-portfolio.vercel.app'
const git='https://github.com/VivekVRobo'
const email='vivekvala562@gmail.com'
const intro='I built a robotic arm that follows my wrist. I also work on robot navigation and AI tools for manufacturing.'
const pages=[]
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
mkdirSync('dist/vendor',{recursive:true})
for(const file of ['three.module.min.js','three.core.min.js']){
  cpSync('node_modules/three/build/'+file,'dist/vendor/'+file)
}
cpSync('node_modules/three/LICENSE','dist/vendor/three-license.txt')
const rounded=readFileSync('node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js','utf8')
writeFileSync('dist/vendor/rounded.js',rounded.replace("from 'three'","from './three.module.min.js'"))
cpSync('node_modules/@dimforge/rapier3d-compat/rapier.mjs','dist/vendor/rapier.mjs')

for (const [folder,file,out] of [
  ['@fontsource-variable/geist','geist-latin-wght-normal','geist'],
  ['@fontsource/ibm-plex-mono','ibm-plex-mono-latin-500-normal','plex']
]){
  cpSync(`node_modules/${folder}/files/${file}.woff2`,`dist/${out}.woff2`)
  cpSync(`node_modules/${folder}/LICENSE`,`dist/${out}-license.txt`)
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const icon=(dir='ne')=>`<svg class="arrow ${dir}" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-8-8 8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.8" /></svg>`
const button=(label,url,dir='ne',style='solid')=>`<a class="${style}" href="${url}">${label} ${icon(dir)}</a>`
const brand=`<a class="brand" aria-label="Vivek Vala home" href="/"><img src="/v.svg" width="49" height="37" alt=""></a>`
const repo=p=>git+'/'+(p.repo||p.id)
const path=p=>'/projects/'+p.id
const liveArm=rig+'<script type="module" src="/rig.mjs"></script>'
const link=(s,u)=>button(s,u,'ne','link')
const nav=[['/projects','Projects'],['/about','About'],['/experience','Experience'],['/blog','Notes']]
const mark=readFileSync('public/v.svg','utf8').trim()
  .replace('<svg ', '<svg aria-hidden="true" ').replace('#141713','currentColor')
const footer=`<footer><div class="wrap">
  <div class="footerMain">
    <div class="signature">
      <a href="/" aria-label="Vivek Vala home">${mark}Vivek Vala</a>
      <div class="address">
        <a href="mailto:${email}">${email}</a>
        <button type="button" id="copyAddress" aria-label="Copy email address" title="Copy email address" hidden>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/></svg>
        </button>
        <span role="status" id="copyStatus"></span>
      </div>
    </div>
    <nav aria-label="Footer">
      <div><a href="/projects">Projects</a><a href="/blog">Project notes</a><a href="${git}">GitHub ${icon()}</a></div>
      <div><a href="/about">About</a><a href="/experience">Experience</a><a href="/skills">Skills</a></div>
      <div><a href="/resume">Résumé</a><a href="/contact">Contact</a></div>
    </nav>
  </div>
  <div class="footerBase"><span>© ${new Date().getUTCFullYear()} Vivek Vala</span><a href="#top">Back to top ${icon('up')}</a></div>
</div></footer>`
const recording='/media/gesture-actuation-upright.mp4'
const demo=`<dialog id="demo" aria-labelledby="demoTitle">
  <div class="demoBar"><h2 id="demoTitle">Gesture-controlled arm</h2>
    <form method="dialog"><button autofocus aria-label="Close video"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path d="m5 5 14 14M5 19 19 5"/></svg></button></form>
  </div>
  <video controls playsinline preload="none" aria-label="Glove and robotic arm moving together on a desk" src="${recording}"></video>
  <div class="demoBar">${link('See how the glove controls the arm',path(work[0]))}</div>
</dialog>`
function site(route,title,content,desc=intro) {
  const home=route==='/'
  const indexable=!['/404','/studio'].includes(route)
  const pageTitle=home?'Vivek Vala — Robotics & Automation':title+' — Vivek Vala'
  const links=nav.map(([u,n])=>`<a ${route===u||route.startsWith(u+'/')?'aria-current="page"':''} href="${u}">${n}</a>`).join('')
  const target='dist'+(home?'/index':route)+'.html'
  mkdirSync(target.slice(0,target.lastIndexOf('/')),{recursive:true})
  if(indexable) pages.push(route)
  writeFileSync(target,`<!doctype html>
<html lang="en-IN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title><meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#faf9f6"><link rel="icon" href="/v.svg">
${indexable?`<link rel="canonical" href="${host+route}">`:'<meta name="robots" content="noindex">'}
<meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${host+route}"><meta property="og:image" content="${host}/media/share.jpg">
<link rel="preload" as="font" href="/geist.woff2" crossorigin>
<link rel="stylesheet" href="/printshop.css"><link rel="stylesheet" href="/portfolio.css">
${home||route===simPath?'<link rel="stylesheet" href="/cell.css">':''}<script src="/interactions.js" defer></script>
</head><body id="top" class="${home?'home':route.split('/')[1]}">
<a href="#content" class="skip">Skip to content</a>
<header><div class="wrap bar">${brand}
<nav id="menu" aria-label="Main">${links}<a class="mobile" href="/skills">Skills</a><a class="mobile" href="/resume">Résumé</a><a class="mobile" href="${git}">GitHub ${icon()}</a></nav>
<div class="actions">${link('GitHub',git)}${button('Get in touch','/contact','ne','talk')}<button class="mobile menu" aria-controls="menu" aria-expanded="false">Menu</button></div>
</div></header>
<main id="content">${content}</main>
${footer}</body></html>`)
}
const banner=(title,extra='')=>`<div class="mast"><h1>${title}</h1>${extra}</div>`
const section=(title,label,url)=>`<div class="sectionTitle"><h2>${title}</h2>${link(label,url)}</div>`

// Editorial covers. Measured trajectories and prototype footage remain in the case studies.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const covers=[
  '<img src="/media/arm.webp" alt="Illustration of my desktop arm prototype" width="1536" height="1024">',
  '<img src="/media/slam-lidar.webp" alt="Illustration of a LiDAR rover scanning and mapping its surroundings" width="768" height="512">',
  '<img src="/media/universal-brain-council.webp" alt="Concept illustration of three printed paper forms converging around an orange core" width="1120" height="747">'
]
const cover=i=>`<div class="cover c${i}">${covers[i]}</div>`
const thumb=i=>`<div class="preview" aria-hidden="true">${art(work[i],i,covers)}</div>`
const selected=work.slice(0,3).map((p,i)=>`<a class="feature" href="${path(p)}">${cover(i)}
<div><h3>${p.name}</h3>${icon()}</div><p>${p.summary}</p></a>`).join('')
const experience=`<div class="jobs">
<article><h3>MicroFactory</h3><p>I built a robotic arm prototype with three degrees of freedom and simulated how its joints move together.</p></article>
<article><h3>TextSidekick</h3><p>I integrated AI tools into manufacturing workflows that use machining and tooling data.</p></article></div>`
const school='B.E. in Robotics and Automation'
const college='Government Engineering College, Gandhinagar'
const noteRow=n=>`<a class="row note" href="/blog/${n.id}"><div><h3>${n.name}</h3><p>${n.summary}</p></div>${icon('right')}</a>`
site('/','',`<section class="hero">
<div class="wrap"><div class="identity">
<h1>Vivek Vala<span aria-hidden="true">.</span></h1>
<p>${intro}</p>
<div class="pair">
<a class="solid watch" href="${recording}" aria-haspopup="dialog" aria-controls="demo"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 7.5v9l7-4.5Z" fill="currentColor"/></svg>Watch demo <span>0:22</span></a>${button('Projects','#work','down','link')}</div>
</div></div>
<img class="hand" src="/media/grip.webp" fetchpriority="high" width="1536" height="1024" alt="Ink illustration of a mechanical hand holding an orange ball">
</section>${demo}
<div class="wrap">
<section id="work">${section('Selected work','All 12 projects','/projects')}<div class="features">${selected}</div></section>
${showcase(false,link)}
<div class="moreHome"><section class="block career">${section('Experience','Résumé','/resume')}${experience}</section>
<section class="block">${section('Project notes','All notes','/blog')}${notes.slice(0,2).map(noteRow).join('')}</section></div>
</div>`)

const projectRow=(p,i)=>`<a class="project" data-group="${p.group}" data-search="${esc([p.name,p.group,p.id,p.tools,p.lead,p.summary].join(' ').toLowerCase())}" href="${path(p)}">
${thumb(i)}<div class="projectCopy"><h2>${p.name}</h2><p>${p.summary}</p><small>${p.tools}</small></div>${icon('right')}</a>`
site('/projects','Projects',`<div class="wrap catalog">
<div class="directory"><h1>Projects</h1>
<div class="tools"><label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" placeholder="Search by name or tool" aria-label="Search projects" id="query"></label>
<button type="button" id="layout" aria-label="List view" aria-pressed="false" title="Switch layout" hidden><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg></button></div></div>
<div class="choices"><div role="group" aria-label="Filter by discipline">${['',...new Set(work.map(p=>p.group))].map(g=>`<button data-filter="${g}" type="button" aria-pressed="${!g}">${g||'All'}</button>`).join('')}</div><output id="count" aria-live="polite">${work.length+1} projects</output></div>
<div id="results">${work.map((p,i)=>projectRow(p,i)+(i===0?simCard:'')).join('')}</div>
<div id="empty" hidden><p>No matching projects.</p><button class="solid" id="clear">Clear filters</button></div></div>`,'Twelve projects in robotics, electronics, computer vision, AI and software. Search by name, discipline or tool.')

site(simPath,'Industrial robot simulator',`<div class="wrap">
<div class="caseHead">${button('All projects','/projects','back','link')}${link('Source on GitHub','https://github.com/VivekVRobo/vivek-vala-portfolio/tree/main/public')}</div>
${showcase(true,link)}
<a class="row next" href="${path(work[3])}">${thumb(3)}<div><small>Related project</small><h3>${work[3].name}</h3></div>${icon('right')}</a></div>`,simSummary)

const armMedia=`<figure><video controls playsinline preload="metadata" poster="/media/upright-poster.jpg" aria-label="Glove and robotic arm moving together on a desk" src="${recording}"></video>
<figcaption>As I tilt my gloved hand, the arm on the board moves. <a href="${recording}">Open video</a></figcaption></figure>`
const bench=`<div class="photos"><figure><img loading="lazy" src="/media/physical-hardware.jpg" width="1440" height="1920" alt="Small articulated arm with linkages, servos and a fork"><figcaption>The arm and linkages</figcaption></figure><figure><img loading="lazy" src="/media/electronics-overview.jpg" width="768" height="1024" alt="Transmitter wiring and microcontroller"><figcaption>Wearable controller electronics</figcaption></figure></div>`
// These are the two plotted paths from the original run, in original plot coordinates.
const tracks=readFileSync('public/media/archived-trajectory.svg','utf8').match(/<path d="M[0-9][^>]*\/>/g)
if(tracks?.length!==2) throw Error('Expected a pair of trajectory paths')
const chart=`<svg role="img" aria-label="Two nearly overlapping paths from a Gazebo run" class="trajectory" viewBox="44 60 412 362">${tracks.join('')}<circle cx="123" cy="364" r="6" fill="#175967"/></svg>`
const slamMedia=`<figure><div class="runChart">${chart}<div><strong>2.33 cm</strong><p>RMS position error</p><p>444 samples in 47.4 seconds</p><div class="key">Gazebo reference</div><div class="key estimate">SLAM estimate</div></div></div>
<figcaption>17 September 2026 · <a href="/media/archived-trajectory.svg">Full plot</a> · ${link('Run report',repo(work[1])+'/blob/main/evidence/reports/gazebo-2026-09-17-ec9ceb2e.md')}</figcaption></figure>`
const example=sort=>`<figure>
<div class="example"><label for="example">${sort?'Move the part across the trigger zone':'Slide the line under the sensors'}</label>
<div class="track" aria-hidden="true">${sort?'<div class="zone"></div><div id="part"></div>':'<div id="stripe"></div>'+repeat(5,i=>'<div class="detector" style="left:'+(20+i*15)+'%"></div>')}</div>
<input type="range" id="example" min="5" max="95" step="${sort?5:1}" value="${sort?30:42}">
<output id="readout" aria-live="polite"></output></div>
<figcaption>${sort?'Example passage from left to right. The command fires at the leading boundary.':'Example readings. Position is measured in sensor spacings from the centre.'}</figcaption></figure>`
const mediaByProject={
  'gesture-controlled-robotic-arm':armMedia,
  'slam-robot-ros2':slamMedia,
  'universal-brain':`<figure><img loading="lazy" src="/media/universal-brain-approval.webp" width="1120" height="747" alt="Engraved hand placing an orange approval slip among printed records"><figcaption>Concept illustration of human approval in the tool execution workflow.</figcaption></figure>`,
  '3dof-robotic-arm':`<figure>${liveArm}<figcaption>Move the target to try the solver in side view. Both links are 100 mm long. The base is 30 mm high and yaw stays at zero. This model shows geometric reach only.</figcaption></figure>`,
  'cv-object-sorter':example(true),
  'line-following-robot':example(false)
}
for (const [i,p] of work.entries()){
  const related=notes.find(n=>n.links.includes(i))
  const next=work[(i+1)%work.length]
  site(path(p),p.name,`<div class="wrap">
  <div class="caseHead">${button('All projects','/projects','back','link')}${link('Source on GitHub',repo(p))}</div>
  <article class="caseBody"><div class="caseTitle"><h1>${p.name}</h1><p class="lead">${p.lead}</p></div>
  <div class="caseLayout"><aside>${!mediaByProject[p.id]?thumb(i):''}<h2>Tools</h2><p>${p.tools}</p>
  ${related?`<div class="related">${link(related.name,'/blog/'+related.id)}</div>`:''}</aside>
  <div class="prose">${mediaByProject[p.id] || ''}
  <h2>${p.title}</h2><p>${p.story}</p><p>${p.focus}</p>${i===0?bench:''}
  <h2>Testing</h2><p>${p.result}</p>
  </div></div></article>
  <a class="row next" href="${path(next)}">${thumb((i+1)%work.length)}<div><small>Next project</small><h3>${next.name}</h3></div>${icon('right')}</a></div>`,p.lead)
}
site('/blog','Project notes',`<div class="wrap">${banner('Project notes')}<div class="reading">
<a class="firstStory" href="/blog/${notes[0].id}"><div class="print">${chart}</div><h2>${notes[0].name} ${icon('right')}</h2><p>${notes[0].summary}</p></a>
<div>${notes.slice(1).map(noteRow).join('')}</div></div></div>`,'Notes on robot motion, machine vision, simulated trajectories and local AI assistants.')
const noteMedia=[slamMedia,mediaByProject['3dof-robotic-arm'],'',example(true),'']
for(const [j,n] of notes.entries()){
  site('/blog/'+n.id,n.name,`<div class="wrap story">${button('All notes','/blog','back','link')}<article class="prose"><h1>${n.name}</h1>${n.copy.map((s,i)=>`<p>${s}</p>${i===0?noteMedia[j]:''}`).join('')}<div class="also"><h2>Related work</h2>${n.links.map(i=>link(work[i].name,path(work[i]))).join('')}</div></article></div>`,n.copy[0])
}

const bio='I’m studying Robotics and Automation at Government Engineering College, Gandhinagar. Over the past three years, I’ve worked on personal projects and with two startups.'
const areas=[
  ['Robotics','ROS 2, Gazebo, PID control, motion planning and kinematics',3],
  ['Embedded systems','Arduino, C++, sensor integration and motor control',0],
  ['Computer vision','OpenCV, colour segmentation and contour detection',4],
  ['AI and automation','Local language models, API integration, n8n and workflow automation',2],
  ['Software','Python, Flask, SQLite, C++ and socket programming',8]
]
const education=`<div class="qualification"><h3>${school}</h3><p>${college}</p></div>`
site('/about','About',`<div class="wrap bio"><div><h1>Hi, I’m Vivek.</h1><p class="lead">${bio}</p><div class="pair">${link('Experience','/experience')}${link('Skills','/skills')}${link('Résumé','/resume')}</div></div>
${armMedia}
<div class="bioStory"><p>When I built the <a href="${path(work[0])}">glove controller</a>, I had a question. What should the arm do if the radio goes quiet halfway through a movement?</p>
<p>I keep coming back to that question in software. If an AI assistant stops halfway through a task, how does it know what it’s already done? In <a href="/projects/universal-brain">Universal Brain</a>, I keep a record of progress outside the language model.</p></div></div>`,bio)
site('/experience','Experience',`<div class="wrap">${banner('Experience',`<p class="lead">My three years of project work span robotics, AI and automation, including work with two startups.</p>`)}
<section class="split"><h2>Startups</h2>${experience}</section>
<section class="split block"><h2>Education</h2><div>${education}<div class="pair">${link('Skills','/skills')}${link('Résumé','/resume')}</div></div></section></div>`,'My work with MicroFactory and TextSidekick, and my studies in Gandhinagar.')
site('/skills','Skills',`<div class="wrap">${banner('Skills')}${areas.map(([name,text,i])=>`<a class="skill" href="${path(work[i])}">${thumb(i)}<div><h2>${name}</h2><p>${text}</p></div><span>${work[i].name} ${icon("right")}</span></a>`).join('')}</div>`,'Tools I use and projects that show how I use them.')
site('/resume','Résumé',`<div class="wrap sheet"><button id="print" class="solid">Print / Save PDF</button><h1>Vivek Vala</h1>
<p class="resumeContact"><a href="mailto:${email}">${email}</a> <a href="${git}">github.com/VivekVRobo</a></p>
<h2>Experience</h2><p>Three years of project experience, including work with two startups.</p>${experience}
<h2>Education</h2>${education}
<h2>Selected projects</h2>${work.slice(0,3).map(p=>`<article><h3>${link(p.name,path(p))}</h3><p>${p.summary}</p></article>`).join('')}
<h2>Skills</h2><dl>${areas.map(([area,skills])=>`<div><dt>${area}</dt><dd>${skills}</dd></div>`).join('')}</dl></div>`,'Vivek Vala’s education, startup experience, projects and skills.')
site('/contact','Contact',`<div class="wrap split article"><div><h1>Contact</h1><p class="contactIntro">For project questions, collaborations or roles in robotics and AI, email me directly or start a draft here.</p><div class="direct">${link(email,'mailto:'+email)}<button id="copy" class="link" aria-live="polite">Copy email</button></div><div class="pair">${link('GitHub',git)}${link('Résumé','/resume')}</div></div>
<form id="mail"><h2>Write an email</h2><label>Subject<input name="subject" required maxlength="140" autocomplete="off"></label><label>Message<textarea rows="6" name="message" required maxlength="1500"></textarea></label>
<p>Review and send the draft in your email app.</p>
<button class="solid">Open email app ${icon()}</button></form></div>`,'Email Vivek Vala or find project repositories on GitHub.')
site('/studio','Draft editor',`<div class="wrap"><h1>Project drafts</h1><p>Drafts stay in this browser. Export a copy to keep your edits. This page cannot publish changes.</p>
<form id="draft"><label>Project<select id="item">${work.map((p,i)=>`<option value="${i}">${p.name}</option>`).join('')}</select></label>
${['name','lead','title','story','focus','result'].map((k,i)=>`<label>${['Project name','Introduction','Section heading','Approach','Detail','Testing'][i]}<textarea rows="${i<3?2:4}" name="${k}" required></textarea></label>`).join('')}
<div class="pair"><button class="solid">Save draft</button><button type="button" class="link" id="export">Export JSON</button><label>Import JSON<input type="file" accept=".json" id="import"></label></div><output id="saved"></output></form></div><script type="application/json" id="records">${JSON.stringify(work).replaceAll('<','\\u003c')}</script>`)
site('/404','Page not found',`<div class="wrap">${banner('Page not found')}${button('Back home','/','back')}</div>`)
writeFileSync('dist/robots.txt',`User-agent: *
Allow: /
Sitemap: ${host}/sitemap.xml
`)
writeFileSync('dist/sitemap.xml',`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(r=>`<url><loc>${host+r}</loc></url>`).join('')}</urlset>`)
