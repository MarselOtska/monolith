'use client'
import {Canvas,useLoader,useFrame,useThree} from '@react-three/fiber'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/examples/jsm/loaders/DRACOLoader.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {Color,Vector3,MathUtils,TextureLoader,RepeatWrapping,SRGBColorSpace,PMREMGenerator,EdgesGeometry,ShaderMaterial,MeshStandardMaterial,Vector2,BoxGeometry,LoadingManager,Fog,DoubleSide} from 'three'
import {getProject,types} from '@theatre/core'
import {useEffect,useLayoutEffect,useMemo,useRef} from 'react'
import {SEA,shoreGLSL,ground,land,crown,tuft,boulder,planting} from './site'

const root='/monolith/'
const {clamp,lerp,smoothstep}=MathUtils

// one day: camera x y z, look-at tx ty tz, lens, wall height revealed, roof height, hour
const day=[
 {x:0,y:27,z:.02,tx:0,ty:0,tz:0,fov:34,build:-1.1,roof:11,hour:6},
 {x:21,y:11,z:-3,tx:0,ty:-.6,tz:5.5,fov:42,build:6,roof:11,hour:9},
 {x:-19,y:7.6,z:4.5,tx:1.5,ty:.4,tz:3.2,fov:38,build:6,roof:3.04,hour:11},
 {x:-1.7,y:2.05,z:-4.7,tx:.9,ty:.95,tz:3,fov:66,build:6,roof:3.04,hour:13.5},
 {x:3.25,y:2.25,z:1.3,tx:5.5,ty:.75,tz:-3.2,fov:66,build:6,roof:3.04,hour:17.2},
 {x:-3.2,y:2.25,z:1.3,tx:-5.4,ty:.55,tz:-3.4,fov:66,build:6,roof:3.04,hour:19.4},
 {x:-17,y:5.2,z:13.5,tx:1.2,ty:.5,tz:2.4,fov:38,build:6,roof:3.04,hour:21.2}]
const keys=Object.keys(day[0])
const tracks={},ids={}
for(const k of keys){
 ids[JSON.stringify([k])]=k
 tracks[k]={type:'BasicKeyframedTrack',__debugName:k,keyframes:day.map((c,i)=>({id:k+i,position:i,connectedRight:true,handles:[.5,1,.5,0],type:'bezier',value:c[k]}))}
}
const project=getProject('Monolith day',{state:{definitionVersion:'0.4.0',revisionHistory:['day'],sheetsById:{Thera:{staticOverrides:{byObject:{}},sequence:{type:'PositionalSequence',length:day.length-1,subUnitsPerUnit:30,tracksByObject:{Camera:{trackData:tracks,trackIdByPropPath:ids}}}}}}})
const sheet=project.sheet('Thera')
const director=sheet.object('Camera',Object.fromEntries(keys.map(k=>[k,types.number(day[0][k])])))

const skies=[[6,'#f7f5f0','#eeeae1'],[9,'#f4f2ec','#e2ded3'],[11,'#c3d3dc','#efe9dc'],[14,'#b9cfdd','#eee8da'],[17.5,'#b7b9c2','#ecc7a0'],[19.4,'#4d5070','#cf8f6c'],[21.2,'#0e1119','#2b2f3d'],[22,'#0b0d13','#232733']]
const ca=new Color(),cb=new Color(),cc=new Color()
// also leaves the two gradient stops in ca and cb, for the haze
function sky(hour){
 let i=1;while(i<skies.length-1&&skies[i][0]<hour)i++
 const [h0,a0,b0]=skies[i-1],[h1,a1,b1]=skies[i],t=clamp((hour-h0)/(h1-h0),0,1)
 ca.set(a0).lerp(cc.set(a1),t);cb.set(b0).lerp(cc.set(b1),t)
 return `linear-gradient(#${ca.getHexString()} 8%,#${cb.getHexString()} 78%)`
}

