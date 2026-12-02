// Test the rendered alpha, including theme props, rather than the transparent
// canvas/window rectangle. Coordinates arrive in CSS pixels from Electron.
export function mountPetHitTest(renderer,desktop){
  let point=null;
  const pixel=new Uint8Array(4);
  desktop.onAction(({type,value})=>{if(type==='cursor')point=value;});
  return ()=>{
    if(!point)return;
    // Read immediately after the final composite, before the browser clears
    // the drawing buffer. This includes the silhouette outline as displayed.
    const gl=renderer.getContext(),width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
    const x=Math.floor(point.x*width/innerWidth);
    const y=height-1-Math.floor(point.y*height/innerHeight);
    point=null;
    let hit=false;
    if(x>=0&&y>=0&&x<width&&y<height){
      gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      hit=pixel[3]>16;
    }
    const element=typeof document==='undefined'?null:document.elementFromPoint(x*innerWidth/width,(height-1-y)*innerHeight/height);
    desktop.hitTest(hit||Boolean(element?.closest('[data-pet-ui]')));
  };
}
