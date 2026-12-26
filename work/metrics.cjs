const {chromium}=require('playwright-core'),{pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1360,height:960}});
 await p.goto(pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html').href);
 for (let width of [320,360,390,540,768,830,831,875,930,1024,1031,1100,1280,1440]){
  await p.setViewportSize({width,height:950});
  console.log(width,await p.evaluate(()=>{
   function pos(){
    return [panel,document.querySelector('.btns'),document.querySelector('.hint'),$('batch'),sky].map(el=>Math.round(el.getBoundingClientRect().y)+','+Math.round(el.getBoundingClientRect().height)).join(' ');
   }
   state=fresh();init();const idle=pos();
   draw(10);stopMotion();const ten=pos();
   skipBatchAnimation();const result=pos();return [idle,ten,result].join(' / ');
  }));
 }
 }finally{await browser.close()}
})();
