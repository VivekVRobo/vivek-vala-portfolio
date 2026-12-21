export const site = {
  name: 'Vivek Vala',
  monogram: 'VV',
  role: 'Robotics & Automation',
  headline: 'Robotics, AI and software.',
  strapline: 'Projects across robotics, AI and software by Vivek Vala.',
  intro: 'I work across robotics, AI and automation—from embedded systems and simulation to workflow and API integrations.',
  background: 'I have three years of experience on real-world projects and company work. I worked with MicroFactory on early prototypes and simulation, and with TextSidekick on AI integration.',
  about: 'I’m interested in how software and physical systems work together. My projects range from robot control and simulation to AI tools, n8n workflows and API integrations.',
  experienceSummary: 'Three years of experience on real-world projects and company work.',
  email: 'vivekvala562@gmail.com',
  github: 'https://github.com/VivekVRobo',
  linkedin: '',
  resumeUrl: '',
  availability: 'For project discussions and opportunities, get in touch.',
  location: '',
  timezone: '',
  stats: [['3 years', 'Project experience'], ['2 startups', 'Worked with']],
};

export const capabilities = [
  ['Robotics & control', 'ROS 2, SLAM, Gazebo, kinematics, motion planning and simulation'],
  ['Embedded & electronics', 'Arduino, ESP32, C++, sensors, motor control and KiCad'],
  ['AI & LLM systems', 'AI agents, local LLMs, dialogue systems, memory and tool orchestration'],
  ['Automation & integration', 'Workflow systems, n8n, process automation, APIs and LLM integrations'],
  ['Computer vision', 'OpenCV, image processing, HSV segmentation, object detection and contour analysis'],
  ['Software systems', 'Python, C++, Flask, SQLite, networking, Git and automated testing'],
];

