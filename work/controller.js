// 一次只保留每个元素的最后一段反馈，重置或切换动态偏好时统一清理。
const running=new Map();
function motion(node,frames,duration,delay=0){
 if(!node||!node.animate||reduced())return;
 running.get(node)?.cancel();
 const anim=node.animate(frames,{duration,delay,easing:'cubic-bezier(.22,.68,.24,1)',fill:'backwards'});
 running.set(node,anim);
 anim.oncancel=anim.onfinish=()=>{if(running.get(node)===anim)running.delete(node);};
}
function stopMotion(){
 for(const anim of running.values())anim.cancel();
 running.clear();clearDust();stopBurst();window.stopCoinSound?.();
}
function deal(quick){
 motion(ticket,quick?[
  {transform:'translateX(8%) translateY(4px) rotate(2.2deg) scale(.955)',opacity:.72},
  {transform:'translateX(-.6%) rotate(-.3deg) scale(1.004)',opacity:1,offset:.76},
  {transform:'none',opacity:1}
 ]:[
  {transform:'translateY(7px) scale(.964)'},
  {transform:'translateY(-3px) scale(1.015)',offset:.54},
  {transform:'none'}
 ],quick?210:365);
}
function prizeMotion(jackpot,inSeries,amount=0,playSound=true){
 if(amount>0&&playSound)playRewardSound(amount,jackpot);
 if(reduced())return;
 if(jackpot&&amount>0&&!document.hidden)try{navigator.vibrate?.([24,34,56]);}catch{}
 const short=inSeries&&!jackpot;
 const duration=short?235:jackpot?580:420;
 motion($('total'),[
  {transform:'scale(.84)',opacity:.72},{transform:'scale('+(jackpot?1.16:1.085)+')',opacity:1,offset:.52},
  {transform:'scale(.983)',offset:.8},{transform:'none'}
 ],duration);
 motion($('what'),[{transform:'translateY(-5px)',opacity:.45},{transform:'none',opacity:1}],duration*.6);
 motion($('delta'),[{transform:'translateY(5px)',opacity:.36},{transform:'none',opacity:1}],duration*.58,duration*.18);
 if(jackpot||!inSeries){
  motion(ticket,[{transform:'scale(.99)'},{transform:'scale('+(jackpot?1.035:1.014)+')',offset:.45},{transform:'none'}],duration);
 }
 if(amount>0)celebrate(jackpot);
}
function paintBatch(series,known,active){
 const grid=$('batch');
 if(!series){grid.replaceChildren();delete grid.dataset.batch;return;}
 if(grid.dataset.batch!==String(series.id)){
  grid.dataset.batch=String(series.id);grid.replaceChildren();
  for(let i=0;i<10;i++){
   const chip=document.createElement('span'),index=document.createElement('i');
   index.textContent='#'+(i+1);chip.append(index,document.createTextNode('···'));grid.append(chip);
  }
 }
 for(let i=0;i<10;i++){
  const chip=grid.children[i],v=series.values[i],shown=i<known;
  const fresh=shown&&chip.lastChild.data==='···';
  const next=shown?'+'+v:'···';
  if(chip.lastChild.data!==next)chip.lastChild.data=next;
  chip.className=shown?(v===50?'bigwin':''):active&&phase==='auto'&&i===known?'current':'upcoming';
  if(fresh&&active)motion(chip,[
   {transform:'translateY(3px) scale(.89)',opacity:.66},
   {transform:'translateY(-2px) scale(1.06)',opacity:1,offset:.57},{transform:'none'}
  ],v===50?510:290);
 }
}
let scratchFrame=0;
function stopSequence(){
 cancelIdleReveal();
 cancelAnimationFrame(scratchFrame);scratchFrame=0;
 clearTimeout(autoTimer);sequenceRunning=false;
}
function init(){
 stopSequence();stopMotion();clearTimeout(unlockTimer);
 last=null;page=0;expanded=null;locked=false;document.body.classList.remove('instant');
 rollDay();setPhase(state.pending?'pending':'idle');showPrize(state.pending,false);
 coat(!!state.pending);controls();renderHistory();
 if(state.pending&&state.pending.values.length===10)startSequence();
}
// 空格单抽后焦点会移到“一键刮开”，按住同一次空格不能顺带激活它。
document.addEventListener('keydown',e=>{
 if(e.key!==' '||e.isComposing||e.defaultPrevented||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||modal.open)return;
 if(e.repeat&&document.activeElement===$('auto')){e.preventDefault();return;}
 const single=$('single');
 if(e.repeat||document.activeElement!==document.body||single.hidden||single.disabled)return;
 e.preventDefault();
 single.click();
});
function draw(count){
 if(locked||state.pending||![1,10].includes(count))return;
 rollDay();if(state.used+count>LIMIT||state.balance<COST*count){controls();return;}
 const values=Array.from({length:count},pick);
 const b={id:state.serial+1,at:Date.now(),values,revealed:0};
 state={...state,pending:b,serial:b.id,balance:state.balance+change(b),used:state.used+count};save();
 stopMotion();last=null;document.body.classList.remove('instant');
 if(count===10){startSequence(true);return;}
 setPhase('pending');showPrize(b,false);coat(true);controls();deal(false);
 $('auto').focus({preventScroll:true});
}
function reveal(skip=false){
 if(!state.pending)return;
 const values=state.pending.values.slice();
 const revealed=state.pending.revealed||0;
 const single=values.length===1;
 const jackpot=state.pending.values.includes(50);
 // 逐张揭晓时已为每张大奖放过烟花。十连汇总只保留静态奖章，避免重复庆祝。
 const quiet=skip||reduced()||state.pending.values.length===10;
 stopSequence();releaseBrush();
 if(quiet){stopMotion();document.body.classList.add('instant');}
 state.pending.revealed=state.pending.values.length;
 last=state.pending;state.pending=null;state.history.unshift(last);state.history.length=Math.min(100,state.history.length);
 save();page=0;expanded=null;locked=!reduced();
 setPhase(jackpot?'jackpot':'result');showPrize(last,true);
 if(quiet)ctx.clearRect(0,0,420,176);
 controls(!quiet);renderHistory();
 if(single)prizeMotion(jackpot,false,totalOf(last));
 else if(skip){
  const remaining=values.slice(revealed),amount=remaining.reduce((sum,value)=>sum+value,0);
  if(amount>0)playRewardSound(amount,remaining.includes(50),true);
 }
 if(locked)unlockTimer=setTimeout(()=>{locked=false;controls();},quiet?250:jackpot?580:420);
}
function startSequence(focusSkip=false){
 const batch=state.pending;
 if(!batch||batch.values.length!==10||sequenceRunning)return;
 // 逐张揭晓属于十连流程。系统偏好只控制装饰动效，跳过由玩家决定。
 if((batch.revealed||0)>=10){friends.hidden=true;reveal(true);return;}
 sequenceRunning=true;locked=true;
 function next(){
  if(!sequenceRunning||state.pending!==batch)return;
  const index=batch.revealed||0;
  if(index>=10){reveal();return;}
  const segment={id:batch.id,at:batch.at,values:[batch.values[index]]};
  const label='十连第 '+(index+1)+' 张';
  stopBurst();setPhase('auto');showPrize(segment,false);$('what').textContent=label;
  coat(true,'第 '+(index+1)+' / 10 张 · 自动刮开');controls();deal(true);
  // 让完整的新票面先显示，再开始刮除。换卡、刮开和停留期间都可以跳过。
  autoTimer=setTimeout(()=>{
   if(!sequenceRunning||state.pending!==batch)return;
   sweep(true,()=>{
    if(!sequenceRunning||state.pending!==batch)return;
    batch.revealed=index+1;save();
    const jackpot=segment.values[0]===50;
    setPhase(jackpot?'jackpot':'result');showPrize(segment,true);$('what').textContent=label;
    controls(true);prizeMotion(jackpot,true,segment.values[0]);
    autoTimer=setTimeout(next,jackpot?960:index===9?720:480);
   });
  },180);
 }
 next();
 if(focusSkip)$('skip').focus({preventScroll:true});
}
function skipBatchAnimation(){
 if(!state.pending||state.pending.values.length!==10)return;
 reveal(true);
}
function releaseBrush(){
 if(pointer!==null&&foil.hasPointerCapture?.(pointer))foil.releasePointerCapture(pointer);
 pointer=previous=null;liftTip();
}
function progress(p){
 $('fill').style.transform='scaleX('+Math.min(1,Math.max(0,p))+')';
}
