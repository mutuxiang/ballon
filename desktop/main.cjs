const {createTodayPhotoWindow}=require('./today-photo-window.cjs');
const {attachAppearanceIpc}=require('./today-appearance-ipc.cjs');
const {app,BrowserWindow,ipcMain,screen}=require('electron');
const {APP_ID,APP_ICON,APP_NAME}=require('./branding.cjs');
const existingUserData=app.getPath('userData');app.setName(APP_NAME);app.setPath('userData',existingUserData);
if(process.platform==='win32')app.setAppUserModelId(APP_ID);
const path=require('node:path');
const {uIOhook,UiohookKey}=require('uiohook-napi');
const {spawn}=require('node:child_process');
const {createTypingMeter}=require('./typing-meter.cjs');
let focusHelper=null,focusActive=false,focusPending=null;
const progress=require('./play-progress.cjs').createPlayProgress(path.join(app.getPath('userData'),'play-progress-v1.json'));
let typingEnabled=false,typingTimer=null;
const typingMeter=createTypingMeter();
const focusNative=require('koffi').load('user32.dll').func('uintptr_t GetForegroundWindow()');
const petSizes=[.5,.75,1,1.25,1.5];
let petScale=1;

let win,options={themes:[]},drag=null,quitting=false;
if(!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{win?.show();});
app.on('before-quit',()=>{quitting=true;});
app.whenReady().then(async()=>{
  if(require('../package.json').distributionChannel==='taptap'){
    try{
      const {createTapLaunch,loadTapNative}=require('./taptap-launch.cjs');
      const tap=createTapLaunch({native:loadTapNative(path.join(path.dirname(app.getPath('exe')),'taptap_api.dll')),config:require('./taptap-config.json'),onPlatformExit:()=>app.quit()});
      if(!tap.start()){app.quit();return;}
      app.once('will-quit',()=>tap.stop());
    }catch(error){require('electron').dialog.showErrorBox('鼓足气 · TapTap 启动校验',error.message);app.quit();return;}
  }

  focusHelper=spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(__dirname,'focus-window.ps1').replace(/app\.asar([\\/])/,'app.asar.unpacked$1'),'-PetProcessId',String(process.pid)],{windowsHide:true,stdio:['pipe','pipe','pipe']});
  focusHelper.stdin.on('error',e=>console.error('Focus helper input:',e.message));
  focusHelper.stderr.on('data',data=>console.error(String(data)));
  let helperBuffer='';focusHelper.stdout.on('data',data=>{helperBuffer+=data;let newline;while((newline=helperBuffer.indexOf('\n'))>=0){const line=helperBuffer.slice(0,newline);helperBuffer=helperBuffer.slice(newline+1);try{const result=JSON.parse(line);if(result.type==='ink')win?.webContents.send('pet:action',{type:'ink',value:result.light});else if(result.type==='focus'&&focusPending){console.log('Focus verification',result);const done=focusPending;focusPending=null;done(result);}else console.log('Focus result',result);}catch{}}});
  focusHelper.on('error',error=>{console.error('Focus helper:',error.message);focusPending?.({ok:false,error:'全屏助手未能启动，请重新打开桌宠。'});focusPending=null;});
  ipcMain.on('pet:sample',(_e,point)=>{const b=win.getBounds(),scale=screen.getDisplayMatching(b).scaleFactor;focusHelper?.stdin.write('sample '+Math.round((b.x+point.x)*scale)+' '+Math.round((b.y+point.y)*scale)+'\n');});

  const area=screen.getPrimaryDisplay().workArea;
  win=new BrowserWindow({icon:APP_ICON,width:Math.min(740,area.width),height:Math.min(720,area.height),x:Math.max(area.x,area.x+area.width-760),y:Math.max(area.y,area.y+area.height-740),transparent:true,frame:false,alwaysOnTop:true,focusable:false,skipTaskbar:true,resizable:false,maximizable:false,fullscreenable:false,hasShadow:false,backgroundColor:'#00000000',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
  win.webContents.on('did-finish-load',()=>{
    win.webContents.setZoomFactor(1);
    win.webContents.setVisualZoomLevelLimits(1,1);
  });
  win.webContents.on('before-input-event',(event,input)=>{
    if((input.control||input.meta)&&['+','-','=','0'].includes(input.key))event.preventDefault();
  });
  win.webContents.on('zoom-changed',()=>win.webContents.setZoomFactor(1));
  win.on('closed',()=>{if(focusHelper&&!focusHelper.stdin.writableEnded)focusHelper.stdin.end('exit\n');});
  win.setMenuBarVisibility(false);win.loadFile(path.join(__dirname,'../dist/index.html'),{query:{pet:'1'}});
  // Keep transparent headroom for tasks without letting it block the desktop.
  win.setIgnoreMouseEvents(true,{forward:true});
  let petHit=false,ignoringMouse=true;
  function updateMouseEvents(){
    const ignore=!drag&&!petHit;
    if(ignore===ignoringMouse)return;
    ignoringMouse=ignore;win.setIgnoreMouseEvents(ignore,{forward:true});
  }
  ipcMain.on('pet:hit-test',(event,hit)=>{
    if(event.sender!==win?.webContents||win.isDestroyed())return;
    petHit=hit===true;updateMouseEvents();
  });
  const cursorTimer=setInterval(()=>{
    if(win.isDestroyed()||!win.isVisible())return;
    const cursor=screen.getCursorScreenPoint(),bounds=win.getBounds();
    win.webContents.send('pet:action',{type:'cursor',value:{x:cursor.x-bounds.x,y:cursor.y-bounds.y}});
  },50);
  win.on('closed',()=>clearInterval(cursorTimer));
  let impactWindow=null;
  ipcMain.on('pet:burst',(_e,point)=>{
    const petBounds=win.getBounds(),display=screen.getDisplayMatching(petBounds);
    if(impactWindow&&!impactWindow.isDestroyed())impactWindow.close();
    impactWindow=new BrowserWindow({icon:APP_ICON,x:display.bounds.x,y:display.bounds.y,width:display.bounds.width,height:display.bounds.height,transparent:true,frame:false,alwaysOnTop:true,focusable:false,skipTaskbar:true,hasShadow:false,show:false,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
    impactWindow.setIgnoreMouseEvents(true);
    const overlay=impactWindow;
    overlay.loadFile(path.join(__dirname,'impact.html'),{query:{x:String(petBounds.x+point.x-display.bounds.x),y:String(petBounds.y+point.y-display.bounds.y)}});
    overlay.once('ready-to-show',()=>{if(!overlay.isDestroyed()){overlay.showInactive();overlay.setBounds(display.bounds);}});
    setTimeout(()=>{if(!overlay.isDestroyed())overlay.close();},2200);
  });
  const send=(type,value)=>win.webContents.send('pet:action',{type,value});
  const publishProgress=()=>{const state=progress.state();send('progress',state);return state;};
  ipcMain.handle('pet:progress',event=>{if(event.sender!==win.webContents)throw Error('无效窗口');return progress.state();});
  ipcMain.handle('pet:intro-seen',event=>{if(event.sender!==win.webContents)throw Error('无效窗口');return progress.seen();});
  let playWindow=null,playSession=null;
  const ownsPlay=event=>playWindow&&!playWindow.isDestroyed()&&event.sender===playWindow.webContents;
  ipcMain.handle('play:progress',event=>{if(!ownsPlay(event))throw Error('游玩窗口已关闭');return progress.state();});
  ipcMain.handle('play:begin',event=>{if(!ownsPlay(event))throw Error('游玩窗口已关闭');playSession={started:Date.now(),last:0,hits:0,complete:false};return true;});
  ipcMain.handle('play:hit',event=>{if(!ownsPlay(event)||!playSession||playSession.complete)throw Error('请先开始游玩');const now=Date.now();if(now-playSession.last<300||playSession.hits>=15)return progress.state();playSession.last=now;playSession.hits++;progress.hit();return publishProgress();});
  ipcMain.handle('play:complete',event=>{if(!ownsPlay(event)||!playSession)throw Error('请先开始游玩');if(!playSession.complete&&Date.now()-playSession.started>=20000){playSession.complete=true;progress.complete();}return publishProgress();});
  ipcMain.on('play:close',event=>{if(ownsPlay(event))playWindow.close();});
  async function openPlay(){
    if(focusActive)await setFocus(false);
    if(playWindow&&!playWindow.isDestroyed()){playWindow.show();playWindow.focus();return playWindow;}
    const area=screen.getDisplayMatching(win.getBounds()).workArea;
    playWindow=new BrowserWindow({icon:APP_ICON,title:'鼓足气 · 节奏游玩',width:Math.min(1180,area.width),height:Math.min(820,area.height),minWidth:760,minHeight:600,show:false,backgroundColor:'#fff9e9',webPreferences:{preload:path.join(__dirname,'play-preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
    playWindow.setMenuBarVisibility(false);const current=playWindow;
    current.once('ready-to-show',()=>{current.show();current.focus();setTimeout(()=>{if(playWindow===current&&!current.isDestroyed()&&!win.isDestroyed())win.hide();},300);});
    current.on('closed',()=>{playWindow=null;playSession=null;if(!quitting&&!win.isDestroyed())win.showInactive();});
    await current.loadFile(path.join(__dirname,'../dist/play.html'));
    return current;
  }
  win.on('closed',()=>{if(playWindow&&!playWindow.isDestroyed())playWindow.close();});
  function setPetSize(scale){
    if(!petSizes.includes(scale))return;
    petScale=scale;
    drag=null;
    const bounds=win.getBounds(),workArea=screen.getDisplayMatching(bounds).workArea;
    const width=Math.min(Math.round(740*scale),workArea.width);
    const height=Math.min(Math.round(380*scale+340),workArea.height);
    const x=Math.round(Math.max(workArea.x,Math.min(workArea.x+workArea.width-width,bounds.x+(bounds.width-width)/2)));
    const y=Math.round(Math.max(workArea.y,Math.min(workArea.y+workArea.height-height,bounds.y+bounds.height-height)));
    send('size',scale);
    win.setBounds({x,y,width,height});
  }
  ipcMain.on('pet:configure',(_e,data)=>{
    options=data;
    if(petSizes.includes(data.scale)&&data.scale!==petScale)setPetSize(data.scale);
  });
  const appearanceRelay=attachAppearanceIpc({ipcMain,window:win});
  const photoController=createTodayPhotoWindow({
    BrowserWindow,screen,parent:win,preloadPath:path.join(__dirname,'preload.cjs'),
    pagePath:path.join(__dirname,'../dist/photo.html'),onApply:appearance=>appearanceRelay.apply(appearance),
  });
  ipcMain.handle('pet:today-avatar',(event,appearance)=>photoController.apply(event.sender,appearance));
  win.on('closed',()=>photoController.close());
  const held=new Set();
  uIOhook.on('keydown',event=>{if(event.keycode===UiohookKey.Escape&&focusActive)setFocus(false).catch(console.error);if(!typingEnabled||playWindow||held.has(event.keycode))return;held.add(event.keycode);typingMeter.hit();});
  uIOhook.on('keyup',event=>held.delete(event.keycode));
  function setTyping(enabled){
    typingEnabled=false;clearInterval(typingTimer);typingTimer=null;
    try{uIOhook.stop();}catch{}held.clear();typingMeter.reset();
    if(enabled){try{uIOhook.start();typingEnabled=true;}catch(error){send('typing',{rate:0,enabled:false});throw new Error('键盘互动启动失败，请重新开启。');}}
    send('typing',{rate:0,enabled:typingEnabled});
    if(typingEnabled)typingTimer=setInterval(()=>send('typing',{...typingMeter.sample(),enabled:true}),250);
  }
  async function setFocus(active){
    if(focusPending)throw Error('正在切换专注模式，请稍候。');
    if(!focusHelper?.stdin.writable||focusHelper.killed)throw Error('全屏助手不可用，请重新打开桌宠。');
    if(active){
      const result=await new Promise(resolve=>{const timer=setTimeout(()=>{focusPending=null;resolve({ok:false,error:'未能切换全屏，请先点选需要专注的应用，再右键小人重试。'});},4500);focusPending=value=>{clearTimeout(timer);resolve(value);};focusHelper.stdin.write('enter\n');});
      if(!result.ok){focusHelper.stdin.write('exit\n');throw Error(result.error||'窗口未能全屏，请重新选择一个应用。');}
    }else focusHelper.stdin.write('exit\n');
    focusActive=Boolean(active);
    send('focus-mode',focusActive);
    if(!focusActive&&impactWindow&&!impactWindow.isDestroyed())impactWindow.close();
  }
  ipcMain.on('pet:focus',(event,active)=>{if(event.sender===win.webContents)setFocus(active).catch(console.error);});
  win.webContents.on('did-finish-load',()=>send('focus-mode',focusActive));
  try{setTyping(true);}catch(error){console.error(error.message);}
  const menuController=require('./pet-menu-window.cjs').createPetMenuWindow({
    BrowserWindow,ipcMain,screen,parent:win,
    getState:()=>({themes:(options.themes||[]).map(t=>({...t,locked:!progress.canWear(t.id),target:progress.state().tiers.find(s=>s.id===t.id)?.target||0})),theme:options.theme||'none',scale:petScale,typingEnabled,focusActive,progress:progress.state(),unlocks:[]}),
    onAction:async(action,value)=>{
      if(action==='focus')await setFocus(!focusActive);
      else if(action==='play')return await openPlay();
      else if(action==='custom')photoController.open();
      else if(action==='reset')await appearanceRelay.apply(null);
      else if(action==='theme'&&(options.themes||[]).some(theme=>theme.id===value)){if(!progress.canWear(value))throw Error('和小人进入游玩模式，命中节拍即可解锁这个皮肤。');send('theme',value);}
      else if(action==='size'&&petSizes.includes(value))setPetSize(value);
      else if(action==='quit')app.quit();
      else throw new Error('无效的菜单操作');
    }
  });
  ipcMain.on('pet:menu',event=>{if(event.sender===win.webContents){focusHelper?.stdin.write('capture '+String(focusNative())+'\n');progress.seen();send('intro-dismiss');menuController.open();}});
  win.on('closed',()=>menuController.close());
  ipcMain.on('pet:drag',(_e,phase)=>{
    if(phase==='start')drag={cursor:screen.getCursorScreenPoint(),bounds:win.getBounds()};
    else if(phase==='move'&&drag){const p=screen.getCursorScreenPoint();win.setPosition(drag.bounds.x+p.x-drag.cursor.x,drag.bounds.y+p.y-drag.cursor.y);}
    else if(phase==='end')drag=null;
    updateMouseEvents();
  });
});
app.on('window-all-closed',()=>app.quit());

app.on('will-quit',()=>{clearInterval(typingTimer);try{uIOhook.stop();}catch{}if(focusHelper&&!focusHelper.stdin.writableEnded)focusHelper.stdin.end('exit\n');});
