// 先把细密的底纹和三颗星各自绘制一次，开卡时直接盖印到可擦除的画布。
const friends=$('friends'), panel=foil.parentElement;
let backing,blankStock;
function printStock(){
 backing=document.createElement('canvas');
 backing.width=foil.width;backing.height=foil.height;
 const c=backing.getContext('2d');
 c.setTransform(3,0,0,3,0,0);
 const g=c.createLinearGradient(0,0,420,155);
 ['#bbc5ff','#d1f9ff','#eeeeff','#d9caff','#fae0fa','#ceeeff','#babaff'].forEach((s,i)=>g.addColorStop(i/6,s));
 c.fillStyle=g;c.fillRect(0,0,420,176);
 c.beginPath();
 for(let i=-170;i<300;i+=5){c.moveTo(0,i);c.bezierCurveTo(130,i+127,260,i-115,420,i+39);}
 c.lineWidth=.86;c.strokeStyle='#7669b221';c.stroke();
 c.fillStyle='#ffffffa0';c.beginPath();
 for(let j=0;j<176;j+=5)for(let i=0;i<420;i+=5){c.moveTo(i+.65,j);c.arc(i,j,.65,0,2*Math.PI);}
 c.fill();
 for(const [x,y,s] of [[27,46,8],[75,100,6],[140,30,8],[285,27,6],[356,40,13],[391,92,7],[61,141,8],[356,139,8],[46,80,4],[280,106,7],[111,46,4]]){
  c.fillStyle='#ffffffe6';c.beginPath();
  for(let j=0;j<8;j++){const a=j*Math.PI/4,rad=j%2?s*.32:s;c.lineTo(x+rad*Math.cos(a),y+rad*1.33*Math.sin(a));}c.closePath();c.fill();
 }
 blankStock=document.createElement("canvas");
 blankStock.width=backing.width;blankStock.height=backing.height;
 blankStock.getContext("2d").drawImage(backing,0,0);
 const gold=['#fff9a6','#ffdc46','#ff9f17'];
 const cast=[
  [117,77,.59,-.22,['#b5fbff','#61defa','#4e9ced'],false],
  [304,76,.59,.23,['#ffe2f2','#ff92bb','#ed63a0'],false],
  [210,66,.99,.055,gold,true]
 ];
 for(const [x,y,size,angle,palette,wink] of cast){
  const tile=document.createElement('canvas'),edge=size>.8?150:96;
  tile.width=tile.height=edge*3;
  const pen=tile.getContext('2d');pen.scale(3,3);
  mascot(pen,edge/2,edge/2,size,angle,palette,wink);
  tile.style.cssText='left:'+(x-edge/2)/4.2+'%;top:'+(y-edge/2)/1.76+'%;width:'+edge/4.2+'%';
  friends.append(tile);
  c.drawImage(tile,x-edge/2,y-edge/2,edge,edge);
 }
 // 大奖两侧的星星和涂层共用角色画法。只生成一次，揭晓时只需改变位置。
 for(const side of ['left','right']){
  const star=document.createElement('canvas');
  star.className='lucky-star '+side;star.width=star.height=240;
  star.setAttribute('aria-hidden','true');
  const pen=star.getContext('2d');pen.scale(1.6,1.6);
  mascot(pen,75,72,1,side==='left'?-.22:.22,gold,side==='right');
  $('prize').append(star);
 }
}
function coat(active,caption=''){
 releaseBrush();marks.clear();progress(0);
 panel.classList.remove('touched');
 if(!backing)printStock();
 ctx.drawImage(active?backing:blankStock,0,0,420,176);
 friends.hidden=active;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 18px "PingFang SC","Microsoft YaHei",sans-serif';ctx.fillStyle='#49417b';
 ctx.fillText(caption||(active?'按住拖动，刮开涂层':'点击下方按钮开卡'),210,149);
}
