// node measure.mjs [dir] [KB/s]: cold load of a static export over a throttled line, median of three
import {chromium} from 'playwright'
import http from 'node:http'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const dir=process.argv[2]||'out',rate=(+process.argv[3]||1250)*1000
const type={html:'text/html',js:'text/javascript',css:'text/css',wasm:'application/wasm',webp:'image/webp',jpg:'image/jpeg',svg:'image/svg+xml',json:'application/json'}
const server=http.createServer((q,r)=>{
 const f=dir+'/'+(decodeURIComponent(q.url.split('?')[0]).replace('/monolith/','')||'index.html')
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 const ext=f.split('.').pop(),zip=/^(html|js|css|wasm|svg|json)$/.test(ext),body=fs.readFileSync(f)
 r.writeHead(200,{'content-type':type[ext]||'application/octet-stream','cache-control':'max-age=600',...(zip&&{'content-encoding':'gzip'})});r.end(zip?gzipSync(body):body)
}).listen(0)
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}),runs=[]
for(let i=0;i<3;i++){
 const c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),s=await c.newCDPSession(p),ids={},files=[]
 await s.send('Network.enable');await s.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:rate,uploadThroughput:rate})
 s.on('Network.requestWillBeSent',e=>ids[e.requestId]=e.request.url.split('/').pop())
 let last=0;const t=Date.now();s.on('Network.loadingFinished',e=>{last=Date.now()-t;files.push([ids[e.requestId],e.encodedDataLength,last])})
 await p.goto(`http://localhost:${server.address().port}/monolith/`,{waitUntil:'commit'})
 await p.locator('.loading').waitFor({state:'attached'});await p.locator('.loading').waitFor({state:'detached',timeout:180000})
 const drawing=Date.now()-t,kbAtDrawing=Math.round(files.reduce((a,f)=>a+f[1],0)/1e3)
 await p.waitForLoadState('networkidle');runs.push({drawing,everything:last,kbAtDrawing,kbTotal:Math.round(files.reduce((a,f)=>a+f[1],0)/1e3)})
 if(i===2&&process.argv[4])console.log(files.map(f=>`${f[2]}ms ${Math.round(f[1]/1e3)}KB ${f[0]}`).join('\n'))
 await c.close()
}
console.log(dir.split('/').pop(),rate/1000+' KB/s',runs.sort((a,b)=>a.drawing-b.drawing)[1]);await b.close();server.close()
