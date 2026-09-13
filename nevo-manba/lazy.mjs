import { chromium } from "playwright";
const B="http://127.0.0.1:4173/nevo";
const br=await chromium.launch({executablePath:"/opt/pw-browsers/chromium"});
const ctx=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
const p=await ctx.newPage();
const bad=[];
p.on("requestfailed",r=>{ if(/\.(webp|png)/.test(r.url())) bad.push("FAIL "+r.url()); });
p.on("response",r=>{ if(/\.(webp|png)/.test(r.url()) && r.status()>=400) bad.push(r.status()+" "+r.url()); });

await p.goto(B+"/catalog/",{waitUntil:"networkidle"});
await p.waitForTimeout(800);
for(let i=0;i<40;i++){ await p.mouse.wheel(0,900); await p.waitForTimeout(160); }
await p.waitForTimeout(2500);
const st=await p.evaluate(()=>{
  const im=[...document.querySelectorAll('img[src*="/mahsulot/"]')];
  return {jami:im.length, yuklandi:im.filter(i=>i.complete&&i.naturalWidth>0).length,
          korinmas:im.filter(i=>getComputedStyle(i).opacity==="0").length};
});
await p.screenshot({path:"/tmp/lazy-bottom.png"});
console.log("KATALOG:",JSON.stringify(st));

await p.goto(B+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(1200);
await p.screenshot({path:"/tmp/lazy-home.png"});
const h=await p.evaluate(()=>{const im=[...document.querySelectorAll('img[src*="/mahsulot/"],img[src*="/brand/"]')];
  return {jami:im.length,yuklandi:im.filter(i=>i.complete&&i.naturalWidth>0).length};});
console.log("BOSH:",JSON.stringify(h));
console.log(bad.length?bad.slice(0,6).join("\n"):"rasm xatosi yo'q");
await br.close();
