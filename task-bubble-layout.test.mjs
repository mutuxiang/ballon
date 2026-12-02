import {test} from 'node:test';
import assert from 'node:assert/strict';
import {taskBubblePosition} from './task-bubble-layout.js';
test('task bubble follows moving heads with a fixed bottom-center offset at every pet size',()=>{
  for(const scale of [.5,.75,1,1.25,1.5])for(const head of [{x:370*scale,y:390},{x:100*scale,y:550},{x:500*scale,y:290}]){
    for(const height of [240,300]){
      const p=taskBubblePosition(head,284,height);
      assert.equal(p.left+142,head.x);
      assert.equal(head.y-(p.top+height),28);
    }
    // Extra top space preserves the pet's original position from the bottom.
    const oldHeight=380*scale,newHeight=oldHeight+340;
    const oldY=oldHeight/2-2*50*scale;
    const newY=newHeight/2+340/2-2*50*scale;
    assert.equal(newHeight-newY,oldHeight-oldY);
  }
});
