import test from 'node:test';
import assert from 'node:assert/strict';
import {Detector,FootInput,keys} from './fitness/motion.js';
import {Game,courses,difficulty,moves} from './fitness/course.js';
import {fitnessFoot,createFitnessSensor} from './fitness/input.js';
import {createFitnessRoutine} from './fitness/routine.js';
import {WorkGame} from './game-core.js';

test('fitness starts at the same distant screen edges and uses the same 3.6 second approach',()=>{
  const rhythm=new WorkGame(()=>.5),fitness=new WorkGame(()=>.5);fitness.setRoutine(createFitnessRoutine(0,0));
  for(let i=0;i<4;i++){
    rhythm.spawnAttack();fitness.spawnAttack();const a=rhythm.items.at(-1),b=fitness.items.at(-1);
    for(const key of ['x','y','speed','distance','hitAt','edge'])assert.equal(b[key],a[key],key);
    assert.equal(b.hitAt-fitness.time,3.6);assert.ok(b.distance>fitness.ringRadius+100);
  }
});
test('fitness requires a timed action at the ring, using the shared perfect and miss rules',()=>{
  const game=new WorkGame(()=>.5);game.setRoutine(createFitnessRoutine());game.spawnAttack();const note=game.nextNote;
  assert.equal(game.perform(note.action,note.side),false);assert.equal(game.score,0);
  game.time=note.hitAt;assert.equal(game.perform(note.action,note.side),true);assert.equal(game.score,20);assert.equal(game.hits,1);
  game.time+=.2;assert.equal(game.perform(note.action,note.side),false);assert.equal(game.score,20);
});
test('barrage cannot skip course notes and the course ends only after its final note resolves',()=>{
  const game=new WorkGame(()=>.5);game.setRoutine({notes:[{action:'up',side:'left',group:0,round:1}]});
  game.startBarrage();assert.equal(game.attackIndex,0);game.finishBarrage(true);game.events=[];
  game.nextBarrageAt=Infinity;game.spawnAttack();assert.equal(game.attackIndex,1);assert.equal(game.items.length,1);
  game.spawnAttack();assert.equal(game.items.length,1);assert.equal(game.over,false);
  for(let i=0;i<160;i++)game.update(.035,[{x:0,y:520}]);
  assert.equal(game.over,true);assert.equal(game.events.filter(e=>e.type==='complete').length,1);
});
test('all selected courses and levels compile into ordered shared rhythm inputs',()=>{
  for(let c=0;c<courses.length;c++)for(let l=0;l<difficulty.length;l++){
    const routine=createFitnessRoutine(c,l);assert.equal(routine.groups.length,5);
    assert.equal(routine.turns,difficulty[l].turns);assert.ok(routine.notes.length>0);
    assert.ok(routine.notes.every(n=>['up','down','left','right','rotate'].includes(n.action)&&['left','right'].includes(n.side)));
  }
});
test('every course covers forward, back, lateral and rotation on both feet in its first ten notes',()=>{
  const actions=['down','left','right','rotate','up'];
  for(let c=0;c<courses.length;c++)for(let l=0;l<difficulty.length;l++){
    const routine=createFitnessRoutine(c,l);
    for(let round=1;round<=routine.turns;round++)for(const side of ['left','right']){
      const notes=routine.notes.filter(n=>n.round===round&&n.side===side);
      assert.deepEqual(notes.map(n=>n.action).sort(),actions);
    }
    assert.equal(routine.notes.slice(0,10).every(n=>n.round===1),true);
  }
});
test('the shared rhythm judge scores all five scheduled actions on each foot',()=>{
  for(let course=0;course<courses.length;course++){
    const game=new WorkGame(()=>.5);game.setRoutine(createFitnessRoutine(course));
    for(let i=0;i<10;i++){
      game.spawnAttack();const note=game.nextNote;game.time=note.hitAt;
      assert.equal(game.perform(note.action,note.side),true,`${course} ${note.side} ${note.action}`);
    }
    assert.equal(game.hits,10);assert.equal(game.score,200);
  }
});
test('calibrated wireless directions use forward pitch and lateral roll, with a practical neutral zone',()=>{
  assert.equal(fitnessFoot(.25,-.15).neutral,true);
  for(const [x,y,p,r] of [[0,-.55,1,0],[.55,0,0,1],[0,.55,-1,0],[-.55,0,0,-1]]){
    const f=fitnessFoot(x,y);assert.ok(f.pitch*p+f.roll*r>.63);
  }
  const detector=new Detector(moves.A);let t=0,success=0;
  const feed=(y,frames)=>{for(let i=0;i<frames;i++){t+=1/60;if(detector.update({left:fitnessFoot(0,y),right:fitnessFoot(0,y)},t))success++;}};
  feed(0,6);feed(-.55,12);feed(0,12);feed(.55,12);feed(0,12);
  assert.equal(success,1);
});
test('sensor disconnect and recalibration clear stale feet until both boards are ready',()=>{
  const sensor=createFitnessSensor();
  const foot={online:true,ready:true,x:0,y:-.6};
  sensor.event({type:'imu-status',value:{port:'WiFi',feet:{left:foot,right:foot}}});
  assert.equal(sensor.ready,true);assert.ok(sensor.sample().right.pitch>.63);
  sensor.event({type:'imu-lost',value:{side:'right'}});
  assert.equal(sensor.ready,false);assert.equal(sensor.sample().right.neutral,true);
  sensor.event({type:'imu-status',value:{port:'WiFi',feet:{left:foot,right:{...foot,ready:false}}}});
  assert.equal(sensor.ready,false);
});

