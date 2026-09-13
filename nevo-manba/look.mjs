import { chromium } from "playwright";
const B="http://127.0.0.1:4173/nevo";
const br=await chromium.launch({executablePath:"/opt/pw-browsers/chromium"});
const p=await (await br.newContext({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:2})).newPage();
await p.goto(B+"/catalog/",{waitUntil:"networkidle"}); await p.waitForTimeout(1000);
for(let i=0;i<6;i++){ await p.mouse.wheel(0,700); await p.waitForTimeout(300); }
await p.waitForTimeout(1500);
await p.screenshot({path:"/tmp/look-cat.png"});
await p.goto(B+"/product/ng-200/",{waitUntil:"networkidle"}); await p.waitForTimeout(1200);
await p.screenshot({path:"/tmp/look-prod.png",fullPage:true});
await br.close();
