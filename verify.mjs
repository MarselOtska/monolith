import {chromium} from 'playwright'
import fs from 'node:fs'
const dir=process.argv[2]||'shots'
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
const errors=[]
async function open(width,height,options={}){
 const p=await b.newPage({viewport:{width,height},...options})
 p.on('pageerror',e=>errors.push(e.message.slice(0,300)))
 p.on('console',m=>m.type()==='error'&&errors.push(m.text().slice(0,300)))
 await p.route('https://test.local/**',route=>{const file='out/'+(decodeURIComponent(new URL(route.request().url()).pathname).slice(10)||'index.html');return fs.existsSync(file)?route.fulfill({path:file}):route.abort()})
 await p.goto('https://test.local/monolith/')
 await p.locator('.loading').waitFor({state:'detached',timeout:60000})
 await p.waitForTimeout(3000)
 return p
}
const chapter=async(p,i)=>{await p.evaluate(i=>{const t=document.querySelector('.day');scrollTo(0,(t.offsetHeight-innerHeight)*i/6)},i);await p.waitForTimeout(2200)}
for(const [name,width,height,options] of [['desktop',1440,900],['tablet',820,1180],['mobile',390,844,{hasTouch:true}],['reduced',1440,900,{reducedMotion:'reduce'}]]){
 const p=await open(width,height,options)
 for(const i of name==='desktop'?[0,1,2,3,4,5,6]:[0,3,6]){await chapter(p,i);await p.screenshot({path:`${dir}/${name}-${i}.png`})}
 if(name==='desktop'||name==='mobile'){
  await p.getByRole('button',{name:'Walk the house'}).click()
  await p.waitForTimeout(2200);await p.screenshot({path:`${dir}/${name}-house.png`})
  await p.getByRole('group',{name:'View'}).getByRole('button',{name:'Living room'}).click()
  await p.waitForTimeout(2500);await p.screenshot({path:`${dir}/${name}-room.png`})
  await p.getByRole('button',{name:'Floor plan'}).click()
  await p.waitForTimeout(2200);await p.screenshot({path:`${dir}/${name}-plan.png`})
  await p.getByRole('button',{name:'Back to the day'}).click()
  await p.locator('#archive').scrollIntoViewIfNeeded();await p.waitForTimeout(1500);await p.screenshot({path:`${dir}/${name}-archive.png`})
  await p.locator('.end .cta').click()
  for(const [n,v] of Object.entries({name:'Test',email:'test@example.com',site:'Greece',time:'2030-10-10T12:30'}))await p.locator('[name='+n+']').fill(v)
  await p.getByText('Review request').click()
  console.log(name,'booking',await p.getByText('Save brief').isVisible(),'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))
 }
 await p.close()
}
console.log('errors',[...new Set(errors)])
await b.close()
