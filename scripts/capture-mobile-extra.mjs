import { chromium } from "playwright-core";
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url)); const root=path.resolve(__dirname,"..");
function srv(dist,fb=true){return http.createServer((req,res)=>{let p=decodeURIComponent((req.url||"/").split("?")[0]);if(p==="/")p="/index.html";let fp=path.join(dist,p);if(!fp.startsWith(dist)){res.writeHead(403);res.end();return;}if(!fs.existsSync(fp)||fs.statSync(fp).isDirectory())fp=path.join(dist,"index.html");if(!fs.existsSync(fp)){res.writeHead(404);res.end();return;}const ext=path.extname(fp).toLowerCase();const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".ico":"image/x-icon"}[ext]||"application/octet-stream";res.writeHead(200,{"Content-Type":mime});fs.createReadStream(fp).pipe(res);});}
async function listen(s,p){await new Promise((r,rej)=>{s.listen(p,()=>r());s.on("error",rej);});}
const dist=path.join(root,"apps/mobile/dist-web");
const server=srv(dist,true); await listen(server,4323);
const browser=await chromium.launch({headless:true});
const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
const out=path.join(root,"portfolio-captures/raw/mobile");
const page=await ctx.newPage();
await page.goto("http://localhost:4323/",{waitUntil:"networkidle"}); await sleep(1000);
await page.evaluate(()=>{const s=JSON.stringify({email:"andi@nusantaradigital.id",name:"Andi Pratama",role:"employee",createdAt:new Date().toISOString()});localStorage.setItem("attedance.session",s);localStorage.setItem("@attedance.session",s);});
await page.reload({waitUntil:"networkidle"}); await sleep(2000);
await page.screenshot({path:path.join(out,"mobile-home.png"),fullPage:true});
console.log("home");
// click Absen Masuk
let clicked=false;
for(const sel of ["text=Absen Masuk","text=Absen","button"]){
  const el=page.locator(sel).first();
  if(await el.count()>0){
    try{ await el.click({timeout:3000}); clicked=true; console.log(`clicked ${sel}`); break;}catch{}
  }
}
if(!clicked){
  // coordinate fallback: button roughly center lower
  await page.mouse.click(195, 420);
  console.log("clicked coordinate fallback");
}
await sleep(1200);
await page.screenshot({path:path.join(out,"mobile-clock-selfie.png"),fullPage:true});
console.log("selfie");
// click Ambil Foto
let foto=page.getByText("Ambil Foto").first();
if(await foto.count()>0){ await foto.click(); await sleep(1000); await page.screenshot({path:path.join(out,"mobile-clock-gps.png"),fullPage:true}); console.log("gps"); 
  // click Validasi Lokasi
  let val=page.getByText("Validasi Lokasi").first();
  if(await val.count()>0){ await val.click(); await sleep(1000); await page.screenshot({path:path.join(out,"mobile-clock-success-or-error.png"),fullPage:true}); console.log("success/error"); }
} else {
  console.log("Ambil Foto not found");
}

// Back to home then try correction form via navigation
await page.keyboard.press("Escape"); await sleep(500);
await page.keyboard.press("Escape"); await sleep(500);
// Ensure tabs visible: tap Ajukan
await page.mouse.click(195, 810); await sleep(1200);
await page.screenshot({path:path.join(out,"mobile-request.png"),fullPage:true});
console.log("request");
// Tap Koreksi
const corr=page.getByText("Koreksi").first();
if(await corr.count()>0){ await corr.click(); await sleep(1200); await page.screenshot({path:path.join(out,"mobile-correction-form.png"),fullPage:true}); console.log("correction form"); 
  // also capture error detail: try to force error by clicking? not needed
}
await browser.close(); server.close();
console.log("extra done");
