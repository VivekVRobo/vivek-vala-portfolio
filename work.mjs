// Each record is a case study. The last paragraph says how far testing went.
export const work = [
  {
    id:'gesture-controlled-robotic-arm',
    summary:'A glove sends wrist movements over a radio link to drive the servos on a desktop arm.',
    name:'Gesture-controlled arm', group:'Robotics', tools:'Arduino, C++, MPU6050, nRF24L01',
    lead:'I used a glove as the controller for a small robotic arm. Tilt the glove and the servos move.',
    title:'From my wrist to the servos',
    story:'An MPU6050 measures the orientation of the wearable controller. The transmitter sends commands over a 2.4 GHz radio link to an Arduino on the arm. A PCA9685 drives the servos.',
    focus:'A wireless controller has to handle silence as well as motion. The receiver checks for a lost connection and limits the commands each joint can accept.',
    result:'The 22-second recording shows the physical arm moving. I haven’t measured the delay between the glove and the arm, the load it can lift, or how consistently it returns to a point.'
  },
  {
    id:'slam-robot-ros2',
    summary:'I compared a robot’s estimated path with the route Gazebo recorded during a simulation.',
    name:'Mapping with ROS 2', group:'Robotics', tools:'ROS 2, Gazebo, SLAM, LiDAR',
    lead:'When a robot estimates its own position, how far is it from where it actually went?',
    title:'Two paths through Gazebo',
    story:'I used the simulator’s position record as a reference and compared it with the path estimated by SLAM. Aligning both tracks makes it possible to measure the gap between them.',
    focus:'Absolute trajectory error looks at the whole path. Relative pose error looks at how well the estimate tracks changes in position over shorter intervals.',
    result:'The archived run on 17 September 2026 recorded 444 samples over 47.4 seconds. The root mean square absolute trajectory error was 2.33 cm. This is one simulation at commit ec9ceb2e. A current build and physical sensors still need separate runs.'
  },
  {
    id:'universal-brain',
    summary:'A local AI assistant saves its progress so it can resume an interrupted task.',
    name:'Universal Brain', group:'AI', tools:'Python, local LLMs, agent tools',
    lead:'If a local AI assistant stops halfway through a task, what should it remember when it starts again?',
    title:'Keeping track of unfinished work',
    story:'I separated the language model from the parts that track progress and grant access to tools. The model can propose an action. The runtime checks whether the tool is allowed to carry it out.',
    focus:'Checkpoints preserve task state between steps. Routing, verification and recovery each have their own role, so restoring a task doesn’t depend on asking a model to recall a conversation.',
    result:'The software includes checks for task recovery and tool permissions. Long sessions on Windows and WSL2, including runs under heavy Ollama load, still need testing.'
  },
  {
    id:'3dof-robotic-arm',
    summary:'A Python solver turns target positions into joint angles and checks whether the arm can reach them.',
    name:'3-DOF arm solver', group:'Robotics', tools:'Python, Arduino, kinematics',
    lead:'I wanted to give an arm a point in space and work out which angles would put its tip there.',
    title:'Choosing a reachable path',
    story:'Inverse kinematics converts each target into joint angles. Forward kinematics provides a way to check the answer by taking the angles back to a point.',
    focus:'The planner adds waypoints between targets, checks joint limits and maps the resulting angles into commands for an Arduino over serial.',
    result:'I can check a target by feeding the calculated angles back into the model and measuring the gap between the two points. That catches mistakes in the maths. To measure physical accuracy, I still need to check the real link lengths, servo offsets and play in the joints.'
  },
  {
    id:'cv-object-sorter',
    summary:'OpenCV tracks coloured objects across a trigger zone to avoid counting the same item twice.',
    name:'Vision-based object sorter', group:'Vision', tools:'Python, OpenCV, Arduino',
    lead:'One object can appear in dozens of video frames. A sorter only needs to respond once.',
    title:'Counting a crossing',
    story:'I used HSV colour ranges to isolate objects, then filtered the contours. Instead of firing a command on every detection, the software tracks passage through a trigger zone.',
    focus:'A serial command connects that decision to a reference Arduino diverter. The trigger has to reset before the next item passes through.',
    result:'Synthetic images exercise the detection and trigger logic. Camera accuracy, conveyor timing and the success rate of the physical diverter remain open questions.'
  },
  {
    id:'custom-pcb-motor-driver',
    summary:'A preliminary KiCad board design uses a dual H-bridge to drive two motors.',
    name:'Dual motor driver PCB', group:'Electronics', tools:'KiCad, TI DRV8848, H-bridges',
    lead:'A preliminary board design for driving two motors from a TI DRV8848.',
    title:'Before the first board',
    story:'I put the dual H-bridge circuit, board layout and parts list together in KiCad. The project includes electrical calculations and preliminary manufacturing files.',
    focus:'The bring-up plan separates design checks from measurements that require an assembled board. The parts list links components back to the design.',
    result:'The available evidence covers calculations and automated checks. Native CAD review, fabrication, assembly and bench measurements are still ahead.'
  },
  {
    id:'robotic-character-interface',
    summary:'A digital twin lets me test movement requests before they reach a physical robot.',
    name:'Robotic character interface', group:'Robotics', tools:'Python, C++, digital twin',
    lead:'A character can ask to move. Something still has to decide what the robot can safely do.',
    title:'Turning a response into motion',
    story:'I split the path from a character response to a robot action into a behaviour plan, a motion check and a transport step. A digital twin accepts the commands.',
    focus:'Keeping the simulator separate from the firmware makes it possible to exercise the planning path and test the firmware independently.',
    result:'The software and digital twin have been tested. Servo measurements, calibration and a test with hardware in the loop are still pending.'
  },
  {
    id:'aurelia-chan',
    summary:'A browser-based character keeps its state between interactions with Python and SQLite.',
    repo:'Aurelia-Chan-Source', name:'Aurelia', group:'AI', tools:'Python, Flask, SQLite',
    lead:'An experimental character that can keep state between interactions in a browser.',
    title:'What persists between conversations?',
    story:'I used a Python runtime for planning and execution, a Flask interface for the browser and SQLite for persistent state.',
    focus:'The character’s presentation is separate from the code that decides what to do next. That keeps the interface independent of how actions are executed.',
    result:'The repository includes software and integration tests. The browser is where the character runs today. Physical movement would need a separate control interface and hardware tests.'
  },
  {
    id:'http-server-from-scratch',
    summary:'One HTTP parser supports blocking sockets, a thread pool and Linux epoll.',
    name:'HTTP server in C++', group:'Software', tools:'C++20, Linux, sockets, epoll',
    lead:'I built an HTTP/1.1 server from raw sockets to compare three ways of handling connections.',
    title:'One parser, three runtimes',
    story:'A shared state machine reads requests and serves static files. The same connection logic works with blocking calls, a bounded thread pool and Linux epoll.',
    focus:'Keeping the protocol code the same lets me change how connections are scheduled without changing how a request is parsed.',
    result:'A correct response to one complete request is only a starting point. A request can arrive in pieces, and several requests can share a connection. The project includes protocol tests and benchmark tools. Comparing the runtimes still requires the same workload on the same machine.'
  },
  {
    id:'line-following-robot',
    summary:'Five sensor readings feed a PID controller that adjusts left and right motor speeds.',
    name:'Line follower', group:'Robotics', tools:'Arduino, C++, PID control',
    lead:'Five sensor readings have to become two motor commands, even when the line disappears.',
    title:'Steering from a position estimate',
    story:'The controller normalises each channel and estimates where the line sits relative to the centre of the robot. A PID loop turns that error into a steering correction.',
    focus:'A motor mixer turns the correction into left and right drive commands. The firmware also has a recovery path for a lost line.',
    result:'Host tests and a repeatable simulation cover the control logic. The sensors and motors still need calibration on a physical track.'
  },
  {
    id:'jarvis',
    summary:'An early Windows assistant maps spoken keywords to desktop actions.',
    name:'JARVIS', group:'Software', tools:'Python, speech recognition, Windows',
    lead:'An early experiment in controlling a Windows desktop with spoken commands.',
    title:'A small vocabulary',
    story:'I started with explicit mappings between keywords and desktop actions. The small example assistant makes it easy to follow a spoken command through to the action it selects.',
    focus:'The repository keeps the example alongside earlier experiments with desktop control and notes about the wider project.',
    result:'The example handles a limited set of commands. It was a learning project in voice interaction.'
  }
];

