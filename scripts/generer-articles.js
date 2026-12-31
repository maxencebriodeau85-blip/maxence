// Transforme content/comparatifs/*.md + data/products/*.json en pages HTML dans comparatifs/.
// Usage : node scripts/generer-articles.js [--check]
// statut "a-valider" : page non indexée, absente du sitemap et de l'accueil. Seule une personne passe un article à "publie".
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const p = (f) => path.join(root, f);
const read = (f) => fs.readFileSync(p(f), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const euro = (n) => `${n.toFixed(2).replace('.', ',')}\u00a0€`;
const date = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const merchants = Object.fromEntries(JSON.parse(read('data/merchants.json')).map((m) => [m.merchant_id, m]));
const product = (id) => JSON.parse(read(`data/products/${id}.json`));

const inline = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function markdown(md) {
  const toc = [];
  const html = md.trim().split(/\n\s*\n/).map((b) => {
    if (b.startsWith('### ')) return `<h3>${inline(b.slice(4))}</h3>`;
    if (b.startsWith('## ')) { const t = b.slice(3); toc.push([slug(t), t]); return `<h2 id="${slug(t)}">${inline(t)}</h2>`; }
    if (b.startsWith('- ')) return `<ul>${b.split('\n').map((l) => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    if (b.startsWith('{{')) return b;
    return `<p>${inline(b.replace(/\n/g, ' '))}</p>`;
  }).join('\n');
  return { html, toc };
}

const yes = (v) => (v === null || v === undefined ? 'Non précisé' : v ? 'Oui' : 'Non');
const hours = (v, label) => (v ? `<br>${v} h ${label}` : '');
const ROWS = [
  ['Prix constaté', (x) => euro(x.price.amount_eur)],
  ['Poids', (x) => `${x.specifications.weight_g} g`],
  ['Écran', (x) => x.specifications.display],
  ['Tour de poignet', (x) => `${x.specifications.wrist_mm} mm`],
  ['Autonomie montre', (x) => `${x.specifications.battery_watch_days} jours`],
  ['Autonomie GPS', (x) => `${x.specifications.battery_gps_only_h} h GPS seul${hours(x.specifications.battery_all_systems_h, 'tous systèmes')}${hours(x.specifications.battery_multiband_h, 'multi-bandes')}`],
  ['GPS multi-bandes', (x) => yes(x.specifications.multiband_gps)],
  ['Préparation à l\'entraînement', (x) => yes(x.specifications.training_readiness)],
  ['Statut d\'entraînement', (x) => yes(x.specifications.training_status)],
  ['Prédicteur de course', (x) => yes(x.specifications.race_predictor)],
  ['Musique sans téléphone', (x) => (x.music_version ? `Version Music : ${euro(x.music_version.amount_eur)}${x.music_version.available ? '' : '<br>Indisponible chez Garmin'}` : yes(x.specifications.music_storage))],
  ['Triathlon', (x) => yes(x.specifications.triathlon)],
];
function links(x) {
  const aff = x.merchants.filter((m) => m.affiliate_url)
    .map((m) => `<a class="btn btn-volt" rel="sponsored nofollow noopener" href="${esc(m.affiliate_url)}">Voir chez ${esc(merchants[m.merchant_id].name)}</a>`).join('');
  return `${aff}<a class="fiche" rel="noopener" href="${esc(x.price.url)}">Fiche Garmin</a>`;
}
function table(items) {
  const oldest = items.map((x) => x.price.checked).sort()[0];
  return `<div class="table-scroll" role="region" aria-label="Tableau comparatif" tabindex="0"><table class="compare">
<thead><tr><th scope="col">Critère</th>${items.map((x) => `<th scope="col">${esc(x.model)}</th>`).join('')}</tr></thead>
<tbody>${ROWS.map(([n, f]) => `<tr><th scope="row">${n}</th>${items.map((x) => `<td>${f(x)}</td>`).join('')}</tr>`).join('\n')}
<tr><th scope="row">Où la voir</th>${items.map((x) => `<td>${links(x)}</td>`).join('')}</tr></tbody></table></div>
<p class="table-note">Versions standard. Prix relevés sur garmin.com le ${date(oldest)}, ils peuvent changer. Autonomies maximales annoncées par Garmin.</p>`;
}

const out = {};
const published = [];
const template = read('404.html');
for (const f of fs.readdirSync(p('content/comparatifs')).filter((x) => x.endsWith('.md'))) {
  const [, meta, body] = read(`content/comparatifs/${f}`).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const a = JSON.parse(meta);
  if (!['a-valider', 'publie'].includes(a.statut)) throw new Error(`${f} : statut inconnu`);
  const items = a.products.map(product);
  const url = `comparatifs/${f.replace('.md', '.html')}`;
  const full = `https://rungear.fr/${url}`;
  const affiliated = items.some((x) => x.merchants.some((m) => m.affiliate_url));
  const { html, toc } = markdown(body.replace(/\{\{ecart:([\w-]+):([\w-]+)\}\}/g, (_, x, y) => `${Math.round(product(x).price.amount_eur - product(y).price.amount_eur)}\u00a0€`));
  const filled = html.replace('{{tableau}}', () => table(items));
  if (/\{\{/.test(filled)) throw new Error(`${f} : balise {{…}} non remplacée`);
  const cut = filled.indexOf('<h2');
  const sources = [...new Map(items.flatMap((x) => x.sources).map((s) => [s.url, s])).values()];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.description, datePublished: a.published, dateModified: a.updated, mainEntityOfPage: full, image: 'https://rungear.fr/images/cat-montres-800.webp', author: { '@type': 'Organization', name: 'RunGear France', url: 'https://rungear.fr' }, publisher: { '@type': 'Organization', name: 'RunGear France' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Accueil', 'https://rungear.fr/'], [a.title, full]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  ];
  const disclosure = affiliated
    ? 'Cette page contient des liens affiliés : RunGear peut percevoir une commission si tu achètes via ces liens, sans surcoût pour toi.'
    : 'Cette page ne contient aucun lien affilié.';
  const main = `<main id="main">
    <article class="article">
      <header class="page-head"><div class="wrap">
        <p class="crumbs"><a href="/index.html">Accueil</a> / <a href="/index.html#montres-gps">Montres GPS</a></p>
        <h1>${esc(a.title)}</h1>
        <p class="article-meta">Mis à jour le ${date(a.updated)}</p>
        <p class="disclosure"><strong>Analyse documentaire.</strong> Nous n'avons pas testé ces montres : ce comparatif s'appuie sur les fiches officielles, citées en bas de page. ${disclosure} <a href="/politique-affiliation.html">Notre politique</a></p>
      </div></header>
      <div class="wrap prose">
        <section class="answer" aria-label="Réponse rapide">${filled.slice(0, cut)}</section>
        <nav class="toc" aria-label="Sommaire"><strong>Sommaire</strong><ul>${toc.map(([i, t]) => `<li><a href="#${i}">${esc(t)}</a></li>`).join('')}<li><a href="#sources">Sources</a></li></ul></nav>
        ${filled.slice(cut)}
        <h2 id="sources">Sources</h2>
        <ul>${sources.map((s) => `<li><a rel="noopener" href="${esc(s.url)}">${esc(s.title)}</a>, vérifié le ${date(s.checked)}</li>`).join('')}</ul>
      </div>
    </article>
  </main>`;
  let h = template
    .replaceAll('Page introuvable — RunGear France', () => `${esc(a.title)} — RunGear`)
    .replaceAll("Cette page n'existe pas ou a été déplacée.", () => esc(a.description))
    .replaceAll('https://rungear.fr/404.html', full)
    .replace('content="website"', 'content="article"')
    .replace(/<main[\s\S]*<\/main>/, () => main)
    .replace('</head>', () => `${ld.map((x) => `  <script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n')}\n</head>`);
  if (a.statut === 'publie') { h = h.replace('  <meta name="robots" content="noindex">\n', ''); published.push({ ...a, url }); }
  out[url] = h;
}

// accueil : lien vers les comparatifs publiés
out['index.html'] = read('index.html').replace(/<!-- gen:comparatif-([a-z-]+) -->[\s\S]*?<!-- \/gen -->/g, (_, cat) => {
  const l = published.filter((x) => x.category === cat);
  const label = { chaussures: 'chaussures', 'montres-gps': 'montres GPS', accessoires: 'accessoires' }[cat];
  return `<!-- gen:comparatif-${cat} -->${l.length ? l.map((x) => `<a href="${x.url}">${esc(x.title)}</a>`).join('<br>') : `Comparatif ${label} : bientôt.`}<!-- /gen -->`;
});
// sitemap
const map = read('sitemap.xml').replace(/  <url>\n    <loc>https:\/\/rungear\.fr\/comparatifs\/[\s\S]*?<\/url>\n/g, '');
out['sitemap.xml'] = map.replace('</urlset>', () => `${published.map((x) => `  <url>\n    <loc>https://rungear.fr/${x.url}</loc>\n    <lastmod>${x.updated}</lastmod>\n    <priority>0.8</priority>\n  </url>\n`).join('')}</urlset>`);

const check = process.argv.includes('--check');
let stale = 0;
for (const [f, html] of Object.entries(out)) {
  if (fs.existsSync(p(f)) && read(f) === html) continue;
  stale++;
  if (!check) { fs.mkdirSync(path.dirname(p(f)), { recursive: true }); fs.writeFileSync(p(f), html); }
  console.log(`${check ? 'Pas à jour' : 'Écrit'} : ${f}`);
}
if (!stale) console.log('Tout est à jour.');
if (check && stale) process.exit(1);
