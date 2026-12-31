// Écrit dans le HTML ce qui dépend du catalogue de app.js : cartes, zones FC par défaut, fiches produit.
// Usage : node scripts/generer-pages.js          (écrit)
//         node scripts/generer-pages.js --check  (vérifie seulement, code 1 si une page n'est plus à jour)
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const { PRODUCTS, card, zoneList, productHTML, relatedHTML, esc } = new Function('document',
  `${read('app.js')}\nreturn { PRODUCTS, card, zoneList, productHTML, relatedHTML, esc };`)({ addEventListener() {} });

const swap = (html, search, value) => {
  if (!(search instanceof RegExp ? search.test(html) : html.includes(search))) throw new Error(`Repère introuvable : ${search}`);
  return html.replace(search, () => value);
};
const block = (html, name, content) =>
  swap(html, new RegExp(`<!-- gen:${name} -->[\\s\\S]*?<!-- /gen -->`), `<!-- gen:${name} -->${content}<!-- /gen -->`);

const out = {};
const cards = PRODUCTS.map((p) => card(p)).join('');
out['index.html'] = block(block(read('index.html'), 'cartes', cards), 'zones', zoneList(190));
out['produits.html'] = block(read('produits.html'), 'cartes', cards);

for (const p of PRODUCTS) {
  const file = `${p.id}.html`;
  const title = `${esc(p.title)} — RunGear`;
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Accueil', ''], ['Produits', 'produits.html'], [p.name, file]]
    .map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `https://rungear.fr/${u}` })) };
  let h = read('produit.html')
    .replaceAll('Produit — RunGear France', () => title)
    .replaceAll('Fiche produit RunGear France.', () => esc(p.short))
    .replaceAll('https://rungear.fr/produit.html', `https://rungear.fr/${file}`);
  h = swap(h, '</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs)}</script>\n</head>`);
  h = swap(h, '<span id="crumb-name">Produit</span>', `<span id="crumb-name" aria-current="page">${esc(p.name)}</span>`);
  h = swap(h, /id="product"><noscript>[\s\S]*?<\/noscript>/, `id="product" data-static>${productHTML(p)}`);
  h = swap(h, 'id="related"></div>', `id="related">${relatedHTML(p)}</div>`);
  h = h.replaceAll(`<a href="${file}">Plan semi</a>`, `<a href="${file}" aria-current="page">Plan semi</a>`);
  out[file] = h.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Page générée par scripts/generer-pages.js : modifier app.js ou produit.html -->');
}

const check = process.argv.includes('--check');
let stale = 0;
for (const [file, html] of Object.entries(out)) {
  const html2 = html.replace(/[ \t]+$/gm, '');
  if (fs.existsSync(path.join(root, file)) && read(file) === html2) continue;
  stale++;
  if (!check) fs.writeFileSync(path.join(root, file), html2);
  console.log(`${check ? 'Pas à jour' : 'Écrit'} : ${file}`);
}
if (!stale) console.log('Tout est à jour.');
if (check && stale) process.exit(1);