const projectData = [
  {
    slug: 'gesture-controlled-robotic-arm',
    title: 'Gesture-Controlled Robotic Arm', shortTitle: 'Gesture-controlled arm',
    category: 'Robotics', eyebrow: 'Robotics / embedded', accent: 'lime',
    summary: 'A wearable controller sends motion commands to an articulated robotic arm over a 2.4 GHz radio link.',
    status: 'Physical actuation shown; latency and repeatability unmeasured',
    tags: ['Arduino', 'C++', 'MPU6050', 'nRF24L01'],
    github: 'https://github.com/VivekVRobo/gesture-controlled-robotic-arm',
    approach: 'An MPU6050 on the wearable controller provides orientation input. An nRF24L01 link carries commands to an Arduino receiver and PCA9685 servo controller.',
    implemented: ['Wearable transmitter and arm receiver firmware', 'Bounded joint commands and a lost-link watchdog', 'A continuous actuation video and hardware photographs'],
    testing: 'The repository includes a physical actuation video and software tests. End-to-end latency, repeatability and payload have not been quantified.',
    planned: ['Measure latency and repeatability on the physical system'],
    media: [
      { type: 'video', url: '/assets/projects/gesture-arm/gesture-actuation-upright.mp4', poster: '/assets/projects/gesture-arm/upright-poster.jpg', originalUrl: '/assets/projects/gesture-arm/gesture-actuation-demo.mp4', label: 'Arm demonstration', caption: 'The full physical actuation recording, rotated for easier viewing.' },
      { type: 'image', url: '/assets/projects/gesture-arm/electronics-overview.jpg', label: 'Control electronics', caption: 'The Arduino-based electronics used on the wearable side.' },
    ],
  },
  {
    slug: 'custom-pcb-motor-driver',
    title: 'Custom PCB Motor Driver', shortTitle: 'PCB motor driver',
    category: 'Electronics', eyebrow: 'Electronics / design', accent: 'orange',
    summary: 'A preliminary KiCad reference design for a dual H-bridge motor driver using the TI DRV8848.',
    status: 'Preliminary design; CAD review and hardware testing pending',
    tags: ['KiCad', 'DRV8848', 'PCB design', 'Motor control'],
    github: 'https://github.com/VivekVRobo/custom-pcb-motor-driver',
    approach: 'The repository brings together schematic and board sources, component information, analysis tools and a staged bring-up plan for a motor-driver board.',
    implemented: ['Preliminary KiCad source and manufacturing outputs', 'BOM traceability and electrical analysis tools', 'A planned first-article bring-up process'],
    testing: 'The repository records automated checks and calculations. Native CAD review, fabrication and physical measurements are still required.',
    planned: ['Complete the CAD and manufacturing reviews', 'Fabricate, assemble and measure a first board'],
  },
  {
    slug: 'slam-robot-ros2',
    title: 'SLAM Robot with ROS 2', shortTitle: 'SLAM robot',
    category: 'Robotics', eyebrow: 'Robotics / simulation', accent: 'blue',
    summary: 'A ROS 2 and Gazebo setup for evaluating SLAM trajectories against simulator ground truth.',
    status: 'One archived simulation run; physical validation pending',
    tags: ['ROS 2', 'SLAM', 'Gazebo', 'LiDAR'],
    github: 'https://github.com/VivekVRobo/slam-robot-ros2',
    approach: 'The stack separates the estimated trajectory from Gazebo ground truth and provides tools to record and evaluate a run.',
    implemented: ['ROS 2 packages and Gazebo robot model', 'Trajectory capture and ATE/RPE evaluation tooling', 'An archived Gazebo benchmark from September 2026'],
    testing: 'The archived benchmark is one simulation run at a specific commit. A fresh run on current main, rosbag replay and physical LiDAR/encoder validation remain pending.',
    planned: ['Repeat the benchmark on the current source', 'Validate the workflow using physical sensors'],
    docs: 'https://github.com/VivekVRobo/slam-robot-ros2/blob/main/evidence/reports/gazebo-2026-09-17-ec9ceb2e.md',
    media: [{ type: 'image', url: '/assets/projects/slam-robot/archived-trajectory.svg', label: 'Archived Gazebo trajectory', caption: 'Ground truth and aligned SLAM estimate from one simulation run on 17 September 2026.' }],
  },
  {
    slug: '3dof-robotic-arm',
    title: '3-DOF Kinematics & Trajectory Solver', shortTitle: '3-DOF arm solver',
    category: 'Robotics', eyebrow: 'Robotics / kinematics', accent: 'violet',
    summary: 'Analytic arm kinematics, Cartesian waypoint planning and a reference serial-control path.',
    status: 'Numerical validation; physical accuracy not measured',
    tags: ['Python', 'Arduino', 'Kinematics', 'Motion planning'],
    github: 'https://github.com/VivekVRobo/3dof-robotic-arm',
    approach: 'Forward and inverse kinematics are paired with joint-limit checks, servo mapping and a reference Arduino command interface.',
    implemented: ['Forward and inverse kinematics with numerical tests', 'Cartesian waypoint interpolation', 'Calibration and measurement tooling'],
    testing: 'Software checks cover kinematic consistency. Real link geometry, backlash, endpoint accuracy and repeatability still need physical measurement.',
    planned: ['Calibrate the physical geometry', 'Record repeated endpoint measurements'],
  },
  {
    slug: 'jarvis',
    title: 'JARVIS Desktop Assistant', shortTitle: 'JARVIS',
    category: 'Software', eyebrow: 'Software / automation', accent: 'orange',
    summary: 'An earlier Windows-focused exploration of voice commands and desktop automation.',
    status: 'Legacy research project; example assistant included',
    tags: ['Python', 'Voice', 'Automation', 'Windows'],
    github: 'https://github.com/VivekVRobo/jarvis',
    approach: 'The repository preserves experiments in desktop control and voice interaction, including a smaller speech-and-keyword assistant with explicit command mappings.',
    implemented: ['A simple voice assistant example', 'Windows automation experiments', 'Documentation of the wider research project'],
    testing: 'The repository presents this as an earlier learning project rather than a production assistant or a fully integrated autonomous agent.',
    planned: [],
  },
  {
    slug: 'aurelia-chan',
    title: 'Aurelia Cognitive Runtime', shortTitle: 'Aurelia',
    category: 'AI & interaction', eyebrow: 'AI / character systems', accent: 'violet',
    summary: 'An experimental character system with planning, persistent state and a browser interface.',
    status: 'Experimental software; physical embodiment not claimed',
    tags: ['Python', 'Flask', 'SQLite', 'Character AI'],
    github: 'https://github.com/VivekVRobo/Aurelia-Chan-Source',
    approach: 'A modular runtime separates planning, execution, persistent state, character presentation and the boundary to any future physical embodiment.',
    implemented: ['Python runtime and Flask application', 'SQLite-backed persistence and execution contracts', 'Character presentation assets and browser interface'],
    testing: 'The repository documents automated software and integration checks. It does not claim validated physical autonomy.',
    planned: [],
  },
  {
    slug: 'http-server-from-scratch',
    title: 'HTTP Server from Scratch', shortTitle: 'HTTP server',
    category: 'Software', eyebrow: 'Software / systems', accent: 'blue',
    summary: 'A C++20 HTTP/1.1 server built around raw sockets, request parsing and multiple runtime models.',
    status: 'Software implementation; controlled performance comparison pending',
    tags: ['C++20', 'HTTP', 'Sockets', 'Linux'],
    github: 'https://github.com/VivekVRobo/http-server-from-scratch',
    approach: 'The server includes blocking, bounded thread-pool and Linux epoll runtimes that share an HTTP connection state machine.',
    implemented: ['HTTP parsing and static file handling', 'Blocking, thread-pool and epoll runtimes', 'Protocol tests and benchmark tooling'],
    testing: 'The repository includes cross-platform checks. Its benchmark tooling does not establish a performance winner or production readiness.',
    planned: ['Collect reviewed performance results on a controlled host'],
  },
  {
    slug: 'line-following-robot',
    title: 'Line Following Robot', shortTitle: 'Line follower',
    category: 'Robotics', eyebrow: 'Robotics / control', accent: 'lime',
    summary: 'A line-following control stack with sensor processing, PID steering and a lightweight simulator.',
    status: 'Firmware and simulation; physical calibration pending',
    tags: ['Arduino', 'C++', 'PID', 'Simulation'],
    github: 'https://github.com/VivekVRobo/line-following-robot',
    approach: 'Five sensor channels feed a position estimator, a PID controller and a differential motor mixer. A simulator exercises the control logic.',
    implemented: ['Sensor normalization and line-position estimation', 'PID, recovery logic and motor mixing', 'Host-side tests and deterministic simulation'],
    testing: 'The current repository reports software and simulation evidence. Robot-specific sensor calibration and physical track performance remain unmeasured.',
    planned: ['Calibrate sensors and motors on a physical robot', 'Collect repeatable track measurements'],
  },
  {
    slug: 'cv-object-sorter',
    title: 'Computer Vision Object Sorter', shortTitle: 'Vision sorter',
    category: 'Computer vision', eyebrow: 'Computer vision / automation', accent: 'blue',
    summary: 'An OpenCV pipeline that detects colors and sends a sorting command when an object crosses a trigger zone.',
    status: 'Software reference; real-camera and physical sorting tests pending',
    tags: ['Python', 'OpenCV', 'Computer vision', 'Arduino'],
    github: 'https://github.com/VivekVRobo/cv-object-sorter',
    approach: 'The pipeline uses HSV segmentation and contours, then sends a command when an object passes a virtual trigger zone.',
    implemented: ['Color segmentation and contour filtering', 'A passage-aware trigger state machine', 'Serial command and Arduino diverter reference'],
    testing: 'Synthetic cases exercise the software pipeline. Real-camera accuracy, conveyor timing and physical sorting success are not yet established.',
    planned: ['Evaluate a representative real image set', 'Measure sorting on a physical setup'],
  },
  {
    slug: 'robotic-character-interface',
    title: 'Robotic Character Interface', shortTitle: 'Character interface',
    category: 'Robotics', eyebrow: 'Robotics / interaction', accent: 'violet',
    summary: 'A software platform that turns character responses into planned robot behavior in a digital twin.',
    status: 'Simulation validated; physical hardware validation pending',
    tags: ['Python', 'C++', 'Simulation', 'Robot safety'],
    github: 'https://github.com/VivekVRobo/robotic-character-interface',
    approach: 'Character responses pass through planning, motion-safety and transport boundaries into a digital twin. The repository also includes a separately tested firmware runtime.',
    implemented: ['Character-to-behavior software contracts', 'Motion planning and safety boundaries', 'A digital twin and simulation validation'],
    testing: 'The repository describes software and digital-twin validation. Physical actuation, real servo measurements and hardware-in-the-loop evidence remain pending.',
    planned: ['Collect physical hardware and calibration evidence'],
  },
  {
    slug: 'universal-brain',
    title: 'Universal Brain', shortTitle: 'Universal Brain',
    category: 'AI & interaction', eyebrow: 'AI / systems', accent: 'lime',
    summary: 'An experimental local-first agent runtime that manages tool permissions, task state and recovery.',
    status: 'Software checkpoints implemented; target-machine evidence pending',
    tags: ['Python', 'AI agents', 'Local AI', 'Systems'],
    github: 'https://github.com/VivekVRobo/universal-brain',
    approach: 'The runtime keeps mission state and tool permissions outside the language model, with routing, verification and recovery handled by the surrounding system.',
    implemented: ['Executive and tool-authorization contracts', 'Mission checkpoints and recovery mechanisms', 'Model-routing and engineering workflow components'],
    testing: 'The repository distinguishes software checks from target-machine evidence. Windows, WSL2, Ollama pressure and long-duration endurance remain unproven.',
    planned: ['Run and document target-environment validation'],
  },
];

