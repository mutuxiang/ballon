const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
app.whenReady().then(async()=>{try{
 const w=new BrowserWindow({show:false,webPreferences:{sandbox:true}});await w.loadURL('data:text/html,<html></html>');
 const lines=['AI 素材使用说明','鼓足气 / Windows 桌宠版','开发者：象的工作室','TapTap 游戏 ID：1120305','','制作工具：OpenAI imagegen','使用范围：摸鱼、顺气、散班味、续命、放风等主题的静态装饰图片。','素材在制作阶段生成，随客户端打包；运行时在本机读取。','','本游戏不向玩家提供生成式 AI 服务。','不将玩家键盘输入、照片或相机画面提交给 AI 服务。','本游戏不提供在线生成文字、图片、音频或视频的功能。','','开发者确认：不包含需要第三方授权的角色、商标或音乐。','','说明日期：2026 年 12 月 2 日','本文件为开发者准备的素材说明，不代表平台审核结论。'];
 const d=await w.webContents.executeJavaScript(`(()=>{const c=document.createElement('canvas');c.width=1600;c.height=2000;const x=c.getContext('2d');x.fillStyle='#fffdf7';x.fillRect(0,0,1600,2000);let y=170;for(const [i,line] of ${JSON.stringify(lines)}.entries()){x.fillStyle=i===0?'#293d31':'#35453b';x.font=(i===0?'bold 72px':'36px')+' "Microsoft YaHei"';x.fillText(line,110,y);y+=i===0?120:80;}return c.toDataURL('image/png').split(',')[1];})()`);
 fs.writeFileSync('release-prep/assets/ai-statement.png',Buffer.from(d,'base64'));app.exit(0);
}catch(e){console.error(e);app.exit(1);}});
