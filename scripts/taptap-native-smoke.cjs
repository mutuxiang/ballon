const {app}=require('electron');
const path=require('node:path');
app.whenReady().then(()=>{
 try{
  const root=path.resolve('release-taptap/win-unpacked');
  const pkg=require(path.join(root,'resources/app.asar/package.json'));
  if(pkg.distributionChannel!=='taptap')throw Error('Channel missing');
  const bridge=require(path.join(root,'resources/app.asar/desktop/taptap-launch.cjs'));
  const config=require(path.join(root,'resources/app.asar/desktop/taptap-config.json'));
  bridge.validateConfig(config);
  const native=bridge.loadTapNative(path.join(root,'taptap_api.dll'));
  const result=native.init(Buffer.alloc(1024),config.clientPublicKey);
  if(result===0)native.shutdown();
  if(![0,1,2,3,4].includes(result))throw Error('Invalid result '+result);
  console.log('PACKAGED SDK PASS; actual SDK initialization result='+result+' (not a platform-launched end-to-end test)');
  app.exit(0);
 }catch(error){console.error(error);app.exit(1);}
});
