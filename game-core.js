import {HAZARDS} from './game-art.js';
export const AIR_CAPACITY=200;
export const BARRAGE_STEPS=20,BARRAGE_WARNING=2,BARRAGE_DURATION=14,BARRAGE_INTERVAL=26,HIT_WINDOW=.65,PERFECT_WINDOW=.15;
export const ACTIONS=['up','right','down','left','rotate'];
export const ACTION_LABELS={up:'↑',down:'↓',left:'←',right:'→',rotate:'↻'};
export function defenseAnchor(body){return {x:body.reduce((s,p)=>s+p.x,0)/body.length,y:body.reduce((s,p)=>s+p.y,0)/body.length};}
export class WorkGame {
  constructor(random=Math.random){this.random=random;this.halfWidth=600;this.practiceMode=true;this.reset();}
  reset(){
    this.time=0;this.score=0;this.wave=1;this.air=AIR_CAPACITY;this.invulnerable=0;this.combo=0;this.bestCombo=0;this.hits=0;
    this.charge=0;this.lastChargeSide=null;this.lastBeat=-10;this.lastAction=-10;
    this.barrage=null;this.nextBarrageAt=18;
    this.spawnIn=.35;this.attackIndex=0;this.items=[];this.events=[];this.over=false;this.burst=0;
    this.anchor={x:0,y:520};this.anchorInitialized=false;this.feet={left:false,right:false};
    this.sticks={left:{x:0,y:0,enabled:true},right:{x:0,y:0,enabled:false}};
  }
  get maxAir(){return AIR_CAPACITY;}
  get airPercent(){return this.air*100/this.maxAir;}
  get barrageState(){return !this.barrage?'idle':this.time<this.barrage.rushAt?'warning':'active';}
  get barrageRemaining(){return this.barrage?Math.max(0,this.barrage.endsAt-this.time):0;}
  get ringRadius(){return Math.min(210,Math.max(100,this.halfWidth-24));}
  get beat(){return this.routine?.beat||Math.max(.9,1.25-(this.wave-1)*.015);}
  get hitWindow(){return this.routine?.hitWindow||HIT_WINDOW;}
  get nextNote(){return this.items.filter(o=>!o.safe&&!o.failed&&!o.barrage).sort((a,b)=>a.hitAt-b.hitAt)[0];}
  setViewport(width){if(Number.isFinite(width))this.halfWidth=Math.max(120,width);}
  initializeAnchor(body){
    if(!this.anchorInitialized&&body?.length){this.anchor=defenseAnchor(body);this.anchorInitialized=true;}
  }
  setRoutine(routine=null){this.routine=routine;}
  spawnAttack(barrage=false){
    const phrase=['up','right','down','left','rotate','left','up','right','down','rotate'];
    const planned=!barrage&&this.routine?.notes[this.attackIndex];
    if(!barrage&&this.routine&&!planned)return;
    const action=planned?.action||phrase[this.attackIndex%phrase.length],side=planned?.side||(this.attackIndex%2?'right':'left');
    // Match the approach side to the required foot.
    const edge=side==='left'?3:1;
    let x=edge===1?this.halfWidth+55:-this.halfWidth-55;
    const spread=barrage?440:200;let y=this.anchor.y-spread/2+this.random()*spread;
    if(Number.isFinite(planned?.approachAngle)){
      const ax=Math.cos(planned.approachAngle),ay=Math.sin(planned.approachAngle);
      const horizontal=(this.halfWidth+75-(ax>0?this.anchor.x:-this.anchor.x))/Math.max(.001,Math.abs(ax));
      const vertical=(ay>0?875-this.anchor.y:this.anchor.y+75)/Math.max(.001,Math.abs(ay));
      const radius=Math.min(horizontal,vertical);x=this.anchor.x+ax*radius;y=this.anchor.y+ay*radius;
    }
    const dx=x-this.anchor.x,dy=y-this.anchor.y,distance=Math.hypot(dx,dy)||1;
    const lead=3.6,speed=Math.max(40,(distance-this.ringRadius)/lead);
    this.items.push({x,y,dx:dx/distance,dy:dy/distance,distance,barrage,speed,hitAt:planned?.hitAt??this.time+lead,action,edge,kind:(barrage?this.items.length:this.attackIndex)%HAZARDS.length,
      side,group:planned?.group,round:planned?.round,r:18,angle:Math.atan2(-dy,-dx)-Math.PI/2,spin:0,vx:0,vy:0,safe:false,failed:false,age:0});
    if(barrage){
      // A full ring of mixed hazards surrounds the player without changing course progress.
      const slot=this.items.length-1;
      const angle=-Math.PI/2+(slot+.5)*Math.PI*2/24;
      const item=this.items.at(-1);
      item.dx=Math.cos(angle);item.dy=Math.sin(angle);
      item.barrageRadius=this.ringRadius+90+(slot%3)*85;
      item.distance=item.barrageRadius+440;
      item.x=this.anchor.x+item.dx*item.distance;item.y=this.anchor.y+item.dy*item.distance;
      item.angle=Math.atan2(-item.dy,-item.dx)-Math.PI/2;
    }
    if(!barrage||!this.routine)this.attackIndex++;
    // Rotation gets a whole extra beat before and after it.
    const nextAction=this.routine?this.routine.notes[this.attackIndex]?.action:phrase[this.attackIndex%phrase.length];
    this.spawnIn=this.beat*((action==='rotate'||nextAction==='rotate')?2:1);
  }
  perform(action,side='left'){
    if(this.over||this.barrage||!ACTIONS.includes(action)||!['left','right'].includes(side))return false;
    this.lastAction=this.time;this.events.push({type:'action',action,side});
    const note=this.nextNote;
    if(!note)return false;
    const offset=this.time-note.hitAt;
    if(Math.abs(offset)>this.hitWindow){this.events.push({type:'judge',text:offset<0?'早了一点':'晚了一点',quality:'early'});return false;}
    // Sensor direction can cross another axis before reaching the intended one.
    // Leave the target open for a correct action until its deadline.
    if(note.action!==action||note.side!==side){this.events.push({type:'judge',text:'换个动作',quality:'early'});return false;}
    const perfect=Math.abs(offset)<=PERFECT_WINDOW;
    this.hits++;this.combo++;this.bestCombo=Math.max(this.bestCombo,this.combo);this.air=Math.min(this.maxAir,this.air+8);
    this.deflect(note,{x:note.dx,y:note.dy},false,perfect?20:10);
    this.events.push({type:'judge',text:perfect?'PERFECT':'GOOD',quality:perfect?'perfect':'good'});
    if(this.routine?.hitGoal&&this.hits>=this.routine.hitGoal){this.items=[];this.over=true;this.release();this.events.push({type:'complete'});}
    return true;
  }
  setStick(side,x,y,enabled=true){
    if(!this.sticks[side]||!Number.isFinite(x)||!Number.isFinite(y))return;
    const len=Math.max(1,Math.hypot(x,y));this.sticks[side]={x:x/len,y:y/len,enabled:Boolean(enabled)};
  }
  set(side,down){
    if(!(side in this.feet)||this.over||this.feet[side]===down)return;
    this.feet[side]=down;if(!down)return;
    this.events.push({type:'step',side});
    if(this.barrageState==='active'&&this.time<this.barrage.endsAt&&side!==this.lastChargeSide&&this.time-this.lastBeat>=.09){
      this.lastBeat=this.time;this.lastChargeSide=side;this.charge++;
      if(this.charge>=BARRAGE_STEPS)this.finishBarrage(true);
    }
  }
  startBarrage(){
    if(this.barrage||this.over)return;
    this.items=[];this.charge=0;this.lastChargeSide=null;this.lastBeat=-10;this.release();
    this.barrage={rushAt:this.time+BARRAGE_WARNING,endsAt:this.time+BARRAGE_WARNING+BARRAGE_DURATION};
    for(let i=0;i<24;i++)this.spawnAttack(true);
    this.events.push({type:'barrage-warning'});
  }
  finishBarrage(success){
    if(!this.barrage)return;
    if(success){
      this.burst=1;this.air=Math.min(this.maxAir,this.air+40);this.invulnerable=1;
      for(const o of this.items)this.deflect(o,{x:o.dx,y:o.dy},true);
      this.events.push({type:'burst'});
    }else{
      this.air=Math.max(0,this.air-20);this.combo=0;this.invulnerable=.6;
      this.events.push({type:'leak',x:this.anchor.x,y:this.anchor.y},{type:'barrage-miss'});
      if(this.air<=0&&!this.practiceMode){this.over=true;this.events.push({type:'pop'});}
    }
    this.items=[];this.barrage=null;this.charge=0;this.lastChargeSide=null;this.release();
    this.nextBarrageAt=this.time+BARRAGE_INTERVAL;this.spawnIn=1.5;
    // Music mode keeps the original barrage; resume remaining attacks on the
    // same musical grid after the variable-length alternating-key section.
    if(this.routine?.bpm){const remaining=this.routine.notes.slice(this.attackIndex);if(remaining.length){const first=Math.ceil((this.time+1.5+3.6)/this.beat)*this.beat,shift=first-remaining[0].hitAt;for(const note of remaining)note.hitAt+=shift;}}
  }
  release(){this.feet.left=this.feet.right=false;}
  deflect(o,direction,burst=false,points=10){
    if(o.safe)return;o.safe=true;o.removed=true;this.score+=points;
    this.events.push({type:'hit',x:o.x,y:o.y});
  }
  update(dt,body){
    if(this.over)return;dt=Math.max(0,Math.min(dt,.035));this.time+=dt;this.initializeAnchor(body);
    this.invulnerable=Math.max(0,this.invulnerable-dt);this.wave=1+Math.floor(this.time/20);this.burst=Math.max(0,this.burst-dt*1.5);
    if(!this.routine?.disableBarrage&&!this.barrage&&this.time>=this.nextBarrageAt&&(!this.routine||this.attackIndex<this.routine.notes.length))this.startBarrage();
    if(this.barrage){
      if(this.time>=this.barrage.endsAt)this.finishBarrage(false);
      else if(this.time-this.lastBeat>1.5){this.charge=Math.max(0,this.charge-dt*1.4);if(this.charge===0)this.lastChargeSide=null;}
    }else{this.spawnIn-=dt;if(this.spawnIn<=0)this.spawnAttack();}
    for(const o of this.items){
      o.age+=dt;
      if(o.safe){o.x+=o.vx*dt;o.y+=o.vy*dt;o.angle+=o.spin*dt;continue;}
      if(o.barrage){
        const progress=Math.max(0,Math.min(1,(this.time-this.barrage.rushAt)/BARRAGE_DURATION));
        const radius=o.distance*(1-progress)+o.barrageRadius*progress;
        o.x=this.anchor.x+o.dx*radius;o.y=this.anchor.y+o.dy*radius;continue;
      }
      // Center of the object reaches the drawn ring exactly at hitAt.
      const radius=Math.max(0,this.ringRadius+(o.hitAt-this.time)*o.speed);
      o.x=this.anchor.x+o.dx*radius;o.y=this.anchor.y+o.dy*radius;
      if(!o.failed&&this.time>o.hitAt+this.hitWindow){o.failed=true;this.combo=0;this.events.push({type:'judge',text:'MISS',quality:'miss'},{type:'miss',x:o.x,y:o.y});}
      if(o.failed&&this.time>o.hitAt+this.hitWindow+.25){
        o.safe=true;o.removed=true;
        if(this.invulnerable<=0){this.air=Math.max(0,this.air-10);this.invulnerable=.6;this.events.push({type:'leak',x:o.x,y:o.y});
          if(this.air<=0&&!this.practiceMode){this.over=true;this.release();this.events.push({type:'pop'});break;}}
      }
    }
    this.items=this.items.filter(o=>!o.removed&&(o.barrage||o.age<14)&&(o.barrage||(o.y<1100&&o.y>-450&&Math.abs(o.x)<this.halfWidth+450)));
    if(this.routine&&this.attackIndex>=this.routine.notes.length&&!this.barrage&&!this.items.length){this.over=true;this.release();this.events.push({type:'complete'});}
  }
}