export const notes = [
  {
    id:'reading-a-slam-trajectory',
    summary:'What 444 position samples tell me about one simulated robot journey.',
    name:'What does 2.33 cm of error mean?', links:[1],
    copy:[
      'On the plot from my Gazebo run, the orange and blue paths almost sit on top of each other. Zoom in and you can see small gaps, especially as the robot turns.',
      'The blue line shows where the simulator placed the robot. The orange line shows where the robot estimated it was. To compare the shapes of the two paths, I first need them in the same coordinate frame.',
      'Across 444 samples in 47.4 seconds, the root mean square distance between the aligned positions came to 2.33 cm. Larger misses count more heavily because each distance is squared before averaging.',
      'A single point can be further off than 2.33 cm. And that number only describes this run, with simulated sensors. I’d need a separate test to say anything about a physical robot.'
    ]
  },
  {
    id:'connecting-mechanical-and-code',
    summary:'Why two calculations can agree while the real arm still misses its target.',
    name:'Where does the arm think its tip is?', links:[3],
    copy:[
      'A useful check for an arm solver starts with a round trip. Pick a target, solve for the angles, then use those angles to calculate the position again. The two points should line up.',
      'There’s a catch. Both calculations use the same link lengths. If one link is five millimetres longer than the model says, both calculations can agree while the actual arm misses.',
      'That’s why the next check needs a ruler. Measure the links and servo zero points, then approach the same target from both directions. A difference between those two positions can reveal play in the joints.'
    ]
  },
  {
    id:'building-reliable-robots',
    summary:'How I check a movement request in software and what still needs a real servo.',
    name:'What can a digital twin tell me?', links:[6],
    copy:[
      'Suppose a character asks a robot to turn its head further than the joint can travel. I want to see what the planner does with that request before it reaches a motor.',
      'A digital twin lets me follow the request through the motion checks and inspect the command that comes out. I can repeat the same input after changing the planner.',
      'A simulated joint can only tell me about the limits I put into the model. To find out where a real servo binds under load, I still need a calibrated joint on the bench.'
    ]
  },
  {
    id:'one-object-one-command',
    summary:'How a trigger zone keeps a camera from counting the same part twice.',
    name:'One part, twelve frames, one command', links:[4],
    copy:[
      'Imagine a red part taking four tenths of a second to cross a camera’s view. At 30 frames per second, the sorter could see that same part a dozen times.',
      'Colour detection tells me that something red is in the picture. To decide when to send a sorting command, I also need to know where it is and whether it has already crossed the trigger zone.',
      'The first crossing triggers the command. As long as the part stays inside the zone, the following frames belong to the same passage. Once it clears the zone, the sorter can accept another part.',
      'Two parts touching each other are a harder case. If the camera sees one continuous shape, there may be no gap to reset the trigger. That’s a useful test to run with real conveyor footage.'
    ]
  },
  {
    id:'local-first-automation',
    summary:'Why repeating the last command can be risky, and how checkpoints help.',
    name:'When an assistant loses its place', links:[2,10],
    copy:[
      'With JARVIS, a spoken keyword mapped to a specific desktop action. If the assistant missed a command, I could say it again.',
      'Repeating the last instruction is a poor recovery strategy for a longer task. Imagine a tool has just written a file and the process stops before it can report success. Repeating that write might overwrite a good result.',
      'In Universal Brain, task progress lives outside the model. A checkpoint gives the runtime a place to resume, and a separate verification step can check what has already happened before another tool call.'
    ]
  }
];
