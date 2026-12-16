const art=document.querySelector('.art'),button=art.querySelector('button')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let started=false,visible=false,paused=false,frame=0,last=0,time=0,draw
function sync(){
 art.classList.remove("lit")
 cancelAnimationFrame(frame)
 last=0
 const enabled=!paused&&!reduced.matches
 art.classList.toggle('live',enabled&&!!draw&&draw!==light)
 if(draw&&draw!==light)art.querySelector('canvas').hidden=!enabled
 button.hidden=!draw||reduced.matches
 button.textContent=paused?'تشغيل الحركة':'إيقاف الحركة'
 if(!visible||document.hidden||!enabled)return
 if(draw===light){art.classList.add("lit");return}
 if(draw)frame=requestAnimationFrame(loop)
 else if(!started){started=true;init().catch(light)}
}
function loop(now){
 if(!last||now-last>=32){
  time+=last?Math.min(65,now-last)*.001:0
  last=now
  draw(time)
 }
 frame=requestAnimationFrame(loop)
}
button.onclick=()=>{paused=!paused;sync()}
reduced.onchange=sync
document.addEventListener('visibilitychange',sync)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(art)

async function init(){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl){art.dataset.mode="light";light();return}
 const [T,b]=await Promise.all([import('./three.mjs'),fetch('./molar.glb').then(r=>r.arrayBuffer())])
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.53,1.53,1.53,-1.53,.1,10)
 camera.position.z=5
 // Packed single-mesh GLB with indexed positions
 const n=new DataView(b).getUint32(12,true)
 const {accessors,bufferViews}=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n)))
 function read(i,Type,size){
  const a=accessors[i]
  return new T.BufferAttribute(new Type(b,28+n+(bufferViews[a.bufferView].byteOffset||0)+(a.byteOffset||0),a.count*size),size)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',read(1,Float32Array,3))
 geo.setIndex(read(0,Uint32Array,1))
 geo.computeVertexNormals()
 const clock={value:0}
 function material(isBand){
 return new T.ShaderMaterial({uniforms:{phase:clock},side:T.DoubleSide,
 vertexShader:`varying vec3 N,P; void main(){N=normalMatrix*normal;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 N,P;uniform float phase;
 void main(){
 vec3 n=normalize(N); if(!gl_FrontFacing)n=-n;
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float f=pow(1.-abs(n.z),2.);
 float l=dot(n,normalize(vec3(.45,.82,.45)));
 float strip=exp(-100.*pow(abs(r.x+.52+.14*sin(phase)),2.))*smoothstep(-.5,.25,r.y);
 float shine=pow(max(0.,dot(r,normalize(vec3(.6,.55,.5)))),24.);
 vec3 c=mix(vec3(.51,.68,.73),vec3(1.,.982,.95),smoothstep(-.85,.66,l));
 c+=f*vec3(.23,.28,.32)+strip*.19+shine*.26;
 c-=vec3(.16,.05,.06)*exp(-24.*pow(abs(P.y-.36*P.x+.1),2.));
 ${isBand?`
 float u=atan(P.z,P.x);
 float line=abs(length(P.xz)-1.245);
 float pulse=pow(.5+.5*cos(u-phase),14.);
 c=mix(vec3(.006,.37,.32),vec3(.43,.96,.79),.5+.5*sin(50.*line+u*2.-phase));
 c+=pulse*.44+strip*.27+f*.5+smoothstep(.068,.087,line)*vec3(.55,.42,.3);
 `:''}
 gl_FragColor=vec4(c,1.);}`})
 }
 const tooth=new T.Mesh(geo,material(false))
 const torus=new T.TorusGeometry(1.245,.09,24,160)
 torus.rotateX(Math.PI/2)
 const band=new T.Mesh(torus,material(true))
 band.scale.y=1.42
 scene.add(tooth,band)
 let target=0,x=0
 art.closest('.hero').addEventListener('pointermove',e=>{if(e.pointerType==='mouse')target=e.clientX/innerWidth-.5})
 art.closest('.hero').onpointerleave=()=>target=0
 function size(){const w=Math.min(820,Math.ceil(art.clientWidth*Math.min(devicePixelRatio,1.65)));renderer.setSize(w,w,false)}
 size()
 const render=t=>{
  const a=clock.value=t*Math.PI/7
  x+=(target-x)*.06
  tooth.rotation.set(.34+.09*Math.min(1,scrollY/600),-.23+.16*Math.sin(a)+x*.4,-.13)
  tooth.position.y=band.position.y=.044*Math.sin(a)
  band.rotation.set(.105+.09*Math.sin(a),0,.43+.085*Math.cos(a),'ZXY')
  renderer.render(scene,camera)
 }
 render(0)
 art.append(canvas)
 new ResizeObserver(size).observe(art)
 canvas.addEventListener('webglcontextlost',()=>{canvas.hidden=true;light()})
 draw=render
 sync()
}

function light(){
 if(!art.querySelector('svg')){
 art.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" viewBox="0 0 220 220"><defs><filter id="halo"><feGaussianBlur stdDeviation="3"/></filter><path id="curve" d="M22 159 C60 104 163 130 207 54" pathLength="100"/></defs><g fill="none" stroke-linecap="round"><use href="#curve" stroke="#72ffd8" stroke-width="8" filter="url(#halo)"/><use href="#curve" stroke="white" stroke-width="1.25"/></g></svg>`)
 }
 draw=light
 sync()
}
