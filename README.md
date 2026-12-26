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

## Pick and place

The simulator at `/projects/pick-and-place` adapts the conveyor and stacking sequence from vivekv-site. It uses the [UR10e DH, mass and inertia tables](https://www.universal-robots.com/developer/hardware-and-motion/robot-motion-dh-parameters/). The simulation page links to reference data and explains the assumptions. This is a browser model with no robot control interface.

- `public/robot.mjs` uses standard DH frames, a downward tool and a continuous elbow-up solution. Renderer axes X, Y, Z map to base Y, Z, X. The dynamics use Newton–Euler recursion and point loads for the custom gripper and held cube. The reported shaft torque uses 101:1 gearing. Efficiency is adjustable. The tool mass includes both fingers.
- `public/cell.mjs` advances the planned motion and checks the torque, speed and angle envelope before committing a pose. Rapier simulates the two 160 g fingers on prismatic joints, workpieces, pallet and conveyor. A carried block stays in contact by friction.
- `public/clearance.mjs` tests ten oriented boxes across nine rigid assemblies at 240 Hz. A 15-axis separating-axis test covers adjacent bearings, all other distinct arm pairs and fixtures with a 1 mm buffer. Rapier solves pad contact with workpieces. The stop freezes the last accepted sample. This is discrete detection with no continuous collision guarantee, impact response for arm links or physical stopping-distance model.
- `public/calibrate.mjs` takes at least four rows of recorded flange X, Y, Z in mm and rotation vectors in radians at a fixed tip. It fits the flange-to-tip translation by least squares and validates on the last row. Sample data is synthetic. Values only affect this tab. Factory joint calibration, gripper compliance and servo losses require hardware data.
- `public/castings.mjs` builds custom industrial housings on a 240 mm pedestal. The published UR10e mass model is unchanged. The yellow exterior is illustrative. `public/assembly.mjs` supplies the same link transforms to rendering and collision checks. The build checks triangle containment, nominal separation and forced adjacent interference.
- `public/cell-view.mjs` draws the arm with Three.js and tracks individual bearings and jaws. `public/projection.mjs` rasterizes the same geometry with a depth buffer and simpler lighting when WebGL 2 is unavailable.
- `showcase.mjs` builds the UI and `public/showcase.mjs` loads the model near the viewport and handles the controls.
- `npm run build` includes `verify-cell.mjs`. Tests cover static torque against the gradient of gravitational potential, inertia symmetry, drive limits, collision probes, calibration, contact loss, free fall and three stable placements.
