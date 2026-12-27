import * as T from './three.module.min.js'
import {OrbitControls} from './OrbitControls.js'
export async function init(){
 const el=document.querySelector('#pcb'),canvas=el.querySelector('canvas'),msg=el.querySelector('p')
 const [info,b]=await Promise.all([fetch('reve.json').then(r=>r.json()),fetch('reve.bin').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())])
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,1,900)
 let offset=0
 for(const [id,n,k,c] of info){
 const g=new T.BufferGeometry()
 const p=new Int16Array(b.slice(offset,offset+=n*6))
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,x=>x/400),3))
 g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,offset,n*3),3,true));offset+=n*3
 g.setIndex(new T.BufferAttribute(new Uint32Array(b.slice(offset,offset+=4*k)),1))
 const mask=id===15
 const mat=new T.MeshStandardMaterial({color:mask?0x00633e:id===16?0x022920:new T.Color(...c.slice(0,3)),side:T.DoubleSide,metalness:[1,2,6,7,9,10,12,13].includes(id)?.38:.04,roughness:mask?.48:.6,transparent:mask,opacity:mask?.84:1,depthWrite:!mask})
 const mesh=new T.Mesh(g,mat);scene.add(mesh)
 }
 scene.add(new T.HemisphereLight(0xf5faff,0xc1d1ed,1.35))
 for(const [x,y,z,p] of [[90,130,70,2.1],[-120,60,-80,1.35],[45,-160,30,1.5]]){
 const light=new T.DirectionalLight(0xffffff,p);light.position.set(x,y,z);scene.add(light)
 }
 const controls=new OrbitControls(camera,canvas);controls.minDistance=30;controls.maxDistance=410
 const draw=()=>renderer.render(scene,camera)
 controls.addEventListener('change',draw)
 function fit(){
 let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()
 }
 new ResizeObserver(fit).observe(canvas);fit()
 const points=[[0,0,0,'Rev E · 100 × 100 mm · Drag to rotate'],[3,16,1,'U1 · The STM32G431 runs the motor policy at 50 Hz.'],[-30,-25,1,'U3 · One of two DRV8874 drivers powering the wheels.'],[32,17,1,'U8 · The LSM6DSL measures angular velocity and acceleration.'],[-28,33,1,'U9 · A hardware latch controls whether the drivers can run.']]
 const ring=new T.Mesh(new T.RingGeometry(7,7.6,64),new T.MeshBasicMaterial({color:0xff9d50,side:T.DoubleSide,depthTest:false,transparent:true}));ring.rotation.x=-Math.PI/2;ring.renderOrder=10;scene.add(ring)
 function look(i){
 const [x,z,y,label]=points[i];ring.visible=!!i;ring.position.set(x,4,z)
 controls.target.set(x,y,z);camera.position.copy(controls.target).add(i?new T.Vector3(0,65,23):new T.Vector3(60,215,115))
 msg.textContent=label;controls.update();draw()
 }
 const picks=el.querySelectorAll('.parts button')
 picks.forEach((btn,i)=>btn.onclick=()=>{picks.forEach(t=>t.setAttribute('aria-pressed',t===btn));look(i)})
 picks[0].click()
}
