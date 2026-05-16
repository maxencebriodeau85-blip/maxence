// ============================================================
// RunGear France — Application logic
// ============================================================

const STRIPE_PAYMENT_LINKS = {
  'semi-performer': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_SEMI',
  'chaussettes-compression': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_CHAUSSETTES',
  'casquette-rungear': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_CASQUETTE',
  'cache-cou-rungear': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_CACHECOU',
  // TODO: ajouter le Stripe Payment Link pour le short 2-en-1
  'short-2en1': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_SHORT'
};

// ============================================================
// Products catalog
// ============================================================
const PRODUCTS = [
  {
    id: 'semi-performer',
    name: 'Semi Performer',
    category: 'plans',
    categoryLabel: 'Plan d\'entraînement',
    price: 29,
    image: null,
    badge: 'Digital',
    short: 'Plan semi sub-1h45/1h35. PDF + Excel zones FC + support email 30j.',
    digital: true,
    description: 'Plan d\'entraînement semi-marathon complet pour coureurs confirmés visant le sub-1h45 ou sub-1h35. Conçu pour un volume de ~40 km/semaine. Bundle : PDF du plan détaillé semaine par semaine + tableau Excel interactif avec calcul automatique de tes zones de fréquence cardiaque + accès FAQ email pendant 30 jours pour répondre à toutes tes questions.',
    details: [
      'Plan PDF détaillé semaine par semaine (16 semaines)',
      'Tableau Excel interactif — zones FC calculées automatiquement à partir de ta FCmax',
      'Séances structurées : EF, seuil, fractionné, sortie longue',
      'Accès FAQ email pendant 30 jours avec réponse sous 24h',
      'Objectif : sub-1h45 ou sub-1h35 selon ton niveau',
      'Volume : ~40 km/semaine, 4 à 5 séances'
    ],
    advice: 'Idéal si tu as déjà couru un semi ou si tu es capable de courir 1h sans t\'arrêter. Commence le plan 16 semaines avant ta course. Livraison immédiate par email après paiement.',
    variants: { type: 'Objectif', options: ['Sub-1h45', 'Sub-1h35'] },
    featured: true
  },
  {
    id: 'chaussettes-compression',
    name: 'Chaussettes compression x6',
    category: 'accessoires',
    categoryLabel: 'Accessoires',
    price: 18,
    image: 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=800&q=80&auto=format&fit=crop',
    badge: 'Lot de 6',
    short: 'Compression graduelle 15-20 mmHg. Anti-ampoules.',
    description: 'Lot de 6 paires de chaussettes de compression pour le running. Compression graduelle (15-20 mmHg) pour favoriser le retour veineux et réduire la fatigue musculaire.',
    details: [
      'Compression graduelle 15-20 mmHg',
      'Renfort talon et avant-pied',
      'Maintien de la voûte plantaire',
      'Tissu anti-bactérien, respirant',
      'Sans coutures — zéro ampoule',
      'Lot de 6 paires'
    ],
    advice: 'Recommandées pour tes sorties longues et la récupération. Pointures 39 à 47. Lavage machine 30°C.',
    variants: { type: 'Taille', options: ['39-47'] },
    featured: true
  },
  {
    id: 'casquette-rungear',
    name: 'Casquette RunGear',
    category: 'accessoires',
    categoryLabel: 'Accessoires',
    price: 22,
    image: 'https://images.unsplash.com/photo-1588850561407-ed78c334e67a?w=800&q=80&auto=format&fit=crop',
    badge: null,
    short: 'Légère, respirante, anti-UV. Le logo RunGear brodé.',
    description: 'Casquette running légère et respirante. Tissu mesh aéré, bandeau anti-transpiration intégré, protection UV. Logo RunGear brodé. Taille unique ajustable avec clip arrière.',
    details: [
      'Tissu mesh ultra-léger et respirant',
      'Bandeau anti-transpiration intégré',
      'Protection solaire UPF 30+',
      'Logo RunGear brodé sur le devant',
      'Clip ajustable à l\'arrière — taille unique',
      'Lavable en machine à 30°C'
    ],
    advice: 'Parfaite pour tes sorties en plein soleil et les courses. Légère, elle ne bouge pas même à haute vitesse. Se lave en machine sans perdre sa forme.',
    variants: { type: 'Couleur', options: ['Noir'] },
    featured: true
  },
  {
    id: 'cache-cou-rungear',
    name: 'Cache-cou RunGear',
    category: 'accessoires',
    categoryLabel: 'Accessoires',
    price: 15,
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80&auto=format&fit=crop',
    badge: null,
    short: 'Multi-usage : cou, tête, poignet. Tissu respirant.',
    description: 'Cache-cou multifonction RunGear. Se porte en tour de cou, bandeau, bonnet léger ou protection poignet. Tissu respirant à séchage rapide, idéal pour les sorties fraîches.',
    details: [
      'Tissu polyester recyclé respirant',
      'Séchage rapide — évacuation de l\'humidité',
      'Multi-usage : cou, tête, poignet',
      'Sans coutures pour un confort optimal',
      'Logo RunGear discret',
      'Taille unique extensible'
    ],
    advice: 'Indispensable pour tes sorties matinales ou hivernales. Se porte de multiples façons selon tes besoins. Lavage machine 30°C.',
    variants: { type: 'Couleur', options: ['Noir'] },
    featured: false
  },
  {
    id: 'short-2en1',
    name: 'Short Running 2-en-1 RunGear',
    category: 'vetements',
    categoryLabel: 'Vêtements',
    price: 29,
    // TODO: remplacer par assets/images/produits/short-2en1-noir.png quand l'image sera uploadée
    image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800&q=80&auto=format&fit=crop',
    badge: 'Nouveau',
    short: 'Short running 2-en-1 avec cuissard intégré. Séchage rapide, poche téléphone, logo transfert de chaleur.',
    description: 'Short running 2-en-1 avec cuissard de compression intégré. Tissu 90% nylon 10% élasthanne ultra-léger à séchage rapide. Poche latérale zippée pour téléphone, ceinture élastique avec cordon de serrage, logo RunGear en impression transfert de chaleur. Coupe ergonomique conçue pour le semi-marathon et les sorties longues.',
    details: [
      '2-en-1 : short extérieur + cuissard compression intégré',
      '90% nylon, 10% élasthanne — ultra-léger',
      'Séchage rapide — évacuation de l\'humidité',
      'Poche latérale zippée pour téléphone',
      'Ceinture élastique avec cordon de serrage',
      'Logo RunGear — impression transfert de chaleur',
      'Lavable en machine à 30°C'
    ],
    advice: 'Taille normalement. Si tu hésites entre deux tailles, prends la plus grande pour plus de confort en course. Le cuissard intégré évite les irritations sur les sorties longues.',
    variants: [
      { type: 'Couleur', options: ['Noir', 'Blanc'] },
      { type: 'Taille', options: ['S', 'M', 'L', 'XL'] }
    ],
    sizeGuide: {
      headers: ['Taille', 'Tour de taille', 'Taille FR'],
      rows: [
        ['S', '72-80 cm', '44-46'],
        ['M', '80-88 cm', '48-50'],
        ['L', '88-96 cm', '52-54'],
        ['XL', '96-104 cm', '56-58']
      ]
    },
    stockLabel: 'Stock limité',
    featured: true
  }
];