// metres per texture tile, tint multiplier
const surface={plaster:['plaster',2.6,'#ffffff',1.3],stone:['stone',2.2,'#fff1dc',1.9],oak:['oak',1.1,'#d9b490',1.05],linen:['linen',.9,'#fff6e6',1.55],sand:['sand',1.6,'#f4e6cc',1.35],clay:['plaster',1.4,'#8a4329',1]}
// only the maps each surface really uses; marble waits until someone picks it
const maps={plaster:'nr',stone:'dnr',oak:'dnr',linen:'nr',sand:'dnr'},slot={d:'map',n:'normalMap',r:'roughnessMap'}
const finishLook=[['stone','#fff1dc',1.9,.62],['marble','#ffffff',1.35,.16],['stone','#dcae84',1.7,.55],['stone','#9aa0a6',.42,.8]]

const noise=`float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float cell(vec2 p,float t){vec2 i=floor(p),f=fract(p);float d=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h21(i+g),h21(i+g+7.3));o=.5+.45*sin(t+6.283*o);d=min(d,length(g+o-f));}return d;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
${shoreGLSL}`

function patch(material,uniforms,{clip=true,water=false,wipe=false,site=false,land=false,sea=false}={}){
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvW=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif')
  let f='varying vec3 vW;uniform float uBuild,uTime,uDay,uLand;\n'+(wipe?'uniform sampler2D uNext;uniform vec3 uTintA,uTintB;uniform float uMix;\n':'')+noise+'\n'+s.fragmentShader
  if(clip)f=f.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat front=vW.y+.09*sin(vW.x*2.3)*sin(vW.z*1.9);if(front>uBuild)discard;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.55,.33,.16)*smoothstep(.16,0.,uBuild-front)*step(uBuild,5.5)*2.4;')
  if(wipe)f=f.replace('#include <map_fragment>',`float edge=length(vW.xz-vec2(0.,4.25))-uMix*17.;
   diffuseColor.rgb*=edge<0.?texture2D(uNext,vMapUv).rgb*uTintB:texture2D(map,vMapUv).rgb*uTintA;`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.6,.42,.25)*smoothstep(.22,0.,abs(edge))*step(uMix,.999)*step(.001,uMix);')
  // the plot unrolls outward from the house as the walls rise
  if(site)f=f.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(length(vW.xz)+2.*vn(vW.xz*.5)>uLand)discard;')
  if(land)f=f.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*texture2D(map,vMapUv.yx*.31+.37).rgb,.35+.5*vn(vW.xz*.4));
   float inland=shore(vW.x)-vW.z,big=vn(vW.xz*.09),mid=vn(vW.xz*.55),high=vW.y-(${SEA});
   float swash=.55+.5*sin(uTime*.42+vW.x*.12)+.7*vn(vec2(vW.x*.35,uTime*.1));
   float wet=1.-smoothstep(swash,swash+1.1,inland);
   float scrub=smoothstep(9.,34.,inland+16.*(big-.5)+5.*(mid-.5))*smoothstep(.7,1.6,high+big*.5);
   diffuseColor.rgb*=.86+.28*mix(big,mid,.5);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.27,.15)*(.6+.8*mid)*(.75+.5*vn(vW.xz*2.3)),scrub*.82);
   float track=1.-smoothstep(1.1,1.9,abs(vW.z+15.5-1.4*sin(vW.x*.05))+.5*(mid-.5));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.42,.30)*(.8+.35*vn(vW.xz*5.)),track*.55);
   diffuseColor.rgb*=mix(1.,.5,wet);
   diffuseColor.rgb*=mix(.5,1.,smoothstep(-.1,1.5,length(max(abs(vW.xz)-vec2(8.,6.),0.))));`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(max(roughnessFactor,.85),.3,wet);')
  if(sea)f=f.replace('#include <map_fragment>',`#include <map_fragment>
   float out_=vW.z-shore(vW.x),lace=smoothstep(.16,.62,cell(vW.xz*1.5+.3*sin(vW.zx+uTime*.3),uTime*.7)),foam=0.;
   for(int k=0;k<3;k++){float ph=fract(uTime*.045+float(k)/3.),at=mix(10.,.2,ph)+2.2*(vn(vec2(vW.x*.16+float(k)*9.,uTime*.05))-.5);
    foam+=(smoothstep(.22,0.,abs(out_-at))+.6*smoothstep(1.5,0.,out_-at)*step(at,out_)*lace)*smoothstep(.25,.75,ph)*smoothstep(.25,.6,vn(vec2(vW.x*.3+float(k)*5.,ph*2.)));}
   foam=clamp(foam+smoothstep(.7,.0,abs(out_-.15))*(.35+.65*lace),0.,1.);
   diffuseColor.rgb=mix(vec3(.13,.47,.45),vec3(.012,.115,.16),smoothstep(1.,26.,out_));
   diffuseColor.a=mix(smoothstep(-.6,9.,out_)*.72+.16,.95,smoothstep(8.,30.,out_));
   diffuseColor=mix(diffuseColor,vec4(.93,.94,.9,.95),foam);`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.9,foam);')
  if(water)f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec2 q=vW.xz;float a=cos(q.x*2.1+uTime*.9)+cos((q.x+q.y)*3.7-uTime*1.3)*.6,b=cos(q.y*2.6-uTime*.8)+cos((q.x-q.y)*4.3+uTime)*.6;
   float calm=.035*smoothstep(1.6,.25,max(length(fwidth(q)),0.)*4.3);
   normal=normalize(normal+(viewMatrix*vec4(a*calm,0.,b*calm,0.)).xyz);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   float c=pow(cell(vW.xz*1.9+.25*sin(vW.zx*1.3+uTime*.4),uTime*.8),4.)*${sea?'.5*smoothstep(12.,1.,vW.z-shore(vW.x))':'1.'};
   totalEmissiveRadiance+=vec3(.55,.85,.82)*c*(.08+.5*uDay);`)
  s.fragmentShader=f
 }
 material.customProgramCacheKey=()=>[clip,water,wipe,site,land,sea].join()
}

