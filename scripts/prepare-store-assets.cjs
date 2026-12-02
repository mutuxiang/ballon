const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const out=path.resolve('release-prep/assets');fs.mkdirSync(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
app.setPath('userData',path.resolve('release-prep/capture-profile'));
app.whenReady().then(async()=>{try{
 const w=new BrowserWindow({width:1000,height:850,x:24,y:24,show:false,frame:false,backgroundColor:'#f4f3ed',webPreferences:{preload:path.resolve('desktop/preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 w.showInactive();w.webContents.on('console-message',(_e,level,message)=>{if(level>=3)console.error(message);});
 await w.loadFile(path.resolve('dist/index.html'),{query:{pet:'1'}});await w.webContents.executeJavaScript("Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});true");await wait(2000);
 await w.webContents.executeJavaScript(`window.dancer.scene.parent.background=window.dancer.scene.children.find(x=>x.material?.color).material.color.clone().set('#f4f3ed')`);
 w.webContents.send('pet:action',{type:'size',value:1.5});await wait(500);
 for(const [name,theme,focus] of [['screenshot-original','none',false],['screenshot-fishing','fishing',false],['screenshot-focus','none',true]]){
  await w.webContents.executeJavaScript(`window.dancer.selectTheme('${theme}');window.dancer.simulation.superMode=${focus};`);await wait(1800);console.log(await w.webContents.executeJavaScript("JSON.stringify({theme:window.dancer.themeSkins.active,status:window.dancer.themeSkins.status,time:window.dancer.simulation.time})"));
  fs.writeFileSync(path.join(out,name+'.png'),(await w.capturePage()).toPNG());
 }
 w.close();
 const original='data:image/png;base64,'+fs.readFileSync(path.join(out,'screenshot-original.png')).toString('base64');
 const brand='data:image/png;base64,'+fs.readFileSync(path.resolve('public/brand/app-logo.png')).toString('base64');
 const render=new BrowserWindow({show:false,webPreferences:{sandbox:true}});await render.loadURL('data:text/html,<html><body></body></html>');
 const specs=[['icon',512,512],['logo',1280,720],['banner',1920,1080],['cover',920,430],['cover-vertical',600,900],['library-hero',3840,1240]];
 for(const [name,width,height] of specs){
  const data=await render.webContents.executeJavaScript(`(async()=>{
   const c=document.createElement('canvas');c.width=${width};c.height=${height};const x=c.getContext('2d');
   const image=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src;});
   const shot=await image(${JSON.stringify(original)}),brand=await image(${JSON.stringify(brand)});
   const w=c.width,h=c.height,name=${JSON.stringify(name)};
   if(name==='icon'){x.fillStyle='#333531';x.fillRect(0,0,w,h);x.drawImage(brand,0,0,w,h);}
   else if(name==='logo'){x.fillStyle='#333531';x.textAlign='center';x.font='bold 240px "Microsoft YaHei"';x.fillText('鼓足气',w/2,385);x.font='52px "Segoe UI"';x.fillText('puffo-pump!',w/2,485);}
   else{
    x.fillStyle='#f4f3ed';x.fillRect(0,0,w,h);
    if(name==='library-hero'){
      const s=h/850;x.drawImage(shot,w*.36,-h*.03,1000*s,850*s);
      x.strokeStyle='#d9ded5';x.lineWidth=2;x.beginPath();x.moveTo(w*.12,h*.84);x.lineTo(w*.88,h*.84);x.stroke();
    }else if(name==='cover-vertical'){
      x.drawImage(shot,-110,170,820,697);x.fillStyle='#333531';x.font='bold 96px "Microsoft YaHei"';x.fillText('鼓足气',70,145);x.font='28px "Segoe UI"';x.fillText('puffo-pump!',75,195);
    }else{
      const s=h/850;x.drawImage(shot,w*.48,-h*.03,1000*s,850*s);
      x.fillStyle='#333531';x.font='bold '+Math.round(h*.15)+'px "Microsoft YaHei"';x.fillText('鼓足气',w*.08,h*.40);
      x.font=Math.round(h*.042)+'px "Microsoft YaHei"';x.fillText('跟着你的打字节奏，慢慢鼓足气。',w*.08,h*.54);
      x.fillStyle='#697a6b';x.font=Math.round(h*.032)+'px "Segoe UI"';x.fillText('puffo-pump!  /  WINDOWS DESKTOP PET',w*.08,h*.65);
    }
   }
   return c.toDataURL('image/png').split(',')[1];
  })()`);
  fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data,'base64'));
 }
 console.log('Exported 3 real render screenshots and 6 branded assets');app.exit(0);
}catch(e){console.error(e);app.exit(1);}});


