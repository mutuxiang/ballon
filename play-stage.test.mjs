import {test} from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {centerPlayCharacter,stabilizePlayPose} from './play-stage.js';
test('rest pose centers on the ring while bending never translates its root',()=>{
 const character=new THREE.Group(),camera=new THREE.OrthographicCamera(-10,10,10.25,-2.75,.1,100);camera.position.z=20;
 const simulation={nodes:Array.from({length:25},(_,i)=>({p:new THREE.Vector3(0,.64+i*4.9/24,0)}))};const anchor={x:0,y:450};
 for(const [width,height] of [[1180,784],[800,600],[1450,900]]){
  const scale=height/800;camera.left=-6.5*width/height;camera.right=-camera.left;camera.updateProjectionMatrix();
  simulation.nodes.forEach((n,i)=>n.p.set(0,.64+i*4.9/24,0));centerPlayCharacter(character,camera,simulation,{width,height,scale},anchor);const root=character.position.clone();
  const p=simulation.nodes.filter((_,i)=>i%3===0).map(n=>character.localToWorld(n.p.clone()).project(camera));
  assert.ok(Math.abs(p.reduce((s,n)=>s+n.x,0)/p.length)<1e-6);assert.ok(Math.abs((1-p.reduce((s,n)=>s+n.y,0)/p.length)*height/2/scale-anchor.y)<1e-6);
  simulation.nodes.forEach((n,i)=>n.p.x=Math.sin(i/8)*2);centerPlayCharacter(character,camera,simulation,{width,height,scale},anchor);assert.deepEqual(character.position,root);
 }
});
test('local sway stays bounded without moving the base',()=>{let deformed=0;const simulation={nodes:Array.from({length:25},(_,i)=>({p:new THREE.Vector3(i/10,1,0),old:new THREE.Vector3(-i/10,1,0)})),deform(){deformed++}};stabilizePlayPose(simulation);assert.equal(deformed,1);assert.equal(simulation.nodes[0].p.x,0);assert.ok(simulation.nodes.every(n=>Math.abs(n.p.x)<=.72&&Math.abs(n.old.x)<=.72));});