// ============================================================
// Cart utilities (localStorage)
// ============================================================
const cart = {
  key: 'rungear_cart',
  get() {
    try { return JSON.parse(localStorage.getItem(this.key) || '[]'); }
    catch (e) { return []; }
  },
  set(items) {
    localStorage.setItem(this.key, JSON.stringify(items));
    this.updateBadge();
  },
  add(productId, variant, quantity = 1) {
    const items = this.get();
    const existing = items.find(i => i.id === productId && i.variant === variant);
    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({ id: productId, variant, quantity });
    }
    this.set(items);
  },
  remove(productId, variant) {
    this.set(this.get().filter(i => !(i.id === productId && i.variant === variant)));
  },
  updateQuantity(productId, variant, quantity) {
    const items = this.get();
    const item = items.find(i => i.id === productId && i.variant === variant);
    if (!item) return;
    if (quantity <= 0) this.remove(productId, variant);
    else { item.quantity = quantity; this.set(items); }
  },
  total() {
    return this.get().reduce((sum, item) => {
      const product = PRODUCTS.find(p => p.id === item.id);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  },
  count() {
    return this.get().reduce((sum, i) => sum + i.quantity, 0);
  },
  clear() {
    this.set([]);
  },
  updateBadge() {
    const badge = document.getElementById('cart-badge');
    if (!badge) return;
    const count = this.count();
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-flex' : 'none';
  }
};

// ============================================================
// Toast notifications
// ============================================================
function showToast(message) {
  const toast = document.getElementById('toast');
  const msg = document.getElementById('toast-message');
  if (!toast || !msg) return;
  msg.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2400);
}

// ============================================================
// Mobile menu
// ============================================================
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');
  if (!hamburger || !mobileNav) return;
  hamburger.addEventListener('click', () => {
    const active = hamburger.classList.toggle('active');
    mobileNav.classList.toggle('active', active);
    document.body.style.overflow = active ? 'hidden' : '';
  });
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileNav.classList.remove('active');
      document.body.style.overflow = '';
    });
  });
}

