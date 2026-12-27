import * as T from './three.module.min.js'
const [data,bin]=await Promise.all([fetch('model.json').then(r=>r.json()),fetch('geometry.bin').then(r=>r.arrayBuffer())])
const canvas=document.querySelector('#scene canvas'), scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.01,3)
camera.up.set(0,0,1)
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
const root=new T.Group();scene.add(root);root.position.z=.30;root.rotation.x=Math.PI/2
const nodes={},silver=new T.MeshStandardMaterial({color:0xc7d1d9,metalness:.36,roughness:.35}),dark=new T.MeshStandardMaterial({color:0x43484f,metalness:.36,roughness:.32})
let off=0
for(const l of data.links){
 const g=new T.BufferGeometry(),v=Float32Array.from(new Int16Array(bin,off,l.n*3),n=>n/200000)
 off+=l.n*6;g.setAttribute('position',new T.BufferAttribute(v,3));g.setIndex(new T.BufferAttribute(new Uint16Array(bin,off,l.count),1));off+=l.count*2;g.computeVertexNormals()
 const node=nodes[l.name]=new T.Group(),mesh=new T.Mesh(g,l.color==='matte_black'?dark:silver)
 node.add(mesh);mesh.rotation.set(...l.angle,'ZYX');mesh.position.fromArray(l.origin)
}
for(const l of data.links)(nodes[l.parent]||root).add(nodes[l.name])
const cylinder=new T.Mesh(new T.CylinderGeometry(.032,.032,1,96),new T.MeshStandardMaterial({color:0xff581a,roughness:.34,metalness:.12}))
scene.add(cylinder)
scene.add(new T.HemisphereLight(0xe6f5ff,0x9894ae,1.45))
for(const [x,y,z,c,p] of [[2,1,3,0xfff6e9,2.6],[-2,1,1,0xa0ceff,2.3],[0,-2,1,0xffffff,3.3],[1,0,-2,0xffccb0,.65]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
let az=.72,el=.49,zoom=1,drag,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches
const target=new T.Vector3(0,.091,.344)
function render(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
 camera.aspect=w/h;camera.updateProjectionMatrix()
 const r=.405*Math.max(1,1/camera.aspect)/zoom
 camera.position.set(Math.cos(az)*Math.cos(el),Math.sin(az)*Math.cos(el),Math.sin(el)).multiplyScalar(r).add(target);camera.lookAt(target);renderer.render(scene,camera)
}
function pose(i,k){
 const q=data.poses[i][k]
 for(const l of data.links)if(l.parent){
 const n=nodes[l.name];n.position.fromArray(l.pos);n.rotation.set(...l.rot,'ZYX')
 if(l.axis)n.rotateOnAxis(new T.Vector3(...l.axis),q[l.index])
 }
 cylinder.position.fromArray(q,20);cylinder.quaternion.fromArray(q,23).normalize();cylinder.rotateX(Math.PI/2);cylinder.scale.y=.0512+i*.0032
 document.querySelector('#mass').textContent=(q[28]*1000).toFixed(1)+' g'
 render()
}
const spin=document.querySelector('#spin')
function rotate(b){auto=b;spin.textContent=b?'Pause orbit':'Orbit'}
spin.onclick=()=>rotate(!auto)
function move(x,y){rotate(false);az+=x;el=T.MathUtils.clamp(el+y,-1.45,1.45);render()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];rotate(false)}
canvas.onpointermove=e=>{if(drag){move((drag[0]-e.clientX)*.011,(e.clientY-drag[1])*.011);drag=[e.clientX,e.clientY]}}
canvas.onlostpointercapture=()=>drag=null
canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();move(({ArrowLeft:.15,ArrowRight:-.15})[e.key]||0,({ArrowUp:.1,ArrowDown:-.1})[e.key]||0)}}
document.querySelector('#reset').onclick=()=>{az=.72;el=.49;zoom=1;document.querySelector('#zoom').textContent='Zoom in';render()}
document.querySelector('#zoom').onclick=e=>{zoom=zoom===1?1.35:1;e.target.textContent=zoom===1?'Zoom in':'Zoom out';render()}
let k=0;const size=document.querySelector('#size')
function change(){document.querySelector('#height').textContent=(51.2+3.2*size.value).toFixed(1)+' mm';pose(+size.value,k)}
size.oninput=change;document.querySelector('#next').onclick=()=>{k=(k+1)%6;change()}
new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth||1,canvas.clientHeight||1,false);render()}).observe(canvas)
rotate(auto);change();canvas.parentNode.classList.add('ready')
let last=0;function tick(t){if(auto&&!canvas.closest('[hidden]')&&t-last>32){az+=Math.min(t-last,50)*.00012;render();last=t}requestAnimationFrame(tick)}requestAnimationFrame(tick)
