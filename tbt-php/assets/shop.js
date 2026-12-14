const WHATSAPP_NUMBER = '436765712825';
const CART_KEY = 'tbtFightCart_v1';

const PRODUCTS = [
  {
    id: 'rashguard',
    category: 'gear',
    name: 'TBT Rashguard',
    subtitle: 'Schwarz / Rot · Compression',
    desc: 'Atmungsaktives Langarm-Rashguard für Grappling, MMA & Sparring.',
    price: 4900,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    code: 'RG',
    image: 'assets/images/product-rashguard.jpg',
    badge: 'Bestseller',
    badgeType: 'red',
  },
  {
    id: 'shorts',
    category: 'gear',
    name: 'TBT Fight Shorts',
    subtitle: 'No-Gi & MMA',
    desc: 'Leichte, reißfeste Shorts mit verstärkten Nähten und Club-Print.',
    price: 4500,
    sizes: ['S', 'M', 'L', 'XL'],
    code: 'FS',
    image: 'assets/images/product-shorts.jpg',
    badge: '',
    badgeType: '',
  },
  {
    id: 'gloves',
    category: 'gear',
    name: 'Boxing Gloves 12–16 oz',
    subtitle: 'Training & Sparring',
    desc: 'Solide Polsterung und sicherer Klettverschluss für den Trainingsalltag.',
    price: 6900,
    sizes: ['10 oz', '12 oz', '14 oz', '16 oz'],
    code: 'BG',
    image: 'assets/images/product-gloves.jpg',
    badge: 'Club-Tipp',
    badgeType: 'gold',
  },
  {
    id: 'hoodie',
    category: 'apparel',
    name: 'TBT Team Hoodie',
    subtitle: 'Heavyweight · Schwarz/Gold',
    desc: 'Warmer Club-Hoodie mit Brust-Emblem für Training, Turniere & Alltag.',
    price: 5900,
    sizes: ['128', '140', '152', 'S', 'M', 'L', 'XL'],
    code: 'HD',
    image: 'assets/images/product-hoodie.jpg',
    badge: 'Neu',
    badgeType: 'gold',
  },
  {
    id: 'kids-tee',
    category: 'apparel',
    name: 'TBT Kids T-Shirt',
    subtitle: 'Kinder 4–13 Jahre',
    desc: 'Robustes Team-Shirt für die Kindergruppe, ideal für das tägliche Training.',
    price: 2500,
    sizes: ['116', '128', '140', '152', '164'],
    code: 'KT',
    image: 'assets/images/product-kids-tee.jpg',
    badge: 'Kids',
    badgeType: 'red',
  },
  {
    id: 'wraps',
    category: 'accessories',
    name: 'Handwraps & Mundschutz Set',
    subtitle: 'Basis-Schutzausrüstung',
    desc: 'Elastische Bandagen (3,5 m) plus anpassbarer Mundschutz für Einsteiger.',
    price: 1990,
    sizes: ['Standard'],
    code: 'SET',
    image: 'assets/images/product-wraps.jpg',
    badge: '',
    badgeType: '',
  },
];

let activeFilter = 'all';
let cart = [];

try {
  cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  if (!Array.isArray(cart)) cart = [];
} catch {
  cart = [];
}

const fmt = (cents) =>
  new Intl.NumberFormat('de-AT', { style: 'currency', currency: 'EUR' }).format(cents / 100);

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
}

function showToast(text) {
  const el = document.querySelector('[data-toast]');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
}

function tr(key, vars) {
  return window.TBTI18n ? window.TBTI18n.t(key, vars) : key;
}

function renderProducts() {
  const root = document.querySelector('[data-products]');
  if (!root) return;

  const list = activeFilter === 'all'
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === activeFilter);

  root.innerHTML = list.map((p) => `
    <article class="product-card">
      <div class="product-visual">
        <img src="${p.image}" alt="${p.name}" width="400" height="400" loading="lazy" />
      </div>
      <div>
        <h3>${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
      </div>
      <div class="product-price">${fmt(p.price)}</div>
      <div class="product-controls">
        <select data-size="${p.id}" aria-label="Größe für ${p.name}">
          ${p.sizes.map((s) => `<option value="${s}">${s}</option>`).join('')}
        </select>
        <button class="btn btn-red full" type="button" data-add="${p.id}">${tr('shop.add')}</button>
      </div>
    </article>
  `).join('');
}

