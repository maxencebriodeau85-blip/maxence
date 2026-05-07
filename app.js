// ============================================================
// RunGear France — Application logic
// ============================================================

const STRIPE_PAYMENT_LINKS = {
  'short-2en1': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_SHORT',
  'chaussettes-compression': 'https://buy.stripe.com/REMPLACE_PAR_TON_LIEN_STRIPE_CHAUSSETTES'
};

// ============================================================
// Products catalog
// ============================================================
const PRODUCTS = [
  {
    id: 'short-2en1',
    name: 'Short 2-en-1 running',
    category: 'shorts',
    categoryLabel: 'Shorts',
    price: 55,
    image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80&auto=format&fit=crop',
    badge: null,
    short: 'Liner intégré, poche zippée, tissu respirant.',
    description: 'Short 2-en-1 conçu pour les sorties longues : sous-short compressif intégré, ceinture élastique anti-glissement, deux poches latérales et une poche zippée à l\'arrière pour clé ou gel.',
    details: [
      'Tissu polyester recyclé respirant et séchage rapide',
      'Sous-short liner compressif anti-frottement',
      'Ceinture large avec passage cordon de serrage',
      'Poche zippée à l\'arrière + 2 poches latérales',
      'Bandes réfléchissantes pour visibilité nocturne'
    ],
    advice: 'Idéal pour les sorties de 10 km à semi-marathon. Lavage à 30°C, pas de sèche-linge. Conservez la performance du tissu en évitant les adoucissants.',
    variants: { type: 'Taille', options: ['M', 'L'] },
    featured: true
  },
  {
    id: 'chaussettes-compression',
    name: 'Chaussettes compression x6',
    category: 'chaussettes',
    categoryLabel: 'Chaussettes',
    price: 18,
    image: 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=800&q=80&auto=format&fit=crop',
    badge: 'Lot de 6',
    short: 'Compression graduelle. Maintien de la voûte plantaire.',
    description: 'Lot de 6 paires de chaussettes de compression spécifiquement conçues pour le running. Compression graduelle (15-20 mmHg) pour favoriser le retour veineux et réduire la fatigue musculaire.',
    details: [
      'Compression graduelle 15-20 mmHg',
      'Renfort sur le talon et l\'avant-pied',
      'Maintien de la voûte plantaire',
      'Tissu anti-bactérien, respirant',
      'Sans coutures pour éviter les ampoules',
      'Lot de 6 paires assorties'
    ],
    advice: 'Recommandées pour les sorties longues, les courses et la récupération. Convient aux pointures 39 à 47. Lavage en machine à 30°C.',
    variants: { type: 'Taille', options: ['39-47'] },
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
// Render product card
// ============================================================
function renderProductCard(product) {
  const badge = product.badge ? `<div class="product-badge">${product.badge}</div>` : '';
  return `
    <a href="produit.html?id=${product.id}" class="product-card stagger-reveal">
      <div class="product-image">
        ${badge}
        <div class="stock-tag"><span class="stock-dot"></span>En stock</div>
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-body">
        <span class="product-category">${product.categoryLabel}</span>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-meta">${product.short}</p>
        <div class="product-footer">
          <span class="product-price">${product.price}€</span>
          <span class="btn btn-ghost" style="padding:8px 16px;font-size:0.8125rem;">Voir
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
        <p style="color:var(--gray-500);margin-bottom:32px;">Le produit que vous cherchez n'existe pas ou n'est plus disponible.</p>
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

  let selectedVariant = product.variants.options[0];

  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: [product.image],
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
      <div class="product-detail-image">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="product-detail-body">
        <span class="product-category" style="color:var(--gray-500);">${product.categoryLabel}</span>
        <h1 class="product-detail-title">${product.name}</h1>
        <div class="product-detail-price">${product.price}€</div>
        <div class="stock-indicator"><span class="stock-dot"></span>En stock — Expédié sous 24h</div>
        <p class="product-detail-desc">${product.description}</p>
        <div class="variant-group">
          <label class="variant-label">${product.variants.type}</label>
          <div class="variant-options" id="variant-options">
            ${product.variants.options.map((opt, i) => `
              <button class="variant-option ${i === 0 ? 'selected' : ''}" data-variant="${opt}">${opt}</button>
            `).join('')}
          </div>
        </div>
        <div class="product-detail-actions">
          <button class="btn btn-black btn-lg" id="add-to-cart" style="flex:1;min-width:200px;">Ajouter au panier</button>
          <button class="btn btn-green btn-lg" id="buy-now" style="flex:1;min-width:200px;">Acheter maintenant</button>
        </div>
        <div class="product-detail-info">
          <div class="info-line">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
            <span>Livraison sous 48h en France</span>
          </div>
          <div class="info-line">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span>Paiement sécurisé via Stripe</span>
          </div>
          <div class="info-line">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
            <span>Retour gratuit sous 14 jours</span>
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
    ${(() => {
      const related = PRODUCTS.filter(p => p.id !== product.id);
      if (!related.length) return '';
      return `
        <section class="related-products">
          <div class="section-header" style="margin-bottom:24px;">
            <div>
              <div class="section-label">Aussi disponible</div>
              <h2 class="section-title" style="font-size:1.75rem;">Vous pourriez aimer</h2>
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

  root.querySelectorAll('.variant-option').forEach(btn => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('.variant-option').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedVariant = btn.dataset.variant;
    });
  });

  const addToCart = () => {
    cart.add(product.id, selectedVariant, 1);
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
          <h2>Votre panier est vide</h2>
          <p>Ajoutez des produits pour passer commande.</p>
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
          <div class="cart-item-image">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
          </div>
          <div class="cart-item-info">
            <span class="cart-item-name">${product.name}</span>
            <span class="cart-item-variant">${product.variants.type} : ${item.variant}</span>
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
    const shipping = total >= 50 ? 0 : 4.90;
    const finalTotal = total + shipping;

    root.innerHTML = `
      <h1>Votre panier</h1>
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
            <span>${shipping === 0 ? 'Offerte' : shipping.toFixed(2) + '€'}</span>
          </div>
          <div class="summary-total">
            <span>Total</span>
            <span>${finalTotal.toFixed(2)}€</span>
          </div>
          <button class="btn btn-green btn-lg btn-block" id="checkout-btn" style="margin-top:24px;">
            Passer la commande
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>
          <p class="checkout-note">Paiement sécurisé via Stripe.<br>Visa, Mastercard, Apple Pay, Google Pay acceptés.</p>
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
// Scroll runner (running shoe that follows scroll progress)
// ============================================================
function initScrollRunner() {
  const runner = document.getElementById('scroll-runner');
  if (!runner) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lastY = window.scrollY;
  let stopTimer = null;
  let ticking = false;

  function update() {
    const currentY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, currentY / docHeight)) : 0;

    const runnerWidth = runner.offsetWidth;
    const maxX = Math.max(0, window.innerWidth - runnerWidth - 16);
    runner.style.transform = `translate3d(${progress * maxX}px, 0, 0)`;

    if (currentY > 60) runner.classList.add('visible');
    else runner.classList.remove('visible');

    if (!reduceMotion) {
      if (currentY > lastY) {
        runner.classList.add('running');
        clearTimeout(stopTimer);
        stopTimer = setTimeout(() => runner.classList.remove('running'), 180);
      } else if (currentY < lastY) {
        runner.classList.remove('running');
        clearTimeout(stopTimer);
      }
    }
    lastY = currentY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', update);
  update();
}

// ============================================================
// Reveal on scroll (sections fade in as they enter viewport)
// ============================================================
function initRevealOnScroll() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  elements.forEach(el => observer.observe(el));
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
// Stats counter animation
// ============================================================
function initStatsCounter() {
  const numbers = document.querySelectorAll('.stat-number[data-target]');
  if (!numbers.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    numbers.forEach(el => {
      el.textContent = el.dataset.target + (el.dataset.suffix || '');
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      observer.unobserve(el);

      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = current + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.3 });

  numbers.forEach(el => observer.observe(el));
}

// ============================================================
// Sticky navbar (transparent → solid on scroll)
// ============================================================
function initStickyNav() {
  const navbar = document.getElementById('navbar');
  if (!navbar || !navbar.classList.contains('navbar-transparent')) return;

  let ticking = false;
  function update() {
    if (window.scrollY > 80) {
      navbar.classList.remove('navbar-transparent');
      navbar.classList.add('navbar-scrolled');
    } else {
      navbar.classList.add('navbar-transparent');
      navbar.classList.remove('navbar-scrolled');
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
}

// ============================================================
// GSAP Hero pinned shoe sequence
// ============================================================
function initHeroPinned() {
  const section = document.getElementById('hero-pinned');
  const shoe = document.getElementById('hero-shoe');
  const panels = document.querySelectorAll('.hero-panel');
  const ctaRow = document.getElementById('hero-cta-row');
  const parallaxText = document.querySelector('.hero-parallax-text');

  if (!section || !shoe || !panels.length || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shoe.style.right = 'auto';
    shoe.style.left = '50%';
    shoe.style.transform = 'translate(-50%, -50%) scale(0.6)';
    panels.forEach(p => p.classList.remove('active'));
    panels[panels.length - 1].classList.add('active');
    if (ctaRow) ctaRow.style.opacity = '1';
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: '+=300%',
      pin: true,
      scrub: 0.8,
      anticipatePin: 1
    }
  });

  // Phase 1: Shoe slides in from right to center (0 → 0.15)
  tl.fromTo(shoe, {
    right: '-40%',
    top: '50%',
    y: '-50%',
    scale: 1,
    opacity: 1
  }, {
    right: 'auto',
    left: '50%',
    xPercent: -50,
    duration: 0.15,
    ease: 'power2.out'
  }, 0);

  // Phase 2: Text panels cycle (0.15 → 0.75)
  const panelDuration = 0.6 / panels.length;
  panels.forEach((panel, i) => {
    const startTime = 0.15 + i * panelDuration;
    tl.to(panel, {
      opacity: 1,
      y: 0,
      duration: panelDuration * 0.4,
      ease: 'power2.out'
    }, startTime);
    if (i < panels.length - 1) {
      tl.to(panel, {
        opacity: 0,
        y: -20,
        duration: panelDuration * 0.3,
        ease: 'power2.in'
      }, startTime + panelDuration * 0.6);
    }
  });

  // Phase 3: Shoe scales down, CTA appears (0.75 → 1)
  tl.to(shoe, {
    scale: 0.35,
    y: '-120%',
    opacity: 0.6,
    duration: 0.25,
    ease: 'power2.inOut'
  }, 0.75);

  tl.to(ctaRow, {
    opacity: 1,
    duration: 0.15,
    ease: 'power2.out'
  }, 0.85);

  // Parallax text scrolls slower
  if (parallaxText) {
    tl.to(parallaxText, {
      y: '-30%',
      duration: 1,
      ease: 'none'
    }, 0);
  }

  // Remove .active from panels (GSAP controls opacity)
  panels.forEach(p => {
    p.classList.remove('active');
    gsap.set(p, { opacity: 0, y: 30 });
  });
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
  initScrollRunner();
  initRevealOnScroll();
  initStatsCounter();
  initStickyNav();
  initHeroPinned();
});
