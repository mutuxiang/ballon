const {performance}=require('node:perf_hooks');
// Retain bounded timestamps only; never retain key codes or text.
function createTypingMeter({now=()=>performance.now()}={}){
  let times=[],last=-Infinity,total=0;
  function trim(t){times=times.filter(x=>t-x<5000&&t>=x);}
  return {hit(){const t=now();if(t-last<40)return;last=t;trim(t);times.push(t);total++;},sample(){const t=now();trim(t);return {rate:times.length/5,total};},reset(){times=[];last=-Infinity;total=0;}};
}
module.exports={createTypingMeter};
