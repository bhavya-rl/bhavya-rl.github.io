// Project slugs match the public routes. Each section has a heading and paragraphs.
const engineeringNotes = {
 wuji: [
  ['Grasp synthesis and reset state',
   'In my earlier PhysX study I perturbed a reference grasp, screened for thumb opposition, fingertip contact, drift and tilt, then applied disturbances in opposite directions. The viewer samples six poses at each of nine heights from 49,780 saved grasps.',
   'For the MuJoCo rotation task I used one cylinder (32 mm radius, 56 mm height, 57.4 g) and a gloved, 20-joint hand. I saved the measured joint angles q and motor targets q* separately. At contact the target can lie beyond the angle the object allows. Setting q* = q on reset removes the proportional component of grip force just as the episode begins.'],
  ['Closed-loop control at 50 Hz',
   'Every 20 ms the FlashSAC actor uses joint angles, target positions and the previous action to update the finger commands. There is no camera input. Contact still affects the observations through the difference between commanded and measured motion.',
   'The simulated object pose is available for evaluation. To distinguish spin from tumbling, the useful component of angular velocity is its projection onto the cylinder’s instantaneous longitudinal axis. A white radial mark on the cap makes it possible to cross-check the direction visually.',
   '<code>Axial turns ≈ Σ (ω · â) Δt / (2π)</code>Here ω and the unit axis â must be expressed in the same frame. Using the magnitude of ω would count rocking in both directions as progress.'],
  ['Current calibration and saturation',
   'I compared a joint PD model against five right-hand recordings, interpolating current to feedback timestamps and looking up the last command at a 0.55 ms offset. The order of operations mattered. The current multiplier belongs before the current clamp.',
   '<code>I = clip(1.91147 × I_PD, −I_max, I_max)</code>With the raw gains, per-joint current RMSE ranged from 0.024 to 0.112 A. With the fitted multiplier it ranged from 0.011 to 0.013 A on those recordings. This fit describes the current response. Estimating joint torque also requires the torque constant and a friction model.'],
  ['Controller replay and friction sensitivity',
   'I ran the same 64 held-out starting grasps for 60 seconds with two action processors. Both retained the cylinder in all 64 trials. Median rotation was 19.54 turns with the training processor and 19.53 with the laptop processor. Both used the simulated hand.',
   'In a separate friction sweep, 9 of 64 grasps lasted a minute at μ = 0.4, 35 at 0.5 and 62 at 0.6. The sharp change makes glove friction a priority for hardware calibration. In MuJoCo, equal-priority contact pairs can select the higher sliding coefficient, so changing only the glove material can leave the effective friction unchanged.']
 ],
 flashdex: [
  ['Privileged teacher and contact-free student',
   'I started with a frozen Sharpa teacher trained on 47 motions. Its 56 actions control two hands. For the student I removed 462 input columns describing contact wrenches and locations, along with their normalization entries and the corresponding columns of the first layer.',
   'The student keeps joint feedback, object pose and velocity, geometry features including signed distances, and the reference motion. I retained the two per-hand actor branches and future-reference encoder. The experiment isolates dependence on explicit contact sensing while still assuming an object tracker.'],
  ['Online imitation with DAgger',
   'A small pose error can change which finger touches the object first. The next observation then differs from anything in a clean demonstration. I rolled out the student and queried the teacher at those visited states so the training set included corrections after the student’s own mistakes.',
   'The teacher can use simulator contacts to label a recovery. The student must predict that action from its reduced observation. Physical support disks remained in the scene during training and evaluation, with full gravity and object force assistance disabled.'],
  ['Asynchronous pose measurements',
   'I simulated a 30 Hz pose stream, rejected out-of-order updates and tracked how old the latest accepted sample was. The interval between sensor timestamps determines the velocity estimate. The interval between capture and the control tick tells the policy how stale that estimate is.',
   '<code>v̂ = (pₖ − pₖ₋₁) / (tₖ − tₖ₋₁)<br>age = t_control − tₖ</code>At 100 ms of latency a measurement is already about three camera periods old. Using the control period as the denominator would distort velocity whenever a frame arrived late or was skipped.'],
  ['History ablation and transfer',
   'I held network size fixed and compared the latest pose with eight frames of history. Each condition used ten trials on each of nine familiar motions. With delays varying from 0 to 100 ms, the early baseline passed 11/90, the latest-pose model 63/90 and the history model 55/90.',
   'At a fixed 50 ms, history won 64 to 59. At 100 ms it lost 41 to 61. More temporal context did not consistently improve robustness. In a separate evaluation with noise, missed updates and initial-hand jitter, the trained model beat its parent 67 to 56 on one seed and lost 57 to 60 on another.']
 ],
 dex5: [
  ['Mapping policy actions to a coupled mechanism',
   'I adapted the HORA rotation task from Allegro to a Unitree Dex5. The Dex5 has 12 actuators and four dependent distal joints. I had to distinguish the motor command vector from the full kinematic configuration when adapting the robot description, observations and targets.',
   '<code>q_full = [q_actuated, f(q_actuated)]</code>This schematic groups the dependent joints together. Each coupled fingertip follows its driving joint through a mechanical constraint. Giving the policy an independent distal command would let it select fingertip positions the hardware cannot reach.'],
  ['Grasp initialization',
   'I rebuilt the initial grasps around the Dex5 geometry. Each cached pose carries the cylinder dimensions alongside the hand configuration, object pose and commanded joint targets. Loading a different radius changes the contact gaps even when every joint angle matches.',
   'I kept the targets separate from the actual joint positions. A finger pushing into the cylinder stops short of its command. Restoring that error preserves preload while the policy takes its first action.'],
  ['PPO training and MuJoCo transfer',
   'I trained the controller with proximal policy optimization in Isaac Gym. The policy collects rollouts across parallel environments. The optimizer reuses each rollout for minibatch updates, clipping the policy probability ratio to limit the incentive for large changes on the same samples.',
   'For MuJoCo replay I mapped the joint observations and motor outputs and modeled the four coupled joints. Higher training return sometimes coincided with worse rotation in MuJoCo. I therefore compared fingertip slip and the timing of release and regrasp across checkpoints.'],
  ['Physical joint tracking',
   'I compared commanded and measured joint angles during single-joint sweeps, then repeated the comparison with multiple joints moving together. The single-joint tests isolate command mapping and tracking error. Combined sweeps show how the hand closes when several motors move at once.',
   'The video demonstrates rotation in MuJoCo. My physical tests covered joint tracking and grasp discrepancies. Sustained rotation on the physical Dex5 remains unverified.']
 ],
 rover: [
  ['Electronics and bring-up',
   'I led electronics, firmware and robot learning on a three-person team. I selected the components and laid out a two-layer KiCad board around an STM32G431, two motor drivers, wheel encoder interfaces and a hardware safety latch.',
   'During bring-up I traced a drive-enable fault, checked encoder count direction by reversing each wheel and verified the PWM outputs with an oscilloscope. The board viewer uses the KiCad layout with equivalent package models for the motor drivers.'],
  ['Online adaptation under load',
   'I trained a 3,978-parameter FlashSAC controller in MuJoCo. A 0.6-second window of recent sensor data lets the controller adapt motor duty as resistance changes. The fixed-latent baseline holds the adaptation representation constant. Comparing the two under matched drag tests isolates the benefit of updating that representation.',
   'The STM32 runs policy inference at 50 Hz. Each 20 ms control interval spans 400 cycles of the 20 kHz PWM carrier. The controller chooses the duty cycle and the timer generates the switching waveform between updates.'],
  ['Five paired hardware trials',
   'We commanded 0.10 m/s and applied about 1 N of backward force. For each trial I measured forward-speed tracking error over the evaluation window, then averaged the trial RMSEs separately for each controller.',
   '<code>RMSE = √[Σ (v_measured − v_command)² / N]</code>Mean RMSE fell from 0.05235 to 0.00451 m/s. The reduction across individual pairs ranged from 90.66% to 91.79%. All five adaptive trials recovered within 1.5 seconds.'],
  ['Interpreting the three demos',
   'The PCB view shows the electrical design. The hardware clip shows bench testing. The three-way comparison runs in Isaac Gym with inference on the host computer. Its traces illustrate transient response, while the paired drag measurements quantify the physical rover’s performance.']
 ],
 slam: [
  ['Odometry prediction in SE(2)',
   'I implemented ROS 2 nodes for simulation and the physical F1TENTH car. Each of 100 particles stores a candidate planar pose (x, y, θ). I transform the odometry increment into the car’s local frame, then rotate it into the map using each particle’s heading.',
   '<code>p′ = p + R(θ) Δp_local + ε<br>θ′ = wrap(θ + Δθ + εθ)</code>The default motion model adds Gaussian noise with standard deviations of 0.05 m per translation axis and 0.03 rad in heading. That lets candidate poses spread as odometry uncertainty accumulates.'],
  ['Likelihood-field scan matching',
   'I precompute a distance transform of the occupancy mask. For each particle I project LiDAR endpoints into the grid and look up the distance d from each endpoint to its nearest mapped obstacle. This replaces a nearest-obstacle search for every beam with a grid lookup.',
   '<code>log wᵢ = Σ max(−d² / (2σ²), −10)</code>I used σ = 0.10 m and capped the contribution of each beam so one outlier has limited influence. I normalize the weights and fall back to a uniform distribution if their sum is zero or nonfinite.'],
  ['Resampling and occupancy updates',
   'The effective particle count is 1 / Σwᵢ² for normalized weights. I trigger low-variance resampling below 50 effective particles. This concentrates samples near likely poses while avoiding resampling on every scan.',
   'I traverse each ray with Bresenham’s algorithm on a 10 cm grid. Traversed free cells receive −0.2 log odds and a detected obstacle receives +0.8. A maximum-range beam clears space without inserting a wall at the sensor limit.'],
  ['Steering and replay',
   'The Follow-the-Gap controller evaluates forward scan sectors with 50% overlap. It ignores ranges at or below 5 cm, compares mean clearance and steers toward the best sector. The ROS 2 command carries both speed and steering angle.',
   'The browser replay uses recorded positions and headings. It synthesizes walls and beams to illustrate the map update. Grid spacing describes map resolution and does not establish localization accuracy.']
 ]
}

