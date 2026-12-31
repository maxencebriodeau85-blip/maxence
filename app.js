// ============================================================
// RunGear France — catalogue, fiches produit, calculateur de zones FC, navigation.
// Aucune dépendance externe. Le contenu reste lisible sans JavaScript.
// ============================================================

// Ventes : fermées tant que le paiement n'est pas branché sur un compte Stripe dédié à RunGear.
// Pour ouvrir : remplacer les trois liens ci-dessous par les vrais Payment Links, puis passer VENTES_OUVERTES à true.
// Après toute modification du catalogue : node scripts/generer-pages.js
const VENTES_OUVERTES = false;
const STRIPE_PAYMENT_LINKS = {
  'semi-performer': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_SEMI',
  'cache-cou-rungear': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_CACHECOU',
  'short-2en1': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_SHORT'
};

const PRODUCTS = [
  {
    id: 'semi-performer',
    title: 'Plan semi-marathon 16 semaines (1h45 ou 1h35) : Semi Performer',
    name: 'Semi Performer',
    category: 'plans',
    categoryLabel: "Plan d'entraînement",
    price: 29,
    digital: true,
    specsTitle: 'Contenu prévu au lancement',
    tag: 'Plan · PDF + Excel',
    short: 'Plan semi-marathon 16 semaines pour viser 1h45 ou 1h35. Prévu : PDF détaillé + tableau Excel de zones FC.',
    lead: "Un plan semi-marathon prévu pour les coureurs confirmés, avec deux objectifs : 1h45 ou 1h35. Il prévoit 16 semaines, environ 40 km par semaine et 4 à 5 séances ; chaque séance sera calée sur tes zones de fréquence cardiaque.",
    details: [
      'Plan PDF détaillé semaine par semaine, sur 16 semaines',
      'Tableau Excel : tes 5 zones de fréquence cardiaque, calculées à partir de ta FCmax',
      'Séances structurées : endurance fondamentale, seuil, fractionné, sortie longue',
      "Questions par e-mail pendant 30 jours après l'achat",
      'Deux objectifs au choix : 1h45 ou 1h35',
      'Volume : environ 40 km par semaine, 4 à 5 séances'
    ],
    options: { label: 'Objectifs', values: ['1h45', '1h35'] },
    advice: "Pour toi si tu as déjà couru un semi, ou si tu tiens une heure de course sans t'arrêter. Commence le plan 16 semaines avant ta course. Au lancement, le plan sera envoyé par e-mail après l'achat."
  },
  {
    id: 'cache-cou-rungear',
    title: 'Cache-cou running : tour de cou, bandeau ou bonnet léger',
    name: 'Cache-cou RunGear',
    category: 'accessoires',
    categoryLabel: 'Accessoires',
    price: 15,
    image: 'images/cache-cou.svg',
    specsTitle: 'Caractéristiques prévues, à confirmer sur échantillon',
    tag: 'Accessoire',
    short: 'Prévu pour se porter en tour de cou, en bandeau ou en bonnet léger, pour les sorties fraîches.',
    lead: "Un cache-cou prévu pour se porter en tour de cou, en bandeau ou en bonnet léger, avec un logo RunGear discret.",
    details: [
      'Port en tour de cou, bandeau ou bonnet léger',
      'Taille unique extensible',
      'Logo RunGear discret',
      'Composition, taille et entretien confirmés à la mise en vente'
    ],
    options: { label: 'Couleur prévue', values: ['Noir'] },
    advice: "Prévu pour les sorties du matin et de l'hiver. Les délais et frais de livraison seront affichés avant l'achat."
  },
  {
    id: 'short-2en1',
    title: 'Short running 2-en-1 avec cuissard intégré',
    name: 'Short 2-en-1 RunGear',
    category: 'vetements',
    categoryLabel: 'Vêtements',
    price: 29,
    image: 'images/short-2en1.svg',
    specsTitle: 'Caractéristiques prévues, à confirmer sur échantillon',
    tag: 'Vêtement',
    short: 'Short de course prévu avec cuissard intégré, poche latérale et cordon de serrage.',
    lead: "Un short de course 2-en-1 prévu avec un short léger à l'extérieur et un cuissard intégré dessous, pour limiter les frottements sur les sorties longues.",
    details: [
      '2-en-1 : short extérieur et cuissard intégré',
      'Poche latérale pour le téléphone',
      'Ceinture élastique avec cordon de serrage',
      'Logo RunGear',
      'Composition et entretien indiqués à la mise en vente'
    ],
    options: { label: 'Tailles prévues', values: ['S', 'M', 'L', 'XL'] },
    sizeGuide: {
      headers: ['Taille', 'Tour de taille', 'Taille FR'],
      rows: [['S', '72–80 cm', '44–46'], ['M', '80–88 cm', '48–50'], ['L', '88–96 cm', '52–54'], ['XL', '96–104 cm', '56–58']]
    },
    advice: "Entre deux tailles, prends la plus grande. Les délais et frais de livraison seront affichés avant l'achat."
  }
];

