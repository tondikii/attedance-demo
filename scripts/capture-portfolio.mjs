#!/usr/bin/env bun
import { chromium } from "playwright-core";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// ---- static servers ----
function createStaticServer(distDir, fallback = true) {
  return http.createServer((req, res) => {
    let urlPath = decodeURIComponent((req.url || "/").split("?")[0].split("#")[0]);
    if (urlPath === "/") urlPath = "/index.html";
    let filePath = path.join(distDir, urlPath);
    // avoid path traversal
    if (!filePath.startsWith(distDir)) { res.writeHead(403); res.end(); return; }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      if (fallback && !path.extname(filePath)) {
        filePath = path.join(distDir, "index.html");
      } else if (fallback) {
        // for assets missing, 404
        filePath = path.join(distDir, "index.html");
      } else {
        filePath = path.join(distDir, "index.html");
      }
    }
    if (!fs.existsSync(filePath)) { res.writeHead(404); res.end("not found"); return; }
    const ext = path.extname(filePath).toLowerCase();
    const mime = {
      ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
      ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png",
      ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".ico": "image/x-icon",
      ".json": "application/json", ".txt": "text/plain", ".woff": "font/woff",
      ".woff2": "font/woff2", ".ttf": "font/ttf",
    }[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": mime, "Cache-Control": "no-cache" });
    fs.createReadStream(filePath).pipe(res);
  });
}

async function listen(server, port) {
  await new Promise((resolve, reject) => {
    server.listen(port, () => resolve());
    server.on("error", reject);
  });
  console.log(`Server listening on http://localhost:${port}`);
}

const landingDist = path.join(root, "apps/landing/dist");
const webDist = path.join(root, "apps/web/dist");
const mobileDist = path.join(root, "apps/mobile/dist-web");

const landingServer = createStaticServer(landingDist, false);
const webServer = createStaticServer(webDist, true);
const mobileServer = createStaticServer(mobileDist, true);

await listen(landingServer, 4321);
await listen(webServer, 4322);
await listen(mobileServer, 4323);

// ---- browser ----
const browser = await chromium.launch({ headless: true });
const ctxDesktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const ctxMobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

// helpers
async function ensureDir(dir) { fs.mkdirSync(dir, { recursive: true }); }

const rawLandingDir = path.join(root, "portfolio-captures/raw/landing");
const rawDashboardDir = path.join(root, "portfolio-captures/raw/dashboard");
const rawMobileDir = path.join(root, "portfolio-captures/raw/mobile");
await ensureDir(rawLandingDir);
await ensureDir(rawDashboardDir);
await ensureDir(rawMobileDir);

function sleep(ms){ return new Promise(r=>setTimeout(r, ms)); }

async function captureLanding() {
  const page = await ctxDesktop.newPage();
  await page.goto("http://localhost:4321/", { waitUntil: "networkidle" });
  await sleep(1200);
  // dismiss any font loading shifts
  await page.evaluate(() => window.scrollTo(0,0));
  await sleep(300);

  // 1. full page desktop
  await page.screenshot({ path: path.join(rawLandingDir, "landing-full-desktop.png"), fullPage: true });
  console.log("landing full done");

  // section screenshots via bounding box (avoid locator visibility issues due to reveal)
  async function clipSection(selector, outPath) {
    const el = page.locator(selector).first();
    if (await el.count() === 0) return;
    try {
      // ensure visible by removing reveal hidden state
      await page.evaluate((sel) => {
        const target = document.querySelector(sel);
        if (target) {
          target.classList.add("is-visible");
          target.style.opacity = "1";
          target.style.transform = "none";
        }
      }, selector);
      await sleep(400);
      const box = await el.boundingBox();
      if (!box) throw new Error("no box");
      await page.screenshot({ path: outPath, clip: { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.min(box.width, 1440), height: Math.min(box.height, 3000) } });
      console.log(`clipped ${selector} -> ${path.basename(outPath)}`);
    } catch (e) {
      console.log(`clip ${selector} failed: ${e.message}`);
      // fallback: just scroll to element and viewport screenshot
      try {
        await el.scrollIntoViewIfNeeded();
        await sleep(600);
        await page.screenshot({ path: outPath });
      } catch {}
    }
  }
  await clipSection("section", path.join(rawLandingDir, "landing-hero.png"));
  await clipSection("#fitur", path.join(rawLandingDir, "landing-features.png"));
  await clipSection("#cara-kerja", path.join(rawLandingDir, "landing-how-it-works.png"));
  await clipSection("#harga", path.join(rawLandingDir, "landing-pricing.png"));
  await clipSection("#faq", path.join(rawLandingDir, "landing-faq.png"));
  // final CTA is last section
  const sections = page.locator("section");
  const count = await sections.count();
  if (count > 0) {
    const lastSel = `section:nth-of-type(${count})`;
    await clipSection(lastSel, path.join(rawLandingDir, "landing-final-cta.png"));
  }

  // 8. mobile viewport full
  const mPage = await ctxMobile.newPage();
  await mPage.goto("http://localhost:4321/", { waitUntil: "networkidle" });
  await sleep(1000);
  await mPage.screenshot({ path: path.join(rawLandingDir, "landing-full-mobile.png"), fullPage: true });
  console.log("landing mobile done");
  await mPage.close();
  await page.close();
}

