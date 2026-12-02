// Bounded squash-and-stretch: bursts react to new strokes, then settle smoothly.
export function createTypingMotion(){
  let rate=0,total=0,energy=0,phase=0,strength=0;
  return {input(value){rate=value.enabled?Math.max(0,Math.min(25,value.rate||0)):0;
    const next=value.total||0;if(next>total)energy=Math.min(1,energy+(next-total)*.12);total=next;
    if(!value.enabled)energy=0;
  },update(dt,reduced=false){
    dt=Math.max(0,Math.min(.05,dt));phase+=dt*(3.8+Math.min(rate,8)*.12);energy*=Math.exp(-dt*2.4);
    const target=Math.min(1,rate/7)*.2+energy*.5;
    strength=reduced?0:strength+(target-strength)*(1-Math.exp(-dt*5));
    const pulse=Math.sin(phase)*strength;
    return {width:1+pulse*.025,height:1-pulse*.016,lean:Math.sin(phase*.6)*strength*.10};
  }};
}
