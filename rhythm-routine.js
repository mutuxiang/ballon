export const MUSIC_BEAT=.6;
export const KEY_MOVES={KeyW:['up','left'],KeyA:['left','left'],KeyS:['down','left'],KeyD:['right','left'],KeyI:['up','right'],KeyJ:['left','right'],KeyK:['down','right'],KeyL:['right','right']};
export function rhythmRoutine(){const phrase=['up','right','down','left','left','up','right','down'],tilts=[-.95,.55,.25,-.7,.85,-.35,0,.95,-.55,.35];return {bpm:100,beat:MUSIC_BEAT*2,hitWindow:.24,hitGoal:15,disableBarrage:true,notes:Array.from({length:40},(_,i)=>({action:phrase[i%8],side:i%2?'right':'left',approachAngle:(i%2?0:Math.PI)+tilts[i%tilts.length],hitAt:3.6+i*MUSIC_BEAT*2}))};}
export function keyFor(note){return Object.entries(KEY_MOVES).find(([,v])=>v[0]===note.action&&v[1]===note.side)?.[0].slice(3)||'';}