// ============================================================
// Digital plan mockup (card)
// ============================================================
function renderPlanMockupCard() {
  return `
    <div class="plan-mockup-card">
      <div class="plan-mockup-header">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <span>Semi Performer</span>
      </div>
      <div class="plan-mockup-weeks">
        <div class="plan-mockup-week"><span class="plan-w-num">S1</span><span class="plan-w-bar" style="width:30%"></span></div>
        <div class="plan-mockup-week"><span class="plan-w-num">S2</span><span class="plan-w-bar" style="width:35%"></span></div>
        <div class="plan-mockup-week"><span class="plan-w-num">S3</span><span class="plan-w-bar" style="width:42%"></span></div>
        <div class="plan-mockup-week"><span class="plan-w-num">S4</span><span class="plan-w-bar" style="width:38%"></span></div>
        <div class="plan-mockup-week"><span class="plan-w-num">S5</span><span class="plan-w-bar" style="width:50%"></span></div>
        <div class="plan-mockup-week"><span class="plan-w-num">S6</span><span class="plan-w-bar" style="width:55%"></span></div>
        <div class="plan-mockup-week"><span class="plan-w-num">S7</span><span class="plan-w-bar" style="width:48%"></span></div>
        <div class="plan-mockup-week plan-w-highlight"><span class="plan-w-num">S8</span><span class="plan-w-bar" style="width:60%"></span></div>
      </div>
      <div class="plan-mockup-files">
        <div class="plan-mockup-file"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>Plan.pdf</div>
        <div class="plan-mockup-file plan-mockup-file-excel"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="3" x2="9" y2="21"/></svg>Zones_FC.xlsx</div>
      </div>
    </div>`;
}

// ============================================================
// Digital plan mockup (detail page)
// ============================================================
function renderPlanMockupDetail() {
  return `
    <div class="plan-mockup-detail">
      <div class="plan-mockup-detail-inner">
        <div class="pmd-top">
          <div class="pmd-logo">
            <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
              <line x1="4" y1="25" x2="14" y2="3" stroke="currentColor" stroke-width="2.5" stroke-linecap="square"/>
              <line x1="14" y1="3" x2="24" y2="25" stroke="currentColor" stroke-width="2.5" stroke-linecap="square"/>
              <polygon points="14,1 17.5,6 10.5,6" fill="var(--green)"/>
            </svg>
            <span>RUNGEAR</span>
          </div>
          <div class="pmd-badge">PDF + EXCEL</div>
        </div>
        <h3 class="pmd-title">Semi Performer</h3>
        <p class="pmd-sub">Plan semi-marathon 16 semaines</p>
        <div class="pmd-chart">
          <div class="pmd-chart-label">Volume (km/sem)</div>
          <div class="pmd-bars">
            <div class="pmd-bar" style="height:25%"><span>S1</span></div>
            <div class="pmd-bar" style="height:30%"><span>S2</span></div>
            <div class="pmd-bar" style="height:35%"><span>S3</span></div>
            <div class="pmd-bar" style="height:38%"><span>S4</span></div>
            <div class="pmd-bar" style="height:42%"><span>S5</span></div>
            <div class="pmd-bar" style="height:48%"><span>S6</span></div>
            <div class="pmd-bar" style="height:52%"><span>S7</span></div>
            <div class="pmd-bar pmd-bar-peak" style="height:60%"><span>S8</span></div>
            <div class="pmd-bar" style="height:55%"><span>S9</span></div>
            <div class="pmd-bar pmd-bar-peak" style="height:65%"><span>S10</span></div>
            <div class="pmd-bar" style="height:58%"><span>S11</span></div>
            <div class="pmd-bar pmd-bar-peak" style="height:70%"><span>S12</span></div>
            <div class="pmd-bar" style="height:62%"><span>S13</span></div>
            <div class="pmd-bar" style="height:50%"><span>S14</span></div>
            <div class="pmd-bar" style="height:35%"><span>S15</span></div>
            <div class="pmd-bar pmd-bar-race" style="height:45%"><span>J</span></div>
          </div>
        </div>
        <div class="pmd-zones">
          <div class="pmd-zone"><span class="pmd-zone-dot" style="background:#3b82f6"></span>Z1 EF</div>
          <div class="pmd-zone"><span class="pmd-zone-dot" style="background:#22c55e"></span>Z2 Endurance</div>
          <div class="pmd-zone"><span class="pmd-zone-dot" style="background:#eab308"></span>Z3 Seuil</div>
          <div class="pmd-zone"><span class="pmd-zone-dot" style="background:#ef4444"></span>Z4 VMA</div>
        </div>
        <div class="pmd-files">
          <div class="pmd-file">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            <div><strong>Plan.pdf</strong><span>16 semaines détaillées</span></div>
          </div>
          <div class="pmd-file pmd-file-xl">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
            <div><strong>Zones_FC.xlsx</strong><span>Calcul auto FCmax → zones</span></div>
          </div>
          <div class="pmd-file pmd-file-mail">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            <div><strong>Support email</strong><span>30 jours inclus</span></div>
          </div>
        </div>
      </div>
    </div>`;
}

