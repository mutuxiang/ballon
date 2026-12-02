import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mountPetHitTest} from './pet-hit-test.js';

test('rendered alpha controls hit area in CSS coordinates at different backing scales',()=>{
  const saved={innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight};
  globalThis.innerWidth=400;globalThis.innerHeight=300;
  try{
    for(const scale of [1,1.5,2]){
      let action,alpha=255;const hits=[],reads=[];
      const gl={drawingBufferWidth:400*scale,drawingBufferHeight:300*scale,RGBA:6408,UNSIGNED_BYTE:5121,
        readPixels(x,y,w,h,format,type,pixel){assert.equal(format,this.RGBA);assert.equal(type,this.UNSIGNED_BYTE);reads.push({x,y});pixel[3]=alpha;}};
      const update=mountPetHitTest({getContext:()=>gl},{onAction:f=>action=f,hitTest:v=>hits.push(v)});
      update();assert.equal(reads.length,0);
      action({type:'cursor',value:{x:200,y:100}});update();
      assert.deepEqual(reads.at(-1),{x:200*scale,y:300*scale-1-100*scale});assert.equal(hits.at(-1),true);
      update();assert.equal(reads.length,1,'read only once per cursor sample');
      alpha=0;action({type:'cursor',value:{x:200,y:100}});update();assert.equal(hits.at(-1),false);
      for(const point of [{x:-1,y:0},{x:400,y:100},{x:10,y:300}]){
        action({type:'cursor',value:point});update();assert.equal(hits.at(-1),false);
      }
      assert.equal(reads.length,2,'outside points must not read outside the render target');
    }
  }finally{
    for(const [key,value] of Object.entries(saved))if(value===undefined)delete globalThis[key];else globalThis[key]=value;
  }
});