const ICONS = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>'
};

const euro = (n) => `${n} €`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- visuels ----------
function planDoc() {
  const rows = [70, 55, 80, 62, 90, 48, 75, 66].map((w, i) => `<i class="${i === 4 ? 'v' : ''}" style="width:${w}%"></i>`).join('');
  return `<div class="doc" aria-hidden="true"><div class="doc-h">Semi<b>Performer</b></div><div class="doc-rows">${rows}</div><div class="doc-foot">APERÇU · 16 SEM</div></div>`;
}

function media(p, cls, extra = '') {
  if (p.digital) return `<div class="${cls} plan-visual">${extra}${planDoc()}</div>`;
  return `<div class="${cls} tile">${extra}<img src="${p.image}" alt="${esc(p.name)} : dessin provisoire" loading="lazy" width="400" height="400"><span class="tile-note">Dessin provisoire</span></div>`;
}

function card(p) {
  return `
    <article class="card" data-cat="${p.category}">
      ${media(p, 'card-media', `<span class="tag ${p.digital ? 'tag-volt' : ''}">${esc(p.tag)}</span>`)}
      <div class="card-body">
        <span class="card-cat">${esc(p.categoryLabel)}</span>
        <h3 class="card-title"><a class="card-link" href="${p.id}.html">${esc(p.name)}</a></h3>
        <p class="card-desc">${esc(p.short)}</p>
        <div class="card-foot">
          <div><span class="price">${euro(p.price)}</span><span class="price-note">Prix prévu</span></div>
          <span class="status">${VENTES_OUVERTES ? 'Disponible' : 'Bientôt'}</span>
        </div>
      </div>
    </article>`;
}

// ---------- navigation ----------
function initNav() {
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.burger');
  const drawer = document.querySelector('.drawer');
  if (burger && drawer) {
    const place = () => document.documentElement.style.setProperty('--drawer-top', `${nav.getBoundingClientRect().bottom}px`);
    window.addEventListener('scroll', () => { if (drawer.classList.contains('is-open')) place(); }, { passive: true });
    const close = () => { burger.setAttribute('aria-expanded', 'false'); drawer.classList.remove('is-open'); };
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      place();
      burger.setAttribute('aria-expanded', String(open));
      drawer.classList.toggle('is-open', open);
    });
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }
}

// ---------- animation du graphique du plan ----------
function initChart() {
  const els = document.querySelectorAll('.chart');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((e) => io.observe(e));
}

// ---------- comparatifs : questionnaire de choix ----------
function initQuiz() {
  document.querySelectorAll('[data-quiz]').forEach((quiz) => {
    quiz.hidden = false;
    const total = quiz.querySelectorAll('fieldset').length;
    const [wait, ...results] = quiz.querySelector('.quiz-out').children;
    quiz.addEventListener('change', () => {
      const answers = [...quiz.querySelectorAll('input:checked')].map((i) => Number(i.value));
      const done = answers.length === total;
      wait.hidden = done;
      results.forEach((el, i) => { el.hidden = !done || i !== Math.max(...answers); });
    });
  });
}

// ---------- calculateur de zones FC ----------
const ZONES = [
  { id: 'Z1', name: 'Récupération', use: 'Footing très facile, retour au calme', from: 50, to: 60, z: 'rgba(199,243,107,.28)' },
  { id: 'Z2', name: 'Endurance fondamentale', use: 'La base : sorties longues en aisance', from: 60, to: 70, z: 'rgba(199,243,107,.46)' },
  { id: 'Z3', name: 'Allure soutenue', use: 'Tempo : rapide mais contrôlé', from: 70, to: 80, z: 'rgba(199,243,107,.64)' },
  { id: 'Z4', name: 'Seuil', use: 'Allure semi et 10 km, effort tenu', from: 80, to: 90, z: 'rgba(199,243,107,.82)' },
  { id: 'Z5', name: 'VMA', use: 'Fractionné court, effort maximal', from: 90, to: 100, z: '#C7F36B' }
];

function zoneList(fc) {
  return ZONES.map((z) => {
    const lo = Math.round(fc * z.from / 100), hi = Math.round(fc * z.to / 100);
    return `<li class="zone" style="--z:${z.z}">
      <span class="zone-id">${z.id}</span>
      <span class="zone-name">${z.name}<span class="zone-use">${z.use}</span></span>
      <span class="zone-bpm">${lo}–${hi}<small>bpm</small></span>
      <span class="zone-bar" aria-hidden="true"><i style="--from:${(z.from - 50) * 2}%;--w:${(z.to - z.from) * 2}%"></i></span>
    </li>`;
  }).join('');
}