// ============================================================
// Render product card
// ============================================================
function renderProductCard(product) {
  const badge = product.badge ? `<div class="product-badge">${product.badge}</div>` : '';
  const imageContent = product.digital && !product.image
    ? renderPlanMockupCard()
    : `<img src="${product.image}" alt="${product.name}" loading="lazy" width="400" height="400">`;
  const stockText = product.digital ? 'Téléchargement immédiat' : 'En stock';
  return `
    <a href="produit.html?id=${product.id}" class="product-card stagger-reveal${product.digital ? ' product-card-digital' : ''}">
      <div class="product-image${product.digital ? ' product-image-digital' : ''}">
        ${badge}
        <div class="stock-tag"><span class="stock-dot"></span>${stockText}</div>
        ${imageContent}
      </div>
      <div class="product-body">
        <span class="product-category">${product.categoryLabel}</span>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-meta">${product.short}</p>
        <div class="product-footer">
          <span class="product-price">${product.price}€</span>
          <span class="btn btn-ghost" style="padding:8px 16px;font-size:0.8125rem;">Découvrir
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </span>
        </div>
      </div>
    </a>
  `;
}

// ============================================================
// Home: featured products
// ============================================================
function initHome() {
  const root = document.getElementById('featured-products');
  if (!root) return;
  const featured = PRODUCTS.filter(p => p.featured);
  root.innerHTML = featured.map(renderProductCard).join('');
  initStaggeredCards();
}

// ============================================================
// Catalog page
// ============================================================
function initCatalog() {
  const root = document.getElementById('catalog-products');
  const filterButtons = document.querySelectorAll('#catalog-filters .filter-btn');
  if (!root) return;

  function render(category) {
    const list = category === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === category);
    if (list.length === 0) {
      root.innerHTML = '<p style="color:var(--gray-500);grid-column:1/-1;">Aucun produit dans cette catégorie pour le moment.</p>';
    } else {
      root.innerHTML = list.map(renderProductCard).join('');
      initStaggeredCards();
    }
  }

  const params = new URLSearchParams(location.search);
  const initialCat = params.get('cat') || 'all';
  filterButtons.forEach(b => b.classList.toggle('active', b.dataset.cat === initialCat));
  render(initialCat);

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render(btn.dataset.cat);
    });
  });
}

