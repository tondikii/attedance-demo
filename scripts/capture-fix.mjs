import { chromium } from "playwright-core";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
function createStaticServer(distDir, fallback=true){
  return http.createServer((req,res)=>{
    let urlPath = decodeURIComponent((req.url||"/").split("?")[0].split("#")[0]);
    if(urlPath==="/") urlPath="/index.html";
    let filePath = path.join(distDir, urlPath);
    if(!filePath.startsWith(distDir)){res.writeHead(403);res.end();return;}
    if(!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()){
      filePath = path.join(distDir, "index.html");
    }
    if(!fs.existsSync(filePath)){res.writeHead(404);res.end("not found");return;}
    const ext=path.extname(filePath).toLowerCase();
    const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".ico":"image/x-icon",".json":"application/json",".woff":"font/woff",".woff2":"font/woff2",".ttf":"font/ttf"}[ext]||"application/octet-stream";
    res.writeHead(200,{"Content-Type":mime,"Cache-Control":"no-cache"});
    fs.createReadStream(filePath).pipe(res);
  });
}
async function listen(s,p){await new Promise((r,rej)=>{s.listen(p,()=>r());s.on("error",rej);});console.log(`listening ${p}`);}
const landingDist=path.join(root,"apps/landing/dist");
const mobileDist=path.join(root,"apps/mobile/dist-web");
const ls=createStaticServer(landingDist,false);
const ms=createStaticServer(mobileDist,true);
await listen(ls,4321);
await listen(ms,4323);
const browser=await chromium.launch({headless:true});
const ctxDesktop=await browser.newContext({viewport:{width:1440,height:900}});
const ctxMobile=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
const rawLandingDir=path.join(root,"portfolio-captures/raw/landing");
const rawMobileDir=path.join(root,"portfolio-captures/raw/mobile");