function dress(x,size,colour){x.wrapS=x.wrapT=RepeatWrapping;x.repeat.setScalar(1/size);x.anisotropy=8;if(colour)x.colorSpace=SRGBColorSpace}

const plank=new BoxGeometry(1,1,1)
function Many({items,geometry,material,...p}){
 const ref=useRef()
 useLayoutEffect(()=>{items.forEach((o,i)=>{ref.current.setMatrixAt(i,o.m);ref.current.setColorAt(i,o.c)});ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor.needsUpdate=true},[items])
 return <instancedMesh ref={ref} args={[geometry,material,items.length]} frustumCulled={false} {...p}/>
}

function House({explore,room,hour,finish,roof,plan,curtains,windows,move,blue,info,track,stage,clock,onChapter,ready}){
 const {scene}=useLoader(GLTFLoader,root+'villa.glb',l=>l.setDRACOLoader(new DRACOLoader().setDecoderPath(root+'draco/')))
 const {gl,scene:world}=useThree()
 const sun=useRef(),hemi=useRef(),lamps=useRef([]),panes=useRef(),sea=useRef(),plot=useRef()
 const u=useMemo(()=>({uBuild:{value:-1.1},uTime:{value:0},uDay:{value:1},uNext:{value:null},uTintA:{value:new Color()},uTintB:{value:new Color()},uMix:{value:1},uLand:{value:0},uDraw:{value:0}}),[])
 // the opening is a line drawing, so it never waits for these; the walls do
 const textured=useRef(false)
 const tex=useMemo(()=>{
  const load=new TextureLoader(new LoadingManager(()=>{textured.current=true})),t={ao:load.load(root+'tex/ao.webp')}
  t.ao.flipY=false;t.ao.channel=1
  for(const n in maps){t[n]={};for(const k of maps[n]){const x=t[n][slot[k]]=load.load(root+'tex/'+n+'_'+k+'.webp');dress(x,n==='stone'?2.2:surface[n][1],k==='d')}}
  return t},[])
 const {meshes,lines,stoneMat,site}=useMemo(()=>{
  const meshes=[],lines=[],mats={}
  const drawing=new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uDraw:u.uDraw,uFade:{value:1},uInk:{value:new Color('#7a5f43')}},
   vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:'uniform float uDraw,uFade;uniform vec3 uInk;varying vec3 vW;void main(){if(length(vW.xz)>uDraw*11.)discard;gl_FragColor=vec4(uInk,uFade);\n#include <colorspace_fragment>\n}'})
  const make=(name,isRoof)=>{
   const [set,,tint,gain]=surface[name]||[]
   const m=new MeshStandardMaterial({roughness:1,...(set?tex[set]:{})})
   if(set)m.color.set(tint).multiplyScalar(gain)
   if(set==='linen')m.color.set('#e4dac6')
   if(!isRoof){m.aoMap=tex.ao;m.aoMapIntensity=1.25}
   patch(m,u,{clip:!isRoof,wipe:name==='stone'&&!isRoof})
   if(name==='stone'){m.color.set('#ffffff')}
   if(name==='plaster'){m.color.set('#ded8cb');m.normalScale.setScalar(.35)}
   return m}
  let waterMat
  scene.updateMatrixWorld(true)
  const found=[];scene.traverse(o=>o.isMesh&&found.push(o))
  for(const o of found){
   const name=(o.userData.name0??=o.material.name),isRoof=o.name.startsWith('Roof')
   const leafy=name==='olive'||name==='sage'
   const key=name+(isRoof?'-roof':'')
   if(!mats[key]){
    if(name==='water'){waterMat=mats[key]=new MeshStandardMaterial({color:'#1d6b70',roughness:.04,metalness:.2});patch(waterMat,u,{water:true})}
    else if(surface[name])mats[key]=make(name,isRoof)
    else{const m=mats[key]=o.material.clone();if(leafy){m.color.set(name==='olive'?'#68713f':'#8d9668');m.roughness=.85;m.aoMap=null}else{m.color.set('#2b2620');m.roughness=.38;m.metalness=.75;m.aoMap=tex.ao}patch(m,u,{clip:!isRoof})}
    mats[key].name=name
   }
   o.material=mats[key];o.castShadow=o.receiveShadow=name!=='water';meshes.push(o)
   if(!isRoof&&!leafy){const e=new EdgesGeometry(o.geometry,32).applyMatrix4(o.matrixWorld);lines.push({e,m:drawing})}
  }
  const stoneMat=mats.stone
  u.uTintA.value.set(finishLook[0][1]).multiplyScalar(finishLook[0][2]);u.uTintB.value.copy(u.uTintA.value);u.uNext.value=tex.stone.map
  const small=innerWidth<760,mat=(o,p)=>{const m=new MeshStandardMaterial(o);patch(m,u,{clip:false,site:true,...p});return m}
  const site={...planting(small),land:land(small?120:190),crown:crown(small?80:130),shrub:crown(small?150:300,.6),tuft:tuft(),boulder:boulder(),
   sandMat:mat({...tex.sand,color:'#f3e3c8',roughness:1,normalScale:new Vector2(.35,.35)},{land:true}),seaMat:mat({roughness:.07,metalness:0,transparent:true},{water:true,sea:true}),
   leafMat:mat({roughness:.85,side:DoubleSide}),rockMat:mat({roughness:.95}),plankMat:mat({...tex.oak,color:'#e6cfae',roughness:1}),stepMat:mat({color:'#d8cbb4',roughness:.8})}
  return{meshes,lines,stoneMat,site}
 },[scene,tex])

 useEffect(()=>{const pm=new PMREMGenerator(gl),env=pm.fromScene(new RoomEnvironment(),.04).texture;world.environment=env;ready(true);return()=>{env.dispose();pm.dispose();world.environment=null;ready(false)}},[])
 useEffect(()=>{if(!stoneMat)return
  const [set,tint,gain,rough]=finishLook[finish]
  let live=true
  const wipe=map=>{if(!live)return;u.uNext.value=map;u.uTintB.value.set(tint).multiplyScalar(gain);u.uMix.value=0;stoneMat.userData.rough=rough}
  if(tex[set])wipe(tex[set].map)
  else new TextureLoader().load(root+'tex/'+set+'_d.webp',x=>{dress(x,2.4,true);tex[set]={map:x};wipe(x)})
  return()=>{live=false}},[finish])

 const state=useRef({seq:0,chapter:-1,rise:-1.1,pos:new Vector3(0,30,.02),look:new Vector3(),born:null,orbit:0})
 const v=useMemo(()=>({p:new Vector3(),l:new Vector3(),d:new Vector3()}),[])
 useFrame(({camera,clock:time,size},dt)=>{
  dt=Math.min(dt,.05)
  const s=state.current,m=move.current,still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const aspect=size.width/size.height,tall=Math.max(1,1.15/aspect)
  s.born??=time.elapsedTime
  u.uDraw.value=still?1.4:smoothstep((time.elapsedTime-s.born)/2.6,0,1)*1.4
  if(!still)u.uTime.value=time.elapsedTime
  // scroll position in chapters, held still around each one
  const box=track.current.getBoundingClientRect(),raw=clamp(-box.top/Math.max(1,box.height-innerHeight),0,1)*(day.length-1)
  const i=Math.floor(raw),target=still?Math.round(raw):i+smoothstep(raw-i,.14,.86)
  s.seq=still?target:lerp(s.seq,target,1-Math.exp(-dt*7))
  sheet.sequence.position=s.seq
  const d=director.value
  const chapter=Math.round(raw);if(chapter!==s.chapter){s.chapter=chapter;onChapter(chapter)}

  let fov=d.fov,build=d.build,roofY=d.roof,h=d.hour
  const inside=smoothstep(s.seq,2.2,3)*(1-smoothstep(s.seq,5.1,6))
  v.p.set(d.x,d.y,d.z);v.l.set(d.tx,d.ty,d.tz)
  v.p.sub(v.l).multiplyScalar(lerp(tall,1,inside)).add(v.l)
  if(aspect<1){fov=lerp(fov,82,inside);v.l.y-=lerp(2.6,.35,inside)*(1-smoothstep(s.seq,0,.6)*.4)}

  const sheetView=explore?0:1-smoothstep(s.seq,0,.8)
  if(aspect>1){const x=-33*.61*aspect*.17*sheetView;v.p.x+=x;v.l.x+=x;v.p.y+=6*sheetView}
  else{const z=(aspect<.6?7:3.5)*sheetView;v.p.z+=z;v.l.z+=z}

  if(explore){
   build=6;h=hour;roofY=roof&&!plan?3.04:11;fov=room>=0&&!plan?(aspect<1?82:66):36
   if(plan){v.p.set(0,31*tall,.02);v.l.set(0,0,0);fov=34}
   else if(room>=0){
    const cx=[-4.9,0,4.85][room]
    if(s.room!==room){s.room=room;m.yaw=0;m.pitch=0;m.at=new Vector3(cx+(room===1?.6:-.6),1.62,.1)}
    const f=(+!!m.w-+!!m.s)*dt*2.4,r=(+!!m.d-+!!m.a)*dt*2.4,sy=Math.sin(m.yaw),cy=Math.cos(m.yaw)
    m.at.x=clamp(m.at.x-sy*f+cy*r,cx-1.9,cx+1.9);m.at.z=clamp(m.at.z-cy*f-sy*r,-4.6,1.1)
    v.p.copy(m.at);v.l.set(-Math.sin(m.yaw),m.pitch-.24,-Math.cos(m.yaw)).add(m.at)
    roofY=3.04
   }else{
    s.room=-1
    const a=1.32+(m.yaw||0),rad=23*tall
    v.p.set(Math.sin(a)*rad,clamp(12-(m.pitch||0)*9,3,24)*tall,Math.cos(a)*rad);v.p.y=Math.max(v.p.y,ground(v.p.x,v.p.z)+1.8);v.l.set(0,.8,0)
   }
  }else s.room=null

  // walls wait for their textures, then catch up with the scroll
  s.rise=textured.current?(s.waited?lerp(s.rise,build,1-Math.exp(-dt*3)):build):(s.waited=true,-1.1)
  if(s.waited&&Math.abs(s.rise-build)<.02)s.waited=false
  build=s.rise

  const k=still?1:1-Math.exp(-dt*(explore?3.2:12))
  s.pos.lerp(v.p,k);s.look.lerp(v.l,k)
  camera.position.copy(s.pos);camera.lookAt(s.look)
  camera.fov=lerp(camera.fov,fov,k);camera.updateProjectionMatrix()

  const sunny=clamp(Math.sin((h-5.5)*Math.PI/15),0,1),night=smoothstep(h,17.5,21)
  u.uBuild.value=build;u.uDay.value=1-night
  sun.current.position.set((13-h)*1.6,3+sunny*11,7)
  sun.current.intensity=lerp(3.4*sunny,.35,night);sun.current.color.setRGB(1,lerp(.93,.62,smoothstep(h,14,19)),lerp(.84,.42,smoothstep(h,14,19)))
  if(night>.8)sun.current.color.set('#8ea4d6')
  sun.current.shadow.intensity=smoothstep(build,2,4)
  hemi.current.intensity=lerp(.55,.16,night)
  world.environmentIntensity=lerp(.5,.1,night)
  lamps.current.forEach(l=>l.intensity=Math.max(night*14,inside*5)*smoothstep(build,3,5))
  u.uMix.value=Math.min(1,u.uMix.value+dt*(still?100:.65))
  if(u.uMix.value>=1&&stoneMat.map!==u.uNext.value){stoneMat.map=u.uNext.value;u.uTintA.value.copy(u.uTintB.value)}
  stoneMat.roughness=lerp(stoneMat.roughness,stoneMat.userData.rough??.62,k)
  const lineFade=blue?1:explore?0:1-smoothstep(s.seq,.35,1)
  if(lines[0]){lines[0].m.uniforms.uFade.value=lineFade}
  for(const o of meshes){
   o.material.wireframe=blue
   if(o.name.startsWith('Roof')){const lift=roofY-3.04;o.position.y=o.userData.placed?lerp(o.position.y,lift,k):lift;o.userData.placed=true;o.visible=o.position.y<7.9}
  }
  panes.current.visible=build>3.5
  plot.current.visible=build>-1.05&&!blue;u.uLand.value=6+260*smoothstep(build,-1.1,6)**2
  if(!still)sea.current.position.y=SEA+.02+.025*Math.sin(time.elapsedTime*.42)

  if(stage.current){
   stage.current.style.background=sky(h)
   // haze takes the sky colour found at the horizon, so land and sea dissolve into it
   const pitch=Math.asin(clamp(v.d.subVectors(s.look,s.pos).normalize().y,-1,1)),at=.5+.5*Math.tan(pitch)/Math.tan(camera.fov*Math.PI/360)
   world.fog??=new Fog('#fff',60,240)
   world.fog.color.copy(ca).lerp(cb,clamp((at-.08)/.7,0,1));world.fog.near=60*tall;world.fog.far=230*tall
   stage.current.classList.toggle('night',h>18.4)
  }
  if(clock.current){const t=String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0');if(clock.current.textContent!==t)clock.current.textContent=t}
 })

 return <>
  <hemisphereLight ref={hemi} args={['#dfe9f2','#b09a80',.5]}/>
  <directionalLight ref={sun} castShadow shadow-radius={4} shadow-bias={-.0004} shadow-normalBias={.03} shadow-mapSize={innerWidth<760?[1024,1024]:[2048,2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12}/>
  {[-4.9,0,4.85].map((x,i)=><pointLight key={x} ref={l=>lamps.current[i]=l} position={[x,2.35,-2.6]} color="#ffad66" distance={11} decay={2}/>)}
  <primitive object={scene} onClick={e=>{if(e.delta<6&&u.uBuild.value>3){e.stopPropagation();info(e.object.material.name)}}}/>
  {lines.map((l,i)=><lineSegments key={i} geometry={l.e} material={l.m}/>)}
  <group ref={plot}>
   <mesh geometry={site.land} material={site.sandMat} receiveShadow/>
   <mesh ref={sea} position-y={SEA+.02} rotation-x={-Math.PI/2} material={site.seaMat}><circleGeometry args={[420,48]}/></mesh>
   <Many items={site.crowns} geometry={site.crown} material={site.leafMat} castShadow/>
   <Many items={site.shrubs} geometry={site.shrub} material={site.leafMat} castShadow/>
   <Many items={site.tufts} geometry={site.tuft} material={site.leafMat} castShadow/>
   <Many items={site.cores} geometry={site.boulder} material={site.rockMat} castShadow receiveShadow/>
   <Many items={site.rocks} geometry={site.boulder} material={site.rockMat} castShadow receiveShadow/>
   <Many items={site.planks} geometry={plank} material={site.plankMat} castShadow receiveShadow/>
   {[[-.24,6.22],[-.47,6.62]].map(([y,z])=><mesh key={z} position={[0,y-.25,z]} material={site.stepMat} castShadow receiveShadow><boxGeometry args={[2.6,.5,.46]}/></mesh>)}
  </group>
  <group ref={panes}>{[-4.9,0,4.85].map(x=><group key={x} position={[x,1.42,1.47]}>
   <mesh position={[windows?1.15:0,0,0]}><boxGeometry args={[windows?1.3:3.65,2.78,.02]}/><meshStandardMaterial transparent opacity={.09} color="#bcd6e0" roughness={.02} metalness={.6} depthWrite={false}/></mesh>
   {curtains&&Array.from({length:34},(_,i)=><mesh key={i} castShadow position={[-1.8+i*.11,0,-.2+Math.sin(i*1.9)*.06]}><cylinderGeometry args={[.065,.075,2.78,8]}/><meshStandardMaterial color="#e9e0cc" roughness={1}/></mesh>)}
  </group>)}</group>
 </>
}

export default function Scene({onScreen,...p}){
 const m=p.move
 return <Canvas shadows="soft" frameloop={onScreen?'always':'never'} dpr={[1,innerWidth<760?1.25:1.75]} gl={{alpha:true,antialias:true}} camera={{position:[0,30,.02],fov:34,near:.08,far:900}}
  fallback={<p className="nogl">This device cannot show the 3D house. The residences and consultation below still work.</p>}
  onPointerDown={e=>{if(p.explore)m.current.drag=[e.clientX,e.clientY]}}
  onPointerMove={e=>{const c=m.current;if(p.explore&&c.drag&&e.buttons){c.yaw=(c.yaw||0)-(e.clientX-c.drag[0])*.005;c.pitch=clamp((c.pitch||0)-(e.clientY-c.drag[1])*.004,-.7,.7);c.drag=[e.clientX,e.clientY]}}}>
  <House {...p}/></Canvas>
}
