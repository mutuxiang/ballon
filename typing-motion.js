// Bounded squash-and-stretch: bursts react to new strokes, then settle smoothly.
export function createTypingMotion(){
  let rate=0,total=0,energy=0,phase=0;
  return {input(value){rate=value.enabled?Math.max(0,Math.min(25,value.rate||0)):0;
    const next=value.total||0;if(next>total)energy=Math.min(1,energy+(next-total)*.28);total=next;
    if(!value.enabled)energy=0;
  },update(dt,reduced=false){
    dt=Math.max(0,Math.min(.05,dt));phase+=dt*(19+rate*1.8);energy*=Math.exp(-dt*4);
    const strength=reduced?0:Math.min(1,rate/7)*.35+energy*.65;
    const pulse=Math.sin(phase)*strength;
    return {width:1+pulse*.045,height:1-pulse*.028,lean:Math.sin(phase*.83)*strength*.75};
  }};
}
