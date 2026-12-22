'use client'
import {useState as state,useEffect,useRef} from 'react'
import dynamic from 'next/dynamic'
import {ArrowUpRight,ArrowRight,ArrowLeft,ArrowDown,X,Menu,ChevronUp,ChevronDown,ChevronLeft,ChevronRight} from 'lucide-react'
import Lenis from 'lenis'
const Stone=dynamic(()=>import('./Stone'),{ssr:false})
// start fetching the scene while the page hydrates
const scene=()=>import('./Scene')
if(typeof window!=='undefined')scene()
const Scene=dynamic(scene,{ssr:false})
const flip=()=>Promise.all([import('gsap'),import('gsap/Flip')]).then(([{default:gsap},{Flip}])=>{gsap.registerPlugin(Flip);return Flip})
const root='/monolith/'
const projects=[
 ['Villa Théra','Santorini, Greece','1613490493576-7fde63acd811','The line of the sea','A low wall keeps the road out of sight. Beyond it, three rooms open to a single terrace. The pool runs parallel to the shore, so the eye meets water twice.','320 m²','Limestone'],
 ['Haus Stein','Lucerne, Switzerland','1600585154340-be6161a56a0c','A house in section','The entrance sits at the upper edge of the slope. Each step down brings the lake further into view. Deep reveals give the family shelter from the afternoon sun.','410 m²','Marble'],
 ['Hytte Ro','Vestland, Norway','1645125522229-7a2db57d1860','The winter room','A single hearth gathers the living spaces under one roof. The dark timber exterior recedes into the pines. Inside, pale oak holds the last of the winter light.','185 m²','Oak']]
const chapters=[
 ['06:00','The drawing','Every house begins as a line on the land.','We walk the site before we draw: where the wind turns, where the sun arrives, which view belongs to breakfast.'],
 ['09:00','The walls','Then the line stands up.','Lime-plastered walls face the road and stay closed. Toward the sea, the house opens its whole width.'],
 ['11:00','The roof','Shade is the first room.','Three flat slabs sit lightly on the walls and hold the high sun outside the glass.'],
 ['13:30','Living','Low seats, long horizon.','Linen, oak and honed stone. Nothing stands taller than the view.'],
 ['17:12','Kitchen','The table is the plan.','Six chairs, one oiled oak top, and the last hour of warm light across it.'],
 ['19:24','Sleeping','A wall of oak keeps the night.','Ribbed timber behind the bed, plaster beside it, and the sound of water outside.'],
 ['21:12','Lamplight','Villa Théra, after dark.','A concept residence for Santorini. Yours will answer a different site.']]
const rooms=['Bedroom','Living room','Kitchen']
const finishes=[['Limestone','#d9cbb6','A honed, open-grained surface softens reflected light along the terrace.'],['Marble','#ece9df','A cool, polished plane picks up the movement of water.'],['Travertine','#b28e6f','Warm horizontal bedding gives the terrace a quieter rhythm.'],['Basalt','#575552','Dense volcanic stone draws a dark line beneath the white walls.']]
const details={linen:'Linen upholstery. Removable covers over a low, modular seat.',oak:'European oak. Solid joinery with a hand-rubbed oil finish.',metal:'Bronzed frames. Slender sections preserve the view.',water:'Reflecting pool. A shallow ledge cools the terrace.',plaster:'Lime plaster. A breathable, hand-trowelled finish.',clay:'Terracotta. Fired earth accents.',sand:'Natural fibre. A dry, textured surface.',olive:'Olive tree. Silver foliage filters the sun.',sage:'Olive tree. Silver foliage filters the sun.'}

