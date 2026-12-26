# Vivek Vala

Static portfolio for robotics and automation. Node 22 builds every URL as an HTML document. The build self-hosts Geist, IBM Plex Mono, Three.js and Rapier.

## Running locally

Run `npm ci` then `npm run dev` and open `http://localhost:5173`. Run `npm run build` after edits. The build verifies page counts, headings, anchor targets and local assets before Vercel serves `dist`.

## Updating the site

- Edit project and note text in `work.mjs`. The project list order is used for featured work, cross-links and diagrams. Keep titles, evidence and interactive examples aligned when reordering.
- Edit the templates in `build.mjs`, interactions in `public/interactions.js` and responsive styles in `public/printshop.css`.
- The unlisted `/studio` page can draft project copy and import or export this version’s JSON. It saves only in the current browser. Review changes before updating source. Earlier editor formats are separate.
- Contact opens an email draft. There is no form backend or email tracking.
- The hand is a conceptual illustration. The orange cover is illustrated from the original prototype photograph. The project page holds the actual photos and recording. The LiDAR rover and Universal Brain covers and approval artwork are conceptual illustrations, not simulation screenshots or records of a physical robot. The measured position plot comes from the [archived simulation](https://github.com/VivekVRobo/slam-robot-ros2/blob/main/evidence/reports/gazebo-2026-09-17-ec9ceb2e.md).
- The sorter and line-following examples use illustrative inputs. They are independent of hardware tests.

## Design study

The design uses a single illustrated opening, black type, orange highlights and a near-white paper background. The project index prioritises scanning. Case studies keep technical links in a side column on larger screens.

| Commercial reference | Detail studied |
| --- | --- |
| [Apple](https://www.apple.com/) | One focal image, short invitation and primary action |
| [DJI](https://www.dji.com/) | Product scale against the edges of the viewport |
| [Figure](https://www.figure.ai/) | Close-up mechanics and a direct path to footage |
| [Pacific Fusion](https://www.pacificfusion.com/) | Alignment between header and engineering imagery |
| [Figma](https://www.figma.com/) | Warm and cool artwork grouped into a single composition |
| [Linear](https://linear.app/) | Consistent left edge across navigation, heading and preview |
| [Framer](https://www.framer.com/) | Short distance from headline to explanation |
| [Nothing](https://nothing.tech/) | Technical typography contrasted with photographic detail |
| [Teenage Engineering](https://teenage.engineering/) | Fine line drawings, tightly arranged groups and physical forms |
| [Stripe](https://stripe.com/) | Content grid and a visual extending beyond it |
| [Polestar](https://www.polestar.com/nz/) | Quiet navigation over a single product story |
| [Sonos](https://www.sonos.com/) | Image sequencing and dominant type |

| Portfolio reference | Detail studied |
| --- | --- |
| [Brittany Chiang](https://brittanychiang.com/) | Persistent context alongside a scrolling work history |
| [Seán Halpin](https://www.seanhalpin.xyz/) | Name-led opening and individual colour treatments for projects |
| [Dennis Snellenberg](https://dennissnellenberg.com/) | Graphic scale of the name and simple navigation |
| [Josh W. Comeau](https://www.joshwcomeau.com/) | Personal illustration followed by readable writing |
| [Paco Coursey](https://paco.me/) | Compact project links and short personal introduction |

## Industrial robot simulator

The simulator at `/projects/pick-and-place` adapts the conveyor and stacking sequence from vivekv-site. It uses the [UR10e DH, mass and inertia tables](https://www.universal-robots.com/developer/hardware-and-motion/robot-motion-dh-parameters/). The simulation page links to reference data and explains the assumptions. This is a browser model with no robot control interface.

- `public/robot.mjs` uses standard DH frames, a downward tool and a continuous elbow-up solution. Renderer axes X, Y, Z map to base Y, Z, X. The dynamics use Newton–Euler recursion and point loads for the custom gripper and held cube. The reported shaft torque uses 101:1 gearing. Efficiency is adjustable. The tool mass includes both fingers.
- `public/cell.mjs` advances the planned motion and checks the torque, speed and angle envelope before committing a pose. Rapier simulates the two 160 g fingers on prismatic joints, workpieces, pallet and conveyor. A carried block stays in contact by friction.
- `public/clearance.mjs` tests oriented boxes across nine rigid assemblies for handling or seven with a process head at 240 Hz. A 15-axis separating-axis test covers adjacent bearings, all other distinct arm pairs and fixtures with a 1 mm buffer. Rapier solves pad contact with workpieces. The stop freezes the last accepted sample. This is discrete detection with no continuous collision guarantee, impact response for arm links or physical stopping-distance model.
- `public/calibrate.mjs` takes at least four rows of recorded flange X, Y, Z in mm and rotation vectors in radians at a fixed tip. It fits the flange-to-tip translation by least squares and validates on the last row. Sample data is synthetic. Values only affect this tab. Factory joint calibration, gripper compliance and servo losses require hardware data.
- `public/castings.mjs` builds custom industrial housings on a 240 mm pedestal. The published UR10e mass model is unchanged. The yellow exterior is illustrative. `public/assembly.mjs` supplies the same link transforms to rendering and collision checks. The build checks triangle containment, nominal separation and forced adjacent interference.
- `public/cell-view.mjs` draws the arm with Three.js and tracks individual bearings and jaws. `public/projection.mjs` rasterizes the same geometry with a depth buffer and simpler lighting when WebGL 2 is unavailable.
- `showcase.mjs` builds the UI and `public/showcase.mjs` loads the model near the viewport and handles the controls.
- `npm run build` includes `verify-cell.mjs`. Tests cover static torque against the gradient of gravitational potential, inertia symmetry, drive limits, collision probes, calibration, contact loss, free fall and three stable placements.

### Workpiece presets

The homepage and project view share a workpiece selector. The original project URL is stable. Use the optional query parameters below to open a specific part. The first profile in each row is the default. Changing fixtures resets the running cycle. A dry run executes motion with power off. Playback rate only changes how many 240 Hz updates run per frame.

| Fixture | Job | Part | Example |
| --- | --- | --- | --- |
| Blocks | Default | Three transfers | `/projects/pick-and-place` |
| Steel plates | `weld` | `straight`, `bias`, `twin` | `?job=weld&part=twin` |
| Circuit board | `solder` | `row`, `stagger`, `dual` | `?job=solder&part=dual` |
| Sheet metal | `laser` | `slot`, `round`, `window` | `?job=laser&part=round` |
| Flange | `seal` | `window`, `round`, `slot` | `?job=seal&part=slot` |

- `public/profiles.mjs` defines curves in local metres. Each preview, tool trajectory and 3D workpiece uses the same layout. The twin joint program lifts 35 mm with the arc off, crosses to the next joint and returns along the second seam. The length slider sets the length per seam.
- `public/jobs.mjs` plans vertical approach and retract, continuous straight and tangent-arc paths with smooth velocity ramps, or separate point contacts. Each fixed tool uses the same IK, Newton–Euler implementation and clearance checks as the parallel gripper. TCP and mass defaults are illustrative. Only the iron tip may touch a selected land, with no penetration allowed.
- `public/stations.mjs` and `public/castings.mjs` draw interchangeable tools, fixtures and process results. `public/job-panel.mjs` renders the active controls and readouts. Changing setup replaces the head at rest. There is no simulated tool magazine, controller output or equipment connection.
- MIG heat input uses [TWI's 0.8 efficiency](https://www.twi-global.com/technical-knowledge/faqs/faq-what-is-the-difference-between-heat-input-and-arc-energy). The width estimate assumes a semicircular deposit and constant wire volume per unit travel. There is no metallurgical or penetration model.
- An independent first-order thermal model per pad gates solder feed at the [SAC305 liquidus](https://www.aimsolder.com/products/sac305-lead-free-solder-alloy/). Heating, cooling and minimum feed time are illustrative. No wetting or electrical inspection is inferred.
- A laser slot closes after 144 mm plus two 38 mm radius semicircles. The model compares line energy at 20% assumed coupling with a 0.16 mm kerf and 9.7 J/mm³ (within the steel range in [Table 30.2](https://web.cecs.pdx.edu/~wernc/ME240F20/files/ME240%20Lecture%207%208ed.pdf#page=26)). The insert falls under gravity into the tray only if the estimate is met around the entire loop. The rendered trace is enlarged. No piercing, gas flow, diffusion or optics are solved.

- The flange uses [proportional flow](https://emanuals.nordson.com/automotive/zfiles/1062961.pdf#page=5) through speed changes. With travel in mm/s and pump flow in mL/min, area in mm² is 1000 × flow ÷ (60 × travel speed). With a semicircular section, width is √(8 × area ÷ π). Volume is area × traced length ÷ 1000 in mL. The width tolerance of ±0.25 mm is illustrative. No valve lag, viscosity, curing, compression or leak testing is modelled.

All process settings are for illustration. Real machine operation requires independent validation and safeguarding.
