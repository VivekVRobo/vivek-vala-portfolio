import {existsSync,readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {work,notes} from './work.mjs'
const files=readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'))
assert.equal(files.length,10+work.length+notes.length)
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
console.log(files.length+' pages checked, including '+work.length+' projects, '+notes.length+' notes, editor and 404.')
