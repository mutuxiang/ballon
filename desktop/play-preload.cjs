const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('petPlay',{
 progress:()=>ipcRenderer.invoke('play:progress'),
 begin:()=>ipcRenderer.invoke('play:begin'),
 hit:()=>ipcRenderer.invoke('play:hit'),
 complete:()=>ipcRenderer.invoke('play:complete'),
 close:()=>ipcRenderer.send('play:close'),
});
