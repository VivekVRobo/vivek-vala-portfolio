import {existsSync,readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {work,notes} from './work.mjs'
const files=readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'))
assert.equal(files.length,11+work.length+notes.length)
assert(!existsSync('dist/lab.html'))
assert(!readFileSync('dist/sitemap.xml','utf8').includes('/lab<'))
const home=readFileSync('dist/index.html','utf8')
assert(home.includes('aria-controls="demo"') && home.includes('<dialog id="demo"'))
assert(home.includes('src="/media/gesture-actuation-upright.mp4"'))
for(const page of files){
  const html=readFileSync('dist/'+page,'utf8')
  assert.equal(html.match(/<h1[ >]/g)?.length,1,page)
  assert(!html.includes('undefined'),page)
  assert(!html.includes('class="caption"'),page)
  const footer=html.match(/<footer>([\s\S]*?)<\/footer>/)?.[1]
  assert(footer && footer.includes('href="mailto:') && footer.includes('href="#top"'),page)
  for(const route of ['/projects','/blog','/about','/experience','/skills','/resume','/contact']){
    assert(footer.includes('href="'+route+'"'),page+' footer → '+route)
  }
  assert(!html.includes('href="/lab"') && !html.includes('id="angles"'),page)
  for(const [,path] of html.matchAll(/(?:href|src|poster)="(\/[^"]*)"/g)){
    const file='dist'+(path==='/'?'/index':path)
    assert(existsSync(file+'.html')||existsSync(file),page+' → '+file)
  }
  for(const [,hash] of html.matchAll(/href="#([^"]+)"/g)){
    assert(html.includes('id="'+hash+'"'),page+' → '+hash)
  }
}
console.log(files.length+' pages checked, including '+(work.length+1)+' projects, '+notes.length+' notes, editor and 404.')

// Cross-check the interactive side view by reconstructing its endpoint.
const {solve,limit,L,H}=await import('./public/kinematics.mjs')
assert.equal(solve(201,H),null)
const solver=readFileSync('dist/projects/3dof-robotic-arm.html','utf8')
const [left,top,width,height]=solver.match(/class="mechanism" viewBox="([^"]+)"/)[1].split(' ').map(Number)
const fits=(x,y,r)=>x-r>=left && x+r<=left+width && y-r>=top && y+r<=top+height
for(let x=0;x<=240;x+=2) for(let z=0;z<=260;z+=2){
  const [r,h]=limit(x,z)
  const {shoulder,elbow,joint}=solve(r,h)
  assert(fits(joint[0],H-joint[1],12),'Elbow outside the side view')
  assert(fits(r,H-h,14),'Visible target outside the side view')
  assert(Math.abs(joint[0]+L*Math.cos(shoulder+elbow)-r)<1e-8)
  assert(Math.abs(joint[1]+L*Math.sin(shoulder+elbow)-h)<1e-8)
}
const directory=readFileSync('dist/projects.html','utf8')
assert.equal(directory.match(/class="project"/g)?.length,work.length+1)
assert.equal(directory.match(/class="preview"/g)?.length,work.length+1)
assert(solver.includes('data-rig') && solver.includes('src="/rig.mjs"'))
for(const page of files){
  const html=readFileSync('dist/'+page,'utf8')
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,ids.length,'Duplicate identifier on '+page)
  assert(!html.includes('NaN'),page)
}

for(const page of [home,readFileSync('dist/projects/pick-and-place.html','utf8')]){
  assert(page.includes('id="scene"')&&page.includes('src="/showcase.mjs"'))
}
assert(directory.includes('href="/projects/pick-and-place"'))
await import('./verify-cell.mjs')
