// The bubble's bottom center stays 28 CSS pixels above the projected head.
// Native pet windows reserve extra transparent headroom rather than clamping it.
export function taskBubblePosition(head,width,height){
  return {left:head.x-width/2,top:head.y-height-28};
}
