// Warm paper, butter yellow and powder blue from the exercise scene.
const STAR_COLORS=['#f6d58a','#fff3cf','#b9d7e8','#e7c8a7'];
export function drawStarBurst(ctx,{x,y,age},duration=.9){
  const t=Math.min(1,age/duration);
  ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,(1-t)*2));
  for(let i=0;i<11;i++){
    const angle=i*Math.PI*2/11+.17,radius=(18+(i%3)*9)+(1-(1-t)**3)*(38+(i%4)*15);
    const size=(i%3===0?11:7)*(1-t*.45);
    ctx.save();ctx.translate(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius+t*t*24);ctx.rotate(angle+t*(i%2?2:-2));
    ctx.fillStyle=STAR_COLORS[i%STAR_COLORS.length];ctx.strokeStyle='#66503c';ctx.lineWidth=1.5;ctx.lineJoin='round';ctx.beginPath();
    for(let point=0;point<10;point++){const a=-Math.PI/2+point*Math.PI/5,r=point%2?size*.45:size;const px=Math.cos(a)*r,py=Math.sin(a)*r;point?ctx.lineTo(px,py):ctx.moveTo(px,py);}
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }
  // Tiny drawn glints keep the burst light rather than explosive.
  ctx.strokeStyle='#b58a50';ctx.lineWidth=1.5;
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,d=28+t*105,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;ctx.beginPath();ctx.moveTo(px-3,py);ctx.lineTo(px+3,py);ctx.moveTo(px,py-3);ctx.lineTo(px,py+3);ctx.stroke();}
  ctx.restore();
}

// A tiny voiced "ow-oo" made locally: falling pitch, vowel formants and wobble.
// No recorded speech, network request, or persistent audio loop.
export function createGuguVoice(){
  let context,lastHurt=-Infinity,variant=0;
  const unlock=()=>{try{const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;context??=new Audio();if(context.state==='suspended')context.resume().catch(()=>{});}catch{}};
  return {
    unlock,
    hurt(){
      if(!context||context.state!=='running'||context.currentTime-lastHurt<.45)return false;
      const now=context.currentTime;lastHurt=now;variant=(variant+1)%3;
      const source=context.createOscillator(),envelope=context.createGain(),master=context.createGain();
      source.type='sawtooth';const pitch=260+variant*35;
      source.frequency.setValueAtTime(pitch*.75,now);source.frequency.exponentialRampToValueAtTime(pitch*1.8,now+.045);source.frequency.exponentialRampToValueAtTime(pitch,now+.17);source.frequency.exponentialRampToValueAtTime(105+variant*12,now+.52);
      envelope.gain.setValueAtTime(0,now);envelope.gain.linearRampToValueAtTime(.8,now+.025);envelope.gain.exponentialRampToValueAtTime(.35,now+.2);envelope.gain.exponentialRampToValueAtTime(.001,now+.58);
      master.gain.value=.18;envelope.connect(master);master.connect(context.destination);
      const filters=[620,1150,2500].map((frequency,i)=>{const filter=context.createBiquadFilter();filter.type='bandpass';filter.Q.value=4+i;filter.frequency.setValueAtTime(frequency,now);filter.frequency.exponentialRampToValueAtTime([350,750,2200][i],now+.48);source.connect(filter);filter.connect(envelope);return filter;});
      const wobble=context.createOscillator(),depth=context.createGain();wobble.frequency.value=19;depth.gain.value=13;wobble.connect(depth);depth.connect(source.frequency);
      source.onended=()=>{source.disconnect();wobble.disconnect();depth.disconnect();filters.forEach(f=>f.disconnect());envelope.disconnect();master.disconnect();};
      source.start(now);source.stop(now+.6);wobble.start(now);wobble.stop(now+.6);return true;
    }
  };
}
