'use client'
import {Canvas,useLoader,useFrame} from '@react-three/fiber'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Color,Vector3,MathUtils,DoubleSide} from 'three'
import {getProject} from '@theatre/core'
import {useEffect,useMemo,useRef} from 'react'
const path=getProject('Monolith',{state:{definitionVersion:'0.4.0',revisionHistory:['tour'],sheetsById:{Thera:{staticOverrides:{byObject:{Camera:{height:1.56,approach:1.05,lift:3.5}}}}}}}).sheet('Thera').object('Camera',{height:1.55,approach:1.05,lift:3.5})
const places=[-4.9,0,4.85]
function House({room,hour,finish,roof,plan,curtains,windows,move,info,blue,ready}){
 const {scene}=useLoader(GLTFLoader,'/monolith/villa.glb')
 const ref=useRef(),sun=useRef(),ambient=useRef()
 const meshes=useMemo(()=>{let a=[];scene.traverse(o=>{if(o.isMesh){a.push(o);o.castShadow=o.receiveShadow=true;o.userData.base=o.material.color.clone();if(o.material.name==='water'){
 o.material.onBeforeCompile=s=>{s.uniforms.clock={value:0};o.userData.shader=s;s.fragmentShader='uniform float clock;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 p=gl_FragCoord.xy*.042;float v=sin(p.x+sin(p.y+clock))+sin(p.y*1.6+cos(p.x-clock*.6));diffuseColor.rgb+=.25*pow(1.-abs(v)*.5,12.);')}
 }}});return a},[scene])
 useEffect(()=>{ready(true);return()=>ready(false)},[])
 const ride=useRef(0)
 useEffect(()=>{ride.current=0;move.current.yaw=0;move.current.pitch=0},[room,plan])
 useFrame(({camera,clock},dt)=>{
 let m=move.current,t=clock.elapsedTime,k=1-Math.exp(-dt*5),day=Math.max(.035,Math.sin((hour-6)*Math.PI/14)),walking=room>=0&&!plan
 const {height,approach,lift}=path.value
 let scale=Math.max(1,1.04/camera.aspect)
 camera.fov=plan?3:48;camera.far=1500;camera.updateProjectionMatrix()
 let end=plan?new Vector3(0,Math.max(305,347/camera.aspect),.001):walking?new Vector3(places[room]+(room===1?.46:0),height,approach):new Vector3(13,20,22).multiplyScalar(scale*.88)
 if(!ride.current){m.from=camera.position.clone();m.rot=camera.quaternion.clone()}
 ride.current=Math.min(1,ride.current+dt*(matchMedia('(prefers-reduced-motion: reduce)').matches?100:.72))
 let u=plan||m.from.y>150?1:MathUtils.smoothstep(ride.current,0,1)
 if(u<1||!walking){
 camera.position.lerpVectors(m.from,end,u);camera.position.y+=walking?Math.sin(u*Math.PI)*lift:0
 if(walking)camera.rotation.set(-.23,0,0,'YXZ');else camera.lookAt(0,.65,0)
 camera.quaternion.slerp(m.rot,1-u)
 }else{
 camera.rotation.set(m.pitch-.23,m.yaw,0,'YXZ')
 const f=(+!!m.w-!!m.s)*dt*2.7,d=(+!!m.d-!!m.a)*dt*2.7
 camera.translateX(d);camera.translateZ(-f);camera.position.y=height
 camera.position.x=MathUtils.clamp(camera.position.x,places[room]-1.93,places[room]+1.93);camera.position.z=MathUtils.clamp(camera.position.z,-4.65,4.95)
 }
 sun.current.position.set((hour-13)*2,9,6);sun.current.intensity+=(day*3.1-sun.current.intensity)*k;ambient.current.intensity+=((day*1.55+.18)-ambient.current.intensity)*k
 ref.current.intensity+=((1-day)*44-ref.current.intensity)*k
 for(let o of meshes){
 let mat=o.material
 if(o.name.startsWith('Roof')){o.position.y+=((roof&&!plan&&!walking?3.04:10)-o.position.y)*k;o.visible=o.position.y<9.5}
 mat.wireframe=blue
 if(mat.name==='stone'){mat.color.lerp(finish?new Color(finish):o.userData.base,k);mat.roughness+=((finish==='#ece9df'?.14:finish==='#575552'?.87:.65)-mat.roughness)*k}
 if(o.userData.shader)o.userData.shader.uniforms.clock.value=t
 if(mat.name==='olive'||mat.name==='sage')o.rotation.y+=Math.sin(t*1.6)*dt*.003
 }
 })
 return <><hemisphereLight ref={ambient} args={['#fff9ef','#bcad98',1.8]}/><directionalLight ref={sun} castShadow shadow-bias={-.00045} shadow-normalBias={.025} shadow-mapSize={[1536,1536]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12}/><pointLight ref={ref} position={[places[room]||0,2.4,-1]} color="#ffbb74"/><primitive object={scene} onClick={e=>{e.stopPropagation();info(e.object.material.name)}}/>{places.map(x=><group key={x} position={[x,1.42,1.36]}><mesh position={[windows?1.1:0,0,0]}><boxGeometry args={[windows?1.4:3.65,2.8,.025]}/><meshPhysicalMaterial transparent opacity={.13} color="#99bbcc" roughness={.05}/></mesh>{curtains&&Array.from({length:32},(_,i)=><mesh key={i} position={[-1.85+i*.12,0,-.17+Math.sin(i*2)*.05]}><boxGeometry args={[.13,2.8,.065]}/><meshStandardMaterial color="#eee4d0" transparent opacity={.84}/></mesh>)}</group>)}</>
}
export default function Scene(p){return <Canvas shadows dpr={[1,1.6]} camera={{position:[13,20,22],fov:48,far:150}} onPointerDown={e=>{p.move.current.drag=[e.clientX,e.clientY]}} onPointerMove={e=>{let m=p.move.current;if(m.drag&&e.buttons){m.yaw-=(e.clientX-m.drag[0])*.006;m.pitch=MathUtils.clamp(m.pitch-(e.clientY-m.drag[1])*.006,-1,1);m.drag=[e.clientX,e.clientY]}}}><House {...p}/></Canvas>}
