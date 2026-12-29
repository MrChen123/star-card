// 动效层独立于抽取和结算。每次只维护一个自动轨迹、一个短暂的碎屑层和一次庆祝。
const brush=$('brush').getContext('2d'), field=$('bits'), burst=field.getContext('2d');
const sky=field.parentElement, ticket=panel.parentElement;
const tau=Math.PI*2, random=(lo,hi)=>lo+Math.random()*(hi-lo);
const sparkShape=new Path2D('M0 -1 Q.12 -.1 .83 0 Q.12 .1 0 1 Q-.12 .1 -.83 0 Q-.12 -.1 0 -1Z');
const token=document.createElement('canvas');
token.width=token.height=144;
function makeToken(){
 const c=token.getContext('2d');
 c.translate(72,72);c.scale(3,3);
 const grad=c.createLinearGradient(-9,-18,6,16);
 ['#fffaac','#ffe158','#ffb435','#ffce42'].forEach((v,i)=>grad.addColorStop(i/3,v));
 const circle=(r,y,fill,stroke,line)=>{
  c.beginPath();c.arc(0,y,r,0,tau);c.fillStyle=fill;c.fill();
  if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke();}
 };
 c.shadowColor='#57234b66';c.shadowBlur=8;c.shadowOffsetY=4;
 circle(19,2,'#d4761b','#b96112',1.3);
 c.shadowColor='transparent';
 for(let i=-14;i<=14;i+=4){c.fillStyle='#ffd04b';c.fillRect(i,Math.sqrt(19*19-i*i)-1,1.4,3);}
 circle(18.8,-1,grad,'#fff9cd',1.55);
 circle(14.8,-1,grad,'#e79a22',1.4);
 const star=new Path2D('M0 -12 L3.9 -5 L11.7 -3.4 L6.1 2.3 L7.5 10.3 L0 6.6 L-7.5 10.3 L-6.1 2.3 L-11.7 -3.4 L-3.9 -5 Z');
 c.lineJoin='round';c.lineWidth=2.1;c.strokeStyle='#e6881d';c.stroke(star);
 c.fillStyle='#dc731a';c.fill(star);c.translate(0,-2);
 c.fillStyle='#fff9b8';c.fill(star);
 c.strokeStyle='#fffeed';c.lineWidth=2.4;c.lineCap='round';
 c.beginPath();c.arc(0,1,16.8,3.42,4.64);c.stroke();
}
makeToken();
brush.scale(2,2);
let dust=[],tip=null,dustFrame=0,burstFrame=0;
function glint(c,x,y,r,ink,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);c.fillStyle=ink;c.fill(sparkShape);c.restore();
}
function dustTick(now){
 dustFrame=0;brush.clearRect(0,0,420,176);
 for(let i=dust.length-1;i>=0;i--){
  const d=dust[i],t=Math.max(0,now-d.start)/d.life;
  if(t>=1){dust.splice(i,1);continue;}
  const x=d.x+d.dx*t,y=d.y+d.dy*t+55*t*t;
  brush.globalAlpha=Math.min(1,(1-t)*1.6);
  if(d.spark)glint(brush,x,y,d.size*(1-t*.65),d.color,t*1.6);
  else{
   brush.save();brush.translate(x,y);brush.rotate(d.rot+7*t);brush.fillStyle=d.color;
   brush.fillRect(-d.size/2,-1,d.size,1.2+Math.abs(Math.cos(9*t))*1.5);brush.restore();
  }
 }
 brush.globalAlpha=1;
 if(tip){
  const {x,y,auto,angle}=tip;
  if(auto){
   brush.save();brush.translate(x,y);brush.rotate(angle);
   brush.drawImage(token,-24,-24,48,48);brush.restore();
   glint(brush,x-12,y-15,6+2*Math.cos(now*.027),'#fff');
  }else{
   brush.beginPath();brush.arc(x,y,22,0,tau);
   brush.strokeStyle='#fffbd6ca';brush.lineWidth=1.5;brush.stroke();
   glint(brush,x+13,y-16,5,'#fff9b0');
  }
 }
 if(dust.length&&!tip?.auto)dustFrame=requestAnimationFrame(dustTick);
}
function flecks(x,y,dx,dy,auto){
 if(reduced())return;
 const now=performance.now(),n=Math.min(auto?5:7,1+Math.floor(Math.hypot(dx,dy)/7));
 const colors=['#fff','#d0f9ff','#ffed8b','#ddcaff','#fffdeb'];
 for(let i=0;i<n&&dust.length<68;i++){
  const f=i/n;
  dust.push({x:x-dx*f+random(-14,14),y:y-dy*f+random(-14,14),
   dx:random(-32,32)+Math.sign(dx)*9,dy:random(-70,-22),start:now,life:random(200,425),
   size:random(2.4,6.6),rot:random(0,tau),spark:Math.random()<.26,color:colors[Math.floor(Math.random()*colors.length)]});
 }
 tip={x,y,auto,angle:.22*Math.sin(x*.03)+Math.sign(dx)*.27};
 if(auto){
  // 与刮痕在同一帧绘制，即使快速转弯，金币也不会落后一帧。
  cancelAnimationFrame(dustFrame);dustTick(now);
 }else if(!dustFrame)dustFrame=requestAnimationFrame(dustTick);
}
function liftTip(){
 if(!tip)return;
 tip=null;
 if(!dustFrame)dustFrame=requestAnimationFrame(dustTick);
}
function clearDust(){
 cancelAnimationFrame(dustFrame);dustFrame=0;dust=[];tip=null;brush.clearRect(0,0,420,176);
}
function stopBurst(){
 cancelAnimationFrame(burstFrame);burstFrame=0;
 grandFx.hidden=true;clearFlight();
 burst.clearRect(0,0,field.width,field.height);
}
function celebrate(jackpot=false){
 stopBurst();
 if(reduced())return;
 const frame=sky.getBoundingClientRect(),box=panel.getBoundingClientRect();
 const w=frame.width,h=frame.height,dpr=Math.min(2,window.devicePixelRatio||1);
 field.width=Math.round(w*dpr);field.height=Math.round(h*dpr);
 burst.setTransform(dpr,0,0,dpr,0,0);
 const k=box.width/420,mid=box.left-frame.left+box.width/2,cy=box.top-frame.top+box.height/2;
 if(jackpot){jackpotFireworks(w,h,box,frame,sequenceRunning);return;}
 const colors=['#ffdf78','#9cf9ff','#ff9bca','#fffdf4','#ccadff'];
 const count=40,started=performance.now(),pieces=[];
 for(let i=0;i<count;i++){
  const side=i%2?1:-1;
  const reach=Math.max(20,w/2-box.width*.41-10);
  pieces.push({
   side,star:i%3===0,delay:random(0,85),
   life:random(760,1090),
   startX:mid+side*box.width*random(.34,.48),startY:cy+random(-28,23)*k,
   dx:reach*random(.25,1.26),height:k*random(93,189),
   endY:k*random(64,160),size:k*random(4,10),
   tilt:random(0,tau),spin:random(4.2,11.6)*side,color:colors[i%colors.length]
  });
 }
 function drawBurst(now){
  burst.clearRect(0,0,w,h);
  let alive=false;
  for(const s of pieces){
   const t=(now-started-s.delay)/s.life;
   if(t>=1)continue;
   alive=true;if(t<0)continue;
   const x=s.startX+s.side*s.dx*(1-(1-t)**2)+k*7*Math.sin(8*t+s.tilt);
   const y=s.startY-4*s.height*t*(1-t)+s.endY*t*t;
   const size=s.size*Math.min(1,t*10,(1-t)*4),angle=s.tilt+s.spin*t;
   burst.globalAlpha=Math.min(1,t*14,(1-t)*3.4);
   if(s.star){glint(burst,x,y,size,s.color,angle*.4);continue;}
   burst.save();burst.translate(x,y);
   burst.rotate(angle);burst.fillStyle=s.color;
   burst.fillRect(-size/2,-size/4,size,size*(.14+.52*Math.abs(Math.sin(angle))));
   burst.restore();
  }
  burst.globalAlpha=1;
  burstFrame=alive?requestAnimationFrame(drawBurst):0;
 }
 burstFrame=requestAnimationFrame(drawBurst);
}
