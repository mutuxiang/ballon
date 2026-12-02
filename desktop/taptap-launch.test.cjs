const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createTapLaunch}=require('./taptap-launch.cjs');
const config=require('./taptap-config.json');
function fixture(overrides={}){let calls=[],callback;const native={restart:()=>false,init:()=>{calls.push('init');return 0;},client:b=>{b.write(config.clientId);return true;},subscribe:fn=>{callback=fn;calls.push('subscribe');return ()=>calls.push('unsubscribe');},run:()=>calls.push('run'),shutdown:()=>calls.push('shutdown'),...overrides};const launch=createTapLaunch({native,config,onPlatformExit:()=>calls.push('exit'),setTimer:fn=>{calls.push('timer');fn();return 1;},clearTimer:()=>calls.push('clear')});return {launch,calls,event:state=>callback(state)};}
test('restart exits before init',()=>{const f=fixture({restart:()=>true});assert.equal(f.launch.start(),false);assert.deepEqual(f.calls,[]);});
test('initialization failure blocks the desktop',()=>{const f=fixture({init:()=>3});assert.throws(()=>f.launch.start(),/TapTap PC/);assert.deepEqual(f.calls,[]);});
test('mismatched game stops initialized SDK',()=>{const f=fixture({client:()=>false});assert.throws(()=>f.launch.start(),/身份不匹配/);assert.deepEqual(f.calls,['init','shutdown']);});
test('successful init pumps callbacks and cleans up exactly once',()=>{const f=fixture();assert.equal(f.launch.start(),true);assert.equal(f.launch.start(),true);f.event(3);assert.ok(f.calls.includes('exit'));f.launch.stop();f.launch.stop();assert.deepEqual(f.calls,['init','subscribe','timer','run','exit','clear','unsubscribe','shutdown']);});
