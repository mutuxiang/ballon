const crypto=require('node:crypto');
function validateConfig(config){
  if(!config.clientId||!config.clientPublicKey)throw Error('TapTap 启动配置不完整。');
  const key=crypto.createPublicKey({key:Buffer.from(config.clientPublicKey,'base64'),format:'der',type:'spki'});
  if(key.asymmetricKeyType!=='rsa'||key.asymmetricKeyDetails.modulusLength<2048)throw Error('TapTap 客户端公钥格式错误。');
}
function loadTapNative(dllPath){
  const koffi=require('koffi'),lib=koffi.load(dllPath);
  const callbackType=koffi.proto('void BallonTapCallback(uint32_t event, void *data)');
  const register=lib.func('void TapSDK_RegisterCallback(uint32_t event, void *callback)');
  const unregister=lib.func('void TapSDK_UnregisterCallback(uint32_t event, void *callback)');
  return {
    restart:lib.func('bool TapSDK_RestartAppIfNecessary(const char *clientID)'),
    init:lib.func('uint32_t TapSDK_Init(void *error, const char *publicKey)'),
    run:lib.func('void TapSDK_RunCallbacks()'),shutdown:lib.func('bool TapSDK_Shutdown()'),
    client:lib.func('bool TapSDK_GetClientID(void *buffer)'),
    subscribe(handler){const callback=koffi.register((event,data)=>{if(event===1&&data){const state=koffi.decode(data,'uint32_t');setImmediate(()=>handler(state));}},koffi.pointer(callbackType));register(1,callback);return ()=>{unregister(1,callback);koffi.unregister(callback);};}
  };
}
function createTapLaunch({native,config,onPlatformExit,setTimer=setInterval,clearTimer=clearInterval}){
  let initialized=false,timer=null,unsubscribe=null;
  const stop=()=>{if(timer!==null){clearTimer(timer);timer=null;}if(unsubscribe){unsubscribe();unsubscribe=null;}if(initialized){initialized=false;native.shutdown();}};
  return {stop,start(){
    validateConfig(config);
    if(initialized)return true;
    if(native.restart(config.clientId))return false;
    const error=Buffer.alloc(1024),result=native.init(error,config.clientPublicKey);
    if(result!==0){const messages={1:'TapTap SDK 初始化失败。',2:'未找到 TapTap PC 客户端，请安装并从客户端启动游戏。',3:'请从 TapTap PC 客户端启动游戏。',4:'TapTap 客户端版本不匹配，请更新后重试。'};throw Error(messages[result]||'TapTap 启动校验失败。');}
    initialized=true;
    try{
      const client=Buffer.alloc(256);if(!native.client(client)||client.toString('utf8').split('\0')[0]!==config.clientId)throw Error('TapTap 游戏身份不匹配，请从正确的游戏页面启动。');
      unsubscribe=native.subscribe(state=>{if(state===3)onPlatformExit();});
      timer=setTimer(()=>native.run(),16);return true;
    }catch(error){stop();throw error;}
  }};
}
module.exports={createTapLaunch,loadTapNative,validateConfig};