function Booking(){
 const [brief,set]=state(null)
 if(brief)return <><h2>Your brief</h2><p style={{whiteSpace:'pre-line'}}>{brief.body}</p><p>No recipient is configured yet. Save your brief or add a recipient in your email app. Your time is tentative until confirmed.</p><div className="actions"><a className="cta" href={'mailto:?subject=MONOLITH%20consultation&body='+encodeURIComponent(brief.body)}>Open draft <ArrowUpRight/></a><a download="Monolith.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(brief.body)}>Save brief</a><a download="Consultation.ics" href={'data:text/calendar;charset=utf-8,'+encodeURIComponent(brief.ics)}>Hold time</a><button onClick={()=>set(null)}>Edit</button></div></>
 return <><h2>Tell us about<br/>your site.</h2><p>Plan a 30-minute conversation about your land, ambitions and next steps. Choose a preferred time in your local time zone.</p><form onSubmit={e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target)),date=new Date(f.time),stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';set({body:f.name+' · '+f.email+'\n'+f.site+'\n'+date.toLocaleString()+' '+Intl.DateTimeFormat().resolvedOptions().timeZone+'\n'+f.notes,ics:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Monolith//EN','BEGIN:VEVENT','UID:'+Date.now()+'@monolith','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(date),'DTEND:'+stamp(new Date(+date+1800000)),'SUMMARY:Monolith consultation (unconfirmed)','STATUS:TENTATIVE','END:VEVENT','END:VCALENDAR'].join('\r\n')})}}>
 <label>Name<input required name="name" autoComplete="name"/></label><label>Email<input required name="email" type="email" autoComplete="email"/></label><label>Project location<input required name="site"/></label><label>Preferred time<input required type="datetime-local" name="time" min={new Date(Date.now()+86400000-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16)}/></label><label>What would you like to build?<textarea name="notes"/></label><button className="cta">Review request <ArrowRight/></button></form></>
}

