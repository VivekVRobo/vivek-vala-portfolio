import {cpSync,readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {work,notes} from './work.mjs'
const host='https://vivek-vala-portfolio.vercel.app'
const git='https://github.com/VivekVRobo'
const email='vivekvala562@gmail.com'
const intro='I build robotic arms and write the software that controls them. I also work on AI tools for manufacturing.'
const pages=[]
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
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
const num=i=>String(i+1).padStart(2,'0')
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
  <div class="demoBar">${link('View project',path(work[0]))}</div>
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
<link rel="stylesheet" href="/printshop.css"><script src="/interactions.js" defer></script>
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
const selected=work.slice(0,3).map((p,i)=>`<a class="feature" href="${path(p)}">${cover(i)}
<div><h3>${p.name}</h3>${icon()}</div><p>${p.summary}</p></a>`).join('')
const experience=`<div class="jobs">
<article><h3>MicroFactory</h3><p>I built a robotic arm prototype with three degrees of freedom and simulated how its joints move together.</p></article>
<article><h3>TextSidekick</h3><p>I worked on AI integration for manufacturing, automating steps that rely on machining and tooling knowledge.</p></article></div>`
const school='B.E. in Robotics and Automation'
const college='Government Engineering College, Gandhinagar'
const noteRow=(n,i)=>`<a class="row note" href="/blog/${n.id}"><small>${num(i)}</small><div><h3>${n.name}</h3><p>${n.summary}</p></div>${icon()}</a>`
site('/','',`<section class="hero">
<div class="wrap"><div class="identity">
<h1>Vivek Vala<span>.</span></h1>
<p>${intro}</p>
<div class="pair">${button('View projects','#work','down')}
<a class="link watch" href="${recording}" aria-haspopup="dialog" aria-controls="demo"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 7.5v9l7-4.5Z" fill="currentColor"/></svg>Watch arm demo</a></div>
</div></div>
<img class="hand" src="/media/grip.webp" fetchpriority="high" width="1536" height="1024" alt="Ink illustration of a mechanical hand holding an orange ball">
</section>${demo}
<div class="wrap">
<section id="work">${section('Selected work','All 11 projects','/projects')}<div class="features">${selected}</div></section>
<section class="split block"><div><h2>Experience</h2>${link('View résumé','/resume')}</div>${experience}</section>
<section class="block">${section('Project notes','All notes','/blog')}${notes.slice(0,2).map(noteRow).join('')}</section>
</div>`)

const projectRow=(p,i)=>`<a class="row project" data-group="${p.group}" data-search="${esc([p.name,p.id,p.tools,p.lead,p.summary].join(' ').toLowerCase())}" href="${path(p)}"><small>${num(i)}</small><div><h3>${p.name}</h3><p>${p.summary}</p></div><span>${p.group}</span>${icon()}</a>`
site('/projects','Projects',`<div class="wrap">${banner('Projects')}
<div class="filters"><label>Search projects<input type="search" placeholder="Name or tool" id="query"></label>
<label>Discipline<select id="group"><option value="">All disciplines</option>${[...new Set(work.map(p=>p.group))].map(g=>`<option>${g}</option>`).join('')}</select></label>
<output id="count" aria-live="polite">11 projects</output></div>
<div id="results">${work.map(projectRow).join('')}</div>
<div id="empty" hidden><p>No matching projects.</p><button class="solid" id="clear">Clear filters</button></div></div>`,'Eleven projects in robotics, electronics, computer vision, AI and software. Search by name, discipline or tool.')

const armMedia=`<figure><video controls playsinline preload="metadata" poster="/media/upright-poster.jpg" aria-label="Glove and robotic arm moving together on a desk" src="${recording}"></video>
<figcaption>As I tilt my gloved hand, the arm on the board moves. <a href="https://vivek-vala-portfolio.vercel.app/media/original.mp4">Original recording</a></figcaption></figure>`
const bench=`<div class="photos"><figure><img loading="lazy" src="/media/physical-hardware.jpg" width="1440" height="1920" alt="Small articulated arm with linkages, servos and a fork"><figcaption>The arm and linkages</figcaption></figure><figure><img loading="lazy" src="/media/electronics-overview.jpg" width="768" height="1024" alt="Transmitter wiring and microcontroller"><figcaption>Wearable controller electronics</figcaption></figure></div>`
const slamMedia=`<figure><a href="/media/archived-trajectory.svg"><img width="1000" height="500" src="/media/archived-trajectory.svg" alt="Aligned SLAM estimate and reference trajectory from a single Gazebo run"></a><figcaption>September 2026 · ${link('Read the run report',repo(work[1])+'/blob/main/evidence/reports/gazebo-2026-09-17-ec9ceb2e.md')}</figcaption></figure>`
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
  'cv-object-sorter':example(true),
  'line-following-robot':example(false)
}
for (const [i,p] of work.entries()){
  const related=notes.find(n=>n.links.includes(i))
  const next=work[(i+1)%work.length]
  site(path(p),p.name,`<div class="wrap">
  <div class="split article"><aside>${button('Projects','/projects','back','link')}<small>${num(i)} / 11 &nbsp; ${p.group}</small><p>${p.tools}</p>${link('Source on GitHub',repo(p))}</aside>
  <article class="prose"><h1>${p.name}</h1><p class="lead">${p.lead}</p>
  ${mediaByProject[p.id] || ''}
  <h2>${p.title}</h2><p>${p.story}</p><p>${p.focus}</p>${i===0?bench:''}
  <h2>Testing</h2><p>${p.result}</p>
  ${related?`<div class="also"><small>Related note</small>${link(related.name,'/blog/'+related.id)}</div>`:''}</article></div>
  <a class="row next" href="${path(next)}"><small>Next</small><h3>${next.name}</h3>${icon('right')}</a></div>`,p.lead)
}
site('/blog','Project notes',`<div class="wrap">${banner('Project notes')}${notes.map(noteRow).join('')}</div>`,'Notes on robot motion, machine vision, simulated trajectories and local AI assistants.')
for(const n of notes){
  site('/blog/'+n.id,n.name,`<div class="wrap split article"><aside>${button('All notes','/blog','back','link')}</aside><article class="prose"><h1>${n.name}</h1>${n.copy.map((s,i)=>`<p>${s}</p>${i===0&&n.id==='reading-a-slam-trajectory'?slamMedia:''}`).join('')}<div class="also"><small>Projects</small>${n.links.map(i=>link(work[i].name,path(work[i]))).join('')}</div></article></div>`,n.copy[0])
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
const profileNav=`<div class="also">${link('Experience','/experience')}${link('Skills','/skills')}${link('Résumé','/resume')}</div>`
site('/about','About',`<div class="wrap split article"><aside>${profileNav}</aside>
<article class="prose"><h1>Hi, I’m Vivek.</h1><p class="lead">${bio}</p><p>In the video below, I’m wearing the controller. When I tilt my wrist, a sensor on the glove picks up the movement and sends a command across the desk to the arm. One part of the design I had to account for was what the arm should do if the radio goes quiet.</p>
${armMedia}<p>I’m interested in similar problems in software. If an AI assistant stops halfway through a task, how does it know what it’s already done? That question is behind <a href="/projects/universal-brain">Universal Brain</a>, where I keep a record of progress outside the language model.</p>
${link('See the glove and arm electronics',path(work[0]))}</article></div>`,bio)
site('/experience','Experience',`<div class="wrap">${banner('Experience',`<p class="lead">My three years of project work span robotics, AI and automation, including work with two startups.</p>`)}
<section class="split"><h2>Startups</h2>${experience}</section>
<section class="split block"><h2>Education</h2><div>${education}<div class="pair">${link('Skills','/skills')}${link('Résumé','/resume')}</div></div></section></div>`,'My work with MicroFactory and TextSidekick, and my studies in Gandhinagar.')
site('/skills','Skills',`<div class="wrap">${banner('Skills')}${areas.map(([name,text,i])=>`<section class="split skill"><h3>${name}</h3><div><p>${text}</p>${link(work[i].name,path(work[i]))}</div></section>`).join('')}</div>`,'Tools I use and projects that show how I use them.')
site('/resume','Résumé',`<div class="wrap sheet"><button id="print" class="solid">Print / Save PDF</button><h1>Vivek Vala</h1>
<p>${email} · <a href="${git}">github.com/VivekVRobo</a></p>
<h2>Experience</h2><p>Three years of project experience, including work with two startups.</p>${experience}
<h2>Education</h2>${education}
<h2>Selected projects</h2>${work.slice(0,3).map(p=>`<article><h3>${link(p.name,path(p))}</h3><p>${p.summary}</p></article>`).join('')}
<h2>Skills</h2><p>${areas.map(a=>a[1]).join('. ')}.</p></div>`,'Vivek Vala’s education, startup experience, projects and skills.')
site('/contact','Contact',`<div class="wrap split article"><div><h1>Contact</h1><p class="contactIntro">Have a question about a build or an opportunity in robotics or AI? Tell me what you’re working on and where I could help.</p><div class="also">${link(email,'mailto:'+email)}<button id="copy" class="link">Copy email</button>${link('GitHub',git)}${link('Résumé','/resume')}</div></div>
<form id="mail"><label>Subject<input name="subject" required maxlength="140" autocomplete="off"></label><label>Message<textarea rows="6" name="message" required maxlength="1500"></textarea></label>
<p>Your email app will open with a draft for you to review and send.</p>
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
