function strokePath(points,width){
 ctx.save();ctx.globalCompositeOperation='destination-out';ctx.lineCap=ctx.lineJoin='round';
 ctx.lineWidth=width;ctx.strokeStyle='#000';ctx.beginPath();
 const [x,y]=previous||points[0];ctx.moveTo(x,y);
 for(const [u,v] of points)ctx.lineTo(u+.01,v);
 ctx.stroke();ctx.restore();
 previous=points[points.length-1];
}
// 只有手刮确实留下痕迹后才开始等候。松手和继续按住均从最后一次移动计时。
let revealTimer=0;
function cancelIdleReveal(){
 clearTimeout(revealTimer);revealTimer=0;
}
function waitForPause(){
 const ticket=state.pending;
 if(!ticket||ticket.values.length!==1||!marks.size||phase!=='pending')return;
 cancelIdleReveal();
 revealTimer=setTimeout(()=>{
  revealTimer=0;
  if(phase!=='pending'||state.pending!==ticket||!marks.size)return;
  ctx.clearRect(0,0,420,176);
  reveal();
 },1000);
}
function erase(points){
 const newStroke=previous===null;
 const [firstX,firstY]=previous||points[0];
 let a=firstX,b=firstY;
 for(const [x,y] of points){
  const dx=x-a,dy=y-b,distance=Math.hypot(dx,dy);
  for(let i=0;i<distance;i+=6)mark(a+dx*i/distance,b+dy*i/distance);
  mark(x,y);a=x;b=y;
 }
 strokePath(points,46);
 flecks(a,b,a-firstX,b-firstY,false);
 const ratio=marks.size*64*2/(420*176);
 progress(ratio);
 if(ratio>=1)reveal();
 else if(newStroke||!revealTimer||points.some(([x,y])=>x!==firstX||y!==firstY))waitForPause();
}
function point(e){
 if(phase!=='pending'||pointer!==e.pointerId)return;
 const box=foil.getBoundingClientRect();
 const samples=e.getCoalescedEvents?.()||[];
 const list=samples.length?samples:[e];
 erase(list.map(p=>[
  Math.min(420,Math.max(0,(p.clientX-box.left)*420/box.width)),
  Math.min(176,Math.max(0,(p.clientY-box.top)*176/box.height))
 ]));
}
foil.addEventListener('pointerdown',e=>{
 if(phase!=='pending'||e.button!==0||pointer!==null)return;
 pointer=e.pointerId;previous=null;panel.classList.add('touched');
 try{foil.setPointerCapture(pointer);}catch{}
 point(e);
});
foil.addEventListener('pointermove',point);
for(const name of ['pointerup','pointercancel','lostpointercapture'])foil.addEventListener(name,e=>{
 if(e.pointerId===pointer)releaseBrush();
});

// 按时间采样蛇形轨迹，掉帧时补齐拐角。自动路径只做绘制，无需逐点计算手动刮开面积。
function sweep(quick,done){
 const lanes=quick?3:4,duration=quick?720:1260,pitch=176/lanes;
 const from=quick?0:Math.min(1,marks.size*64*2/(420*176));
 const started=performance.now();
 let lastP=0,previousFrame;
 function path(p){
  const u=p*lanes,row=Math.min(lanes-1,Math.floor(u)),s=u-row;
  const f=s*s*(3-2*s),x=22+376*(row%2?1-f:f);
  const corner=Math.min(lanes-1,Math.max(0,Math.round(u)));
  const t=Math.max(0,Math.min(1,(u-corner+.19)/.38));
  const y=pitch*(.5+corner+(corner>0&&corner<lanes?t*t*(3-2*t)-1:0));
  return [x,y];
 }
 function frame(now){
  if(phase!=='auto')return;
  // 对十连限制单帧的推进量，避免页面切回前台或首帧延迟时整张瞬间消失。
  const elapsed=quick?Math.min(64,Math.max(0,now-(previousFrame??now))):now-started;
  previousFrame=now;
  const p=quick?Math.min(1,lastP+elapsed/duration):Math.max(lastP,Math.min(1,elapsed/duration));
  const points=[],steps=Math.max(1,Math.ceil((p-lastP)*lanes*45));
  if(!previous)points.push(path(0));
  for(let j=1;j<=steps;j++)points.push(path(lastP+(p-lastP)*j/steps));
  const [a,b]=previous||points[0];
  strokePath(points,quick?62:48);
  const [x,y]=previous;
  flecks(x,y,x-a,y-b,true);progress(from+(1-from)*p);lastP=p;
  if(p<1)scratchFrame=requestAnimationFrame(frame);
  else{scratchFrame=0;releaseBrush();done();}
 }
 scratchFrame=requestAnimationFrame(frame);
}
function autoScratch(){
 if(phase!=='pending'||!state.pending)return;
 if(reduced()){reveal(true);return;}
 cancelIdleReveal();releaseBrush();setPhase('auto');controls();
 sweep(false,()=>reveal());
}
function motionChange(){
 if(!reduced())return;
 stopMotion();
 if(sequenceRunning)return;
 if(phase==='auto')reveal(true);
 else if(locked){clearTimeout(unlockTimer);locked=false;controls();}
}
if(motionSetting.addEventListener)motionSetting.addEventListener('change',motionChange);
else motionSetting.addListener?.(motionChange);
