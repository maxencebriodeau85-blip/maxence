// Transforme content/comparatifs/*.md + data/products/*.json en pages HTML dans comparatifs/.
// Usage : node scripts/generer-articles.js [--check]
// statut "a-valider" : page non indexée, absente du sitemap et de l'accueil. Seule une personne passe un article à "publie".
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const p = (f) => path.join(root, f);
const read = (f) => fs.readFileSync(p(f), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const euro = (n) => `${n.toFixed(2).replace('.', ',')}\u00a0€`;
const date = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/^1 /, '1er ');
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
    if (b.startsWith('> ')) return `<p class="pull">${inline(b.slice(2))}</p>`;
    if (b.startsWith('{{')) return b;
    return `<p>${inline(b.replace(/\n/g, ' '))}</p>`;
  }).join('\n');
  return { html, toc };
}

const yes = (v) => (v === null || v === undefined ? 'Non précisé' : v ? 'Oui' : 'Non');
// Une fiche peut remplacer la valeur d'une ligne avec "labels" : { "nom de la ligne": "texte" }
const WATCH = [
  ['Prix constaté', (x) => euro(x.price.amount_eur)],
  ['Poids', (x) => `${x.specifications.weight_g} g`],
  ['Écran', (x) => x.specifications.display],
  ['Tour de poignet', (x) => `${x.specifications.wrist_mm} mm`],
  ['Autonomie montre', (x) => `${x.specifications.battery_watch_days} jours`],
  ['Autonomie GPS', (x) => [[x.specifications.battery_gps_only_h, 'GPS seul'], [x.specifications.battery_all_systems_h, 'tous systèmes'], [x.specifications.battery_multiband_h, 'multi-bandes']].filter(([v]) => v).map(([v, l]) => `${v} h ${l}`).join('<br>')],
  ['GPS multi-bandes', (x) => yes(x.specifications.multiband_gps)],
  ['Préparation à l\'entraînement', (x) => yes(x.specifications.training_readiness)],
  ['Statut d\'entraînement', (x) => yes(x.specifications.training_status)],
  ['Prédicteur de course', (x) => yes(x.specifications.race_predictor)],
  ['Musique sans téléphone', (x) => (x.music_version ? `Version Music : ${euro(x.music_version.amount_eur)}${x.music_version.available ? '' : '<br>Indisponible chez Garmin'}` : yes(x.specifications.music_storage))],
  ['Triathlon', (x) => yes(x.specifications.triathlon)],
];
const spec = (label, key) => [label, (x) => esc(x.specifications[key] ?? 'Non précisé')];
const CARDIO = [['Prix constaté', (x) => euro(x.price.amount_eur)], spec('Où ça se porte', 'position'), spec('Mesure', 'measure'), ['Tour de poitrine', (x) => (x.specifications.strap_cm ? `${x.specifications.strap_cm} cm` : 'Sans objet')], spec('Connexion', 'connectivity'), spec('Alimentation', 'power'), spec('Poids du capteur', 'weight'), spec('Eau', 'water'), spec('Entretien', 'care')];
const SHOES = [['Prix constaté', (x) => euro(x.price.amount_eur)], ['Poids homme', (x) => `${x.specifications.weight_men_g} g`], ['Poids femme', (x) => `${x.specifications.weight_women_g} g`], ['Drop', (x) => `${x.specifications.drop_mm} mm`], spec('Amorti, selon la marque', 'cushion'), spec('Soutien', 'support'), spec('Usage annoncé', 'use')];
const BELTS = [['Prix constaté', (x) => euro(x.price.amount_eur)], spec('Ce qu\'elle porte', 'carry'), spec('Rangement', 'pockets'), spec('Boisson', 'bottles'), spec('Réglage', 'fit'), ['Poids', (x) => esc(x.specifications.belt_weight ?? 'Non trouvé')]];
const EXTRA = ['Cartes', 'Capteurs externes', 'Paiement sans contact'];
const rows = (items) => {
  const base = { 'montres-gps': WATCH, chaussures: SHOES }[items[0].category] || (items[0].specifications.pockets ? BELTS : CARDIO);
  return [...base, ...EXTRA.filter((n) => items.every((x) => x.labels && x.labels[n])).map((n) => [n, () => 'Non précisé'])]
    .map(([n, f]) => [n, (x) => (x.labels && x.labels[n] ? esc(x.labels[n]) : f(x))]);
};
const list = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l.at(-1)}` : l[0]);
const uniq = (l) => [...new Set(l)];
const sites = (items) => list(uniq(items.map((x) => new URL(x.price.url).hostname.replace('www.', ''))));
const standard = (items) => (items[0].category === 'montres-gps' ? 'Versions standard. ' : '');
function links(x) {
  const aff = x.merchants.filter((m) => m.affiliate_url)
    .map((m) => `<a class="btn btn-volt" rel="sponsored nofollow noopener" href="${esc(m.affiliate_url)}">Voir chez ${esc(merchants[m.merchant_id].name)}</a>`).join('');
  return `${aff}<a class="fiche" rel="noopener" href="${esc(x.price.url)}">Fiche ${esc(x.brand === 'Garmin' && x.price.seller === 'Decathlon' ? 'Decathlon' : x.brand)}</a>`;
}
function table(items) {
  const oldest = items.map((x) => x.price.checked).sort()[0];
  return `<div class="table-scroll" role="region" aria-label="Tableau comparatif" tabindex="0"><table class="compare${items.length < 3 ? ' compare-2' : ''}">
