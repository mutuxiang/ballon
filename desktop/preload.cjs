const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desktopPet',{
  progress:()=>ipcRenderer.invoke('pet:progress'),
  dismissIntro:()=>ipcRenderer.invoke('pet:intro-seen'),
  applyTodayAvatar:appearance=>ipcRenderer.invoke('pet:today-avatar',appearance),
  appearanceApplied:(id,error)=>ipcRenderer.send('pet:appearance-applied',{id,error}),
  burst:point=>ipcRenderer.send('pet:burst',point),
  sample:point=>ipcRenderer.send('pet:sample',point),
  focus:active=>ipcRenderer.send('pet:focus',active),
  configure:data=>ipcRenderer.send('pet:configure',data),
  menu:()=>ipcRenderer.send('pet:menu'),
  drag:phase=>ipcRenderer.send('pet:drag',phase),
  hitTest:hit=>ipcRenderer.send('pet:hit-test',hit),
  onAction:callback=>{const handler=(_event,data)=>callback(data);ipcRenderer.on('pet:action',handler);return ()=>ipcRenderer.removeListener('pet:action',handler);},
});
