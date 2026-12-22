// The plot: a small cove. Sand meets the terrace, the sea lies in front (+z), scrub and a track behind (-z).
import {BufferGeometry,Float32BufferAttribute,IcosahedronGeometry,Matrix4,PlaneGeometry,Quaternion,Vector3,Euler,Color} from 'three'
import tips from './tips.json'

export const SEA=-1.02
// z of the waterline for a given x; the GLSL below must stay identical
export const shore=x=>10.6+1.5*Math.sin(x*.09+.6)+.6*Math.sin(x*.23)+.0035*x*x
export const shoreGLSL='float shore(float x){return 10.6+1.5*sin(x*.09+.6)+.6*sin(x*.23)+.0035*x*x;}'
const ease=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const swell=(x,z)=>.5+.25*Math.sin(x*.045+1.3)*Math.cos(z*.038)+.25*Math.sin(x*.021-z*.033+2)
export function ground(x,z){
 const d=shore(x)-z
 if(d<0)return SEA+Math.max(-7,d*.09)
 const off=Math.hypot(Math.max(0,Math.abs(x)-8),Math.max(0,Math.abs(z)-6))
 const dune=ease(off,2,14)*ease(d,3,14)*.42*(Math.sin(x*.42+z*.17)*Math.sin(z*.36-x*.11)+.6)
 const e=Math.hypot(Math.max(0,-z-12),Math.max(0,Math.abs(x)-24)*.7)
 return SEA+.75*(1-Math.exp(-d/9))+dune+ease(e,2,125)*ease(d,0,30)*(9+17*swell(x,z))
}
export function land(n){
 const g=new PlaneGeometry(2,2,n,n),p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
  const w=v=>Math.sign(v)*(Math.abs(v)*22+Math.abs(v)**3*230),x=w(p.getX(i)),z=-w(p.getY(i))
  p.setXYZ(i,x,ground(x,z),z);uv.setXY(i,x,z)
 }
 g.computeVertexNormals();return g
}
const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function mesh(pos,nor){const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('normal',new Float32BufferAttribute(nor,3));return g}
// a loose ball of narrow leaves: olive crowns and low shrubs share it
export function crown(leaves=130,k=1){
 const r=random(7),pos=[],nor=[],q=new Quaternion(),g=()=>(r()+r()+r()-1.5)*.62
 for(let i=0;i<leaves;i++){
  const c=new Vector3(g(),g(),g()),n=c.clone().normalize();q.setFromEuler(new Euler(r()*6,r()*6,r()*6))
  const [a,b,d,e]=[[-.15,0],[0,.045],[.15,0],[0,-.045]].map(([x,y])=>new Vector3(x*k,y*k*1.2,0).applyQuaternion(q).add(c))
  for(const v of[a,d,b,a,e,d]){pos.push(v.x,v.y,v.z);nor.push(n.x,n.y+.35,n.z)}
 }
 return mesh(pos,nor)
}
export function tuft(){
 const r=random(3),pos=[],nor=[]
 for(let i=0;i<16;i++){
  const a=r()*6.28,l=.05+r()*.3,h=.3+r()*.45,x=Math.cos(a)*.07*r(),z=Math.sin(a)*.07*r(),c=Math.cos(a),s=Math.sin(a),w=.011
  pos.push(x-s*w,0,z+c*w,x+s*w,0,z-c*w,x+c*l,h,z+s*l);for(let k=0;k<3;k++)nor.push(c*.3,1,s*.3)
 }
 return mesh(pos,nor)
}
export function boulder(){
 const g=new IcosahedronGeometry(.5,2),p=g.attributes.position
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.16*Math.sin(x*7+y*3)+.12*Math.sin(z*8-y*5);p.setXYZ(i,Math.max(-.42,Math.min(.42,x*k)),Math.max(-.36,Math.min(.36,y*k)),Math.max(-.42,Math.min(.42,z*k)))}
 g.computeVertexNormals();return g
}
// every loose thing on the plot as instance matrices and tints
export function planting(small){
 const r=random(21),out={crowns:[],shrubs:[],cores:[],tufts:[],rocks:[],planks:[]},e=new Euler(),q=new Quaternion()
 const put=(list,x,y,z,sx,sy,sz,color,tilt=0)=>{q.setFromEuler(e.set((r()-.5)*tilt,r()*6.28*(tilt>=0?1:0),(r()-.5)*tilt));list.push({m:new Matrix4().compose(new Vector3(x,y,z),q,new Vector3(sx,sy,sz)),c:new Color(color)})}
 for(const [x,y,z,s] of tips)for(let i=0;i<2;i++)put(out.crowns,x,y,z,s,s,s,r()>.5?'#7a8350':'#98a072',3)
 const clear=(x,z,m)=>Math.abs(x)>8+m||z<-6-m||z>6+m
 const track=(x,z)=>Math.abs(z+15.5-1.4*Math.sin(x*.05))<2
 const greens=['#6f7a4c','#78804f','#66714a','#858455']
 for(let i=0;i<(small?170:420);i++){
  const a=r()*6.28,d=11+r()**1.7*85,x=Math.cos(a)*d*1.15,z=Math.sin(a)*d
  if(shore(x)-z<9||!clear(x,z,1.6)||track(x,z))continue
  // low domes: a dark core keeps the ground from showing through the leaves
  const s=.6+r()**2*1.3+d*.01,g=greens[r()*4|0],y=ground(x,z)
  put(out.cores,x,y+s*.02,z,s*1.15,s*.8,s*1.15,'#565f3c',.2);put(out.shrubs,x,y+s*.16,z,s*1.35,s*.8,s*1.35,g,.3)
 }
 for(let i=0;i<(small?420:1300);i++){
  const a=r()*6.28,d=9+r()**1.5*38,x=Math.cos(a)*d*1.2,z=Math.sin(a)*d
  if(shore(x)-z<4.6||!clear(x,z,.35)||track(x,z)||(Math.abs(x)<1.6&&z>0)||Math.sin(x*.7)+Math.sin(z*.9+1)<-.2)continue
  const s=.8+r()*.9;put(out.tufts,x,ground(x,z)-.03,z,s,s,s,['#b5a873','#9a9a63','#c6b98a'][r()*3|0],.2)
 }
 for(let i=0;i<90;i++){
  const side=r()>.5?1:-1,x=side*(17+r()**1.4*48),z=shore(x)-2.5+(r()-.5)*7,s=.35+r()**3*2.6
  put(out.rocks,x,ground(x,z)+s*.1,z,s*1.3,s,s,['#a3947d','#8b7f70','#b6a78e'][r()*3|0],.5)
 }
 // dry-stone wall between the house and the track
 for(let x=-15;x<15;x+=.46)for(let k=0;k<2;k++){
  if(x>-1.6&&x<1.2)continue
  put(out.rocks,x+k*.22,ground(x,-10.6)+.16+k*.31,-10.6+(r()-.5)*.08,.6,.42,.55,['#c9bca4','#b8aa92','#d6cab3'][r()*3|0],-.12)
 }
 // steps down from the terrace, then boards to the water
 for(let i=0;i<9;i++){const z=7.45+i*.42;put(out.planks,(r()-.5)*.05,ground(0,z)+.05,z,1.7,.05,.34,'#ffffff',-.015)}
 return out
}
