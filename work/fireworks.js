// 落币的时间也用于合成碰撞声。最晚一枚在十连换卡前收完尾光。
const coinLandings=[450,505,570,615,680,745];
const winCoins=$('winCoins'),grandFx=$('grandFx');
function clearFlight(){
 if(winCoins.hidden)return;
 winCoins.hidden=true;
 winCoins.width=winCoins.height=1;
}
window.addEventListener('resize',clearFlight);
function coinFlight(box){
 const layer=winCoins.parentElement.getBoundingClientRect();
 const digits=document.createRange();
 digits.selectNodeContents($('balance'));
 const wallet=digits.getBoundingClientRect();
 const right=wallet.left>box.right,k=box.width/420;
 const x0=box.left+box.width*(right?.87:.13),y0=box.top+box.height/2;
 const x1=wallet.right+12,y1=wallet.top+wallet.height/2;
 // 桌面向右抛，手机从左边绕过标题。画布只覆盖路径所在的局部区域。
 const cx=right?(x0+x1)/2:layer.left+5,cy=right?layer.top+18:(y0+y1)/2;
 const left=Math.max(layer.left,Math.min(x0,cx,x1)-55),top=Math.max(layer.top,Math.min(y1,cy)-48);
 const w=Math.ceil(Math.max(x0,x1)+50-left),h=Math.ceil(y0+36-top);
 const dpr=Math.min(2,window.devicePixelRatio||1);
 winCoins.width=Math.ceil(w*dpr);winCoins.height=Math.ceil(h*dpr);
 Object.assign(winCoins.style,{left:left-layer.left+'px',top:top-layer.top+'px',width:w+'px',height:h+'px'});
 const c=winCoins.getContext('2d');
 c.setTransform(dpr,0,0,dpr,-left*dpr,-top*dpr);
 winCoins.hidden=false;
 return elapsed=>{
  if(winCoins.hidden)return;
  if(elapsed>=coinLandings.at(-1)+135){clearFlight();return;}
  c.clearRect(left,top,w,h);
  coinLandings.forEach((arrival,i)=>{
   const t=1+(elapsed-arrival)/390;
   if(t<=0)return;
   if(t>=1){
    const fade=(elapsed-arrival)/135;
    if(fade<1){
     c.globalAlpha=1-fade;
     glint(c,x1,y1,19*(1-fade),'#fff9c6',i);
     c.strokeStyle='#f3a61b';c.lineWidth=2*(1-fade);
     c.beginPath();c.arc(x1,y1,5+17*fade,0,tau);c.stroke();
    }
    return;
   }
   const fan=(i%3-1)*34*k;
   const curve=(a,b,d,u)=>a*(1-u)**2+2*b*u*(1-u)+d*u*u;
   const x=u=>curve(x0,cx+(right?0:fan),x1,u),y=u=>curve(y0,cy+(right?fan:0),y1,u);
   const size=(26+10*k)*Math.min(1,t*6,1.35-t);
   for(let j=4;j>0;j--){
    const u=t-j*.037;
    if(u>0){c.globalAlpha=(5-j)*.2;glint(c,x(u),y(u),(5-j)*1.9,'#fff4a8',u*5);}
   }
   c.save();c.globalAlpha=1;c.translate(x(t),y(t));c.rotate(t*3+i);
   c.scale(.32+.68*Math.abs(Math.cos(t*tau+i)),1);
   c.drawImage(token,-size/2,-size/2,size,size);c.restore();
  });
 };
}

// 烟花画在奖券后面。统一按票面所在位置缩放，左右留出文字和按钮区域。
function jackpotFireworks(w,h,box,frame,short){
 const scale=box.width/420,top=box.top-frame.top,edge=box.left-frame.left;
 grandFx.style.setProperty('--origin-y',top+box.height/2+'px');
 grandFx.hidden=false;
 const flight=coinFlight(box);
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
  if(t>=1||phase!=='jackpot'||reduced()){stopBurst();return;}
  flight(now-start);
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
