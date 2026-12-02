const {build,Platform,Arch}=require('electron-builder');
const {existsSync}=require('node:fs');
const pkg=require('../package.json');
const {validateConfig}=require('../desktop/taptap-launch.cjs');
validateConfig(require('../desktop/taptap-config.json'));
for(const p of ['taptap_client_id.txt','dist/taptap_client_id.txt','vendor/taptap/taptap_client_id.txt'])if(existsSync(p))throw Error('Remove TapTap debug configuration before packaging: '+p);
build({targets:Platform.WINDOWS.createTarget('dir',Arch.x64),publish:'never',config:{...pkg.build,directories:{output:'release-taptap'},extraMetadata:{distributionChannel:'taptap'},extraFiles:[{from:'vendor/taptap/taptap_api.dll',to:'taptap_api.dll'}]}}).catch(error=>{console.error(error.message);process.exitCode=1;});
