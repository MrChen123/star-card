// 烟花画在奖券后面。统一按票面所在位置缩放，左右留出文字和按钮区域。
function jackpotFireworks(w,h,box,frame,short){
 const scale=box.width/420,top=box.top-frame.top,edge=box.left-frame.left;
 const duration=short?895:1740,start=performance.now();
 const palette=[['#ffad2f','#fff6a4'],['#fd74ca','#ffe3ee'],['#8adfff','#ecffff']];
 const shells=[];
 function shell(right,y,delay,radius,inks,inset){
  const x=right?w-inset:inset;
  const tails=Array.from({length:27},(_,i)=>{
   const angle=tau*(i+random(-.2,.2))/27;
   const length=radius*random(.75,1.1)*(i%3===0?.61:1);
   return {dx:Math.cos(angle)*length,dy:Math.sin(angle)*length,size:random(1.1,2.1)*scale,
    turn:random(0,tau),bright:i%3!==0,star:i%5===1};
  });
  shells.push({x,y,delay,radius,inks,tails});
 }
 // 窄屏时把主烟花移到绶带上方的空位，次烟花缩进奖券两侧的留白。
 const radius=Math.min(w*.142,102*scale),inset=Math.max(w*.148,edge*.72);
 const sideRadius=Math.min(radius*.8,edge*.68);
 shell(false,top*.40,.01,radius,palette[0],inset);
 shell(true,top*.46,.09,radius*.94,palette[1],inset);
 shell(false,top+box.height*.7,.24,sideRadius,palette[2],edge*.4);
 shell(true,top+box.height*.64,.31,sideRadius,palette[0],edge*.4);
 if(!short){
  shell(false,top*.28,.46,radius*.7,palette[1],inset+w*.08);
  shell(true,top*.30,.53,radius*.74,palette[0],inset+w*.08);
 }
 const coins=Array.from({length:short?14:24},(_,i)=>{
  const side=i%2?1:-1;
  return {side,delay:random(0,short?.21:.33),life:random(.46,.66),
   x:w/2+side*box.width*.47,y:top+box.height*random(.38,.92),
   reach:edge*random(.58,1.22),rise:scale*random(116,246),size:scale*random(17,35),
   spin:random(6,12),angle:random(0,tau)};
 });
 function paintShell(s,t){
  if(t<=0||t>=1)return;
  const ctx=burst;
  ctx.save();ctx.translate(s.x,s.y);
  const r=s.radius,p=1-(1-t)**2.5,trail=p*(.24+.76*t);
  const head=r*t*t*.5,tail=head*t;
  const glow=ctx.createRadialGradient(0,0,0,0,0,r*.9);
  glow.addColorStop(0,s.inks[1]);glow.addColorStop(1,'transparent');
  ctx.globalAlpha=.62*(1-t)**3;
  ctx.fillStyle=glow;ctx.fillRect(-r,-r,2*r,2*r);
  ctx.lineCap='round';
  for(const f of s.tails){
   const x=p*f.dx,y=p*f.dy+head;
   const alpha=Math.min(1,8*t,1.55*(1-t))*(.84+.16*Math.cos(f.turn+17*t));
   ctx.globalAlpha=alpha*.8;ctx.strokeStyle=f.bright?s.inks[0]:s.inks[1];ctx.lineWidth=f.size*(1.25-.65*t);
   ctx.beginPath();ctx.moveTo(trail*f.dx,trail*f.dy+tail);ctx.lineTo(x,y);ctx.stroke();
   ctx.globalAlpha=alpha;
   if(f.star)glint(ctx,x,y,f.size*(4.7-2.2*t),s.inks[1],t*1.2);
   else{ctx.fillStyle=s.inks[1];ctx.beginPath();ctx.arc(x,y,f.size,0,tau);ctx.fill();}
  }
  ctx.restore();
 }
 function paint(now){
  const t=Math.max(0,(now-start)/duration);
  burst.clearRect(0,0,w,h);
  if(t>=1||phase!=='jackpot'||reduced()){burstFrame=0;return;}
  burst.save();burst.globalCompositeOperation='lighter';
  for(const s of shells)paintShell(s,(t-s.delay)/(short?.65:.465));
  burst.restore();
  for(const coin of coins){
   const u=(t-coin.delay)/coin.life;
   if(u<=0||u>=1)continue;
   const spin=coin.angle+coin.spin*u;
   const x=coin.x+coin.side*coin.reach*(1-(1-u)**2);
   const y=coin.y-4*coin.rise*u*(1-u)+100*scale*u*u;
   const size=coin.size*Math.min(1,u*8,(1-u)*4);
   burst.save();burst.globalAlpha=Math.min(1,u*10,(1-u)*3);
   burst.translate(x,y);burst.rotate(.6*Math.sin(spin));burst.scale(.17+.83*Math.abs(Math.cos(spin)),1);
   burst.drawImage(token,-size/2,-size/2,size,size);
   burst.restore();
  }
  burstFrame=requestAnimationFrame(paint);
 }
 burstFrame=requestAnimationFrame(paint);
}
