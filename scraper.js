const puppeteer = require('puppeteer');

async function scrape(url) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();

    // Gerçek tarayıcı gibi görün
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    console.log(`Sayfa açılıyor: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    // Sayfa başlığını al
    const title = await page.title();
    console.log(`Başlık: ${title}`);

    // Tüm linkleri çek
    const links = await page.$$eval('a[href]', (anchors) =>
      anchors
        .map((a) => ({ text: a.innerText.trim(), href: a.href }))
        .filter((l) => l.text && l.href)
        .slice(0, 20)
    );

    // Tüm h1-h3 başlıklarını çek
    const headings = await page.$$eval('h1, h2, h3', (els) =>
      els.map((el) => ({ tag: el.tagName, text: el.innerText.trim() }))
    );

    // Paragraf metinlerini çek
    const paragraphs = await page.$$eval('p', (els) =>
      els
        .map((el) => el.innerText.trim())
        .filter((t) => t.length > 30)
        .slice(0, 5)
    );

    return { title, links, headings, paragraphs };
  } finally {
    await browser.close();
  }
}

// --- Kullanım ---
const TARGET_URL = 'https://example.com'; // <-- buraya hedef URL

scrape(TARGET_URL)
  .then((data) => {
    console.log('\n=== SONUÇLAR ===');
    console.log(JSON.stringify(data, null, 2));
  })
  .catch((err) => console.error('Hata:', err.message));
