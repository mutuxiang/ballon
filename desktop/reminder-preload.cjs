const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('guguReminder',{
  ready:()=>ipcRenderer.send('reminder:ready'),
  action:action=>ipcRenderer.send('reminder:action',action),
  subscribe:callback=>{const listener=(_event,value)=>callback(value);ipcRenderer.on('reminder:state',listener);return ()=>ipcRenderer.removeListener('reminder:state',listener);}
});
