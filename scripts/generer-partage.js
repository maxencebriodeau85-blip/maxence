// Crée l'image affichée quand un article est partagé (1200 x 630). Usage : node scripts/generer-partage.js
// Demande Playwright et Chromium. À relancer si un titre ou une photo change, puis lancer generer-articles.js.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const data = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(root, f)).toString('base64')}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(async () => {
  const dir = path.join(root, 'images/partage');
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const f of fs.readdirSync(path.join(root, 'content/comparatifs')).filter((x) => x.endsWith('.md'))) {
    const a = JSON.parse(fs.readFileSync(path.join(root, 'content/comparatifs', f), 'utf8').match(/^---\n([\s\S]*?)\n---\n/)[1]);
    const titre = (a.h1 || a.title).replace(/ ([?!:;€»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    await page.setContent(`<style>
      @font-face{font-family:M;src:url(${data('fonts/manrope.woff2', 'font/woff2')});font-weight:200 800}
      *{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#0B1730;color:#F6F8F5;font-family:M;display:flex;overflow:hidden}
      .t{width:680px;padding:64px 48px 56px 64px;display:flex;flex-direction:column;justify-content:space-between}
      .l{font-weight:800;font-style:italic;font-size:34px;letter-spacing:-.02em}.l b{color:#C7F36B}
      h1{font-weight:800;font-size:${titre.length > 50 ? 58 : 66}px;line-height:1.1;letter-spacing:-.03em;text-wrap:balance}
      .p{font-size:24px;color:#C7F36B;font-weight:700}
      .i{flex:1;background:url(${data(`images/${a.image}-800.webp`, 'image/webp')}) center/cover}
    </style><div class="t"><div class="l">RUN<b>GEAR</b></div><h1>${esc(titre)}</h1><div class="p">rungear.fr</div></div><div class="i"></div>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(dir, f.replace('.md', '.jpg')), type: 'jpeg', quality: 82 });
    console.log(`Écrit : images/partage/${f.replace('.md', '.jpg')}`);
  }
  await browser.close();
})();
