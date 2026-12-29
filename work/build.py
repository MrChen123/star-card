from pathlib import Path
import re,base64
base=Path(__file__).parent
s=(base/'source.html').read_text()
def read(name):return (base/name).read_text()
def replace(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
def section(a,b,x):
 global s
 i=s.index(a);j=s.index(b,i);s=s[:i]+x+s[j:]
section('body[data-phase=result] #total','\n#meter','')
section('body[data-phase=result] #coat','\n.prize','')
section('animation:jackpot-chip','.skip{','}')
section('.skip:hover{background:#f4efff}', '\n.wallet','')
replace('@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}',read('motion.css').strip())
replace('<small id="what">','''<svg class="medal left" aria-hidden="true" viewBox="0 0 62 90"><use href="#prize-stars"/></svg><svg class="medal right" aria-hidden="true" viewBox="0 0 62 90"><use href="#prize-stars"/></svg><small id="what">''')
replace(' <symbol id="reset"', ''' <symbol id="prize-stars" viewBox="0 0 62 90">
  <use href="#spark" x="28" y="5" width="15" height="15" fill="#ffd575"/>
  <g transform="rotate(-16 27 44)"><use href="#star" x="10" y="30" width="34" height="34" fill="#ae5317"/><use href="#star" x="10" y="27" width="34" height="34" fill="url(#gold)" stroke="#fff7c8" stroke-width="1.2"/></g>
  <use href="#spark" x="39" y="60" width="18" height="18" fill="#fff6bd"/><circle cx="9" cy="71" r="2.3" fill="#f4d8ff"/><circle cx="54" cy="27" r="2" fill="#fff3c7"/>
 </symbol>
 <symbol id="reset"''')
replace('<main class="wrap">','''<main class="wrap">
<canvas id="winCoins" width="1" height="1" aria-hidden="true" hidden></canvas>''')
replace('一键刮开按钮"></canvas>', '''一键刮开按钮"></canvas>
     <div id="friends" aria-hidden="true"></div>
     <canvas id="brush" width="840" height="352" aria-hidden="true"></canvas>''')
section('<button class="skip" id="skip" hidden>跳过动画</button>', '\n</section>', '''
 </div>
 <div class="grand-fx" id="grandFx" aria-hidden="true" hidden></div>
 <canvas id="bits" width="1" height="1" aria-hidden="true"></canvas>''')
replace('id="single">','id="single" aria-keyshortcuts="Space">')
replace('<small>10 积分</small>', '<small>10 积分<kbd aria-hidden="true">空格</kbd></small>')
replace('id="autoText">一键刮开</span></button>', '''id="autoText">一键刮开</span></button>
   <button class="skip" id="skip" hidden>跳过动画<svg class="icon" aria-hidden="true" viewBox="0 0 20 20"><path d="M4 4l8 6-8 6ZM16 4v12"/></svg></button>''')
for pos,cl in [('145 69) rotate(149)','comet'),('735 406) rotate(147)','comet late')]:
 x=next(l for l in s.splitlines() if pos in l)
 replace(x,x.replace('<path',f'<g class="{cl}"><path')+'</g>')
replace("const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;", """const motionSetting=matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>motionSetting.matches;""")
replace("  star.setAttribute('fill',","  if(i<19){star.style.animationDelay=-i*.73+'s';star.style.animationDuration=3.8+i%4*.55+'s';}\n  star.setAttribute('fill',")
i=s.index('function ellipse(');j=s.index('function coat(',i)
s=s[:i]+s[i:j].replace('ellipse(', 'ellipse(ctx,').replace('ctx.ellipse(ctx,','ctx.ellipse(').replace('function mascot(', 'function mascot(ctx,')+s[j:]
section('function coat(', 'function showPrize(',read('foil.js')+read('fx.js')+read('fireworks.js'))
replace('function controls(){','function controls(feedback=false){')
replace(" $('balance').textContent=money(displayed);", """ if($('balance').textContent!==money(displayed)){
  $('balance').textContent=money(displayed);
  if(feedback)motion($('balance'),[{transform:'translateY(2px)'},{transform:'scale(1.06)',offset:.5},{transform:'none'}],280,phase==='jackpot'?coinLandings[0]:0);
 }
 """)
section("  $('batch').innerHTML=", " let msg=", """ document.body.classList.toggle('in-series',!!runningBatch);
 paintBatch(series,known,!!runningBatch);
""")
replace(" $('hint').textContent=msg;", """ if(runningBatch&&(phase==='jackpot'||phase==='result'))msg='第 '+step+' / 10 张　·　获得 '+series.values[known-1]+' 积分';
 if($('hint').textContent!==msg)$('hint').textContent=msg;""")
section('function init(){', '// 刮卡轨迹',read('controller.js')+'\n')
section('function erase(', "$('single').onclick=",read('scratch.js'))
replace("save();$('bits').replaceChildren();init();","save();init();")
replace('单抽奖券　·　刮开约一半即可揭晓', "刮开一部分，停顿 1 秒自动揭晓")
replace("if(runningBatch&&(phase==='jackpot'", "if(pending&&!runningBatch&&phase==='auto')msg='正在自动刮开，请稍候…';\n if(runningBatch&&(phase==='jackpot'")
replace('单抽可手动刮开或一键刮开。', '单抽可手动刮开或一键刮开。未选中按钮时，按空格键单抽，再按 Enter 一键刮开。手动刮开一点后，停顿 1 秒即揭晓，继续刮动会重新计时。刮开约一半可立即揭晓。')
replace('开卡后在这里按住拖动刮开，也可使用一键刮开按钮','按住拖动刮开，停顿 1 秒自动揭晓，也可使用一键刮开按钮')
replace('<div class="tools"><button id="rules">','''<div class="tools">
  <button id="music" type="button" aria-label="播放背景音乐" aria-pressed="false">
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 17V6l11-2v11M8.5 9.5l11-2"/><ellipse cx="5.6" cy="17.7" rx="2.9" ry="2.35" fill="currentColor"/><ellipse cx="16.6" cy="15.7" rx="2.9" ry="2.35" fill="currentColor"/><path class="cut" d="M3 2.5 21 21.5" stroke="#f2f2f7" stroke-width="5"/><path class="cut" d="M3 2.5 21 21.5"/></svg>
   <span>音乐</span>
  </button>
  <button id="rules">''')
replace('@media(prefers-reduced-motion:reduce){',read('music.css')+'@media(prefers-reduced-motion:reduce){')
replace('<div class="kicker">LUCKY ORBIT</div>', '<div class="headline">\n    <div class="kicker">LUCKY ORBIT</div>')
replace('  <div class="board">',read('jackpot.svg')+'   </div>\n  <div class="board">')
replace('    <div class="legend">','''    <svg id="prizeTrack" viewBox="0 0 474 297" preserveAspectRatio="none" aria-hidden="true" fill="none">
     <rect x="9" y="9" width="456" height="279" rx="14" stroke="#fffbd9" stroke-linecap="round" stroke-width="3.2" pathLength="1000" stroke-dasharray=".2 9.8"/>
     <rect x="9" y="9" width="456" height="279" rx="14" stroke="#fff" stroke-linecap="round" stroke-width="5" pathLength="1000" stroke-dasharray="36 214" class="light-run" opacity="0"/>
    </svg>
    <div class="legend">''')
replace('@media(prefers-reduced-motion:reduce){',read('jackpot.css')+'@media(prefers-reduced-motion:reduce){')
replace('最高档 50 积分会播放额外庆祝特效，十张结果汇总成一条记录。','正积分奖励会播放庆祝特效和提示音。单张获得 50 积分时，烟花绽放，星币伴着落币声飞入余额，支持振动的设备还会短振两次。十张结果汇总成一条记录。跳过动画或开启减少动态效果时，仍会显示大奖皇冠。')
replace(" if($('hint').textContent!==msg)",''' if(phase==='jackpot'){
  if(runningBatch)msg='第 '+step+' / 10 张　·　星愿大奖 50 积分';
  else if(last){
   const title=batch?'十连抽中 '+last.values.filter(v=>v===50).length+' 张大奖':'星愿大奖 50 积分';
   const detail=left<1||state.balance<COST?msg:'净变化 '+signed(change(last))+' 积分';
   msg=title+'　·　'+detail;
  }
 }
 if($('hint').textContent!==msg)''')
replace('<script>', '<script id="score" type="audio/mpeg">\n'+base64.b64encode((base/'orbit.mp3').read_bytes()).decode()+'\n</script>\n<script>')
replace('artwork();init();','artwork();init();\n'+read('bgm.js'))
out=base.parent/'outputs'/'星愿刮刮乐-动效优化版.html'
out.write_text(s)
(base/'app-check.js').write_text(s.split('<script>')[1].split('</script>')[0])
print(out.name,len(s.encode()))