async function captureDashboard() {
  const page = await ctxDesktop.newPage();
  // Unauthenticated: login
  await page.goto("http://localhost:4322/login", { waitUntil: "networkidle" });
  await sleep(800);
  await page.screenshot({ path: path.join(rawDashboardDir, "dashboard-login.png"), fullPage: true });
  console.log("login done");
  // register
  await page.goto("http://localhost:4322/register", { waitUntil: "networkidle" });
  await sleep(800);
  await page.screenshot({ path: path.join(rawDashboardDir, "dashboard-register.png"), fullPage: true });
  // forgot
  await page.goto("http://localhost:4322/forgot-password", { waitUntil: "networkidle" });
  await sleep(800);
  await page.screenshot({ path: path.join(rawDashboardDir, "dashboard-forgot.png"), fullPage: true });

  // set session then go to protected routes
  // inject localStorage before reload
  await page.goto("http://localhost:4322/login", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.setItem("attedance.session", JSON.stringify({ email: "owner@nusantara.id", name: "Admin Nusantara", createdAt: new Date().toISOString() }));
  });
  await sleep(200);

  const routes = [
    { path: "/", file: "dashboard-home.png" },
    { path: "/employees", file: "dashboard-employees.png" },
    { path: "/attendance/daily", file: "dashboard-daily.png" },
    { path: "/attendance/monthly", file: "dashboard-monthly.png" },
    { path: "/leaves", file: "dashboard-leaves.png" },
    { path: "/corrections", file: "dashboard-corrections.png" },
    { path: "/settings/company", file: "dashboard-settings-company.png" },
    { path: "/billing", file: "dashboard-billing.png" },
  ];

  for (const r of routes) {
    await page.goto(`http://localhost:4322${r.path}`, { waitUntil: "networkidle" });
    await sleep(1200);
    // handle leaflet map maybe loading
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(rawDashboardDir, r.file), fullPage: true });
    console.log(`captured ${r.file}`);
  }

  // also capture employees invite modal if possible: click invite button on employees page
  try {
    await page.goto("http://localhost:4322/employees", { waitUntil: "networkidle" });
    await sleep(800);
    const inviteBtn = page.getByRole("button", { name: /undang|invite/i });
    if (await inviteBtn.count() > 0) {
      await inviteBtn.first().click();
      await sleep(600);
      await page.screenshot({ path: path.join(rawDashboardDir, "dashboard-employees-invite-modal.png"), fullPage: true });
      console.log("invite modal captured");
    }
  } catch(e){ console.log("invite modal skip", e.message); }

  await page.close();
}

