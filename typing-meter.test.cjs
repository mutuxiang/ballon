const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createTypingMeter}=require('./desktop/typing-meter.cjs');
test('frequency decays to zero after idle and reset clears history',()=>{let t=0;const m=createTypingMeter({now:()=>t});for(let i=0;i<20;i++){m.hit();t+=100;}assert.equal(m.sample().rate,4);t+=5000;assert.equal(m.sample().rate,0);m.hit();m.reset();assert.equal(m.sample().rate,0);});
test('simultaneous input is bounded and does not expose key content',()=>{let t=0;const m=createTypingMeter({now:()=>t});for(let i=0;i<1000;i++)m.hit();assert.deepEqual(m.sample(),{rate:.2,total:1});t=40;m.hit();assert.equal(m.sample().rate,.4);});