// ============================================================
// Product detail page
// ============================================================
function initProductDetail() {
  const root = document.getElementById('product-detail-root');
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const product = PRODUCTS.find(p => p.id === id);

  if (!product) {
    root.innerHTML = `
      <div style="text-align:center;padding:80px 0;">
        <h1 style="font-size:2rem;margin-bottom:16px;">Produit introuvable</h1>
        <p style="color:var(--gray-500);margin-bottom:32px;">Le produit que tu cherches n'existe pas ou n'est plus disponible.</p>
        <a href="produits.html" class="btn btn-black">Voir tous les produits</a>
      </div>`;
    return;
  }

  document.title = `${product.name} — RunGear France`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', product.short);

  const canonicalUrl = `https://rungear.fr/produit.html?id=${product.id}`;
  const setMeta = (selector, attr, value) => {
    let tag = document.head.querySelector(selector);
    if (!tag) {
      tag = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
      const match = selector.match(/\[(.*?)="(.*?)"\]/);
      if (match) tag.setAttribute(match[1], match[2]);
      document.head.appendChild(tag);
    }
    tag.setAttribute(attr, value);
  };
  setMeta('link[rel="canonical"]', 'href', canonicalUrl);
  setMeta('meta[property="og:url"]', 'content', canonicalUrl);
  setMeta('meta[property="og:title"]', 'content', `${product.name} — RunGear France`);
  setMeta('meta[property="og:description"]', 'content', product.short);
  setMeta('meta[name="twitter:title"]', 'content', `${product.name} — RunGear France`);
  setMeta('meta[name="twitter:description"]', 'content', product.short);

  const variantGroups = Array.isArray(product.variants) ? product.variants : [product.variants];
  const selectedVariants = {};
  variantGroups.forEach(g => { selectedVariants[g.type] = g.options[0]; });

  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    ...(product.image ? { image: [product.image] } : {}),
    description: product.description,
    brand: { '@type': 'Brand', name: 'RunGear France' },
    category: product.categoryLabel,
    offers: {
      '@type': 'Offer',
      url: location.href,
      priceCurrency: 'EUR',
      price: product.price,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition'
    }
  });
  document.head.appendChild(ld);

  root.innerHTML = `
    <nav class="breadcrumb">
      <a href="index.html">Accueil</a>
      <span>/</span>
      <a href="produits.html">Produits</a>
      <span>/</span>
      <span style="color:var(--black);">${product.name}</span>
    </nav>
    <div class="product-detail-grid">
      <div class="product-detail-image${product.digital && !product.image ? ' product-detail-image-digital' : ''}">
        ${product.digital && !product.image ? renderPlanMockupDetail() : `<img src="${product.image}" alt="${product.name}" width="600" height="600">`}
      </div>
      <div class="product-detail-body">
        <span class="product-category" style="color:var(--gray-500);">${product.categoryLabel}</span>
        <h1 class="product-detail-title">${product.name}</h1>
        <div class="product-detail-price">${product.price}€</div>
        <div class="stock-indicator"><span class="stock-dot"></span>${product.stockLabel || (product.digital ? 'Livraison immédiate par email' : 'En stock — Expédié sous 24h')}</div>
        <p class="product-detail-desc">${product.description}</p>
        ${variantGroups.map(g => `
        <div class="variant-group" data-variant-type="${g.type}">
          <label class="variant-label">${g.type}</label>
          <div class="variant-options">
            ${g.options.map((opt, i) => `
              <button class="variant-option ${i === 0 ? 'selected' : ''}" data-variant-type="${g.type}" data-variant="${opt}">${opt}</button>
            `).join('')}
          </div>
        </div>
        `).join('')}
        ${product.sizeGuide ? `
        <div class="size-guide">
          <div class="size-guide-title">Guide des tailles</div>
          <table class="size-guide-table">
            <thead><tr>${product.sizeGuide.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>${product.sizeGuide.rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>` : ''}
        ${product.digital ? `
        <div class="value-stack">
          <div class="value-stack-row"><span>Plan PDF 16 semaines</span><span class="value-stack-price">19€</span></div>
          <div class="value-stack-row"><span>Calculateur Excel zones FC</span><span class="value-stack-price">15€</span></div>
          <div class="value-stack-row"><span>Support email 30 jours</span><span class="value-stack-price">25€</span></div>
          <div class="value-stack-total"><span>Total</span><span><s>59€</s> <strong>${product.price}€</strong></span></div>
        </div>` : ''}
        <div class="product-detail-actions">
          <button class="btn btn-black btn-lg" id="add-to-cart" style="flex:1;min-width:200px;">Ajouter au panier</button>
          <button class="btn btn-green btn-lg" id="buy-now" style="flex:1;min-width:200px;">${product.digital ? 'Obtenir mon plan' : 'Commander maintenant'}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>
        </div>
        <div class="payment-badges">
          <svg width="36" height="24" viewBox="0 0 36 24" fill="none"><rect width="36" height="24" rx="4" fill="#1A1F71"/><text x="18" y="15" text-anchor="middle" fill="white" font-size="8" font-weight="bold" font-family="sans-serif">VISA</text></svg>
          <svg width="36" height="24" viewBox="0 0 36 24" fill="none"><rect width="36" height="24" rx="4" fill="#252525"/><circle cx="14" cy="12" r="7" fill="#EB001B"/><circle cx="22" cy="12" r="7" fill="#F79E1B"/><path d="M18 6.8a7 7 0 0 1 0 10.4 7 7 0 0 1 0-10.4z" fill="#FF5F00"/></svg>
          <svg width="36" height="24" viewBox="0 0 36 24" fill="none"><rect width="36" height="24" rx="4" fill="#000"/><text x="18" y="15" text-anchor="middle" fill="white" font-size="7" font-weight="500" font-family="sans-serif">Pay</text></svg>
          <span class="payment-label">Paiement sécurisé</span>
        </div>
        <div class="product-detail-info">
          <div class="info-line">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${product.digital ? '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>' : '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>'}</svg>
            <span>${product.digital ? 'Envoi immédiat par email après paiement' : 'Livraison sous 48h en France'}</span>
          </div>
          <div class="info-line">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span>Paiement sécurisé via Stripe</span>
          </div>
          <div class="info-line">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${product.digital ? '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' : '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'}</svg>
            <span>${product.digital ? 'Support email 30 jours inclus' : 'Retour gratuit sous 14 jours'}</span>
          </div>
          <div class="info-line">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <span>Satisfait ou remboursé — garantie légale</span>
          </div>
        </div>
      </div>
    </div>
    <div class="product-detail-tabs">
      <div class="tab-content">
        <h3>Caractéristiques</h3>
        <ul>${product.details.map(d => `<li>${d}</li>`).join('')}</ul>
        <h3 style="margin-top:32px;">Conseils d'utilisation</h3>
        <p>${product.advice}</p>
      </div>
    </div>
    <div class="pour-qui">
      <h3>${product.digital ? 'Ce plan est fait pour toi si…' : 'Ce produit est fait pour toi si…'}</h3>
      <ul>
        ${product.digital ? `
          <li>Tu vises un semi-marathon en sub-1h45 ou sub-1h35</li>
          <li>Tu es capable de courir 1h sans t'arrêter</li>
          <li>Tu veux un plan structuré avec des zones FC précises, pas un PDF générique</li>
          <li>Tu cherches un accompagnement email pendant ta prépa</li>
        ` : product.id === 'chaussettes-compression' ? `
          <li>Tu cours 3+ fois par semaine et tu veux protéger tes pieds</li>
          <li>Tu fais des sorties longues (+15 km) et tu veux favoriser le retour veineux</li>
          <li>Tu en as marre des ampoules après tes fractionnés</li>
        ` : product.id === 'casquette-rungear' ? `
          <li>Tu cours en extérieur été comme hiver et tu veux une protection solaire légère</li>
          <li>Tu transpires beaucoup et tu cherches un bandeau intégré efficace</li>
          <li>Tu veux une casquette qui ne bouge pas en course</li>
        ` : product.id === 'cache-cou-rungear' ? `
          <li>Tu cours tôt le matin ou en hiver et tu veux protéger ton cou</li>
          <li>Tu cherches un accessoire polyvalent (cou, tête, poignet)</li>
          <li>Tu veux un tissu respirant qui sèche vite après l'effort</li>
        ` : product.id === 'short-2en1' ? `
          <li>Tu fais des sorties longues et tu veux éviter les irritations</li>
          <li>Tu as besoin d'une poche zippée pour ton téléphone</li>
          <li>Tu cherches un short léger et confortable pour le semi-marathon</li>
        ` : `
          <li>Tu cours régulièrement et tu veux du matériel de qualité</li>
          <li>Tu cherches des accessoires testés sur le terrain par un coureur</li>
        `}
      </ul>
      ${product.digital ? '<p style="margin-top:12px;font-size:0.8125rem;color:var(--gray-400);">Tu hésites ? <a href="index.html#faq" style="color:var(--green-dark);text-decoration:underline;">Consulte la FAQ</a> ou <a href="index.html#contact" style="color:var(--green-dark);text-decoration:underline;">écris-nous</a>.</p>' : '<p style="margin-top:12px;font-size:0.8125rem;color:var(--gray-400);">Voir aussi le <a href="produit.html?id=semi-performer" style="color:var(--green-dark);text-decoration:underline;">plan Semi Performer</a> pour compléter ton équipement.</p>'}
    </div>
    ${(() => {
      const related = PRODUCTS.filter(p => p.id !== product.id);
      if (!related.length) return '';
      return `
        <section class="related-products">
          <div class="section-header" style="margin-bottom:24px;">
            <div>
              <div class="section-label">Aussi disponible</div>
              <h2 class="section-title" style="font-size:1.75rem;">Tu pourrais aimer</h2>
            </div>
          </div>
          <div class="product-grid">${related.map(renderProductCard).join('')}</div>
        </section>
      `;
    })()}
    <div class="mobile-sticky-cta" id="mobile-sticky-cta">
      <div class="mobile-sticky-price">${product.price}€</div>
      <button class="btn btn-green" id="mobile-add-to-cart">Ajouter au panier</button>
    </div>
  `;
  document.body.classList.add('has-sticky-cta');

  root.querySelectorAll('.variant-group').forEach(group => {
    const type = group.dataset.variantType;
    group.querySelectorAll('.variant-option').forEach(btn => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.variant-option').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedVariants[type] = btn.dataset.variant;
      });
    });
  });

  const getVariantString = () => Object.values(selectedVariants).join(' / ');

  const addToCart = () => {
    cart.add(product.id, getVariantString(), 1);
    showToast(`${product.name} ajouté au panier`);
  };
  document.getElementById('add-to-cart').addEventListener('click', addToCart);
  document.getElementById('mobile-add-to-cart')?.addEventListener('click', addToCart);

  document.getElementById('buy-now').addEventListener('click', () => {
    const link = STRIPE_PAYMENT_LINKS[product.id];
    if (!link || link.includes('REMPLACE')) {
      showToast('Paiement à configurer (Stripe).');
      return;
    }
    window.location.href = link;
  });
}