async function captureMobile() {
  const page = await ctxMobile.newPage();
  await page.goto("http://localhost:4323/", { waitUntil: "networkidle" });
  await sleep(1500);
  // initial should be login
  await page.screenshot({ path: path.join(rawMobileDir, "mobile-login.png"), fullPage: true });
  console.log("mobile login done");

  // set AsyncStorage via localStorage (react-native-async-storage uses localStorage on web)
  await page.evaluate(() => {
    const sess = JSON.stringify({ email: "andi@nusantaradigital.id", name: "Andi Pratama", role: "employee", createdAt: new Date().toISOString() });
    // AsyncStorage on web uses localStorage keys with prefix? try multiple
    localStorage.setItem("attedance.session", sess);
    // also try with @ prefix used by async-storage
    localStorage.setItem("@attedance.session", sess);
    // brute: set any key containing session
  });
  await page.reload({ waitUntil: "networkidle" });
  await sleep(2000);
  await page.screenshot({ path: path.join(rawMobileDir, "mobile-home.png"), fullPage: true });
  console.log("mobile home done");

  // try to open clock flow modal: find button "Absen Masuk" / "Clock In"
  try {
    const clockBtn = page.getByRole("button", { name: /absen masuk|clock in/i });
    if (await clockBtn.count() > 0) {
      await clockBtn.first().click();
      await sleep(1000);
      await page.screenshot({ path: path.join(rawMobileDir, "mobile-home-clock-modal.png"), fullPage: true });
      console.log("clock modal done");
      // close via close icon or back
      const closeBtn = page.getByRole("button", { name: /tutup|close/i });
      if (await closeBtn.count() > 0) await closeBtn.first().click().catch(()=>{});
      await sleep(500);
    } else {
      // alternative: look for text button
      const btn2 = page.locator("text=Absen Masuk");
      if (await btn2.count() > 0) { await btn2.first().click(); await sleep(1000); await page.screenshot({ path: path.join(rawMobileDir, "mobile-home-clock-modal.png"), fullPage: true }); }
    }
  } catch(e){ console.log("clock modal skip", e.message); }

  // navigate tabs: Riwayat
  try {
    await page.getByText("Riwayat").first().click();
    await sleep(1500);
    await page.screenshot({ path: path.join(rawMobileDir, "mobile-history.png"), fullPage: true });
    console.log("history done");
    // tap first history item to go to detail
    const items = page.locator("text=/Tepat|Terlambat|Alpha/i");
    if (await items.count() > 0) {
      // find pressable - try clicking row
      await page.locator("[data-testid]").first().click().catch(async()=> {
        // fallback: click anywhere near top list
        await page.mouse.click(195, 220);
      });
      await sleep(1200);
      await page.screenshot({ path: path.join(rawMobileDir, "mobile-history-detail.png"), fullPage: true });
      console.log("history detail done");
      // go back
      await page.goBack().catch(()=> page.keyboard.press("Escape"));
      await sleep(800);
    }
  } catch(e){ console.log("history skip", e.message); }

  // Ajukan tab
  try {
    await page.getByText("Ajukan").first().click();
    await sleep(1200);
    await page.screenshot({ path: path.join(rawMobileDir, "mobile-request.png"), fullPage: true });
    console.log("request done");
    // Try leave form
    const leaveBtn = page.getByText(/Izin|Sakit|Ajukan Izin/i);
    if (await leaveBtn.count() > 0) {
      await leaveBtn.first().click();
      await sleep(1200);
      await page.screenshot({ path: path.join(rawMobileDir, "mobile-leave-form.png"), fullPage: true });
      console.log("leave form done");
      await page.goBack().catch(()=>{});
      await sleep(800);
      // try correction
      await page.getByText("Ajukan").first().click().catch(()=>{});
      await sleep(800);
      const corrBtn = page.getByText(/Koreksi/i);
      if (await corrBtn.count() > 0) { await corrBtn.first().click(); await sleep(1200); await page.screenshot({ path: path.join(rawMobileDir, "mobile-correction-form.png"), fullPage: true }); console.log("correction form done"); await page.goBack().catch(()=>{}); }
    }
  } catch(e){ console.log("request forms skip", e.message); }

  // Notifikasi
  try {
    await page.getByText("Notifikasi").first().click();
    await sleep(1000);
    await page.screenshot({ path: path.join(rawMobileDir, "mobile-notifications.png"), fullPage: true });
    console.log("notifications done");
  } catch(e){ console.log("notif skip", e.message); }

  // Profil
  try {
    await page.getByText("Profil").first().click();
    await sleep(1000);
    await page.screenshot({ path: path.join(rawMobileDir, "mobile-profile.png"), fullPage: true });
    console.log("profile done");
  } catch(e){ console.log("profile skip", e.message); }

  await page.close();
}

try {
  await captureLanding();
  await captureDashboard();
  await captureMobile();
} catch(e){ console.error(e); }
await browser.close();
landingServer.close();
webServer.close();
mobileServer.close();
console.log("All captures done");
