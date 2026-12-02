import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTypingMotion} from './typing-motion.js';
test('typing produces bounded pulse and settles after idle',()=>{const m=createTypingMotion();m.input({enabled:true,rate:5,total:5});let moved=false;for(let i=0;i<100;i++){const f=m.update(.016);moved ||= Math.abs(f.width-1)>.001;assert.ok(f.width>=.95&&f.width<=1.05);assert.ok(f.height>=.97&&f.height<=1.03);}assert.ok(moved);m.input({enabled:true,rate:0,total:5});for(let i=0;i<500;i++)m.update(.016);assert.ok(Math.abs(m.update(.016).width-1)<.0001);});
test('reduced motion retains the original proportions',()=>{const m=createTypingMotion();m.input({enabled:true,rate:20,total:100});assert.deepEqual(m.update(.016,true),{width:1,height:1,lean:0});});
