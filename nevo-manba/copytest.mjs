import { chromium } from "playwright";
const B="http://127.0.0.1:4173/nevo";
const br=await chromium.launch({executablePath:"/opt/pw-browsers/chromium"});
const ctx=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
  permissions:["clipboard-read","clipboard-write"]});
const p=await ctx.newPage(); const err=[];
p.on("pageerror",e=>err.push(e.message));
await p.goto(B+"/product/ng-001/",{waitUntil:"networkidle"});
await p.waitForTimeout(600);
await p.locator("button",{hasText:"Narxni bilish"}).first().click();
await p.waitForTimeout(700);
await p.locator("button",{hasText:"Nusxa olish"}).click();
await p.waitForTimeout(600);
const txt=await p.evaluate(()=>navigator.clipboard.readText());
const label=await p.locator("[role=dialog] button").filter({hasText:/Nusxa|olindi/}).innerText();
console.log("BUFERGA:",JSON.stringify(txt));
console.log("TUGMA:",label.trim());
// Instagram va telefon havolalari
const links=await p.evaluate(()=>[...document.querySelectorAll("[role=dialog] a")].map(a=>a.getAttribute("href")));
console.log("HAVOLALAR:",JSON.stringify(links));
console.log(err.length?"XATO: "+err.join(" | "):"js xatosi yo'q");
await br.close();
