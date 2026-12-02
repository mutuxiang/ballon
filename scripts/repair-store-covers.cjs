const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const src=f=>'data:image/png;base64,'+fs.readFileSync(path.resolve(f)).toString('base64');
app.whenReady().then(async()=>{try{
 const w=new BrowserWindow({show:false,webPreferences:{sandbox:true}});await w.loadURL('data:text/html,<html></html>');
 for(const [name,width,height] of [['cover',920,430],['cover-vertical',1200,1800],['library-hero',3840,1240]]){
  const b64=await w.webContents.executeJavaScript(`(async()=>{const c=document.createElement('canvas');c.width=${width};c.height=${height};const x=c.getContext('2d');const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});
   const green=await load(${JSON.stringify(src('store-assets/figma-source/source-407-308.png'))}),pink=await load(${JSON.stringify(src('store-assets/figma-source/source-407-274.png'))}),logo=await load(${JSON.stringify(src('store-assets/taptap-v2/logo.png'))}),cn=await load(${JSON.stringify(src('store-assets/figma-source/source-407-266.png'))}),en=await load(${JSON.stringify(src('store-assets/figma-source/source-407-267.png'))}),hero=await load(${JSON.stringify(src('store-assets/taptap-v3/library-hero-generated.png'))});
   const sample=i=>{const t=document.createElement('canvas');t.width=t.height=1;const z=t.getContext('2d');z.drawImage(i,0,0);const p=z.getImageData(0,0,1,1).data;return 'rgb('+p[0]+','+p[1]+','+p[2]+')';};
   const name=${JSON.stringify(name)};x.fillStyle=sample(name==='cover-vertical'?pink:green);x.fillRect(0,0,c.width,c.height);
   if(name==='cover'){x.drawImage(green,480,4,430,424);x.drawImage(logo,5,125,480,160);}
   if(name==='cover-vertical'){x.drawImage(cn,48,60,720,396);x.drawImage(en,825,100,290,181);x.drawImage(pink,60,425,1080,1348);}
   if(name==='library-hero'){const scale=Math.max(c.width/hero.width,c.height/hero.height);x.drawImage(hero,(c.width-hero.width*scale)/2,(c.height-hero.height*scale)/2,hero.width*scale,hero.height*scale);}
   return c.toDataURL('image/png').split(',')[1];})()`);
  fs.writeFileSync('store-assets/taptap-v3/'+name+'.png',Buffer.from(b64,'base64'));console.log(name,width,height);
 }
 app.exit(0);
}catch(e){console.error(e);app.exit(1);}});
