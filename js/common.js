/* Shared utilities used across every page. */
const API = ''; // same-origin

function formatPrice(n) {
  return '₹' + Number(n).toLocaleString('en-IN');
}

/* ---------- signature product image: an SVG phone-back mockup ---------- */
function materialPattern(material, id) {
  const m = (material || '').toLowerCase();
  if (m.includes('fiber') || m.includes('aramid')) {
    return `<pattern id="${id}" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="rgba(0,0,0,0.06)"/><line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
    </pattern>`;
  }
  if (m.includes('leather')) {
    return `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.6" fill="rgba(0,0,0,0.10)"/><circle cx="7" cy="6" r="0.6" fill="rgba(0,0,0,0.08)"/>
    </pattern>`;
  }
  if (m.includes('silicone') || m.includes('polymer') || m.includes('polycarbonate') || m.includes('shockproof')) {
    return `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="0.9" fill="rgba(255,255,255,0.14)"/>
    </pattern>`;
  }
  if (m.includes('clear') || m.includes('tpu') || m.includes('glass')) {
    return `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="rgba(255,255,255,0.06)"/>
    </pattern>`;
  }
  return `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="rgba(0,0,0,0.03)"/></pattern>`;
}

function phoneMockSVG(hex, material, opts = {}) {
  const uid = 'p' + Math.random().toString(36).slice(2, 9);
  const transparent = (material || '').toLowerCase().includes('clear') || (material || '').toLowerCase().includes('glass');
  const fill = transparent ? 'rgba(230,236,240,0.55)' : hex;
  return `
  <svg viewBox="0 0 200 400" class="phone-mock" role="img" aria-label="Phone back cover in ${hex}">
    <defs>
      ${materialPattern(material, uid)}
      <linearGradient id="sheen-${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.22"/>
        <stop offset="0.4" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="192" height="392" rx="38" fill="${fill}" stroke="rgba(0,0,0,0.14)" stroke-width="2"/>
    <rect x="4" y="4" width="192" height="392" rx="38" fill="url(#${uid})"/>
    <rect x="4" y="4" width="192" height="392" rx="38" fill="url(#sheen-${uid})"/>
    <!-- camera block -->
    <rect x="20" y="24" width="72" height="72" rx="20" fill="rgba(0,0,0,0.22)"/>
    <circle cx="42" cy="46" r="15" fill="rgba(0,0,0,0.35)"/>
    <circle cx="42" cy="46" r="9" fill="rgba(255,255,255,0.25)"/>
    <circle cx="74" cy="46" r="15" fill="rgba(0,0,0,0.35)"/>
    <circle cx="74" cy="46" r="9" fill="rgba(255,255,255,0.25)"/>
    <circle cx="42" cy="78" r="11" fill="rgba(0,0,0,0.3)"/>
    <!-- magsafe ring -->
    <circle cx="100" cy="220" r="34" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-dasharray="3 4"/>
    <!-- brand mark -->
    <circle cx="100" cy="220" r="7" fill="rgba(255,255,255,0.5)"/>
  </svg>`;
}

/* ---------- product card ---------- */
function productCardHTML(p) {
  const v = p.variants && p.variants[0];
  const swatches = (p.variants || []).slice(0, 5).map(vv => `<span class="swatch" style="background:${vv.color_hex}" title="${vv.color_name}"></span>`).join('');
  const badge = p.is_bestseller ? '<span class="badge">Bestseller</span>' : (p.is_new ? '<span class="badge new">New</span>' : '');
  return `
  <a class="card" href="product.html?slug=${p.slug}">
    <div class="card-media">
      ${badge}
      ${phoneMockSVG(v ? v.color_hex : '#8b8d93', p.material)}
    </div>
    <div class="card-body">
      <span class="card-cat">${p.category_name || ''}</span>
      <span class="card-title">${p.name}</span>
      <span class="card-rating">★ ${Number(p.rating).toFixed(1)} <span style="color:var(--titanium)">(${p.review_count})</span></span>
      <div class="card-swatches">${swatches}</div>
      <div class="card-price-row">
        <span class="price">${formatPrice(p.sale_price)}</span>
        ${p.mrp_price > p.sale_price ? `<span class="price-mrp">${formatPrice(p.mrp_price)}</span>` : ''}
      </div>
    </div>
  </a>`;
}

/* ---------- cart (localStorage) ---------- */
const CART_KEY = 'covercraft_cart_v1';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}
function addToCart(item) {
  const cart = getCart();
  const existing = cart.find(c => c.variantId === item.variantId);
  if (existing) existing.qty += item.qty;
  else cart.push(item);
  saveCart(cart);
}
function updateCartQty(variantId, qty) {
  const cart = getCart();
  const row = cart.find(c => c.variantId === variantId);
  if (row) { row.qty = Math.max(1, qty); saveCart(cart); }
}
function removeFromCart(variantId) {
  saveCart(getCart().filter(c => c.variantId !== variantId));
}
function clearCart() { saveCart([]); }
function cartCount() { return getCart().reduce((n, c) => n + c.qty, 0); }
function cartSubtotal() { return getCart().reduce((n, c) => n + c.salePrice * c.qty, 0); }

function updateCartBadge() {
  document.querySelectorAll('[data-cart-count]').forEach(el => {
    const n = cartCount();
    el.textContent = n;
    el.style.display = n > 0 ? 'flex' : 'none';
  });
}

/* ---------- toast ---------- */
function showToast(msg) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span class="dot"></span><span class="toast-msg"></span>`;
    document.body.appendChild(t);
  }
  t.querySelector('.toast-msg').textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2200);
}

document.addEventListener('DOMContentLoaded', updateCartBadge);