const stages = {
  'gesture-controlled-robotic-arm': 'Physical demonstration',
  'custom-pcb-motor-driver': 'Preliminary design',
  'slam-robot-ros2': 'Archived simulation run',
  '3dof-robotic-arm': 'Numerical validation',
  jarvis: 'Earlier software project',
  'aurelia-chan': 'Experimental software',
  'http-server-from-scratch': 'Software implementation',
  'line-following-robot': 'Firmware and simulation',
  'cv-object-sorter': 'Synthetic software tests',
  'robotic-character-interface': 'Digital-twin validation',
  'universal-brain': 'Experimental software',
};

export const projects = projectData.map((project, i) => ({
  id: project.slug, index: String(i + 1).padStart(2, '0'), order: i,
  featured: i < 4 || project.slug === 'universal-brain', published: true,
  stage: stages[project.slug] || '',
  role: '', problem: '', architecture: [], decisions: [], simulated: [], lessons: '',
  live: '', docs: '', media: [], ...project,
}));

// The company names and broad work are confirmed; dates and formal titles remain unspecified.
export const experience = [
  { role: 'Robotics prototyping', org: 'MicroFactory', period: '', detail: 'Built and simulated a 3-DOF robotic arm prototype.' },
  { role: 'AI integration and automation', org: 'TextSidekick', period: '', detail: 'Worked on automation involving machining and tool knowledge.' },
];
export const education = [{ role: 'B.E. in Robotics and Automation', org: 'Government Engineering College, Gandhinagar', period: '', detail: '' }];
export const labProjects = [];

