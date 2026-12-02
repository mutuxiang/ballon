const {app,BrowserWindow}=require('electron');
const fs=require('node:fs');
const path=require('node:path');
const output='store-assets/taptap-v5';
fs.mkdirSync(output,{recursive:true});
const uri=(name,type='image/svg+xml')=>'data:'+type+';base64,'+fs.readFileSync(name).toString('base64');
app.whenReady().then(async()=>{try{
 const win=new BrowserWindow({show:false,webPreferences:{sandbox:true}});
 await win.loadURL('data:text/html,<html></html>');
 const ring=fs.readFileSync('store-assets/figma-source/blue-ring-complete.svg','utf8').replace(/<rect\b[^>]*fill="#014BE0"[^>]*\/>/,'');
 fs.writeFileSync(output+'/ring.svg',ring);
 const sources={logo:uri('store-assets/taptap-v2/logo.png','image/png'),ring:uri(output+'/ring.svg'),art:uri(output+'/characters.png','image/png'),cover:uri('store-assets/taptap-v4/cover.png','image/png')};
 const specs=[['logo',2172,724],['banner',2560,1440],['cover',1840,860],['cover-vertical',1600,2400],['square-promo',1800,1800],['library-hero',3840,1240]];
 const audit=[];
 for(const [name,width,height]of specs){const result=await win.webContents.executeJavaScript(`(async()=>{
  const sources=${JSON.stringify(sources)};const load=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error('Invalid source'));i.src=src});
  const logo=await load(sources.logo),art=await load(sources.art),ring=await load(sources.ring);
  const fit=(x,i,l,t,w,h)=>{const s=Math.min(w/i.width,h/i.height);x.drawImage(i,l+(w-i.width*s)/2,t+(h-i.height*s)/2,i.width*s,i.height*s);return {scaleX:s,scaleY:s}};
  const c=document.createElement('canvas');c.width=${width};c.height=${height};const x=c.getContext('2d');const name=${JSON.stringify(name)},audit=[];
  if(name==='logo'){c.width=logo.width;c.height=logo.height;x.drawImage(logo,0,0)}else{x.fillStyle=name==='banner'?'#FFE138':name==='cover-vertical'?'#FF717F':'#BBF492';x.fillRect(0,0,c.width,c.height);
   if(name==='banner'){audit.push(fit(x,logo,640,15,1280,390));audit.push(fit(x,art,230,245,2100,2100))}
   if(name==='cover'){x.drawImage(await load(sources.cover),0,0,c.width,c.height)}
   if(name==='cover-vertical'){audit.push(fit(x,logo,100,80,1400,470));audit.push(fit(x,ring,65,650,1470,1470))}
   if(name==='square-promo'){audit.push(fit(x,logo,160,40,1480,450));audit.push(fit(x,art,250,490,1300,1250))}
   if(name==='library-hero'){audit.push(fit(x,ring,150,140,920,920));audit.push(fit(x,art,1300,30,1240,1180));audit.push(fit(x,ring,2770,140,920,920))}
  }
  return {data:c.toDataURL('image/png').split(',')[1],audit};})()`);
  fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(result.data,'base64'));
  audit.push({name,width,height,transforms:result.audit});console.log(name,width,height);
 }
 fs.writeFileSync(output+'/proportion-audit.json',JSON.stringify(audit,null,2));
 app.quit();
}catch(error){console.error(error);app.exit(1)}});