// Optional implementation and experiment notes for the public project panels.
const experimentNotes = {
 wuji: [
  ['Why the first policies dropped the cylinder',
   'I tested three early PPO checkpoints on the same 64 starting grasps. All three survived the first second. None completed a turn or held the cylinder for the full ten seconds. With zero action increments, all 64 grasps lasted ten seconds.',
   'That control experiment changed what I investigated. The initial targets could sustain a static grip. The failure appeared once the policy began changing those targets. I compared the angle accumulated at release with the time to first drop.',
   [['Early PPO run','Median hold','Median angle'],['A','6.58 s','119°'],['B','3.88 s','114°'],['C','3.70 s','109°']],
   'These angles integrate rotation about the fixed vertical axis. The later FlashSAC evaluation measures cylinder-axis rotation over a longer horizon. The two studies used different protocols, so their scores cannot isolate the effect of the learning algorithm.'],
  ['Separating tilt, spin and grip',
   'In the first PPO run, the rolling training average rose from 0.218 turns at iteration 100 to 0.371 at iteration 300. Average tilt also rose from 14.6° to 39.6°. Watching the angle alone hid a change in how the object moved.',
   'For an upright cylinder, the world vertical and cylinder axis coincide. Once it leans, they diverge. I track axial spin and interpret it alongside retention time. A useful additional check is the angle between the cylinder axis and gravity’s opposite direction.',
   'A long hold can also hide palm support. Counting fingertips in contact only tells me which surfaces touch. To quantify support, I separate the palm contacts from the finger contacts, project the forces on the cylinder onto the vertical and compare their sum with its weight, about 0.563 N. Acceleration can change that ratio during a regrasp.'],
  ['What the simulator-to-simulator test isolates',
   'The policy produces joint targets. The deployment software processes them before the motor loop applies feedback. Replacing that software layer while holding the simulated hand and starting grasps fixed tests whether command processing changes the behavior.',
   'A difference of 0.01 median turns is encouraging at the task level. Two similar medians can still hide different failures on individual grasps. I would inspect paired target trajectories, saturation events and per-grasp retention before attributing a physical drop to the policy. The replay does not measure USB timing or actual glove slip.']
 ],
 flashdex: [
  ['Training with missing and noisy poses',
   'I continued the latest-frame student for 10 million transitions with a fresh Adam optimizer. I updated both the actor and its context MLP. The frozen teacher still generated full-state labels. The initial object pose was known, and the robot state and motion reference remained current.',
   'I sampled sensing severity per episode. A quarter used clean measurements, a quarter used half-strength perturbations and half used full strength. At full strength I added Gaussian position noise of 5 mm per axis and rotation noise of 2° per component, then independently dropped 10% of captures. Transport delay varied from 0 to 100 ms.',
   'Differencing noisy positions amplifies measurement noise. I smoothed the velocity estimate with a 50 ms time constant. The trade-off is most apparent at a reversal, when the filtered velocity can briefly point in the old direction.'],
  ['Paired robustness results',
   'I used six conditions for checkpoint selection and a separate evaluation seed for eight final conditions. These four comparisons each cover 90 rollouts per policy on the same nine motions. The parent is the latest-frame student before the extra training.',
   [['Variable delay','Parent','Updated'],['Delay only','59/90','56/90'],['Pose noise','60/90','61/90'],['10% dropout','53/90','60/90'],['30% dropout','57/90','57/90']],
   'The seven extra successes at 10% dropout disappeared at 30%. That distinction matters for deployment. A tracker that briefly loses an object during occlusion can miss several consecutive frames, whereas the training process sampled independent losses.'],
  ['Generalization beyond the training motions',
   'In a separate encoder study I evaluated nine held-out motions. The nine-motion parent passed 97 of 1,440 held-out trials. Broader proportional sampling raised that count to 374. On familiar motions the corresponding scores were 1,160 and 1,143.',
   'The held-out tasks also changed object geometry. This split measures transfer to different motion–object pairs. A cleaner test of motion generalization would keep the object fixed and change the manipulation sequence.']
 ],
 dex5: [
  ['Observation history and incremental commands',
   'In the MuJoCo implementation I flatten the last three observation frames. Each frame pairs normalized actuated-joint positions with target positions. With 12 actuators this contributes 72 values. At reset I refill the history using the starting configuration so observations from the previous grasp cannot leak into the new episode.',
   '<code>q*ₖ₊₁ = clip(q*ₖ + m aₖ / 24, q_min, q_max)</code>The action multiplier m scales the policy output a before integration. A unit action at m = 1 changes the target by about 2.39° per control tick before clipping. The clipped value becomes the next accumulator state, so commands cannot accumulate beyond the joint limits.'],
  ['Rotation reward and effort penalties',
   'I store object orientation before applying a command and compute the relative quaternion at the end of the control interval. Dividing its rotation vector by the elapsed control time gives the average angular velocity. I project that vector onto the target axis and clip the signed result.',
   'The reward also includes the L1 norm of object linear velocity, a hand-pose deviation term, squared joint torques and a term labeled work in the implementation.',
   '<code>Torque term = Σ τᵢ²<br>Power term = (Σ τᵢ q̇ᵢ)²</code>The second expression squares net mechanical power. Opposite signs can cancel across joints before squaring. It is a control regularizer rather than a measurement of battery energy.'],
  ['Why control timing changes the replay',
   'One policy decision spans several physics steps. The interval used for the angular velocity estimate is the physics step duration multiplied by the number of substeps per action. Dividing by a single physics step would inflate the estimated spin by that factor.',
   'The target update also depends on frequency. Holding an action constant for twice as many policy ticks per second doubles the commanded target speed until a limit is reached. That is why I check both action scaling and the control interval when interpreting a replay.']
 ],
 rover: [
  ['Three controllers under the same simulated load',
   'I reanalyzed five 12-second traces per controller. Each contains 600 samples. The commanded speed reaches 0.10 m/s and the simulated drag reaches 1 N at 4.22 s. I computed RMSE over the full-load samples for each trace, then averaged over the five runs.',
   [['Controller','Speed RMSE','Final 1 s mean'],['PI','0.06222 m/s','0.07823 m/s'],['Fixed latent','0.00808 m/s','0.09374 m/s'],['Adaptive','0.00669 m/s','0.09793 m/s']],
   'The final-second column averages the last 50 velocity samples in each trace. It describes residual speed bias. Full-load RMSE also captures the transient after the disturbance. These simulation traces are separate from the five physical trial pairs.'],
  ['Reading the physical drag data',
   'Each pair compares the two learned controller modes under a matched pull. Mean RMSE fell by 0.04784 m/s. Across the five runs, the sample standard deviation of RMSE was 0.00260 m/s with the latent fixed and 0.00018 m/s with adaptation enabled.',
   'The 91.4% result describes tracking error at this command and load. It does not measure motor efficiency or establish the same gain on a different surface. The PI controller appears in the simulation comparison only.'],
  ['Tracing a drive fault across the board',
   'A valid duty command can coexist with a disabled motor driver. During bring-up I separated three signals in the drive path. I checked PWM at the controller output, traced the enable circuit through the safety latch and verified the direction of the encoder counts at the wheel.',
   'The timing scales help distinguish faults. A 20 kHz carrier has a 50 μs period. A 50 Hz policy changes its command every 20 ms. An oscilloscope can verify carrier timing and duty, while the slower speed trace shows whether the wheel responds to that command.']
 ],
 slam: [
  ['Map dimensions and scan cost',
   'The default map spans 20 m on each side at 0.10 m per cell, giving 200 × 200 cells. I use every second LiDAR beam for particle scoring. With B input beams and 100 particles, that leaves roughly 50B endpoint projections per scan before bounds checks.',
   'The distance transform moves obstacle-distance computation out of the particle loop. Once that field is available, the scoring cost grows linearly with the number of particles and sampled beams. Endpoints outside the grid are excluded. A particle with no usable endpoints receives a weight of 10⁻⁹.'],
  ['Numerical behavior of the likelihood field',
   'At σ = 0.10 m, a beam ending 10 cm from the nearest obstacle contributes −0.5 to log weight. A 30 cm miss contributes −4.5. Beyond about 45 cm the −10 floor limits the influence of a single bad endpoint.',
   'The current implementation exponentiates the summed log scores. Many large misses can still underflow together, triggering the uniform-weight fallback. A numerical improvement would subtract the maximum log weight before exponentiation, preserving relative scores without changing the normalized distribution.'],
  ['When the map accepts a scan',
   'I compare the estimated pose with the last pose used for integration. A change of at least 1 cm along either map axis triggers a map update. The ROS 2 node publishes a mapping-active signal and snapshots the pose so every ray in that scan uses one transform.',
   'The translation gate suppresses repeated updates at rest, but a pure turn can expose new walls without crossing it. An additional heading threshold would cover that case. Log odds are clamped to [−10, 10] so a long sequence of repeated observations cannot drive a cell’s evidence unbounded.']
 ]
}
