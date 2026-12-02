const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
app.setPath('userData',path.resolve('release-prep/video-profile'));
app.whenReady().then(async()=>{try{
 const w=new BrowserWindow({width:1000,height:850,x:24,y:24,show:false,frame:false,backgroundColor:'#f4f3ed',webPreferences:{preload:path.resolve('desktop/preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});w.showInactive();
 await w.loadFile(path.resolve('dist/index.html'),{query:{pet:'1'}});await wait(2000);
 await w.webContents.executeJavaScript(`window.dancer.scene.parent.background=window.dancer.scene.children.find(x=>x.material?.color).material.color.clone().set('#f4f3ed')`);
 w.webContents.send('pet:action',{type:'size',value:1.5});await wait(500);
 await w.webContents.executeJavaScript(`(()=>{const stream=document.querySelector('canvas').captureStream(30);window.recordChunks=[];window.recordStream=stream;window.recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:3000000});window.recordDone=new Promise(r=>{recorder.ondataavailable=e=>recordChunks.push(e.data);recorder.onstop=async()=>{const blob=new Blob(recordChunks,{type:'video/webm'});const bytes=new Uint8Array(await blob.arrayBuffer());let value='';for(let i=0;i<bytes.length;i+=8192)value+=String.fromCharCode(...bytes.subarray(i,i+8192));r(btoa(value));};});recorder.start(1000);return true;})()`);
 w.webContents.send('pet:action',{type:'typing',value:{enabled:true,rate:2,total:10}});await wait(3000);
 w.webContents.send('pet:action',{type:'typing',value:{enabled:true,rate:6,total:40}});await wait(4000);
 await w.webContents.executeJavaScript(`window.dancer.selectTheme('fishing');true`);await wait(6000);
 await w.webContents.executeJavaScript(`window.dancer.selectTheme('none');true`);w.webContents.send('pet:action',{type:'focus-mode',value:true});await wait(6000);
 w.webContents.send('pet:action',{type:'focus-mode',value:false});w.webContents.send('pet:action',{type:'typing',value:{enabled:true,rate:0,total:40}});await wait(5000);
 const data=await w.webContents.executeJavaScript(`(async()=>{recorder.stop();const data=await recordDone;recordStream.getTracks().forEach(t=>t.stop());return data;})()`);fs.writeFileSync('release-prep/assets/gameplay-demo.webm',Buffer.from(data,'base64'));console.log('Captured 24 seconds of actual in-engine interaction');app.exit(0);
}catch(e){console.error(e);app.exit(1);}});
