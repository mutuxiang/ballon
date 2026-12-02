import './onboarding.css';
export function mountOnboarding(api,state){
 if(state.onboardingSeen)return ()=>{};
 const bubble=document.createElement('section');bubble.className='first-bubble';bubble.dataset.petUi='true';bubble.setAttribute('aria-label','桌宠首次使用提示');
 const title=document.createElement('strong');title.textContent='右键点我，一起玩！';
 const copy=document.createElement('p');copy.textContent='玩节奏小游戏、解锁皮肤，\n也可以开启专注、换装和调整大小。';
 const button=document.createElement('button');button.textContent='知道啦';button.onclick=()=>{api.dismissIntro().then(()=>bubble.remove()).catch(()=>button.textContent='保存失败，再试一次')};
 bubble.append(title,copy,button);document.body.append(bubble);
 api.onAction(({type})=>{if(type==='intro-dismiss')bubble.remove()});
 return point=>{
  if(!bubble.isConnected)return;
  const margin=8,width=bubble.offsetWidth,height=bubble.offsetHeight;
  const left=Math.max(margin,Math.min(innerWidth-width-margin,point.x-width/2));
  const top=Math.max(margin,Math.min(innerHeight-height-margin,point.y-height-10));
  bubble.style.left=left+'px';bubble.style.top=top+'px';
  bubble.style.setProperty('--tail-offset',Math.round(point.x-left-width/2)+'px');
 };
}
