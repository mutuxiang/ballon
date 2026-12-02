const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const source=(f,type='image/png')=>'data:'+type+';base64,'+fs.readFileSync(path.resolve(f)).toString('base64');
app.whenReady().then(async()=>{try{
 const w=new BrowserWindow({show:false,webPreferences:{sandbox:true}});await w.loadURL('data:text/html,<html></html>');
 const out=await w.webContents.executeJavaScript(`(async()=>{const c=document.createElement('canvas');c.width=1840;c.height=860;const x=c.getContext('2d');const load=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s;});
 const ring=await load(${JSON.stringify(source('store-assets/figma-source/blue-ring-complete.svg','image/svg+xml'))}),cn=await load(${JSON.stringify(source('store-assets/figma-source/wordmark-407-266.svg','image/svg+xml'))}),en=await load(${JSON.stringify(source('store-assets/figma-source/wordmark-407-267.svg','image/svg+xml'))});
 const tmp=document.createElement('canvas');tmp.width=tmp.height=1;const z=tmp.getContext('2d');z.drawImage(ring,0,0);const p=z.getImageData(0,0,1,1).data;x.fillStyle='rgb('+p[0]+','+p[1]+','+p[2]+')';x.fillRect(0,0,c.width,c.height);
 const place=(i,left,top,width,height)=>{const scale=Math.min(width/i.width,height/i.height),dw=i.width*scale,dh=i.height*scale;x.drawImage(i,left+(width-dw)/2,top+(height-dh)/2,dw,dh);return {sx:scale,sy:scale};};
 const audit=[];audit.push(place(ring,20,15,830,830));audit.push(place(cn,885,110,835,430));audit.push(place(en,1240,570,460,260));
 return {image:c.toDataURL('image/png').split(',')[1],audit};})()`);
 fs.writeFileSync('store-assets/taptap-v4/cover.png',Buffer.from(out.image,'base64'));fs.writeFileSync('store-assets/taptap-v4/proportion-audit.json',JSON.stringify(out.audit,null,2));console.log('Exported blue original-art cover with equal X/Y scale');app.exit(0);
}catch(e){console.error(e);app.exit(1);}});
