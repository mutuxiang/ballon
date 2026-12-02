const fs=require('node:fs');
const path=require('node:path');
const TIERS=[['fishing',8],['breathe',20],['fresh',40],['tea',65],['wind',95]];
function createPlayProgress(file){
 let data={version:1,hits:0,rounds:0,onboardingSeen:false};
 try{const saved=JSON.parse(fs.readFileSync(file,'utf8'));for(const key of ['hits','rounds'])if(Number.isSafeInteger(saved[key])&&saved[key]>=0)data[key]=saved[key];data.onboardingSeen=saved.onboardingSeen===true;}catch{}
 const state=()=>({...data,unlocked:['none',...TIERS.filter(([,n])=>data.hits>=n).map(([id])=>id)],tiers:TIERS.map(([id,target])=>({id,target,current:data.hits,achieved:data.hits>=target}))});
 function save(){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify(data));fs.renameSync(file+'.tmp',file);return state();}
 return {state,canWear:id=>state().unlocked.includes(id),hit(){data.hits++;return save()},complete(){data.rounds++;return save()},seen(){data.onboardingSeen=true;return save()}};
}
module.exports={createPlayProgress,TIERS};
