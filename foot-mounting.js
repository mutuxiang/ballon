// Measured on the installed pedals, 2026-11-22, in front/back/left/right order.
// Left raw: -X, +X, +Y, -Y. Right raw: -X, +X, -Y, +Y.
export function mapMountedAxes(side,x,y){
  return {x:side==='left'?-y:y,y:x};
}
