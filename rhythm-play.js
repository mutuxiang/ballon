import * as THREE from 'three';
import {createDancer} from './model.mjs';
import {AirPhysics} from './physics.js';
import {applyToon} from './toon.js';
import {SilhouetteEffect} from './silhouette.js';
import {createSkins} from './skins.js';
import {createClothing} from './clothing.js';
import {createSkinGradient} from './skin-gradient.js';
import {WorkGame,ACTION_LABELS} from './game-core.js';
import {applyExerciseMove,updateExerciseTurn} from './game-motion.js';
import {loadAtlas,hazardRotation} from './game-art.js';
import {rhythmRoutine,KEY_MOVES,keyFor} from './rhythm-routine.js';
import {placeCoach} from './coach-position.js';
import {centerPlayCharacter,resetPlayPose,stabilizePlayPose} from './play-stage.js';
import './game.css';
import './rhythm-play.css';
import {createPoseBackdrop} from './pose-backdrop.js';
import {drawStarBurst,createGuguVoice} from './game-feedback.js';
import {createGameExpressions} from './game-expression.js';
const $=s=>document.querySelector(s==='#start'?'#coach-action':s),api=window.petPlay;
const poseBackdrop=createPoseBackdrop($('#pose-layer')),voice=createGuguVoice(),expressions=createGameExpressions();addEventListener('pointerdown',voice.unlock,{capture:true});addEventListener('keydown',voice.unlock,{capture:true});
const game=new WorkGame(),scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;$('#world').append(renderer.domElement);
const camera=new THREE.OrthographicCamera(-10,10,10,-3,.1,100);camera.position.set(0,0,20);
const character=createDancer({rest:true,separateFace:true}).group;applyToon(character);scene.add(character);
const skins=createSkins(character),clothing=createClothing(character,{onPaletteChange:p=>skins.setPalette(p)});clothing.select('plain');skins.select('chill');
const gradient=createSkinGradient(character,skins);gradient.setEnabled(true);
const simulation=new AirPhysics(character,{seed:4721,depthMotion:.65});simulation.setState('high');
const effect=new SilhouetteEffect(renderer,character),atlas=loadAtlas('./work-symbols-hatched.png',3,2);
const canvas=$('#effects'),ctx=canvas.getContext('2d'),held=new Set();
let phase='ready',width=0,height=0,scale=1,last=0,audio=null,gain=null,source=null,startedAt=0,loading=false,flash=0,hitFlash=0,hurtFlash=0,particles=[],leakParticles=[],hurtVoicePlayed=false;
function resize(){width=innerWidth;height=innerHeight;scale=height/800;renderer.setSize(width,height);const vh=Math.max(13,10/(width/height));camera.left=-vh*width/height/2;camera.right=-camera.left;camera.top=3.75+vh/2;camera.bottom=3.75-vh/2;camera.updateProjectionMatrix();canvas.width=width*devicePixelRatio;canvas.height=height*devicePixelRatio;canvas.style.width=width+'px';canvas.style.height=height+'px';game.setViewport(width/scale/2);poseBackdrop.resize(width,height)}
addEventListener('resize',resize);resize();
function centerStage(){game.anchor={x:0,y:450};game.anchorInitialized=true;centerPlayCharacter(character,camera,simulation,{width,height,scale},game.anchor)}
function body(){return simulation.nodes.filter((_,i)=>i%3===0).map(n=>{const p=character.localToWorld(n.p.clone()).project(camera);return {x:p.x*width/2/scale,y:(1-p.y)*400}})}
function showProgress(p){if(!p)return;const next=p.tiers.find(t=>!t.achieved);const names={fishing:'摸鱼',breathe:'顺气',fresh:'散班味',tea:'续命',wind:'放风'};$('#unlock').textContent=next?`累计命中 ${p.hits} 次 · 再命中 ${Math.max(0,next.target-p.hits)} 次解锁「${names[next.id]}」`:'全部皮肤已解锁，继续一起玩！'}
api?.progress().then(showProgress).catch(e=>$('#unlock').textContent=e.message);
async function start(){if(loading)return;loading=true;$('#start').disabled=true;$('#load-error').textContent='';try{
 if(phase==='paused'){await audio.resume();phase='playing';$('#coach').hidden=true;$('#pause').textContent='暂停';return}
 if(!audio){audio=new AudioContext();gain=audio.createGain();gain.connect(audio.destination)}await audio.resume();gain.gain.value=.4;
 const response=await fetch(`./music/${$('#track').value}.wav`);if(!response.ok)throw Error('音乐文件加载失败，请重新打开游玩模式。');const buffer=await audio.decodeAudioData(await response.arrayBuffer());
 await api?.begin();source?.stop();source=audio.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);
 expressions.reset();hitFlash=0;hurtFlash=0;game.setRoutine(rhythmRoutine());game.reset();game.spawnIn=0;resetPlayPose(character,simulation);centerStage();particles=[];leakParticles=[];startedAt=audio.currentTime+.2;source.start(startedAt);phase='playing';document.activeElement?.blur();$('#track').disabled=true;$('#coach').hidden=true;$('#pause').disabled=false;$('#pause').textContent='暂停';held.clear();
 }catch(e){$('#load-error').textContent=e.message;$('#coach').hidden=false}finally{loading=false;$('#start').disabled=false}}