<thead><tr><th scope="col">Critère</th>${items.map((x) => `<th scope="col">${esc(x.model)}</th>`).join('')}</tr></thead>
<tbody>${rows(items).map(([n, f]) => `<tr><th scope="row">${n}</th>${items.map((x) => `<td>${f(x)}</td>`).join('')}</tr>`).join('\n')}
<tr><th scope="row">Où la voir</th>${items.map((x) => `<td>${links(x)}</td>`).join('')}</tr></tbody></table></div>
<p class="table-note">${standard(items)}Prix relevés sur ${sites(items)} le ${date(oldest)}, ils peuvent changer.${items[0].category === 'montres-gps' ? ` Autonomies maximales annoncées par ${list(uniq(items.map((x) => x.brand)))}.` : ''}</p>`;
}

const name = (x) => esc(x.model);
const pick = (c) => {
  const x = c.produit && product(c.produit);
  return `<section class="pick${c.phare ? ' pick-top' : ''}">${c.phare ? `<span class="pick-tag">${esc(c.phare)}</span>` : ''}<h2>${esc(c.pour)}</h2><p class="pick-name">${x ? name(x) : esc(c.nom)}</p><p>${esc(c.texte)}</p><p class="pick-price">${x ? euro(x.price.amount_eur) : esc(c.prix)}</p></section>`;
};
const choices = (a, items) => `<div class="picks" style="--n:${a.choix.length}">${a.choix.map(pick).join('')}</div><p class="table-note">${standard(items)}Prix relevés sur ${sites(items)} le ${date(items[0].price.checked)}.</p>`;
// Chaque réponse porte un niveau : le plus élevé l'emporte, ou leur total avec "mode": "somme". Sans JavaScript, le bloc reste masqué.
const quiz = (a) => `<section class="quiz on-navy" data-quiz="${a.quiz.mode || 'max'}" hidden aria-labelledby="quiz-t"><h2 id="quiz-t">${esc(a.quiz.titre || 'Trois questions, une montre')}</h2>${a.quiz.questions.map((q, i) => `<fieldset><legend>${esc(q.q)}</legend>${q.r.map(([t, n]) => `<label><input type="radio" name="q${i}" value="${n}"><span>${esc(t)}</span></label>`).join('')}</fieldset>`).join('')}<div class="quiz-out" aria-live="polite"><p class="quiz-wait">Réponds aux trois questions pour voir le résultat.</p>${a.quiz.resultats.map(([t, d]) => `<div hidden><p class="quiz-name">${esc(t)}</p><p>${esc(d)}</p></div>`).join('')}</div></section>`;
const bars = (items, key = 'battery_watch_days', unit = 'jours', label = 'en usage montre') => { const m = Math.max(...items.map((x) => x.specifications[key])); return `<div class="bars">${items.map((x) => `<div><span>${name(x)}</span><i style="--w:${Math.round(x.specifications[key] / m * 100)}%"></i><b>${x.specifications[key]} ${unit}</b></div>`).join('')}<p>Autonomie maximale ${label}, selon ${list(uniq(items.map((x) => x.brand)))}.</p></div>`; };

// Curseur de budget. Chaque palier s'ouvre au prix de son produit, ou à celui du produit "des". Sans JavaScript, le bloc reste masqué.
const budget = (a) => {
  const l = a.budget.map((s) => { const x = s.produit && product(s.produit), d = s.des ? product(s.des) : x; return { min: d ? d.price.amount_eur : 0, prix: x ? x.price.amount_eur : 0, nom: x ? x.model : s.nom, texte: s.texte }; });
  return `<section class="budget on-navy" data-budget="${esc(JSON.stringify(l))}" hidden aria-labelledby="budget-t"><h2 id="budget-t">Ton budget, notre réponse</h2><label for="budget-r">Je peux mettre <output for="budget-r">150\u00a0€</output></label><input type="range" id="budget-r" min="0" max="800" step="10" value="150"><div class="budget-out" aria-live="polite"><p class="quiz-name"></p><p class="budget-txt"></p><p class="budget-reste"></p></div></section>`;
};

const out = {};
const published = [];
const template = read('404.html');
// image de partage propre à l'article, créée par scripts/generer-partage.js
const partage = (f) => { const i = `images/partage/${f.replace('.md', '.jpg')}`; return `https://rungear.fr/${fs.existsSync(p(i)) ? i : 'images/og-rungear.jpg'}`; };
for (const f of fs.readdirSync(p('content/comparatifs')).filter((x) => x.endsWith('.md'))) {
  const [, meta, body] = read(`content/comparatifs/${f}`).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const a = JSON.parse(meta);
  if (!['a-valider', 'publie'].includes(a.statut)) throw new Error(`${f} : statut inconnu`);
  const items = a.products.map(product);
  const url = `comparatifs/${f.replace('.md', '.html')}`;
  const full = `https://rungear.fr/${url}`;
  const affiliated = items.some((x) => x.merchants.some((m) => m.affiliate_url));
  const gap = (t) => t.replace(/\{\{ecart:([\w-]+):([\w-]+)\}\}/g, (_, x, y) => `${Math.round(product(x).price.amount_eur - product(y).price.amount_eur)}\u00a0€`);
  const { html } = markdown(gap(body));
  const filled = html.replace('{{tableau}}', () => table(items)).replace('{{choix}}', () => choices(a, items)).replace('{{quiz}}', () => quiz(a)).replace('{{budget}}', () => budget(a)).replace('{{barres}}', () => bars(items)).replace('{{barres-gps}}', () => bars(items, 'battery_all_systems_h', 'h', 'en GPS, tous systèmes de satellites activés'));
  if (/\{\{/.test(filled)) throw new Error(`${f} : balise {{…}} non remplacée`);
  const sources = [...new Map([...(a.sources || []), ...items.flatMap((x) => x.sources)].map((s) => [s.url, s])).values()];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.description, datePublished: a.published, dateModified: a.updated, mainEntityOfPage: full, image: `https://rungear.fr/images/${a.image}-800.webp`, author: { '@type': 'Organization', name: 'RunGear France', url: 'https://rungear.fr' }, publisher: { '@type': 'Organization', name: 'RunGear France' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Accueil', 'https://rungear.fr/'], ['Comparatifs', 'https://rungear.fr/comparatifs/index.html'], [a.title, full]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  ];
  const disclosure = affiliated
    ? 'Cette page contient des liens affiliés : RunGear peut percevoir une commission si tu achètes via ces liens, sans surcoût pour toi.'
    : 'Cette page ne contient aucun lien affilié.';
  const main = `<main id="main">
    <article class="article">
      <header class="story on-navy"><div class="wrap">
        <div class="story-copy">
          <p class="crumbs"><a href="/index.html">Accueil</a> / <a href="/comparatifs/index.html">Comparatifs</a></p>
          <h1>${esc(a.h1 || a.title)}</h1>
          <p class="lead">${esc(gap(a.chapo))}</p>
          <p class="article-meta">Mis à jour le ${date(a.updated)}</p>
        </div>
<figure><img class="story-img" src="/images/${a.image}-800.webp" srcset="/images/${a.image}-480.webp 480w, /images/${a.image}-800.webp 800w" sizes="(max-width: 900px) 100vw, 520px" alt="" fetchpriority="high"><figcaption>Image d'ambiance générée par IA : ce n'est aucun des modèles cités.</figcaption></figure>
      </div></header>
      <div class="wrap prose">
        <p class="disclosure"><strong>Analyse documentaire.</strong> ${esc(a.methode || "Nous n'avons pas testé ces montres : nous avons comparé les fiches officielles, citées en bas de page.")} ${disclosure} <a href="/politique-affiliation.html">Notre politique</a></p>
        ${filled}
        <h2 id="sources">Sources</h2>
        <ul>${sources.map((s) => `<li><a rel="noopener" href="${esc(s.url)}">${esc(s.title)}</a>, vérifié le ${date(s.checked)}</li>`).join('')}</ul>
        <!-- suite -->
      </div>
    </article>
  </main>`;
  let h = template
    .replaceAll('Page introuvable — RunGear France', () => `${esc(a.title)} — RunGear`)
    .replaceAll("Cette page n'existe pas ou a été déplacée.", () => esc(a.description))
    .replaceAll('https://rungear.fr/404.html', full)
    .replace('content="website"', 'content="article"')
    .replace(/((?:og|twitter):title" content=")[^"]*/g, (_, x) => x + esc(a.h1 || a.title))
    .replaceAll('https://rungear.fr/images/og-rungear.jpg', () => partage(f))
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
const recent = [...published].sort((x, y) => y.published.localeCompare(x.published) || (y.rang || 0) - (x.rang || 0));
const cta = (x) => (x.genre === 'guide' ? 'Lire le guide' : 'Lire le comparatif');
const carte = (x, h) => `
          <a class="une" href="/${x.url}">
            <img src="/images/${x.image}-800.webp" width="800" height="640" alt="" loading="lazy">
            <div><${h}>${esc(x.h1 || x.title)}</${h}><p>${esc(x.accroche)}</p><span class="cat-go">${cta(x)} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div>
          </a>`;
// bas d'article : les autres pages publiées
for (const url of Object.keys(out).filter((u) => u.startsWith('comparatifs/'))) {
  const autres = recent.filter((x) => x.url !== url).slice(0, 3);
  out[url] = out[url].replace('<!-- suite -->', () => (autres.length ? `<h2 id="suite">À lire ensuite</h2>
        <ul>${autres.map((x) => `<li><a href="/${x.url}">${esc(x.h1 || x.title)}</a></li>`).join('')}</ul>` : ''));
}
// accueil : les trois plus récents
out['index.html'] = out['index.html'].replace(/<!-- gen:une -->[\s\S]*?<!-- \/gen -->/, () => `<!-- gen:une -->${recent.length ? `<section class="section section-alt" id="comparatifs">
      <div class="wrap">
        <div class="section-head"><h2 class="h-section">À lire avant d'acheter</h2><a class="link-arrow" href="/comparatifs/index.html">Tous les comparatifs</a></div>
        <div class="unes">${recent.slice(0, 3).map((x) => carte(x, 'h3')).join('')}
        </div>
      </div>
    </section>` : ''}<!-- /gen -->`);
// page qui regroupe tout
const hub = { title: 'Comparatifs et guides running', description: "Montres GPS, cardio, équipement : nos comparatifs et guides running, avec leurs sources et la date de relevé des prix.", full: 'https://rungear.fr/comparatifs/index.html' };
if (recent.length) out['comparatifs/index.html'] = template
  .replaceAll('Page introuvable — RunGear France', () => `${hub.title} — RunGear`)
  .replaceAll("Cette page n'existe pas ou a été déplacée.", () => hub.description)
  .replaceAll('https://rungear.fr/404.html', hub.full)
  .replace('  <meta name="robots" content="noindex">\n', '')
  .replaceAll('<a href="/comparatifs/index.html">Comparatifs</a>', '<a href="/comparatifs/index.html" aria-current="page">Comparatifs</a>')
  .replace(/<main[\s\S]*<\/main>/, () => `<main id="main">
    <section class="page-head"><div class="wrap"><h1>Bien choisir, sans payer pour rien</h1><p class="lead">Chaque page répond à une vraie hésitation. On te dit quoi prendre, et quand garder ton argent. Les photos sont des images d'ambiance générées par IA.</p></div></section>
    <section class="section" style="padding-top:40px"><div class="wrap">${[['montres-gps', 'Montres GPS'], ['chaussures', 'Chaussures'], ['accessoires', 'Accessoires']].map(([id, t]) => [id, t, recent.filter((x) => x.category === id)]).filter(([, , l]) => l.length).map(([id, t, l]) => `<h2 class="h-section rayon" id="${id}">${t}</h2><div class="unes">${l.map((x) => carte(x, 'h3')).join('')}
        </div>`).join('\n        ')}</div></section>
  </main>`);
// sitemap
const map = read('sitemap.xml').replace(/  <url>\n    <loc>https:\/\/rungear\.fr\/comparatifs\/[\s\S]*?<\/url>\n/g, '');
out['sitemap.xml'] = map.replace('</urlset>', () => `${[...(recent.length ? [{ url: 'comparatifs/index.html', updated: recent.map((x) => x.updated).sort().at(-1) }] : []), ...published].map((x) => `  <url>\n    <loc>https://rungear.fr/${x.url}</loc>\n    <lastmod>${x.updated}</lastmod>\n    <priority>0.8</priority>\n  </url>\n`).join('')}</urlset>`);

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
