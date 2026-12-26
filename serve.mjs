import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname, resolve, sep} from 'node:path'
const root=resolve('dist')
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.woff2':'font/woff2'}
createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost')
    let page=url.pathname.replace(/\/$/,'')||'/index'
    const target=resolve(root,'.'+page+(extname(page)?'':'.html'))
    if(!target.startsWith(root+sep)) throw Error()
    const data=await readFile(target)
    res.writeHead(200,{'Content-Type':mime[extname(target)]||'text/plain','Content-Length':data.length})
    res.end(data)
  } catch {
    res.writeHead(404,{'Content-Type':'text/html'})
    res.end(await readFile('dist/404.html'))
  }
}).listen(Number(process.argv.includes("--port") ? process.argv[process.argv.indexOf("--port")+1] : process.env.PORT||5173),'0.0.0.0')
