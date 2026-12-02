const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const source=id=>'data:image/png;base64,'+fs.readFileSync(path.resolve('store-assets/figma-source/source-407-'+id+'.png')).toString('base64');
const logo='data:image/png;base64,'+fs.readFileSync(path.resolve('store-assets/taptap-v2/logo.png')).toString('base64');
app.whenReady().then(async()=>{try{
 const w=new BrowserWindow({show:false,webPreferences:{sandbox:true}});await w.loadURL('data:text/html,<html></html>');
 const specs=[['banner',1920,1080],['cover',920,430],['cover-vertical',1200,1800],['library-hero',3840,1240],['square-promo',1440,1440]];
 for(const [name,width,height] of specs){const data=await w.webContents.executeJavaScript(`(async()=>{
  const c=document.createElement('canvas');c.width=${width};c.height=${height};const x=c.getContext('2d');
  const load=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src;});
  const green=await load(${JSON.stringify(source('308'))}),pink=await load(${JSON.stringify(source('274'))}),cn=await load(${JSON.stringify(source('266'))}),en=await load(${JSON.stringify(source('267'))}),logo=await load(${JSON.stringify(logo)});
  const sample=i=>{const p=document.createElement('canvas');p.width=p.height=1;const z=p.getContext('2d');z.drawImage(i,0,0);const q=z.getImageData(0,0,1,1).data;return 'rgb('+q[0]+','+q[1]+','+q[2]+')';};
  const name=${JSON.stringify(name)},w=c.width,h=c.height;
  x.fillStyle=sample(name==='cover-vertical'?pink:green);x.fillRect(0,0,w,h);x.fillStyle='#101307';
  if(name==='banner'){
   x.drawImage(green,935,65,970,958);x.drawImage(logo,45,230,920,307);
   x.font='28px "Microsoft YaHei"';x.fillText('桌面陪伴 / DESKTOP COMPANION',95,108);
   x.font='43px "Microsoft YaHei"';x.fillText('跟着打字节奏，慢慢鼓足气。',95,645);
   x.font='25px "Microsoft YaHei"';x.fillText('无需额外硬件 · 专注陪伴 · 主题换装',98,715);
  }else if(name==='cover'){
   x.drawImage(green,486,0,435,430);x.drawImage(logo,10,100,478,160);
   x.font='16px "Segoe UI"';x.fillText('DESKTOP COMPANION',36,60);
   x.font='22px "Microsoft YaHei"';x.fillText('打字时，陪你慢慢鼓足气。',36,326);
  }else if(name==='cover-vertical'){
   x.drawImage(cn,48,60,720,396);x.drawImage(en,825,100,290,181);
   x.drawImage(pink,60,425,1080,1348);
   x.fillStyle='#fff5df';x.font='28px "Microsoft YaHei"';x.fillText('键盘互动 × 桌面陪伴',825,345);
  }else if(name==='library-hero'){
   x.drawImage(green,2240,67,1120,1105);
  }else{
   x.drawImage(logo,70,15,1300,433);x.drawImage(green,180,350,1080,1066);
  }
  return c.toDataURL('image/png').split(',')[1];
 })()`);fs.writeFileSync(path.resolve('store-assets/taptap-v2/'+name+'.png'),Buffer.from(data,'base64'));console.log(name,width,height);}
 app.exit(0);
}catch(e){console.error(e);app.exit(1);}});
