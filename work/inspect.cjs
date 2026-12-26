const {chromium}=require('playwright-core');
const {pathToFileURL}=require("url");
(async()=>{
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless:true});
try {
 const page=await browser.newPage({viewport:{width:1360,height:945}});
 page.on('console', m=>{ if (m.type()==='error') console.log(m.text()) });
 page.on('pageerror', m=>console.log('error',m));
 await page.goto(pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html').href);
 async function checkpoint(name) {
  await page.screenshot({path:'new-'+name+'.png'});
  console.log(name,await page.evaluate(()=>Object.fromEntries(['.sky','.ticket','.panel','#batch','.btns','.hint','#skip'].map(k=>{const {x,y,width,height}=document.querySelector(k).getBoundingClientRect();return [k,[x,y,width,height].map(Math.round)]}))));
 }
 await checkpoint('desktop');
 await page.evaluate(()=>document.querySelector('#multi').click());await page.waitForTimeout(770);await checkpoint('sequence');
 await page.click('#skip');await page.waitForTimeout(900);await checkpoint('result');
 await page.setViewportSize({width:390,height:844});await checkpoint('phone');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
