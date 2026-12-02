const {app,BrowserWindow,screen}=require('electron');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
app.setPath('userData',path.join(app.getPath('temp'),'ballon-pet-ui-qa-'+process.pid));
const output=path.resolve(__dirname,'../output/runtime-qa');fs.mkdirSync(output,{recursive:true});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let cursor={x:-10000,y:-10000};
app.whenReady().then(()=>{screen.getCursorScreenPoint=()=>cursor;});
const ignored=new Map(),originalIgnore=BrowserWindow.prototype.setIgnoreMouseEvents;
BrowserWindow.prototype.setIgnoreMouseEvents=function(value,options){ignored.set(this.id,value);return originalIgnore.call(this,value,options);};
const timeout=setTimeout(()=>{console.error('Pet UI QA timeout');app.exit(1);},60000);
require('../desktop/main.cjs');
app.whenReady().then(async()=>{
  try{
    await sleep(2500);
    const pet=BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().includes('index.html'));
    assert.ok(pet);
    const js=code=>pet.webContents.executeJavaScript(code);
    await js("localStorage.removeItem('puffo-pump-skin-tasks-v2');location.reload()");await sleep(1200);
    await js("document.querySelector('#play').click()");
    const results=[];
    for(const scale of [.5,1,1.5]){
      pet.setSize(Math.round(740*scale),Math.round(380*scale+340));
      pet.webContents.send('pet:action',{type:'size',value:scale});await sleep(350);
      const image=await pet.webContents.capturePage(),size=image.getSize(),bitmap=image.toBitmap();
      const css=await js('({width:innerWidth,height:innerHeight})');
      let solid=null;
      for(let y=0;y<size.height&&!solid;y++)for(let x=0;x<size.width;x++)if(bitmap[(y*size.width+x)*4+3]>240){solid={x:(x+.5)*css.width/size.width,y:(y+.5)*css.height/size.height};break;}
      assert.ok(solid,'visible character pixels');
      const bounds=pet.getBounds();
      cursor={x:bounds.x+solid.x,y:bounds.y+solid.y};await sleep(180);
      assert.equal(ignored.get(pet.id),false,'visible character receives mouse');
      cursor={x:bounds.x+2,y:bounds.y+2};await sleep(180);
      assert.equal(ignored.get(pet.id),true,'transparent headroom passes mouse through');
      // Drag capture must survive moving off the visible silhouette.
      await js("window.desktopPet.drag('start')");await sleep(120);
      assert.equal(ignored.get(pet.id),false);
      await js("window.desktopPet.drag('end')");await sleep(120);
      assert.equal(ignored.get(pet.id),true);
      results.push({scale,solid,transparentPassThrough:true,dragCapture:true});
      fs.writeFileSync(path.join(output,'pet-hit-area-'+scale+'.png'),image.toPNG());
    }
    // Start a real task and charge through the same IPC path as the keyboard.
    await js('Date.now=(()=>{const realNow=Date.now;return ()=>realNow()+45000;})();void 0');await sleep(350);
    assert.equal(await js("document.querySelector('.pet-task-bubble').hidden"),false);
    const beat=async side=>{pet.webContents.send('pet:action',{type:'pedal',value:{side,down:true}});pet.webContents.send('pet:action',{type:'pedal',value:{side,down:false}});await sleep(180);};
    await beat('left');await beat('right');
    assert.equal(await js("document.querySelector('[role=progressbar]').style.display"),'none');
    fs.writeFileSync(path.join(output,'task-without-focus-bar.png'),(await pet.webContents.capturePage()).toPNG());
    await js('Date.now=(()=>{const realNow=Date.now;return ()=>realNow()+11000;})();void 0');await sleep(350);
    assert.equal(await js("document.querySelector('.pet-task-bubble').hidden"),true);
    assert.equal(await js("document.querySelector('[role=progressbar]').style.display"),'block');
    assert.equal(await js('Boolean(window.dancer.simulation.superMode)'),false);
    fs.writeFileSync(path.join(output,'focus-bar-after-task-bubble.png'),(await pet.webContents.capturePage()).toPNG());
    await js('window.desktopPet.menu()');await sleep(350);
    const menu=BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().includes('pet-menu.html'));
    assert.ok(menu,'context menu still opens');
    if(menu.webContents.isLoading())await new Promise(resolve=>menu.webContents.once('did-finish-load',resolve));
    assert.equal(await menu.webContents.executeJavaScript("Boolean(document.querySelector('[data-action=exercise]'))"),true);
    console.log(JSON.stringify({results,taskAndFocusExclusive:true,chargePreserved:true,menu:true}));
    clearTimeout(timeout);app.quit();
  }catch(error){console.error(error);clearTimeout(timeout);app.exit(1);}
});
