// 本地原创 16 小节循环。第一次游戏操作才解码一次，切换静音或前后台复用同一个音源。
function setupMusic(){
 const button=$('music'),pref=KEY+'.music',AudioEngine=window.AudioContext||window.webkitAudioContext;
 let context,volume,source,bufferTask,sleepTimer,active=false,muted=false,revision=0;
 try{muted=localStorage.getItem(pref)==='off';}catch{}
 function label(state){
  const playing=state==='playing',blocked=state==='blocked';
  const text=blocked?'音乐暂时无法播放，点击重试':playing?'关闭背景音乐':'播放背景音乐';
  button.dataset.sound=state;button.setAttribute('aria-pressed',String(playing));
  button.setAttribute('aria-label',text);button.title=text;
 }
 function remember(value){
  muted=value;
  try{localStorage.setItem(pref,value?'off':'on');}catch{}
 }
 function fade(to,seconds){
  const now=context.currentTime,level=volume.gain;
  level.cancelScheduledValues(now);
  level.setValueAtTime(level.value,now);
  level.linearRampToValueAtTime(to,now+seconds);
 }
 function pause(immediate=false){
  revision++;clearTimeout(sleepTimer);
  if(!context)return;
  const sleep=()=>{if(context.state==='running')context.suspend().catch(()=>{});};
  fade(0,immediate?0:.1);
  if(immediate)sleep();else sleepTimer=setTimeout(sleep,125);
 }
 async function play(){
  if(muted||document.hidden||!AudioEngine)return;
  active=true;clearTimeout(sleepTimer);
  const turn=++revision;
  label('playing');
  try{
   if(!context){
    context=new AudioEngine();
    volume=context.createGain();volume.gain.value=0;volume.connect(context.destination);
   }
   // 在点击回调中直接唤醒音频，避免移动浏览器阻止播放。
   const resumed=context.resume();
   if(!bufferTask){
    const raw=atob($('score').textContent.trim());
    const bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    bufferTask=context.decodeAudioData(bytes.buffer);
   }
   const [,buffer]=await Promise.all([resumed,bufferTask]);
   if(turn!==revision||muted||document.hidden){
    if(muted||document.hidden)pause(true);
    return;
   }
   if(!source){
    source=context.createBufferSource();
    source.buffer=buffer;source.loop=true;source.connect(volume);source.start();
   }
   fade(.31,.38);
  }catch{
   if(turn!==revision)return;
   active=false;bufferTask=null;label('blocked');
  }
 }
 label(muted?'off':'ready');
 if(!AudioEngine){button.hidden=true;return;}
 button.addEventListener('click',()=>{
  if(active){remember(true);active=false;pause();label('off');}
  else{remember(false);play();}
 });
 function onGameAction(){
  if(!muted&&(!active||context?.state!=='running'))play();
 }
 for(const id of ['single','multi','auto','skip'])$(id).addEventListener('click',onGameAction);
 foil.addEventListener('pointerdown',e=>{if(e.button===0)onGameAction();});
 document.addEventListener('visibilitychange',()=>{
  if(!active)return;
  if(document.hidden)pause(true);else play();
 });
}
setupMusic();