function openCart() {
  document.querySelector('[data-cart]')?.classList.add('open');
  document.querySelector('[data-cart-backdrop]')?.classList.add('open');
}

function closeCart() {
  document.querySelector('[data-cart]')?.classList.remove('open');
  document.querySelector('[data-cart-backdrop]')?.classList.remove('open');
}

function addToCart(id) {
  const p = PRODUCTS.find((item) => item.id === id);
  if (!p) return;
  const select = document.querySelector(`select[data-size="${id}"]`);
  const size = select ? select.value : p.sizes[0];
  const key = `${id}__${size}`;
  const existing = cart.find((row) => row.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ key, id, size, qty: 1 });
  }
  saveCart();
  showToast(tr('shop.added', { name: p.name, size }));
  openCart();
}

function renderCart() {
  const countEl = document.querySelector('[data-cart-count]');
  const itemsEl = document.querySelector('[data-cart-items]');
  const totalEl = document.querySelector('[data-cart-total]');
  const waEl = document.querySelector('[data-whatsapp]');

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  if (countEl) countEl.textContent = String(totalCount);

  if (!itemsEl || !totalEl || !waEl) return;

  if (!cart.length) {
    itemsEl.innerHTML = `<p class="muted small">${tr('shop.cartEmpty')}</p>`;
    totalEl.textContent = fmt(0);
    waEl.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hallo TBT Fight Club, ich habe eine Frage zum Team-Shop.')}`;
    return;
  }

  let totalCents = 0;
  const lines = [];

  itemsEl.innerHTML = cart.map((row) => {
    const p = PRODUCTS.find((item) => item.id === row.id);
    if (!p) return '';
    const lineCents = p.price * row.qty;
    totalCents += lineCents;
    lines.push(`${row.qty}x ${p.name} (Größe: ${row.size}) – ${fmt(lineCents)}`);
    return `
      <div class="cart-row">
        <div>
          <strong>${p.name}</strong>
          <div class="small muted">Größe ${row.size} · ${fmt(p.price)} / Stk.</div>
        </div>
        <div class="cart-qty">
          <button type="button" data-dec="${row.key}" aria-label="Weniger">−</button>
          <span>${row.qty}</span>
          <button type="button" data-inc="${row.key}" aria-label="Mehr">+</button>
        </div>
      </div>
    `;
  }).join('');

  totalEl.textContent = fmt(totalCents);
  const message = [
    'Hallo TBT Fight Club, ich möchte folgende Artikel bestellen:',
    '',
    ...lines,
    '',
    `Gesamt: ${fmt(totalCents)}`,
    'Abholung im Club (Hasnerstraße 76, 1160 Wien).',
  ].join('\n');

  waEl.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

document.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof Element)) return;

  if (target.closest('[data-menu-toggle]')) {
    document.getElementById('main-nav')?.classList.toggle('open');
    return;
  }
  if (target.closest('#main-nav a')) {
    document.getElementById('main-nav')?.classList.remove('open');
  }

  const filterBtn = target.closest('[data-filter]');
  if (filterBtn) {
    activeFilter = filterBtn.getAttribute('data-filter') || 'all';
    document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
    filterBtn.classList.add('active');
    renderProducts();
    return;
  }

  const addBtn = target.closest('[data-add]');
  if (addBtn) {
    addToCart(addBtn.getAttribute('data-add'));
    return;
  }

  if (target.closest('[data-cart-open]')) {
    openCart();
    return;
  }
  if (target.closest('[data-cart-close]') || target.closest('[data-cart-backdrop]')) {
    closeCart();
    return;
  }
  if (target.closest('[data-cart-clear]')) {
    cart = [];
    saveCart();
    showToast(tr('shop.cartCleared'));
    return;
  }

  const incBtn = target.closest('[data-inc]');
  if (incBtn) {
    const key = incBtn.getAttribute('data-inc');
    const row = cart.find((x) => x.key === key);
    if (row) row.qty += 1;
    saveCart();
    return;
  }

  const decBtn = target.closest('[data-dec]');
  if (decBtn) {
    const key = decBtn.getAttribute('data-dec');
    const row = cart.find((x) => x.key === key);
    if (row) row.qty -= 1;
    cart = cart.filter((x) => x.qty > 0);
    saveCart();
  }
});

if (window.TBTI18n) {
  window.TBTI18n.onChange(() => {
    renderProducts();
    renderCart();
  });
}

renderProducts();
renderCart();
