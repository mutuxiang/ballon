export function placeCoach(head,viewport,bubble,scoreboard,body){
 const margin=16,gap=76;
 const leftFits=head.x-gap-bubble.width>=margin,rightFits=head.x+gap+bubble.width<=viewport.width-margin;
 const preferLeft=body&&head.x<body.centerX-20;
 const side=preferLeft&&leftFits?'left':!preferLeft&&rightFits?'right':leftFits?'left':'right';
 let desired=side==='right'?head.x+gap:head.x-gap-bubble.width;
 if(body){if(side==='right')desired=Math.max(desired,body.right+20);else desired=Math.min(desired,body.left-20-bubble.width);}
 const left=Math.max(margin,Math.min(viewport.width-bubble.width-margin,desired));
 const maxTop=Math.max(margin,viewport.height-bubble.height-76);
 let top=Math.max(margin,Math.min(maxTop,head.y-52));
 if(scoreboard&&left<scoreboard.right&&left+bubble.width>scoreboard.left&&top<scoreboard.bottom+12&&top+bubble.height>scoreboard.top){top=Math.min(maxTop,scoreboard.bottom+12);}
 const tail=Math.max(20,Math.min(bubble.height-32,head.y-top-8));
 return {left,top,side,tail};
}
