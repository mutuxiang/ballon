// Independent posture-based contact estimate; never changes motion/game events.
const sides=['left','right'];
const unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n);};
export function createPedalContact({emit=()=>{},profiles={}}={}){
  const state=Object.fromEntries(sides.map(s=>[s,{ready:false,down:false,distance:0,pending:null,stepDown:false,stepPending:null,stepReady:false,stepPeak:0,stepFloor:0,lastStep:-Infinity}]));
  const calibration={};
  function configure(values){
    for(const side of sides){const p=values?.[side];
      if(p&&Array.isArray(p.empty)&&p.empty.length===3&&p.empty.every(Number.isFinite)&&Math.hypot(...p.empty)>.5&&
        Number.isFinite(p.on)&&Number.isFinite(p.off)&&p.off>0&&p.on>p.off){
        calibration[side]={empty:unit(p.empty),on:side==='right'&&p.on===2&&p.off===.9?1.2:p.on,off:side==='right'&&p.on===2&&p.off===.9?.65:p.off};
      }
    }
  }
  const publish=side=>emit({type:'imu-contact',value:{side,...state[side],pending:undefined}});
  configure(profiles);
  return {
    sample(side,gravity,quiet,time){
      const p=calibration[side],f=state[side];if(!p||!f)return;
      const g=unit(gravity),dot=g.reduce((n,v,i)=>n+v*p.empty[i],0);
      f.distance=Math.acos(Math.max(-1,Math.min(1,dot)))*180/Math.PI;
      f.ready=true;
      if(!f.stepReady){f.stepReady=true;f.stepFloor=Math.min(f.distance,p.off);f.stepPeak=f.distance;emit({type:'imu-step',value:{side,down:false}});}
      if(f.stepDown)f.stepPeak=Math.max(f.stepPeak,f.distance);
      else f.stepFloor=Math.min(f.stepFloor,f.distance);
      // Rearm on measured rebound, even when the foot stays above empty posture.
      const stepTarget=f.stepDown?(f.distance>=p.off&&f.stepPeak-f.distance<.9):(f.distance>p.on&&f.distance-f.stepFloor>=.9&&time-f.lastStep>=140);
      if(stepTarget===f.stepDown)f.stepPending=null;
      else{
        if(!f.stepPending||f.stepPending.target!==stepTarget)f.stepPending={target:stepTarget,since:time};
        if(time-f.stepPending.since>=(stepTarget?35:45)){f.stepDown=stepTarget;f.stepPending=null;if(stepTarget){f.lastStep=time;f.stepPeak=f.distance;}else f.stepFloor=f.distance;emit({type:'imu-step',value:{side,down:stepTarget}});}
      }
      const target=f.down?!(f.distance<p.off):f.distance>p.on;
      if(!quiet||target===f.down){f.pending=null;return;}
      if(!f.pending||f.pending.target!==target)f.pending={target,since:time};
      if(time-f.pending.since>=(target?250:600)){f.down=target;f.pending=null;publish(side);}
    },
    reset(side){for(const s of side?[side]:sides){Object.assign(state[s],{ready:false,down:false,pending:null,stepDown:false,stepPending:null,stepReady:false,stepPeak:0,stepFloor:0,lastStep:-Infinity});emit({type:'imu-step',value:{side:s,down:false}});publish(s);}},
    capture(side,gravity){
      calibration[side]={empty:unit(gravity),on:1.2,off:.65};
      this.reset(side);
    },
    get profiles(){return structuredClone(calibration);},
    get status(){return Object.fromEntries(sides.map(s=>[s,{ready:state[s].ready,down:state[s].down,distance:state[s].distance}]));}
  };
}
