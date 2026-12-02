import {courses,difficulty} from './fitness/course.js';
import {createFitnessRoutine} from './fitness/routine.js';
import './fitness.css';

// Fitness chooses the note sequence; every gameplay rule belongs to WorkGame.
export function mountFitness({game,getPhase,onStart}){
  const $=s=>document.querySelector(s);let routine=null;
  const panel=document.createElement('section');panel.className='fitness-panel';panel.setAttribute('aria-label','健身操课程');
  panel.innerHTML=`<div class="fitness-setup"><h2 class="fitness-heading">运动设置</h2><div class="fitness-fields"><label>课程<select id="fitness-course">${courses.map((c,i)=>`<option value="${i}">${c.name}</option>`).join('')}</select></label><label>难度<select id="fitness-level">${difficulty.map((d,i)=>`<option value="${i}" ${i===1?'selected':''}>${d.name} · 每组 ${d.turns} 轮</option>`).join('')}</select></label><div class="fitness-actions"><button id="fitness-start">开始健身操</button></div></div></div>`;
  $('#game').append(panel);
  function start({paused=false}={}){
    routine=createFitnessRoutine(Number($('#fitness-course').value),Number($('#fitness-level').value));
    game.setRoutine(routine);onStart({paused});$('#fitness-start').blur();
  }
  $('#fitness-start').onclick=()=>start();
  const changeCourse=()=>{const phase=getPhase();if(phase==='playing'||phase==='paused')start({paused:phase==='paused'});};
  $('#fitness-course').onchange=changeCourse;$('#fitness-level').onchange=changeCourse;
  return {
    start,
    get active(){return true;},
    get state(){return {state:getPhase(),course:routine?.name,elapsed:game.time,hits:game.hits,notes:game.items.length,group:game.nextNote?.group};},
    update(){
      const phase=getPhase(),terminal=phase==='ready'||phase==='over',note=game.nextNote,group=note?.group??routine?.notes[Math.max(0,game.attackIndex-1)]?.group??0;
      if(routine)$('#wave').textContent=String(group+1).padStart(2,'0');$('#best').textContent=game.hits;
      $('#fitness-start').textContent=terminal?'开始健身操':'重新开始';
      $('#pause').disabled=phase==='ready'||phase==='over';
    }
  };
}
