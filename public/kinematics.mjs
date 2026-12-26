// Side view of the default ArmGeometry in VivekVRobo/3dof-robotic-arm.
// Yaw stays at zero. These are geometric poses, never servo commands.
export const L=100, H=30
export function solve(x,z) {
  const y=z-H, r=Math.hypot(x,y)
  if (!Number.isFinite(r) || r>2*L || x<=0) return null
  const elbow=-2*Math.acos(r/(2*L))
  const shoulder=Math.atan2(y,x)-elbow/2
  return {shoulder,elbow,joint:[L*Math.cos(shoulder),H+L*Math.sin(shoulder)]}
}
export function limit(x,z){
  x=Math.round(Math.max(20,Math.min(200,x)))
  z=Math.round(Math.max(10,Math.min(225,z)))
  const scale=Math.min(1,200/Math.hypot(x,z-H))
  return [Math.max(20,Math.floor(x*scale)),H+Math.trunc((z-H)*scale)]
}