function driver(tick) {
  const input = new FootInput();
  let now=0;
  const drive = (targets,seconds=.30) => {
    input.down = new Set(targets.flatMap((d,i) => d===null?[]:[keys[i][[0,3,1,2][d]]]));
    for(let frame=0;frame<Math.ceil(seconds*60);frame++) {
      now+=1/60;
      tick(input.sample(1/60,now),now);
    }
  };
  return drive;
}
const rest=[null,null];
function perform(move,drive) {
  drive(rest,.10);
  if (move.circle) {
    for(let i=0;i<=4;i++) {
      const d=(4+i*move.circle)%4;
      drive([d,d]);
    }
    drive(rest);
  } else {
    for (const step of move.steps) {
      drive(step);
      drive(rest);
    }
  }
}
for(const [id,move] of Object.entries(moves)) {
  test(id+' recognizes a complete motion with keyboard smoothing',()=>{
    const detector = new Detector(move);
    let count = 0;
    const drive = driver((feet,t)=>{if(detector.index<(move.steps?.length??1)&&detector.update(feet,t)) count++;});
    perform(move,drive);
    assert.equal(count,1);
  });
}
test('reject staggered, single-foot, wrong turn and held input',()=>{
  for(const [id,steps] of [
    ['A',[[0,null],rest,[null,0],rest,[2,null],rest]],
    ['A',[[0,0],[2,2],rest]],
    ['C',[[0,0],rest,[2,2],rest]],
    ['G',[[3,null],rest]],
    ['I',[[0,0],[3,3],[2,2],[1,1],[0,0],rest]],
    ['G',[[3,3],[3,3]]],
  ]) {
    const detector = new Detector(moves[id]);
    const drive = driver((feet,t)=>assert.equal(detector.update(feet,t),false));
    drive(rest);
    for(const step of steps) drive(step);
    assert.equal(detector.index,0);
  }
});

for(const [course,c] of courses.entries()) for(const [level,d] of difficulty.entries()) {
  test(c.english+' / '+d.name+' begins immediately and holds a continuous beat',()=>{
    const game=new Game();
    const drive=driver(feet=>game.update(1/60,feet));
    const frame=()=>drive(rest,.016);
    game.start(course,level);
    let successes=0;
    for(let section=0;section<game.plan.length;section++) {
      assert.equal(game.state,'ACTION');
      for(let turn=1;turn<=d.turns;turn++) {
        assert.equal(game.attack,turn);
        const clock=game.practice;
        game.togglePause();
        drive(rest,1);
        assert.equal(game.practice,clock);
        game.togglePause();
        perform(game.move,drive);
        while(game.attack===turn&&game.state==='ACTION') frame();
        successes++;
      }
      while(game.state==='FINISH') frame();
      assert.equal(game.hits,successes);
      assert.equal(game.streak,successes);
    }
    assert.equal(game.state,'COMPLETE');
  });
}

test('four contacts keep the beat running and the fifth ends the round',()=>{
  const game=new Game();
  const drive=driver(feet=>game.update(1/60,feet));
  game.start(0,1);
  for(let count=1;count<=5;count++){
    while(game.punctures<count) drive(rest,.016);
    assert.equal(game.punctures,count);
    assert.equal(game.state,count<5?'ACTION':'DEFLATE');
  }
  drive(rest,2);
  assert.equal(game.state,'FLAT');
  game.start(0,1);
  assert.equal(game.punctures,0);
  assert.equal(game.state,'ACTION');
});

test('only the beginner tutorial demonstrates and misses never spend its air',()=>{
  const game=new Game();
  const drive=driver(feet=>game.update(1/60,feet));
  game.start(0,1,true);
  assert.equal(game.state,'PREVIEW');
  assert.equal(game.structure.seconds,game.structure.period*2);
  drive(rest,14);
  assert.equal(game.state,'COMPLETE');
  assert.equal(game.hits,0);
  assert.equal(game.punctures,0);
});