export default function Home(){
 const [panel,open]=state(''),[explore,roam]=state(false),[room,enter]=state(-1),[hour,time]=state(14),[roof,cover]=state(true),[plan,map]=state(false),[finish,pick]=state(0),[curtains,draw]=state(false),[windows,slide]=state(false),[blue,print]=state(false),[ready,loaded]=state(false),[info,tell]=state(''),[chapter,turn]=state(0),[onScreen,see]=state(true),[residence,select]=state(0)
 const move=useRef({}),dialog=useRef(),track=useRef(),stage=useRef(),clock=useRef(),lenis=useRef(),p=projects[residence]
 useEffect(()=>{
  lenis.current=new Lenis({autoRaf:true,anchors:true})
  const down=e=>{if(e.target.matches?.('input,textarea'))return;move.current[e.key.toLowerCase()]=true;if(e.key==='Escape'&&!dialog.current.open)exit()},up=e=>move.current[e.key.toLowerCase()]=false
  window.addEventListener('keydown',down);window.addEventListener('keyup',up)
  const io=new IntersectionObserver(([e])=>see(e.isIntersecting));io.observe(track.current)
  return()=>{lenis.current.destroy();io.disconnect();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)}
 },[])
 useEffect(()=>{if(ready)flip()},[ready])
 useEffect(()=>{if(panel){dialog.current.showModal();dialog.current.scrollTop=0;lenis.current?.stop()}else{dialog.current.close();if(!explore)lenis.current?.start()}},[panel])
 function exit(){roam(false);enter(-1);map(false);tell('');cover(true);print(false);draw(false);slide(false);lenis.current?.start();document.documentElement.classList.remove('locked')}
 function visit(i=-1){
  open('');tell('');map(false);enter(i);cover(true)
  if(!explore){time(14);roam(true)}
  const end=track.current.offsetTop+track.current.offsetHeight-innerHeight;if(scrollY>end)scrollTo(0,end);lenis.current?.stop();document.documentElement.classList.add('locked')
 }
 const goto=i=>lenis.current?.scrollTo(track.current.offsetTop+(track.current.offsetHeight-innerHeight)*i/(chapters.length-1),{duration:1.6})
 async function archive(e,i){const el=e.currentTarget.querySelector('img'),Flip=await flip(),snapshot=Flip.getState(el);el.classList.add('taking');Flip.from(snapshot,{duration:.56,ease:'power2.inOut',onComplete:()=>{el.classList.remove('taking');select(i);open('Residence')}})}
 const nav=['Residences','Studio','Materials','Philosophy']
 return <main>
  <section className="day" ref={track} aria-label="A day at Villa Théra">
   <div className={'stage'+(explore?' exploring':'')+(chapter>=3&&chapter<=5?' inside':'')} ref={stage}>
    <Scene {...{explore,room,hour,roof,plan,curtains,windows,move,blue,finish,track,stage,clock,onScreen}} onChapter={turn} ready={loaded} info={n=>tell(n==='stone'?finishes[finish][2]:details[n])}/>
    <header><button className="brand" onClick={()=>{exit();lenis.current?.scrollTo(0)}}><svg viewBox="0 0 42 38" aria-hidden="true"><path fill="currentColor" d="M1 36V10L13 3v33H9V10l-4 2v24zm16 0V7l9-5v34h-4V9l-1 .6V36zm13 0V3l11 7v26h-4V12l-3-2v26z"/></svg>MONOLITH</button>
     <nav>{nav.map(a=><button key={a} onClick={()=>open(a)}>{a}</button>)}</nav><button className="contact" onClick={()=>open('Consultation')}>Private consultation <ArrowUpRight/></button><button className="menu" aria-label="Menu" onClick={()=>open('Menu')}><Menu/></button></header>

    {!ready&&<p className="loading" role="status">Drawing the house</p>}
    <p className="clock" aria-hidden="true"><span ref={clock}>06:00</span><small>Santorini</small></p>

    {!explore&&<>
     {chapters.map(([t,name,title,text],i)=><article key={t} className={'chapter'+(chapter===i?' on':'')+(i===0?' first':'')} inert={chapter!==i}>
      {i===0?<><h1>Villa <em>Théra</em></h1><p className="lede">{title}</p><p>{text}</p></>:<><p className="when">{t}, {name.toLowerCase()}</p><h2>{title}</h2><p>{text}</p></>}
      {i===0&&<button className="cta" onClick={()=>goto(1)}>Raise the house <ArrowDown/></button>}
      {i===6&&<div className="actions"><button className="cta" onClick={()=>open('Consultation')}>Private consultation <ArrowUpRight/></button><button onClick={()=>visit()}>Walk the house <ArrowRight/></button></div>}
     </article>)}
     <ol className="hours">{chapters.map(([t,name],i)=><li key={t}><button aria-current={chapter===i} aria-label={t+', '+name} onClick={()=>goto(i)}><span>{name}</span><i/></button></li>)}</ol>
     <button className="walkin" onClick={()=>visit(chapter===3?1:chapter===4?2:chapter===5?0:-1)}>{chapter>=3&&chapter<=5?'Walk this room':'Explore freely'} <ArrowRight/></button>
    </>}

    {explore&&<>
     <div className="back"><button onClick={exit}><ArrowLeft/> Back to the day</button><b>{plan?'Floor plan':rooms[room]||'Whole house'}</b></div>
     <div className="panelbar">
      <div className="group" role="group" aria-label="View">{rooms.map((a,i)=><button key={a} aria-pressed={room===i&&!plan} onClick={()=>visit(i)}>{a}</button>)}<button aria-pressed={room<0&&!plan} onClick={()=>visit()}>House</button><button aria-pressed={plan} onClick={()=>{enter(-1);map(!plan)}}>Floor plan</button></div>
      <div className="group" role="group" aria-label="Controls"><label>Time <input type="range" min="6" max="22" step=".1" value={hour} onChange={e=>time(+e.target.value)}/></label>
       <button aria-pressed={!roof} onClick={()=>cover(!roof)}>{roof?'Lift roof':'Set roof'}</button><button aria-pressed={curtains} onClick={()=>draw(!curtains)}>{curtains?'Open curtains':'Close curtains'}</button><button aria-pressed={windows} onClick={()=>slide(!windows)}>{windows?'Close windows':'Open windows'}</button><button aria-pressed={blue} onClick={()=>print(!blue)}>Blueprint</button><button onClick={()=>open('Materials')}>Stone</button></div>
     </div>
     <div className="mini" role="group" aria-label="Plan of the house">{rooms.map((a,i)=><button key={a} aria-label={'Go to '+a} aria-pressed={room===i} onClick={()=>visit(i)}/>)}<span/></div>
     {room>=0&&!plan&&<div className="walk">{[['a',ChevronLeft,'left'],['w',ChevronUp,'forward'],['s',ChevronDown,'back'],['d',ChevronRight,'right']].map(([k,I,label])=><button key={k} aria-label={'Walk '+label} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move.current[k]=true}} onLostPointerCapture={()=>move.current[k]=false} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')move.current[k]=true}} onKeyUp={()=>move.current[k]=false}><I/></button>)}</div>}
     <p className="hint">Drag to look. {room>=0?'WASD or arrows to walk. ':''}Select a surface to learn what it is.</p>
    </>}
    {info&&<button className="note" onClick={()=>tell('')}>{info} <X aria-label="Dismiss"/></button>}
   </div>
  </section>

  <section className="story" id="studio"><h2>We begin with the way <em>light</em> enters a room.</h2><div><p>MONOLITH designs private residences across Greece, Switzerland and Norway. We follow each house from the first site walk to the last piece of joinery.</p><button onClick={()=>open('Philosophy')}>Our philosophy <ArrowUpRight/></button></div></section>
  <section id="archive"><h2>Residences</h2><div className="grid">{projects.map((a,i)=><button key={a[0]} onClick={e=>archive(e,i)}><span className="frame"><img alt={a[0]+', '+a[1]} src={root+a[2]+'.webp'} loading="lazy"/></span><h3>{a[0]}</h3><span>{a[1]}</span><span>{a[5]}, {a[6].toLowerCase()}</span></button>)}</div></section>
  <section className="end"><h2>Where will you <em>build?</em></h2><button className="cta" onClick={()=>open('Consultation')}>Private consultation <ArrowUpRight/></button><p>Concept studies. Residence photographs from Unsplash. Surface textures from Poly Haven (CC0).</p></section>

  <dialog ref={dialog} data-lenis-prevent aria-label={panel} onCancel={()=>open('')} onClick={e=>{if(e.target===dialog.current)open('')}}><article><button className="close" aria-label="Close" onClick={()=>open('')}><X/></button>
  {panel==='Consultation'?<Booking/>:panel==='Menu'?nav.concat('Consultation').map(a=><button className="row" key={a} onClick={()=>open(a)}>{a}<ArrowRight/></button>):panel==='Materials'?<><h2>Stone studies</h2><Stone tone={finishes[finish][1]} index={finish}/>{finishes.map(([a,c],i)=><button className="row" key={a} aria-pressed={finish===i} onClick={()=>pick(i)}><i style={{background:c}}/>{a}{finish===i&&' ✓'}</button>)}<p>{finishes[finish][2]}</p><button className="cta" onClick={()=>visit()}>See it on the villa <ArrowRight/></button></>:panel==='Residences'?<><h2>Residences</h2>{projects.map((a,i)=><button className="row" key={a[0]} onClick={()=>{select(i);open('Residence')}}><img src={root+a[2]+'.webp'} alt=""/>{a[0]}<ArrowUpRight/></button>)}</>:panel&&<><h2>{panel==='Residence'?p[3]:panel==='Studio'?'MONOLITH':'The first site walk'}</h2><img className="inside" src={root+(panel==='Residence'?p[2]:'1600210492486-724fe5c67fb0')+'.webp'} alt=""/><p>{panel==='Residence'?p[4]:panel==='Studio'?'We are a residential design studio working between the Mediterranean, the Alps and the fjords. One team stays with your project through feasibility, planning, construction and interiors.':'Before we draw, we walk the land with you. Where does the wind turn? Which view belongs to the breakfast table? We test the answers in section, in daylight models and in full-size samples on site.'}</p>{panel==='Residence'&&<p>{p[0]}, {p[1]}. {p[5]}, {p[6].toLowerCase()}. Concept residence.</p>}{panel==='Residence'&&!residence&&<button className="cta" onClick={()=>visit()}>Walk the house <ArrowRight/></button>}<button className="cta" onClick={()=>open('Consultation')}>Discuss a project <ArrowUpRight/></button></>}
  </article></dialog></main>
}