export const blogPosts = [
  {
    slug: 'building-reliable-robots', date: 'Project note', title: 'Testing robot behavior in simulation',
    projectSlugs: ['robotic-character-interface'],
    excerpt: 'A look at the boundaries between a digital-twin test and physical hardware validation.',
    body: [
      'The Robotic Character Interface uses a digital twin to exercise the path from character response to planned robot behavior. Its motion-safety and transport boundaries can be tested in software before physical hardware is introduced.',
      'A simulation result describes the model and test conditions used. The project repository keeps physical actuation, calibration and hardware-in-the-loop validation as separate milestones.',
    ],
    source: 'https://github.com/VivekVRobo/robotic-character-interface',
  },
  {
    slug: 'connecting-mechanical-and-code', date: 'Project note', title: 'From coordinates to arm motion',
    projectSlugs: ['3dof-robotic-arm'],
    excerpt: 'How the 3-DOF project connects kinematics, joint limits and servo commands.',
    body: [
      'The 3-DOF arm repository includes forward and inverse kinematics, Cartesian waypoints and a reference command path for an Arduino receiver.',
      'Numerical consistency is useful for checking the model, but the real arm still needs its link geometry, servo zero points, backlash and endpoint accuracy measured.',
    ],
    source: 'https://github.com/VivekVRobo/3dof-robotic-arm',
  },
  {
    slug: 'local-first-automation', date: 'Project note', title: 'Exploring local automation',
    projectSlugs: ['jarvis', 'universal-brain'],
    excerpt: 'From an earlier desktop voice assistant to an experimental agent runtime.',
    body: [
      'JARVIS contains earlier Windows automation experiments, including a small voice-and-keyword assistant. It is kept as a learning project rather than described as a production assistant.',
      'Universal Brain explores a different scope: a local-first agent runtime with explicit tool authority, mission state and recovery. Target-machine and long-duration validation remain separate work.',
    ],
    source: 'https://github.com/VivekVRobo/universal-brain',
  },
];

export function findProject(slug) { return projects.find((project) => project.slug === slug); }
export function relatedProjects(project, allProjects = projects, limit = 3) {
  const tags = new Set(project.tags || []);
  return allProjects.filter((item) => item.slug !== project.slug && item.published !== false)
    .map((item) => ({ item, score: (item.category === project.category ? 4 : 0) + (item.tags || []).filter((tag) => tags.has(tag)).length }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || (a.item.order ?? 99) - (b.item.order ?? 99))
    .slice(0, limit).map(({ item }) => item);
}