// landing: redo section captures via scroll + viewport
{
  const page=await ctxDesktop.newPage();
  await page.goto("http://localhost:4321/",{waitUntil:"networkidle"});
  await sleep(1200);
  // remove reveal hidden
  await page.evaluate(()=>{
    document.querySelectorAll("[data-reveal]").forEach(el=>el.classList.add("is-visible"));
    document.querySelectorAll(".reveal").forEach(el=>el.classList.add("is-visible"));
  });
  await sleep(300);
  // fitur
  await page.locator("#fitur").scrollIntoViewIfNeeded();
  await sleep(600);
  await page.screenshot({path: path.join(rawLandingDir,"landing-features.png")});
  console.log("features viewport done");
  await page.locator("#cara-kerja").scrollIntoViewIfNeeded();
  await sleep(600);
  await page.screenshot({path: path.join(rawLandingDir,"landing-how-it-works.png")});
  console.log("how done");
  await page.locator("#harga").scrollIntoViewIfNeeded();
  await sleep(600);
  await page.screenshot({path: path.join(rawLandingDir,"landing-pricing.png")});
  console.log("pricing done");
  await page.locator("#faq").scrollIntoViewIfNeeded();
  await sleep(600);
  await page.screenshot({path: path.join(rawLandingDir,"landing-faq.png")});
  console.log("faq done");
  // final CTA: last section
  await page.evaluate(()=>window.scrollTo(0, document.body.scrollHeight));
  await sleep(800);
  await page.screenshot({path: path.join(rawLandingDir,"landing-final-cta.png")});
  console.log("cta done");
  await page.close();
}
// mobile fix
{
  const page=await ctxMobile.newPage();
  await page.goto("http://localhost:4323/",{waitUntil:"networkidle"});
  await sleep(1200);
  await page.evaluate(()=>{
    const sess=JSON.stringify({email:"andi@nusantaradigital.id",name:"Andi Pratama",role:"employee",createdAt:new Date().toISOString()});
    localStorage.setItem("attedance.session",sess);
    localStorage.setItem("@attedance.session",sess);
  });
  await page.reload({waitUntil:"networkidle"});
  await sleep(2000);
  // try clock modal again more robust
  try{
    // find button containing Absen
    const btn = page.locator("text=Absen Masuk").first();
    if(await btn.count()>0){
      await btn.click();
      await sleep(1000);
      await page.screenshot({path: path.join(rawMobileDir,"mobile-home-clock-modal.png"), fullPage:true});
      console.log("clock modal captured");
      // close: tap outside or back
      await page.keyboard.press("Escape");
      await sleep(500);
      // also try tapping close X
      const close = page.locator("text=Tutup").first();
      if(await close.count()>0){ await close.click().catch(()=>{}); await sleep(400);}
      // ensure back to home
      await page.goto("http://localhost:4323/",{waitUntil:"networkidle"});
      await sleep(1000);
      await page.evaluate(()=>{
        const sess=JSON.stringify({email:"andi@nusantaradigital.id",name:"Andi Pratama",role:"employee",createdAt:new Date().toISOString()});
        localStorage.setItem("attedance.session",sess);
      });
      await sleep(500);
    }
  }catch(e){ console.log("clock err",e.message); }

  // Navigate via evaluating navigationRef if available
  // After reload ensure we are on MainTabs
  await page.goto("http://localhost:4323/",{waitUntil:"networkidle"});
  await sleep(1500);
  // Use tab bar locators: bottom tabs are inside nav with text labels
  async function tapTab(label){
    // try multiple strategies
    let el = page.getByText(label, {exact:true}).first();
    if(await el.count()>0){
      await el.click();
      await sleep(1200);
      return true;
    }
    // fallback: click by coordinates near tab bar
    const map={ Beranda: 60, Riwayat: 135, Ajukan: 195, Notifikasi: 260, Profil: 330};
    const x=map[label]||195;
    await page.mouse.click(x, 810);
    await sleep(1200);
    return true;
  }

  // Ensure starting from home tab
  await tapTab("Beranda");
  await page.screenshot({path: path.join(rawMobileDir,"mobile-home2.png"), fullPage:true});

  await tapTab("Riwayat");
  await page.screenshot({path: path.join(rawMobileDir,"mobile-history.png"), fullPage:true});
  console.log("history redone");

  // Try to open detail again but ensure list loaded
  try{
    // tap first history row (pressable card)
    // Find elements with status text and click parent
    const rows = page.locator("text=/08:|09:|17:/").first();
    if(await rows.count()>0){
      await rows.click();
      await sleep(1200);
      await page.screenshot({path: path.join(rawMobileDir,"mobile-history-detail.png"), fullPage:true});
      console.log("detail redone");
      await page.goBack().catch(async()=>{
        // try back button in header
        const back = page.locator('[aria-label="Back"]').first();
        if(await back.count()>0) await back.click();
        else await page.keyboard.press("Escape");
      });
      await sleep(1000);
    }
  }catch(e){ console.log("detail err",e.message); await page.keyboard.press("Escape"); }

  await tapTab("Ajukan");
  await page.screenshot({path: path.join(rawMobileDir,"mobile-request.png"), fullPage:true});
  console.log("request done");

  // From Request, tap leave form
  try{
    // Look for button "Ajukan Izin" / "Izin" etc
    let leave = page.getByText(/Ajukan Izin/i).first();
    if(await leave.count()===0) leave = page.getByText(/Izin/).first();
    if(await leave.count()>0){
      await leave.click();
      await sleep(1200);
      await page.screenshot({path: path.join(rawMobileDir,"mobile-leave-form.png"), fullPage:true});
      console.log("leave form done");
      await page.goBack().catch(()=>page.keyboard.press("Escape"));
      await sleep(800);
      await tapTab("Ajukan");
      let corr = page.getByText(/Koreksi/i).first();
      if(await corr.count()>0){
        await corr.click();
        await sleep(1200);
        await page.screenshot({path: path.join(rawMobileDir,"mobile-correction-form.png"), fullPage:true});
        console.log("corr form done");
        await page.goBack().catch(()=>page.keyboard.press("Escape"));
        await sleep(800);
      }
    }
  }catch(e){ console.log("leave/corr err",e.message); }

  await tapTab("Notifikasi");
  await page.screenshot({path: path.join(rawMobileDir,"mobile-notifications.png"), fullPage:true});
  console.log("notif done");

  await tapTab("Profil");
  await page.screenshot({path: path.join(rawMobileDir,"mobile-profile.png"), fullPage:true});
  console.log("profile done");

  // Also help screen from profile
  try{
    const help = page.getByText(/Panduan|Bantuan|FAQ/i).first();
    if(await help.count()>0){
      await help.click();
      await sleep(1000);
      await page.screenshot({path: path.join(rawMobileDir,"mobile-help.png"), fullPage:true});
      console.log("help done");
    }
  }catch{}

  await page.close();
}
await browser.close();
ls.close(); ms.close();
console.log("fix done");
