/**
 * PioT Engineering Solutions — Screenshot Scripti
 * screenshot.md referansına göre geliştirildi.
 *
 * Kullanım: node screenshot_piot.mjs
 * Çıktı:   screenshots/ klasörüne PNG dosyaları
 */

import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:8080';

const PAGES = [
  { name: '01-anasayfa',    path: '/' },
  { name: '02-cozumler',    path: '/cozumlerimiz/' },
  { name: '03-kurumsal',    path: '/kurumsal/' },
  { name: '04-iletisim',    path: '/iletisim/' },
];

// Çıktı klasörü
const OUT_DIR = path.resolve('./screenshots');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

async function takeScreenshot(page, pageInfo) {
  const url = BASE_URL + pageInfo.path;
  console.log(`\n📸 ${pageInfo.name} → ${url}`);

  // Gerçek tarayıcı gibi görün
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );

  // Viewport: 1440p desktop
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });

  await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

  // Loading screen kapanana kadar bekle (max 5s)
  try {
    await page.waitForFunction(
      () => {
        const loader = document.getElementById('page-loader');
        return !loader || loader.style.opacity === '0' || loader.style.display === 'none' ||
               getComputedStyle(loader).opacity === '0';
      },
      { timeout: 5000 }
    );
  } catch (_) { /* loader yoksa geç */ }

  // Fade-in animasyonlarını devre dışı bırak (screenshot için)
  await page.addStyleTag({ content: `
    .fade-in { opacity: 1 !important; transform: none !important; }
    .sol-card-desc, .sol-card-link { opacity: 1 !important; transform: none !important; }
  `});

  // Biraz daha bekle (animasyonlar)
  await new Promise(r => setTimeout(r, 2500));

  // ABOVE-THE-FOLD (hero) screenshot
  const heroPath = path.join(OUT_DIR, `${pageInfo.name}-hero.png`);
  await page.screenshot({ path: heroPath, fullPage: false });
  console.log(`  ✅ Hero: ${heroPath}`);

  // FULL PAGE screenshot
  const fullPath = path.join(OUT_DIR, `${pageInfo.name}-full.png`);
  await page.screenshot({ path: fullPath, fullPage: true });
  console.log(`  ✅ Full: ${fullPath}`);

  // Sayfa metaverisi
  const meta = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelector('h1')?.innerText?.slice(0, 80) || '—',
    links: Array.from(document.querySelectorAll('a[href]'))
      .map(a => ({ text: a.innerText.trim().slice(0, 40), href: a.href }))
      .filter(l => l.text)
      .slice(0, 10),
  }));

  console.log(`  📋 Başlık : ${meta.title}`);
  console.log(`  📋 H1     : ${meta.h1}`);
  console.log(`  📋 Linkler: ${meta.links.map(l => l.text).join(' | ')}`);

  return { pageInfo, heroPath, fullPath, meta };
}

async function run() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security'],
  });

  const results = [];

  try {
    const page = await browser.newPage();

    // Console mesajlarını yakala (debug için)
    page.on('console', msg => {
      if (msg.type() === 'error') console.log('  [browser error]', msg.text().slice(0, 100));
    });

    for (const pageInfo of PAGES) {
      try {
        const result = await takeScreenshot(page, pageInfo);
        results.push(result);
      } catch (err) {
        console.error(`  ❌ ${pageInfo.name} HATA:`, err.message);
      }
    }

  } finally {
    await browser.close();
  }

  console.log('\n════════════════════════════════════════');
  console.log(`✅ ${results.length}/${PAGES.length} sayfa başarıyla ekran görüntüsü alındı.`);
  console.log(`📁 Klasör: ${OUT_DIR}`);
  console.log('════════════════════════════════════════\n');
}

run().catch(err => {
  console.error('Kritik hata:', err.message);
  process.exit(1);
});
