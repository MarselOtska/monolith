import {useEffect,useRef} from 'react'
import {ShaderMount} from '@paper-design/shaders'
import {Color} from 'ogl'
const shader=`#version 300 es
precision highp float;
uniform vec3 tint;
uniform float grain;
out vec4 fragColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
vec2 p=gl_FragCoord.xy*.01;
float n=noise(p)+.45*noise(p*4.)+.18*noise(p*12.)+.07*noise(p*30.);
float vein=pow(1.-abs(sin(p.y*2.+n*3.+p.x*.5)),10.);
float pores=hash(gl_FragCoord.xy);
float v=grain==1.? .057*n-.19*vein : .09*n-.06*noise(p*vec2(3.,35.))-.1*step(.91,pores);
fragColor=vec4(tint*(.94+v)+.05*(pores-.5),1.);
}`
export default function Stone({tone,index}){
 const el=useRef()
 useEffect(()=>{if(!window.WebGL2RenderingContext)return
 const surface=new ShaderMount(el.current,shader,{tint:[...new Color(tone)],grain:index},undefined,0)
 return ()=>surface.dispose()},[tone,index])
 return <div ref={el} style={{height:110,background:tone,position:'relative'}}/>
}
