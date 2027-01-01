// Contrôle le site avant publication. Usage : node scripts/verifier.js [--externe]
// Erreurs : code 1. Alertes (données anciennes) : affichées, code 0.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const errors = [], warnings = [];
const pages = [...fs.readdirSync(root).filter((f) => f.endsWith('.html')),
  ...(fs.existsSync(path.join(root, 'comparatifs')) ? fs.readdirSync(path.join(root, 'comparatifs')).map((f) => `comparatifs/${f}`) : [])];
const html = Object.fromEntries(pages.map((f) => [f, read(f)]));
const ids = Object.fromEntries(pages.map((f) => [f, new Set([...html[f].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const external = new Set();
const titles = {}, descs = {};

for (const f of pages) {
  const h = html[f], err = (m) => errors.push(`${f} : ${m}`);
  const n = (h.match(/<h1[\s>]/g) || []).length;
  if (n !== 1 && f !== 'produit.html') err(`${n} titre(s) H1 au lieu d'un`);
  const t = (h.match(/<title>(.*?)<\/title>/) || [])[1], d = (h.match(/name="description" content="(.*?)"/) || [])[1];
  if (!t) err('titre absent'); else if (titles[t]) err(`même titre que ${titles[t]}`); else titles[t] = f;
  if (!d) err('description absente'); else if (descs[d]) err(`même description que ${descs[d]}`); else descs[d] = f;
  if (!/rel="canonical"/.test(h)) err('adresse canonique absente');
  for (const [tag] of h.matchAll(/<img\b[^>]*>/g)) if (!/\salt=/.test(tag)) err('image sans attribut alt');
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch { err('données structurées illisibles'); }
  for (const [, u] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(u)) { if (!u.startsWith('https://rungear.fr')) external.add(u.replace(/&amp;/g, '&')); continue; }
    if (/^(data|mailto|tel):/.test(u)) continue;
    const [file, hash] = u.split('#');
    const target = file ? path.posix.normalize(file.startsWith('/') ? file.slice(1) : path.posix.join(path.posix.dirname(f), file.split('?')[0])).split('?')[0] : f;
    if (!fs.existsSync(path.join(root, target))) err(`lien cassé ${u}`);
    else if (hash && ids[target] && !ids[target].has(hash)) err(`ancre absente ${u}`);
  }
  for (const [, u] of h.matchAll(/(?:og|twitter):image" content="https:\/\/rungear\.fr\/([^"]+)"/g)) if (!fs.existsSync(path.join(root, u))) err(`image de partage absente ${u}`);
  const text = h.replace(/<[^>]+>/g, ' ');
  for (const bad of [/testé par nos/i, /nos tests/i, /notre test\b/i, /avis de nos experts/i, /meilleur prix garanti/i]) if (bad.test(text)) err(`formulation interdite : ${text.match(bad)[0]}`);
}

const age = (d) => Math.floor((Date.now() - Date.parse(d)) / 864e5);
const affiliate = [];
for (const f of fs.readdirSync(path.join(root, 'data/products'))) {
  const x = JSON.parse(read(`data/products/${f}`));
  if (!x.sources.length) errors.push(`${f} : aucune source`);
  if (x.editorial.tested !== false && !x.editorial.test_proof) errors.push(`${f} : marqué testé sans preuve (test_proof)`);
  if (!x.last_verified || age(x.last_verified) > 90) warnings.push(`${f} : fiche à revérifier (${x.last_verified})`);
  if (x.price && age(x.price.checked) > 30) warnings.push(`${f} : prix relevé il y a ${age(x.price.checked)} jours`);
  x.merchants.forEach((m) => m.affiliate_url && affiliate.push(m.affiliate_url));
}
for (const f of pages) for (const u of affiliate) for (const [tag] of html[f].matchAll(/<a\b[^>]*>/g)) {
  if (tag.replace(/&amp;/g, '&').includes(u) && !/rel="[^"]*sponsored/.test(tag)) errors.push(`${f} : lien affilié sans rel="sponsored"`);
}
for (const [, u] of read('sitemap.xml').matchAll(/<loc>https:\/\/rungear\.fr\/(.*?)<\/loc>/g)) {
  const f = u || 'index.html';
  if (!html[f]) errors.push(`sitemap : ${u} n'existe pas`);
  else if (/content="noindex"/.test(html[f])) errors.push(`sitemap : ${u} est en noindex`);
}
for (const s of ['generer-pages.js', 'generer-articles.js']) try { execFileSync('node', [path.join(__dirname, s), '--check'], { stdio: 'pipe' }); } catch (e) { errors.push(`${s} : ${String(e.stdout || e.message).trim()}`); }

(async () => {
  if (process.argv.includes('--externe')) await Promise.all([...external].map(async (u) => {
    try { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (r.status === 404 || r.status === 410) errors.push(`lien externe mort (${r.status}) ${u}`); else if (!r.ok) warnings.push(`lien externe non vérifiable (${r.status}) ${u}`); }
    catch (e) { warnings.push(`lien externe non vérifiable ${u}`); }
  }));
  warnings.forEach((w) => console.log(`Alerte  ${w}`));
  errors.forEach((e) => console.log(`ERREUR  ${e}`));
  console.log(`${pages.length} pages, ${errors.length} erreur(s), ${warnings.length} alerte(s).`);
  process.exit(errors.length ? 1 : 0);
})();