function initZones() {
  const input = document.getElementById('fcmax');
  const range = document.getElementById('fcmax-range');
  const list = document.getElementById('zone-list');
  if (!input || !list) return;
  const draw = (fc) => {
    list.innerHTML = zoneList(fc);
  };
  const set = (v, source) => {
    const n = Math.round(Number(v));
    if (!Number.isFinite(n)) return;
    const fc = Math.min(220, Math.max(140, n));
    if (source !== input) input.value = fc;
    if (range && source !== range) range.value = fc;
    if (n >= 140 && n <= 220) draw(fc);
  };
  input.addEventListener('input', () => set(input.value, input));
  input.addEventListener('blur', () => set(input.value));
  if (range) range.addEventListener('input', () => set(range.value, range));
  set(input.value || 190);
}

// ---------- catalogue ----------
function initCatalog() {
  const grid = document.getElementById('catalog');
  if (!grid) return;
  const chips = document.querySelectorAll('.filters .chip');
  const filter = (cat) => {
    grid.querySelectorAll('.card').forEach((c) => { c.hidden = cat !== 'tout' && c.dataset.cat !== cat; });
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === cat)));
  };
  chips.forEach((c) => c.addEventListener('click', () => {
    const url = new URL(window.location.href);
    if (c.dataset.cat === 'tout') url.searchParams.delete('cat'); else url.searchParams.set('cat', c.dataset.cat);
    history.replaceState(null, '', url);
    filter(c.dataset.cat);
  }));
  const depart = new URLSearchParams(window.location.search).get('cat');
  filter(['plans', 'accessoires', 'vetements'].includes(depart) ? depart : 'tout');
}

// ---------- fiche produit ----------
function setMeta(sel, attr, val) { const m = document.querySelector(sel); if (m) m.setAttribute(attr, val); }

function productHTML(p) {
  const lien = STRIPE_PAYMENT_LINKS[p.id];
  const peutAcheter = VENTES_OUVERTES && lien && !lien.includes('REMPLACE_PAR_TON_LIEN');
  const options = p.options ? `<div class="opt"><span class="opt-label">${esc(p.options.label)}</span><div class="opt-row">${p.options.values.map((v, i) => `<span class="chip" aria-pressed="${i === 0 && p.options.values.length === 1}">${esc(v)}</span>`).join('')}</div></div>` : '';
  const guide = p.sizeGuide ? `<details class="sizes"><summary>Guide des tailles (indicatif, à confirmer sur échantillon)</summary><table class="size-table"><thead><tr>${p.sizeGuide.headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${p.sizeGuide.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></details>` : '';

  return `
    ${media(p, 'pdp-media')}
    <div>
      <span class="tag ${p.digital ? 'tag-volt' : ''}">${esc(p.categoryLabel)}</span>
      <h1>${esc(p.name)}</h1>
      <div class="pdp-price"><span class="price">${euro(p.price)}</span><span class="price-note">${peutAcheter ? 'TTC' : 'Prix prévu au lancement'}</span></div>
      <p class="pdp-lead">${esc(p.lead)}</p>
      ${options}
      ${peutAcheter
        ? `<a class="btn btn-volt btn-block" href="${lien}" rel="noopener">Acheter — ${euro(p.price)} ${ICONS.arrow}</a>`
        : `<div class="notice">${ICONS.info}<span><strong>Boutique en préparation.</strong> Les ventes ne sont pas encore ouvertes : aucun paiement n'est possible pour l'instant.</span></div>
           <button class="btn btn-block" disabled>Bientôt disponible</button>`}
      <p class="specs-h">${esc(p.specsTitle || 'Caractéristiques')}</p>
      <ul class="specs">${p.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      ${guide}
      <div class="advice"><strong>Bon à savoir</strong>${esc(p.advice)}</div>
    </div>`;
}

const relatedHTML = (p) => PRODUCTS.filter((x) => x.id !== p.id).map((x) => card(x)).join('');

// Anciennes adresses produit.html?id=… : toujours affichées, l'adresse de référence est la page du produit.
function initProduct() {
  const root = document.getElementById('product');
  if (!root || root.hasAttribute('data-static')) return;
  const id = new URLSearchParams(window.location.search).get('id');
  const p = PRODUCTS.find((x) => x.id === id) || PRODUCTS[0];
  document.title = `${p.title} — RunGear`;
  setMeta('meta[name="description"]', 'content', p.short);
  setMeta('link[rel="canonical"]', 'href', `https://rungear.fr/${p.id}.html`);
  document.getElementById('crumb-name').textContent = p.name;
  root.innerHTML = productHTML(p);
  document.getElementById('related').innerHTML = relatedHTML(p);
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initCatalog();
  initProduct();
  initZones();
  initQuiz();
  initChart();
});