// ============================================================
// Cart page
// ============================================================
function initCart() {
  const root = document.getElementById('cart-root');
  if (!root) return;

  function render() {
    const items = cart.get();
    if (items.length === 0) {
      root.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">&#128722;</div>
          <h2>Ton panier est vide</h2>
          <p>Ajoute des produits pour passer commande.</p>
          <a href="produits.html" class="btn btn-black btn-lg">Voir les produits</a>
        </div>`;
      return;
    }

    const itemsHtml = items.map(item => {
      const product = PRODUCTS.find(p => p.id === item.id);
      if (!product) return '';
      const lineTotal = product.price * item.quantity;
      return `
        <div class="cart-item" data-id="${item.id}" data-variant="${item.variant}">
          <div class="cart-item-image${product.digital && !product.image ? ' cart-item-image-digital' : ''}">
            ${product.digital && !product.image
              ? `<div class="cart-plan-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg><span>PDF</span></div>`
              : `<img src="${product.image}" alt="${product.name}" loading="lazy" width="120" height="120">`}
          </div>
          <div class="cart-item-info">
            <span class="cart-item-name">${product.name}</span>
            <span class="cart-item-variant">${item.variant}</span>
            <span class="cart-item-price">${lineTotal}€</span>
          </div>
          <div class="cart-item-controls">
            <div class="qty-control">
              <button class="qty-btn" data-action="decrease">&minus;</button>
              <span class="qty-value">${item.quantity}</span>
              <button class="qty-btn" data-action="increase">+</button>
            </div>
            <button class="cart-remove" data-action="remove" aria-label="Supprimer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');

    const total = cart.total();
    const allDigital = cart.get().every(i => {
      const p = PRODUCTS.find(p => p.id === i.id);
      return p && p.digital;
    });
    const shipping = allDigital ? 0 : (total >= 50 ? 0 : 4.90);
    const finalTotal = total + shipping;
    const freeShipRemaining = Math.max(0, 50 - total);
    const freeShipPct = Math.min(100, (total / 50) * 100);

    const shippingBar = allDigital
      ? `<div class="shipping-bar shipping-bar-done">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <p class="shipping-bar-text">Produit digital — pas de livraison</p>
        </div>`
      : freeShipRemaining > 0
        ? `<div class="shipping-bar">
            <div class="shipping-bar-track"><div class="shipping-bar-fill" style="width:${freeShipPct}%"></div></div>
            <p class="shipping-bar-text">Plus que <strong>${freeShipRemaining.toFixed(2)}€</strong> pour la livraison offerte</p>
          </div>`
        : `<div class="shipping-bar shipping-bar-done">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            <p class="shipping-bar-text">Livraison offerte !</p>
          </div>`;

    root.innerHTML = `
      <h1>Ton panier</h1>
      ${shippingBar}
      <div class="cart-grid">
        <div class="cart-items">${itemsHtml}</div>
        <aside class="cart-summary">
          <h2 class="summary-title">Récapitulatif</h2>
          <div class="summary-line">
            <span>Sous-total</span>
            <span>${total.toFixed(2)}€</span>
          </div>
          <div class="summary-line">
            <span>Livraison</span>
            <span>${shipping === 0 ? '<span style="color:var(--green-dark);font-weight:600;">Offerte</span>' : shipping.toFixed(2) + '€'}</span>
          </div>
          <div class="summary-total">
            <span>Total</span>
            <span>${finalTotal.toFixed(2)}€</span>
          </div>
          <button class="btn btn-green btn-lg btn-block" id="checkout-btn" style="margin-top:24px;">
            Finaliser ma commande
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </button>
          <div class="checkout-trust">
            <div class="checkout-trust-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              Paiement sécurisé Stripe
            </div>
            <div class="checkout-trust-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
              Retour gratuit 14 jours
            </div>
          </div>
        </aside>
      </div>
    `;

    root.querySelectorAll('.cart-item').forEach(el => {
      const elId = el.dataset.id;
      const variant = el.dataset.variant;
      const item = cart.get().find(i => i.id === elId && i.variant === variant);
      if (!item) return;

      el.querySelector('[data-action="increase"]').addEventListener('click', () => {
        cart.updateQuantity(elId, variant, item.quantity + 1);
        render();
      });
      el.querySelector('[data-action="decrease"]').addEventListener('click', () => {
        cart.updateQuantity(elId, variant, item.quantity - 1);
        render();
      });
      el.querySelector('[data-action="remove"]').addEventListener('click', () => {
        cart.remove(elId, variant);
        render();
        showToast('Article retiré du panier');
      });
    });

    document.getElementById('checkout-btn').addEventListener('click', handleCheckout);
  }

  render();
}

// ============================================================
// Checkout (Stripe Payment Links)
// ============================================================
function handleCheckout() {
  const items = cart.get();
  if (items.length === 0) return;

  if (items.length === 1) {
    const item = items[0];
    const link = STRIPE_PAYMENT_LINKS[item.id];
    if (link && !link.includes('REMPLACE')) {
      const url = item.quantity > 1 ? `${link}?prefilled_quantity=${item.quantity}` : link;
      window.location.href = url;
      return;
    }
  }

  const message = items.length === 1
    ? 'Stripe non configuré. Remplace les Payment Links dans app.js (STRIPE_PAYMENT_LINKS).'
    : 'Pour un checkout multi-articles, configure Stripe Checkout avec un backend.';
  alert(message);
}

// ============================================================
// Reveal on scroll (sections fade in as they enter viewport)
// ============================================================
function initRevealOnScroll() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    elements.forEach(el => {
      el.classList.add('in-view');
      triggerCountUp(el);
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        setTimeout(() => triggerCountUp(entry.target), 300);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  elements.forEach(el => observer.observe(el));
}

function triggerCountUp(container) {
  const vals = container.querySelectorAll('.proof-val[data-count]');
  if (!vals.length) return;
  vals.forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    if (target === 0) { el.textContent = '0'; return; }
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

// ============================================================
// Staggered product card reveal (IntersectionObserver)
// ============================================================
function initStaggeredCards() {
  const cards = document.querySelectorAll('.product-card.stagger-reveal:not(.stagger-in)');
  if (!cards.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    cards.forEach(c => c.classList.add('stagger-in'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter(e => e.isIntersecting);
    visible.forEach((entry, i) => {
      setTimeout(() => {
        entry.target.classList.add('stagger-in');
      }, i * 100);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  cards.forEach(c => observer.observe(c));
}

// ============================================================
// GSAP Hero image entrance animation
// ============================================================
function initHeroImageAnimation() {
  const wrap = document.querySelector('.hero-img-wrap');
  if (!wrap || typeof gsap === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const tl = gsap.timeline({ delay: 0.2 });

  tl.from('.hero-plan-mockup', {
    opacity: 0,
    y: 50,
    scale: 0.92,
    duration: 1,
    ease: 'power3.out'
  })
  .from('.hero-img-glow', {
    opacity: 0,
    scale: 0.5,
    duration: 0.8,
    ease: 'power2.out'
  }, '-=0.6')
  .from('.hero-img-badge', {
    opacity: 0,
    y: 20,
    duration: 0.5,
    ease: 'power2.out'
  }, '-=0.3')
  .from('.hero-img-tag', {
    opacity: 0,
    duration: 0.6,
    stagger: 0.15,
    ease: 'power2.out'
  }, '-=0.3');
}

// ============================================================
// GSAP Hero entrance + parallax
// ============================================================
function initHeroAnimations() {
  const hero = document.getElementById('hero');
  const visual = document.getElementById('hero-visual');
  const content = document.getElementById('hero-content');

  if (!hero || typeof gsap === 'undefined') return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.from(content, {
    opacity: 0,
    y: 40,
    duration: 0.9,
    ease: 'power3.out',
    delay: 0.1
  });

  if (visual) {
    gsap.from(visual, {
      opacity: 0,
      y: 60,
      duration: 1.1,
      ease: 'power3.out',
      delay: 0.25
    });
  }

  if (visual) {
    gsap.to(visual, {
      y: 30,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }
}

// ============================================================
// Cursor spotlight on hero
// ============================================================
function initCursorSpotlight() {
  const hero = document.getElementById('hero');
  if (!hero || window.matchMedia('(pointer: coarse)').matches) return;

  const spot = document.createElement('div');
  spot.className = 'cursor-spot';
  hero.appendChild(spot);

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    spot.style.left = (e.clientX - rect.left) + 'px';
    spot.style.top = (e.clientY - rect.top) + 'px';
  });

  hero.addEventListener('mouseenter', () => spot.style.opacity = '1');
  hero.addEventListener('mouseleave', () => spot.style.opacity = '0');
}

// ============================================================
// Back to top button
// ============================================================
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ============================================================
// Navbar scroll effect
// ============================================================
function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}


// ============================================================
// GSAP parallax on sections
// ============================================================
function initSectionParallax() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 768) return;

  document.querySelectorAll('.section-title').forEach(title => {
    gsap.to(title, {
      y: -15,
      ease: 'none',
      scrollTrigger: {
        trigger: title,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 1
      }
    });
  });
}

// ============================================================
// Newsletter success handler
// ============================================================
function handleNewsletter(form) {
  const btn = form.querySelector('button');
  const input = form.querySelector('input');
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Inscrit !';
  btn.style.background = '#22c55e';
  btn.style.color = '#fff';
  input.disabled = true;
  input.style.opacity = '0.5';
}

// ============================================================
// Marquee pause on hover
// ============================================================
function initMarquee() {
  const marquee = document.querySelector('.marquee');
  if (!marquee) return;
  const track = marquee.querySelector('.marquee-track');
  if (!track) return;

  marquee.addEventListener('mouseenter', () => track.style.animationPlayState = 'paused');
  marquee.addEventListener('mouseleave', () => track.style.animationPlayState = 'running');
}

// ============================================================
// Init on DOM ready
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  cart.updateBadge();
  initMobileMenu();
  initHome();
  initCatalog();
  initProductDetail();
  initCart();
  initRevealOnScroll();
  initHeroAnimations();
  initHeroImageAnimation();
  initCursorSpotlight();
  initMarquee();
  initBackToTop();
  initNavbarScroll();
  initSectionParallax();
});
