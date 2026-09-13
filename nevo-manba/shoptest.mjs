import { chromium } from "playwright";
const B="http://127.0.0.1:4173/nevo";
const br=await chromium.launch({executablePath:"/opt/pw-browsers/chromium"});
const ctx=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
  permissions:["clipboard-read","clipboard-write"]});
const p=await ctx.newPage(); const bad=[];
p.on("pageerror",e=>bad.push("JS: "+e.message));

const prices=async()=>p.evaluate(()=>[...document.querySelectorAll("article")].map(a=>{
  const el=[...a.querySelectorAll("p")].find(n=>/^[\d\s\u00a0\u202f]+so'm$/.test(n.textContent.trim()));
  return el?parseInt(el.textContent.replace(/\D/g,""),10):null;}).filter(n=>n!=null));

await p.goto(B+"/catalog/",{waitUntil:"networkidle"}); await p.waitForTimeout(900);
console.log("jami kartochka:", await p.locator("article").count());

// --- saralash: arzondan qimmatga ---
await p.locator("button",{hasText:"Saralash"}).first().click(); await p.waitForTimeout(600);
await p.locator("[role=dialog] button",{hasText:"arzondan qimmatga"}).click(); await p.waitForTimeout(800);
let v=await prices();
console.log("ARZON->QIMMAT:", v.slice(0,4), "to'g'ri:", v.every((x,i)=>i===0||v[i-1]<=x));

// --- saralash: qimmatdan arzonga ---
await p.locator("button",{hasText:"Saralash"}).first().click(); await p.waitForTimeout(600);
await p.locator("[role=dialog] button",{hasText:"qimmatdan arzonga"}).click(); await p.waitForTimeout(800);
v=await prices();
console.log("QIMMAT->ARZON:", v.slice(0,4), "to'g'ri:", v.every((x,i)=>i===0||v[i-1]>=x));

// --- filtr: bo'lim ---
await p.locator("button",{hasText:"Filtr"}).first().click(); await p.waitForTimeout(600);
await p.locator("[role=dialog] button",{hasText:"Isitish tizimi"}).first().click(); await p.waitForTimeout(300);
const btn=await p.locator("[role=dialog] button",{hasText:"Ko'rsatish"}).innerText();
console.log("FILTR tugmasi:", btn.trim());
await p.locator("[role=dialog] button",{hasText:"Ko'rsatish"}).click(); await p.waitForTimeout(900);
const cats=await p.evaluate(()=>[...document.querySelectorAll("article")].map(a=>a.innerText.split("\n")[0]));
console.log("FILTRDAN KEYIN:", await p.locator("article").count(),"ta |", [...new Set(cats)].join(", "));
console.log("URL:", p.url().replace(B,""));

// --- narx filtri ---
await p.locator("button",{hasText:"Filtr"}).first().click(); await p.waitForTimeout(600);
await p.locator("[role=dialog] button",{hasText:"1 mln dan yuqori"}).click(); await p.waitForTimeout(300);
await p.locator("[role=dialog] button",{hasText:"Ko'rsatish"}).click(); await p.waitForTimeout(900);
v=await prices();
console.log("NARX >1mln:", v.length,"ta | hammasi 1mln+:", v.every(x=>x>=1000000));

// --- tozalash ---
await p.locator("button",{hasText:"Tozalash"}).first().click().catch(()=>{});
await p.waitForTimeout(800);

// --- ro'yxat ko'rinishi ---
await p.goto(B+"/catalog/",{waitUntil:"networkidle"}); await p.waitForTimeout(800);
await p.locator('button[aria-label="Ro\'yxat ko\'rinishi"]').click(); await p.waitForTimeout(700);
const cols=await p.evaluate(()=>getComputedStyle(document.querySelector("article").parentElement.parentElement).gridTemplateColumns.split(" ").length);
console.log("RO'YXAT ustun soni:", cols, "(1 bo'lishi kerak)");
await p.screenshot({path:"/tmp/shot-list.png",fullPage:false});

// --- qidiruv: kod bo'yicha ---
await p.goto(B+"/catalog/",{waitUntil:"networkidle"}); await p.waitForTimeout(700);
await p.locator('input[placeholder="Katalogdan qidirish..."]').fill("NG-IS-1001"); await p.waitForTimeout(700);
console.log("KOD QIDIRUV:", await p.locator("article").count(),"ta");
await p.locator('input[placeholder="Katalogdan qidirish..."]').fill("sharovoy"); await p.waitForTimeout(700);
console.log("RUSCHA QIDIRUV (sharovoy):", await p.locator("article").count(),"ta");

// --- buyurtma oqimi ---
await p.locator('input[placeholder="Katalogdan qidirish..."]').fill(""); await p.waitForTimeout(600);
await p.locator("button",{hasText:"Buyurtma"}).first().click(); await p.waitForTimeout(800);
const dlg=await p.locator("[role=dialog]").innerText();
console.log("PANEL:", dlg.split("\n").slice(0,6).join(" | "));
await p.locator("[role=dialog] button",{hasText:"Nusxa olish"}).click(); await p.waitForTimeout(500);
console.log("BUFER:", JSON.stringify(await p.evaluate(()=>navigator.clipboard.readText())));

console.log(bad.length?bad.join("\n"):"JS xatosi yo'q");
await br.close();
