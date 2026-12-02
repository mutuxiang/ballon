// Fix the root to the center of the upright rest pose. Animation never moves it.
export function centerPlayCharacter(character,camera,simulation,{width,height,scale},anchor){
 camera.updateMatrixWorld(true);
 character.position.x=(camera.left+camera.right)/2+anchor.x*scale*(camera.right-camera.left)/width;
 character.position.y=camera.top-anchor.y*scale*(camera.top-camera.bottom)/height-3.09;
 character.updateMatrixWorld(true);
}
export function stabilizePlayPose(simulation){
 let changed=false;
 simulation.nodes.forEach((n,i)=>{const limit=.72*(i/24);for(const point of [n.p,n.old]){const x=Math.max(-limit,Math.min(limit,point.x));if(x!==point.x){point.x=x;changed=true;}}});
 if(changed)simulation.deform();
}
export function resetPlayPose(character,simulation){
 character.position.set(0,0,0);character.rotation.set(0,0,0);character.userData.exerciseTurn=0;
 simulation.time=0;simulation.acc=0;simulation.wind.set(0,0,0);simulation.dodgeMotion=null;simulation.setState('high');
 simulation.nodes.forEach((n,i)=>{n.p.set(0,.64+i*4.9/24,0);n.old.copy(n.p);n.pressure=1;});
 for(const arm of simulation.arms)arm.nodes.forEach((n,i)=>{n.p.set(arm.sign*(.5+i*1.04/6),3.677,0);n.old.copy(n.p);n.pressure=1;});
 simulation.update(0);
}
