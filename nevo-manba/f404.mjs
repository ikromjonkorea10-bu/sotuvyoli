import { chromium } from "playwright";
const B="http://127.0.0.1:4173/nevo";
const br=await chromium.launch({executablePath:"/opt/pw-browsers/chromium"});
const p=await (await br.newContext({viewport:{width:390,height:844}})).newPage();
const bad=[];
p.on("response",r=>{ if(r.status()>=400) bad.push(r.status()+" "+r.url()); });
for(const u of ["/","/catalog/","/aloqa/","/product/ng-101/"]){ await p.goto(B+u,{waitUntil:"networkidle"}); await p.waitForTimeout(600); }
console.log(bad.length?[...new Set(bad)].join("\n"):"404 yo'q");
await br.close();
