const $=q=>document.querySelector(q),v=$('video'),dialog=$('dialog')
const projects=[
['Wuji','Grasp synthesis','wuji','Wuji <br><em>Hand 2.1</em>','I built a grasp generator for a 20-joint robotic hand. Rotate the 3D model and change the cylinder height to inspect saved poses from my simulation runs.','49,780','saved grasps','100/100','checks in one hold','Grasp validation'],
['FlashDex','Policy learning','task04','FlashDex <br><em>policies</em>','I trained a two-hand policy after removing 462 contact inputs. Switch between the reference and two policies at the same instant to see how they handle a noisy start.','63/90','variable delay','11/90','early baseline','Latency & transfer'],
['Dex5','Sim-to-sim transfer','dex','Dex5 <br><em>rotation</em>','I adapted HORA in-hand rotation from Allegro to Unitree Dex5. This MuJoCo replay shows the cylinder and coupled fingertips under a policy trained in Isaac Gym.','12','actuators','4','coupled joints','Transfer notes'],
['Rover','Embedded control','rover','Adaptive <br><em>rover</em>','I designed the PCB and deployed a learned motor controller on an STM32. The video compares three controllers in simulation. The error reduction comes from physical drag tests.','91.4%','less speed error','50 Hz','onboard policy','Physical tests'],['SLAM']]
let active=0,task=0,policy=0
const tasks=[['Kettle lift','04',10,7],['Teapot tilt','08',9,6],['Knife & pan','00',10,10]]
function choices(container,labels,init,fn){
 const el=$(container);el.replaceChildren()
 labels.forEach((label,i)=>{let b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',i===init);el.append(b);b.onclick=()=>{Array.from(el.children).forEach(x=>x.setAttribute('aria-pressed',x===b));fn(i)}})
}
function showPolicy(i){policy=i;v.style.top=(-100*i)+'%'}
function load(src){v.src=src+'.mp4';v.playbackRate=speeds[speed];if(!matchMedia('(prefers-reduced-motion: reduce)').matches)v.play().catch(()=>{})}
function setTask(i){
 task=i;let [,file,s,p]=tasks[i];load('task'+file)
 choices('#policies',['Trained '+s+'/10','Parent '+p+'/10','Reference'],policy,showPolicy);showPolicy(policy)
}
function select(i){
 document.body.classList.remove('landing')

 if(active!==i){window.scrollTo(0,0);speed=0;$('#rate').textContent='1×'}
 active=i;$('#rotation').hidden=i!==0;const a=projects[i]
 $('#intro small').textContent=['Grasp synthesis','Sharpa simulation','MuJoCo simulation','Embedded control','Safe Autonomy · ROS 2'][i]
 $('#intro h1').textContent=['Wuji Hand','FlashDex','Unitree Dex5','Adaptive rover','F1TENTH SLAM'][i]
 $('#desc').textContent=['Explore nine cylinder heights in my grasp study. In a separate experiment, I trained a FlashSAC policy to rotate one cylinder using joint feedback and previous commands.','I trained two hands to coordinate using delayed pose estimates without contact sensors.','I trained a hand to rotate a cylinder in Isaac Gym and tested it in MuJoCo.','I took the rover from concept to embedded control. I designed the PCB, trained the policy with FlashSAC and deployed it on an STM32 at 50 Hz.','I combined LiDAR and relative odometry to track a car and map its surroundings without GPS.'][i]
 $('#stats').textContent=['64/64 held for 60 seconds in rotation simulation','63 of 90 trials passed with variable delay','12 actuators and 4 coupled joints','91.4% lower speed error in physical drag tests','100 particles · 10 cm grid cells'][i]
 $('#results').textContent=i===4?'Mapping details':'View results'
 Array.from($('#projects').children).forEach((b,j)=>b.setAttribute('aria-current',i===Number(b.dataset.project)?'page':'false'))
 v.pause();$('#wuji').hidden=i!==0;$('#movie').hidden=!i
 $('#film').className=i===1?'flash':''
 $('#tasks').hidden=$('#policies').hidden=i!==1
 $('#pcb').hidden=$('#telemetry').hidden=true;$('#modes').hidden=i!==3;$('#stage').classList.toggle('rover',i===3);$('#slam').hidden=i!==4;slamView(i===4);if(i===4){$('#movie').hidden=true;return}
 if(i===3){choices('#modes',['3D board','Hardware','Simulation'],0,mode);mode(0)}
 else if(i===1){choices('#tasks',tasks.map(t=>t[0]),task,setTask);setTask(task)}
 else if(i){showPolicy(0);load(a[2])}
}
const notes = [
 ['Wuji Hand','wuji','wuji.jpg','Rotated a cylinder without vision for 60 seconds in all 64 held-out simulation trials.','FlashSAC · MuJoCo · System identification',
 'In-hand rotation without a camera',
 'When one finger lets go, the others have to support the cylinder. I first searched for stable starting grasps. The interactive hand shows an earlier study with nine cylinder heights.',
 'For rotation, I fixed the cylinder at 57.4 g and saved both the measured and commanded finger angles at reset. The difference keeps pressure on the cylinder. Every 20 ms, the policy uses joint angles, targets and its last action to choose the next movement.',
 'Open the rotation clip and follow the white stripe. The count measures turns around the cylinder’s own axis.'],
 ['FlashDex','flashdex','kettle.mp4.jpg','Passed 63 of 90 simulated trials with delayed tracking, up from 11 for the early baseline.','DAgger · Isaac Sim · Imitation learning',
 'Two-hand manipulation with delayed tracking',
 'When a pose estimate arrives late, the object can already have moved. I removed 462 contact inputs and trained a student controller to imitate an expert using delayed pose estimates.',
 'With DAgger, the student tries the motion and the expert provides corrections for the states the student reaches. I compared a single pose with eight frames of history while keeping network size fixed.',
 'Pause a motion and switch between trained, parent and reference to compare hand positions at the same instant.'],
 ['Unitree Dex5','dex5','dex.jpg','Transferred a rotation policy from Isaac Gym to MuJoCo with four mechanically coupled joints.','PPO · Isaac Gym · MuJoCo',
 'Adapting a rotation policy to the Dex5',
 'Four fingertip joints on the Dex5 move with other joints. A controller that treats them as independent can ask for a grasp the hand cannot make.',
 'I adapted HORA to the Dex5 actuator layout, mapped the joint observations and rebuilt the starting grasps. I then replayed the Isaac Gym policy in MuJoCo to inspect the resulting contacts.',
 'Slow the replay and watch where a fingertip slides as the next finger takes over.'],
 ['Adaptive rover','rover','hardware.mp4.jpg','Designed the PCB and deployed a 50 Hz controller that cut mean speed error by 91.4% in physical drag tests.','KiCad · STM32 · Embedded control',
 'Motor control under changing loads',
 'A sudden load slows the wheels even when the speed command stays constant. My controller uses the last 0.6 seconds of sensor data to decide how much motor power to apply.',
 'I designed the two-layer board, verified its motor signals with an oscilloscope and deployed the learned controller on an STM32. Every 20 ms the firmware computes a new command.',
 'Inspect the motor drivers on the PCB, then open the simulation to compare speed recovery across controllers.'],
 ['F1TENTH SLAM','slam','route.svg','Built a ROS 2 mapping system that tracks 100 possible car poses using LiDAR and odometry.','ROS 2 · LiDAR · Particle filtering',
 'Mapping a track with LiDAR',
 'Wheel motion gives a useful short-term estimate of position, but small errors accumulate. My filter tracks 100 possible car poses and uses each laser scan to score them against the map.',
 'Each beam provides two clues. The space it travels through is likely clear, and its endpoint may be a wall. As the car moves, repeated observations update the probability that each cell is occupied.',
 'Switch between LiDAR and the occupancy grid. The route comes from the project recording, with simulated beams and walls for this demonstration.']
]
notes.forEach(([name,slug,image,description,skills],i)=>{
 const link=document.createElement('a')
 link.dataset.project=i
 link.href='#'+slug
 link.innerHTML='<img alt="" src="'+image+'"><span><b>'+name+'</b><span>'+description+'</span><small>'+skills+'</small></span>'
 link.onclick=()=>{if(location.hash===link.hash)select(i);window.scrollTo(0,0)}
 if(slug==='slam') $('#projects').querySelector('[href="#rover"]').before(link)
 else $('#projects').append(link)
})
const projectDetails = [
 [
  ['Starting under load', 'I used a cylinder with a 32 mm radius and a height of 56 mm. When a fingertip presses against it, the motor target can sit a few degrees beyond the actual joint angle. Resetting both values to the measured angle would release that pressure just as the trial starts.'],
  ['Testing the controller', 'I replayed the same 64 starting grasps with two versions of the software that converts policy outputs into motor targets. Median rotation over one minute was 19.54 turns in the training environment and 19.53 with the laptop controller. Both runs were simulated.'],
  ['What still needs testing', 'Grip depends on the glove surface. In a separate simulation sweep, the hand held the cylinder for a minute in 35 of 64 trials at a friction coefficient of 0.5 and 62 of 64 at 0.6. Measuring the real glove against the cylinder is the next step.']
 ],
 [
  ['Working with a 30 Hz tracker', 'I timestamped each object pose, discarded measurements that arrived out of order and estimated velocity from the time between observations. I also gave the controller the age of each measurement so it could account for the delay.'],
  ['What the student can observe', 'The two Sharpa hands share a 56-action policy. The student still receives joint state, object geometry, pose estimates and a reference motion. I removed the simulated contact forces and contact locations that would be difficult to measure on hardware.'],
  ['Testing delayed measurements', 'I ran ten trials each on nine familiar motions, varying the tracking delay from 0 to 100 ms. The early baseline completed 11 of 90 trials. The updated student completed 63. This tests tolerance to delay on known tasks. Generalization to new motions remains open.']
 ],
 [
  ['Mapping the actuators', 'The Dex5 has 12 actuators and four coupled joints. I mapped the policy outputs to the motors and kept the dependent fingertip angles consistent with the joints that drive them. That changes where the fingers first touch the cylinder.'],
  ['Checking the transfer', 'I trained with PPO in Isaac Gym, then ran the policy in MuJoCo. Replaying the same controller in a second simulator let me inspect how the grasp changed as fingers made and broke contact.'],
  ['Hardware debugging', 'On the physical hand, I commanded one joint at a time and compared the requested angle with the measured angle. I repeated the check with several joints moving together to trace grasp errors. The rotation video shows the MuJoCo test.']
 ],
 [
  ['From circuit board to wheels', 'I led electronics, firmware and robot learning on a three-person team. My board connects an STM32G431 to two motor drivers, wheel encoders and a hardware safety latch. I traced a fault in the drive-enable circuit and checked the 20 kHz motor signals with an oscilloscope.'],
  ['Running on the microcontroller', 'I trained a 3,978-parameter FlashSAC policy in MuJoCo. The policy updates motor duty 50 times per second. The motor drivers switch much faster, applying that duty cycle between updates.'],
  ['Paired drag tests', 'We commanded 0.10 m/s and applied about 1 N of backward force. Across five paired tests on the physical rover, mean speed error fell from 0.0524 to 0.0045 m/s. The three-controller comparison in the viewer is a separate simulation.']
 ],
 [
  ['Keeping track of uncertainty', 'I wrote ROS 2 nodes for the simulator and physical car. Each candidate pose gets a weight based on how closely its scan matches the map. When the effective count drops below 50, the filter resamples, keeping more candidates around likely positions.'],
  ['Updating the map', 'I used Bresenham’s line algorithm to visit the grid cells along each beam. I subtract 0.2 from the log odds of occupancy for cells the beam crosses and add 0.8 at a hit. Repeated scans build confidence in the wall locations.'],
  ['Choosing a path', 'My Follow-the-Gap controller compares overlapping sections of the forward scan and steers toward the clearest opening. It also adjusts speed for obstacle avoidance. The replay uses recorded positions and headings with illustrative laser scans.']
 ]
]
$('#story').onclick=()=>{
 const [name,,,,,title,problem,method,guide]=notes[active]
 openPanel(name,'<h2>'+title+'</h2><p>'+problem+'</p><h3>My approach</h3><p>'+method+'</p>'+projectDetails[active].map(([heading,body])=>'<h3>'+heading+'</h3><p>'+body+'</p>').join('')+'<h3>In the demo</h3><p>'+guide+'</p>')
}
const speeds=[1,.5,.25,1.5];let speed=0
$('#play').onclick=()=>v.paused?v.play():v.pause()
v.onplay=()=>$('#play').textContent='Pause';v.onpause=()=>$('#play').textContent='Play'
v.ontimeupdate=()=>$('#seek').value=1000*v.currentTime/v.duration||0
$('#seek').oninput=e=>{v.pause();if(v.duration)v.currentTime=e.target.value*v.duration/1000}
$('#rate').onclick=e=>{speed=(speed+1)%speeds.length;v.playbackRate=speeds[speed];e.target.textContent=speeds[speed]+'×'}
function home(){
 select(0);document.body.classList.add('landing')
 for(const b of $('#projects').children)b.setAttribute('aria-current','false')
 window.scrollTo(0,0)
}
let boardReady,controller=0
function mode(n){
 v.pause();$('#movie').hidden=n===0;$('#pcb').hidden=n!==0
 $('#telemetry').hidden=$('#policies').hidden=n!==2
 $('#film').className=n===2?'flash drag':'bench'
 if(n===0){
 boardReady??=import('./board.js?v=5').then(m=>m.init()).catch(()=>{$('#pcb p').textContent='3D unavailable. Open Hardware for the assembled board.'})
 }else if(n===1){showPolicy(0);load('hardware')}
 else{
 load('drag')
 const switchControl=i=>{controller=i;showPolicy(i);trace()}
 choices('#policies',['Adaptive','Fixed latent','PI control'],0,switchControl);switchControl(0)
 }
}
function trace(){
 const path=i=>samples.map((x,k)=>k+','+(84-x[i]*610)).join(' ')
 $('#telemetry svg').innerHTML='<polyline fill="none" stroke="#bcc4ce" stroke-dasharray="6 4" stroke-width="2" points="'+path(0)+'"/><polyline fill="none" stroke="#ff9361" stroke-width="2" points="'+path(controller+2)+'"/><line id="cursor" stroke="white" stroke-width="2" y2="90"/>'
 telemetry()
}
function telemetry(){
 if($('#telemetry').hidden)return
 const j=Math.min(599,Math.floor(v.currentTime*50)),r=samples[j]
 $('#cursor').setAttribute('x1',j);$('#cursor').setAttribute('x2',j)
 $('#signal').innerHTML='<strong>'+r[controller+2].toFixed(3)+' m/s</strong><span>Target '+r[0].toFixed(2)+' m/s</span><span>Drag '+r[1].toFixed(1)+' N</span>'
}
v.addEventListener('timeupdate',telemetry)
$('#home').onclick=()=>{location.hash='';window.scrollTo(0,0)}
$('#back').onclick=()=>location.hash='work'
$('#explore').onclick=()=>location.hash='wuji'
let resumeVideo=false
function openPanel(title,html){
 resumeVideo=!v.paused
 v.pause()
 $('#topic').textContent=title;$('#content').innerHTML=html;dialog.showModal();dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
$('#contact').onclick=()=>openPanel('Contact','<h2>Contact Bhavya</h2><p>I’m looking for internships in robot learning, manipulation and embedded control.</p><p><a href="mailto:bhavyaa2@illinois.edu">bhavyaa2@illinois.edu</a></p><p><a href="https://www.linkedin.com/in/bhavyabagrawal/">LinkedIn</a> &nbsp; · &nbsp; <a href="Bhavya_Agrawal_Robotics.pdf">Résumé</a></p>')
$('#bio').onclick=()=>openPanel('About me','<h2>Bhavya Agrawal</h2><p>I study dexterous manipulation with Prof. Saurabh Gupta at the University of Illinois Urbana-Champaign. I completed my B.S. in Computer Engineering here and start my M.S. in Electrical and Computer Engineering in Spring 2027.</p><p>I work across reinforcement learning, simulation and embedded hardware. I’m looking for a robotics internship where I can take a policy from training to testing on a real robot.</p><details><summary>Other engineering work</summary><p>I implemented force control for peg insertion on a CRS arm, built a LiDAR particle filter for F1TENTH and worked on graph learning across 581 pathology slides with the DEPEND Group and Mayo Clinic.</p></details><details><summary>Model credits</summary><p>Wuji Hand 2.1 right-hand meshes from <a href="wuji-license.txt">Wuji Technology</a>. Viewer built with <a href="three-license.txt">Three.js</a>. The poses come from my simulated grasp cache.</p></details>')
function plot(id,labels,names,rows,max,start=0){
 function draw(i){$(id+' .chart').innerHTML=rows[i].map((v,j)=>'<div class="score">'+names[j]+'<b>'+(max===90?v+'/90':v.toFixed(5)+' m/s')+'</b></div><div class="meter"><span style="width:'+100*v/max+'%"></span></div>').join('')}
 choices(id+' .switch',labels,start,draw);draw(start)
}
const block='<div class="switch"></div><div class="chart" aria-live="polite"></div>'
$('#results').onclick=()=>{
 if(active===4)openPanel('Safe Autonomy · F1TENTH','<h2>Finding the car while building the map</h2><p>I wrote ROS 2 nodes for simulation and the physical car. The particle filter maintains 100 possible poses and updates them using odometry. It scores each pose by how closely the LiDAR endpoints match mapped obstacles.</p><details open><summary>Localization and mapping</summary><p>When the effective particle count drops below 50, the filter uses low-variance resampling. Bresenham ray tracing marks free space along each beam and obstacles at its endpoint. Each cell stores log odds, with updates of −0.2 for free space and +0.8 for a hit.</p></details><details><summary>Steering through gaps</summary><p>The controller compares overlapping sectors of the forward scan and steers toward the sector with the greatest average clearance.</p></details><details><summary>About this replay</summary><p>The path and headings come from the project’s demo CSV. The browser generates track walls and LiDAR beams to illustrate the mapping step at those poses. Playback is illustrative. The 10 cm value describes grid spacing, not localization accuracy.</p></details>')

 if(active===0)openPanel('Wuji · Simulation','<h2>19.53 turns in a minute</h2><p>My FlashSAC policy held the cylinder for a full minute in all 64 held-out grasps. Median rotation was 19.54 turns in the training environment and 19.53 with the laptop action processor. Both tests used the same simulated hand.</p><h3>Earlier grasp study · PhysX</h3><p>I varied finger angles, object position and mass around a hand-set starting pose. I screened for thumb opposition, fingertip contact, drift and tilt, then replayed grasps with disturbances in opposite directions.</p><p>The viewer samples 54 configurations from 49,780 cache entries across nine cylinder heights. Each selection loads a recorded joint configuration. </p><details open><summary>20-second hold in simulation</summary><p>In one separate hold test, the hand passed all 100 contact checks. The cylinder moved at most 0.43 mm from its reset position. This test measures stability for one grasp.</p></details><details><summary>FlashDex transfer to Wuji</summary><p>I retargeted one motion to a 26-action hand and wrist model. The teacher completed 2,097,152 transitions, but its final evaluation recorded zero successes. I kept that task separate from static grasp validation.</p></details>')
 if(active===1){
 openPanel('FlashDex · Sharpa','<h2>Learning with delayed vision</h2><p>I trained a student policy with DAgger using timestamped 30 Hz poses. I held network size constant and compared the latest measurement against eight frames of history on nine familiar motions. Select a delay to see successes.</p><div id="delay">'+block+'</div><p>History helped at 50 ms. At 100 ms, the latest frame won by 20 trials.</p><details><summary>What the videos show</summary><p>These are later robustness runs with pose noise, missing updates, delay and starting-hand jitter. Each clip shows the first paired trial. Scores cover ten trials per motion. The reference is kinematic. The other two views replay recorded Isaac Sim states in MuJoCo with object assistance off.</p><div id="robust">'+block+'</div><p>Across all nine motions the gain reversed on a second seed. These videos illustrate selected tasks from seed 45.</p></details><details><summary>Transfer to nine held-out motions</summary><p>In an encoder study, the nine-motion parent passed 97 of 1,440 held-out trials. A broader proportional-sampling run passed 374, while familiar-task successes went from 1,160 to 1,143 of 1,440. New motions also involved different objects, making transfer an open problem.</p></details>')
 plot('#delay',['0 ms','50 ms','100 ms','0-100 ms'],['Early baseline','Latest pose','Eight frames'],[[63,55,65],[6,59,64],[0,61,41],[11,63,55]],90,3)
 plot('#robust',['Seed 45','Seed 46'],['Parent','Trained'],[[56,67],[60,57]],90)
 }
 if(active===2)openPanel('HORA · Dex5','<h2>Matching finger mechanics</h2><p>I adapted the robot description, observation mapping and grasp initialization to the Unitree Dex5. I trained PPO policies in Isaac Gym and modeled the four coupled distal joints in MuJoCo.</p><p>A higher training reward sometimes produced worse rotation in the second simulator. I used replay to inspect slip and contact behavior before comparing commanded and measured angles on the physical hand.</p><p>The footage shows simulation. My hardware tests focused on grasp discrepancies and joint tracking.</p>')
 if(active===3){
 openPanel('Rover · Physical tests','<h2>Holding speed under drag</h2><p>We commanded 0.10 m/s and applied about 1 N of backward drag. Compare speed error across five physical trial pairs. Lower is better.</p><div id="drag">'+block+'</div><p>Mean speed error fell 91.4%. In all five adaptive trials the rover recovered within 1.5 seconds.</p><details><summary>From concept to hardware</summary><p>I proposed a rover that could adapt to changing loads. I selected the components, designed the full two-layer PCB in KiCad and wrote the STM32G431 firmware. During bring-up, I traced faults in the motor safety circuit and verified 20 kHz PWM with an oscilloscope.</p><p>I trained the controller in simulation with FlashSAC and deployed a 3,978-parameter policy. Every 20 ms, it uses the last 0.6 seconds of sensor data to adjust motor power.</p><p>My teammates handled most of the board assembly, coordinated chassis fabrication and helped debug the integrated rover.</p></details><p>The simulation compares three controllers in Isaac Gym using host inference. The hardware clip shows bench testing. The board viewer uses my KiCad files with equivalent package models for both motor drivers.</p>')
 plot('#drag',['Mean','1','2','3','4','5'],['Fixed latent','Adaptive'],[[.05236,.00448],[.05506,.00461],[.04892,.00454],[.05569,.00445],[.05109,.00414],[.05107,.00468]],.06)
 }
}
home()
const expand=$('#expand')
function enlarge(on){
 $('#pcb').classList.toggle('large',on)
 expand.setAttribute('aria-expanded',on);expand.textContent=on?'Close':'Enlarge'
 document.body.classList.toggle('inspecting',on)
 for(const e of document.querySelectorAll('header,footer,#intro,#modes'))e.inert=on
 expand.focus({preventScroll:true})
}
expand.onclick=()=>enlarge(!$('#pcb').classList.contains('large'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#pcb').classList.contains('large'))enlarge(false)})

function routeProject(){
 if(location.hash==='#work'){
  $('#work').scrollIntoView()
  return
 }

 const n=['wuji','flashdex','dex5','rover','slam'].indexOf(location.hash.slice(1))
 document.title=(n<0?'Robotics':notes[n][0])+' | Bhavya Agrawal'
 if(n<0)home()
 else select(n)
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',routeProject)
routeProject()
$('#rotation').onclick=()=>openPanel('Wuji · FlashSAC','<h2>In-hand rotation</h2><video controls autoplay muted loop playsinline style="position:static;width:100%;height:auto" src="wuji.mp4"></video><p>Follow the white mark on the cylinder. Across 64 held-out grasps, the median was 19.53 turns in one minute using the laptop action processor in simulation. All 64 lasted the full minute.</p><p>I’m checking motor response against physical recordings before running the policy on hardware.</p>')
dialog.addEventListener('close',()=>{
 $('#content').replaceChildren()
 if(resumeVideo && !$('#movie').hidden)v.play().catch(()=>{})
})