async function pause(){if(phase!=='playing')return;$('.pedal-guide').open=false;phase='paused';held.clear();await audio.suspend();$('#coach-title').textContent='先喘口气。';$('#coach-copy').textContent='音乐和节拍已暂停，准备好了再继续。';$('#start').textContent='继续游玩';$('#coach').hidden=false;$('#pause').textContent='继续'}
$('#start').onclick=start;$('#pause').onclick=()=>phase==='playing'?pause():start();$('#close').onclick=()=>api?.close();
addEventListener('blur',()=>{if(phase==='playing')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='playing')pause()});
addEventListener('keydown',e=>{if(e.target.matches('input,select'))return;if(e.code==='Escape'){e.preventDefault();if(phase==='playing')pause();else api?.close();return}if(e.code==='Space'){e.preventDefault();if(!e.repeat)(phase==='playing'?pause():start());return}const move=KEY_MOVES[e.code];if(!move||phase!=='playing')return;e.preventDefault();if(e.repeat||held.has(e.code))return;held.add(e.code);game.perform(...move)});
addEventListener('keyup',e=>held.delete(e.code));
async function finish(){phase='over';$('.pedal-guide').open=false;source?.stop();source=null;const p=await api?.complete();showProgress(p);$('#coach-title').textContent='今天的班味，散了一点。';$('#coach-copy').textContent=`本轮击退 ${game.hits} / 15 个，最高 ${game.bestCombo} 连击。皮肤进度已保存。`;$('#start').textContent='再玩一局';$('#track').disabled=false;$('#coach').hidden=false;$('#pause').disabled=true}
function events(){for(const e of game.events.splice(0)){
 if(e.type==='action')applyExerciseMove(simulation,character,e.action,e.side);
 if(e.type==='judge'){$('#judgment').textContent=e.text;flash=.7}
 if(e.type==='hit'){hitFlash=.8;particles.push({x:e.x,y:e.y,age:0});api?.hit().then(showProgress).catch(e=>$('#unlock').textContent=e.message)}
 if(e.type==='leak'){hurtFlash=1.2;hurtVoicePlayed=voice.hurt();for(let i=0;i<18;i++){const a=Math.random()*Math.PI*2;leakParticles.push({x:e.x,y:e.y,vx:Math.cos(a)*(40+Math.random()*150),vy:Math.sin(a)*120,life:.7})}}
 if(e.type==='complete')finish().catch(e=>{$('#load-error').textContent=e.message;$('#coach').hidden=false});
 }}
