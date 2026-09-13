import { chromium } from "playwright";
const B="http://127.0.0.1:4173/nevo";
const br=await chromium.launch({executablePath:"/opt/pw-browsers/chromium"});
const ctx=await br.newContext({viewport:{width:1280,height:900},permissions:["clipboard-read","clipboard-write"]});
const p=await ctx.newPage(); const bad=[];
p.on("pageerror",e=>bad.push("JS: "+e.message));

await p.goto(B+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(900);

// header qidiruv -> katalogga o'tsinmi
await p.locator('input[placeholder="Mahsulot qidirish..."]').fill("radiator");
await p.keyboard.press("Enter"); await p.waitForTimeout(1400);
console.log("HEADER QIDIRUV -> URL:", p.url().replace(B,""));
console.log("  natija:", await p.locator("article").count(), "ta | katalog qutisida:",
  JSON.stringify(await p.locator('input[placeholder="Katalogdan qidirish..."]').inputValue()));

// bo'lim menyusi (desktop dropdown)
await p.goto(B+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(700);
await p.locator('nav[aria-label="Bo\'limlar"] a', {hasText:"Isitish tizimi"}).first().hover();
await p.waitForTimeout(500);
const subs=await p.locator('nav[aria-label="Bo\'limlar"] div.absolute a').allInnerTexts();
console.log("MENYU ICHKI BO'LIM:", subs.join(", ") || "OCHILMADI");

// "3 xil taklif olish"
await p.goto(B+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(700);
await p.locator("button",{hasText:"3 xil taklif olish"}).click(); await p.waitForTimeout(700);
console.log("TAKLIF PANELI ochildi:", await p.locator("[role=dialog]").count()===1);
await p.locator("#q-name").fill("oshxona uchun kran");
await p.locator("#q-qty").fill("4 dona");
await p.locator("#q-note").fill("xrom rang");
await p.waitForTimeout(600);
await p.locator("[role=dialog] button",{hasText:"Nusxa olish"}).click(); await p.waitForTimeout(500);
console.log("TAKLIF XABARI:", JSON.stringify(await p.evaluate(()=>navigator.clipboard.readText())));
const links=await p.evaluate(()=>[...document.querySelectorAll("[role=dialog] a")].map(a=>a.getAttribute("href")));
console.log("TAKLIF HAVOLALARI:", JSON.stringify(links));
await p.screenshot({path:"/tmp/shot-quote.png"});

// futer
await p.goto(B+"/",{waitUntil:"networkidle"});
await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await p.waitForTimeout(900);
console.log("FUTER bor:", await p.locator("footer").count()===1);
await p.screenshot({path:"/tmp/shot-footer.png"});

// bosh sahifa to'liq
await p.goto(B+"/",{waitUntil:"networkidle"}); await p.waitForTimeout(1200);
for(let i=0;i<25;i++){ await p.mouse.wheel(0,1000); await p.waitForTimeout(120); }
await p.waitForTimeout(2000);
const im=await p.evaluate(()=>{const a=[...document.querySelectorAll("img")];
  return {jami:a.length, yuklandi:a.filter(i=>i.complete&&i.naturalWidth>0).length};});
console.log("BOSH SAHIFA rasm:", JSON.stringify(im));
console.log(bad.length?bad.join("\n"):"JS xatosi yo'q");
await br.close();