function draw(){const dpr=devicePixelRatio;ctx.setTransform(dpr*scale,0,0,dpr*scale,width*dpr/2,0);ctx.clearRect(-width/scale/2,0,width/scale,800);const a=game.anchor,r=game.ringRadius;
 if(phase==='ready')return;ctx.strokeStyle='#a18b6166';ctx.lineWidth=2;ctx.beginPath();ctx.arc(a.x,a.y,r,0,Math.PI*2);ctx.stroke();
 const note=game.nextNote;if(note){const a0=Math.atan2(note.dy,note.dx),active=Math.abs(game.time-note.hitAt)<=game.hitWindow;ctx.strokeStyle=active?'#e8c78955':'#b6a08a22';ctx.lineWidth=2*note.speed*game.hitWindow;ctx.beginPath();ctx.arc(a.x,a.y,r,a0-.22,a0+.22);ctx.stroke();ctx.strokeStyle=active?'#b48a4e':'#b6a08a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(a.x,a.y,r,a0-.22,a0+.22);ctx.stroke();}
 for(const o of game.items){
  if(o.removed)continue;
  ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.angle);ctx.globalAlpha=o.safe?.65:1;
  if(!o.safe){ctx.strokeStyle='#8f7d6865';ctx.lineWidth=1;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*9,-60);ctx.lineTo(i*9,-45);ctx.stroke()}}
  ctx.rotate(hazardRotation(o.kind,o.dx,o.dy)-o.angle);
  if(!atlas.draw(ctx,o.kind,0,0,68)){ctx.fillStyle='#fffaf0';ctx.strokeStyle='#332d28';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-32);ctx.lineTo(12,-12);ctx.lineTo(32,0);ctx.lineTo(12,12);ctx.lineTo(0,32);ctx.lineTo(-12,12);ctx.lineTo(-32,0);ctx.lineTo(-12,-12);ctx.closePath();ctx.fill();ctx.stroke()}
  ctx.restore();
  if(!o.safe){const cue=o.side==='left'?{paper:'#e2edf5',ink:'#426b91'}:{paper:'#ffead5',ink:'#a35b2c'};
   ctx.save();ctx.globalAlpha=o.failed?.5:1;ctx.fillStyle=cue.paper;ctx.strokeStyle=cue.ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(o.x,o.y-47,18,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle=cue.ink;ctx.textAlign='center';ctx.font='bold 23px sans-serif';ctx.fillText(ACTION_LABELS[o.action],o.x,o.y-39);ctx.font='10px sans-serif';ctx.fillText((o.side==='left'?'左侧':'右侧')+' · '+keyFor(o),o.x,o.y-71);ctx.restore();
  }
 }
 for(const p of particles)drawStarBurst(ctx,p);
 for(const p of leakParticles){ctx.globalAlpha=Math.max(0,p.life/.7);ctx.strokeStyle='#b49a80';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);ctx.stroke()}ctx.globalAlpha=1;
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000||0,.035);last=now;
 if(phase!=='paused'){simulation.target=phase==='playing'?.38+game.airPercent*.0062:1;simulation.update(dt);stabilizePlayPose(simulation);updateExerciseTurn(character,dt);gradient.update(simulation);particles.forEach(p=>p.age+=dt);particles=particles.filter(p=>p.age<.9);for(const p of leakParticles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}leakParticles=leakParticles.filter(p=>p.life>0);flash=Math.max(0,flash-dt);hitFlash=Math.max(0,hitFlash-dt);hurtFlash=Math.max(0,hurtFlash-dt);skins.select(expressions.update(dt,{over:phase==='over',burst:0,hurt:hurtFlash,charge:0,hit:hitFlash,air:game.airPercent,threat:false,motionSkin:'chill'}))}
 centerStage();
 if(phase==='playing'){const elapsed=Math.max(0,audio.currentTime-startedAt);const points=body();while(game.time+.00001<elapsed&&!game.over){game.update(Math.min(.025,elapsed-game.time),points)}events();const n=game.nextNote;$('#next').textContent=n?`已击退 ${game.hits}/15 · 下一拍：${n.side==='left'?'左侧':'右侧'} ${keyFor(n)} ${ACTION_LABELS[n.action]}`:'准备下一拍…';$('#score').textContent=String(game.score).padStart(4,'0');$('#best').textContent=game.hits+' / 15';$('#wave').textContent=String(1+Math.floor(game.hits/10)).padStart(2,'0');$('#air').value=game.air;$('#air-label').textContent=Math.ceil(game.airPercent)+'%'}
 const coach=$('#coach');if(!coach.hidden){const head=character.localToWorld(simulation.nodes[24].p.clone()).project(camera),foot=character.localToWorld(simulation.nodes[0].p.clone()).project(camera),points=body().map(p=>width/2+p.x*scale);const placement=placeCoach({x:(head.x+1)*width/2,y:(1-head.y)*height/2},{width,height},{width:coach.offsetWidth,height:coach.offsetHeight},$('.scoreboard').getBoundingClientRect(),{left:Math.min(...points)-40,right:Math.max(...points)+40,centerX:(foot.x+1)*width/2});coach.dataset.placement=placement.side;coach.style.left=Math.round(placement.left)+'px';coach.style.top=Math.round(placement.top)+'px';coach.style.setProperty('--coach-tail',Math.round(placement.tail)+'px');}
 $('#game').dataset.phase=phase;$('#judgment').style.left=(width/2+game.anchor.x*scale)+'px';$('#judgment').style.top=((game.anchor.y-game.ringRadius-38)*scale)+'px';$('#judgment').style.opacity=String(Math.min(1,flash*3));character.visible=game.invulnerable<=0||Math.floor(now/100)%2===0||phase!=='playing';effect.render(scene,camera);draw();
}
window.rhythmPet={game,simulation,start,pause,get phase(){return phase},get feedback(){return {hurt:hurtFlash,voicePlayed:hurtVoicePlayed,damageParticles:leakParticles.length,visible:character.visible,expression:skins.active}},get alignment(){const points=body();return {root:{x:character.position.x,y:character.position.y,z:character.position.z},body:{x:points.reduce((n,p)=>n+p.x,0)/points.length,y:points.reduce((n,p)=>n+p.y,0)/points.length},ring:{...game.anchor}}}};requestAnimationFrame(frame);

