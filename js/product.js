const slug = new URLSearchParams(location.search).get('slug');
const contentEl = document.getElementById('pd-content');
const breadcrumbEl = document.getElementById('pd-breadcrumb');
const relatedEl = document.getElementById('related-grid');

let currentProduct = null;
let selectedVariant = null;
let qty = 1;

async function loadProduct() {
  if (!slug) { contentEl.innerHTML = '<p>No product specified.</p>'; return; }
  try {
    const res = await fetch(`/api/products/${slug}`);
    if (!res.ok) throw new Error('not found');
    const { product, related } = await res.json();
    currentProduct = product;
    selectedVariant = product.variants[0];
    render(product, related);
  } catch (e) {
    contentEl.innerHTML = '<div class="empty-state">This cover could not be found. <a href="shop.html">Browse the shop</a>.</div>';
  }
}

function render(p, related) {
  document.getElementById('doc-title').textContent = `${p.name} — CoverCraft`;
  breadcrumbEl.innerHTML = `<a href="index.html">Home</a> / <a href="shop.html?brand=${p.brand_slug}">${p.brand_name}</a> / <a href="shop.html?category=${p.category_slug}">${p.category_name}</a> / <span>${p.name}</span>`;

  const save = p.mrp_price - p.sale_price;
  const savePct = Math.round((save / p.mrp_price) * 100);

  contentEl.innerHTML = `
    <div class="pd-gallery" id="pd-gallery"></div>
    <div>
      <span class="card-cat">${p.category_name} · ${p.material}</span>
      <h1 class="pd-title">${p.name}</h1>
      <div class="pd-rating">★ ${Number(p.rating).toFixed(1)} <span style="color:var(--titanium)">(${p.review_count} reviews)</span> ${p.is_bestseller ? '· <strong style="color:var(--accent-dark)">Bestseller</strong>' : ''}</div>
      <div class="pd-price-row">
        <span class="pd-price">${formatPrice(p.sale_price)}</span>
        ${p.mrp_price > p.sale_price ? `<span class="pd-mrp">${formatPrice(p.mrp_price)}</span>` : ''}
      </div>
      ${save > 0 ? `<div class="pd-save">You save ${formatPrice(save)} (${savePct}%)</div>` : '<div style="height:22px"></div>'}
      <p>${p.description}</p>

      <div class="pd-section">
        <h4>Colour — <span id="variant-name">${selectedVariant.color_name}</span></h4>
        <div class="variant-row" id="variant-row"></div>
      </div>

      <div class="pd-section">
        <h4>Quantity</h4>
        <div class="qty-row">
          <div class="qty-stepper">
            <button id="qty-minus" aria-label="Decrease quantity">−</button>
            <span id="qty-val">1</span>
            <button id="qty-plus" aria-label="Increase quantity">+</button>
          </div>
          <span id="stock-note" style="font-size:13px;color:var(--titanium-dark);"></span>
        </div>
        <div class="pd-actions">
          <button class="btn btn-accent btn-block" id="add-cart-btn">Add to Cart — ${formatPrice(p.sale_price)}</button>
        </div>
      </div>

      <div class="pd-section">
        <h4>Specifications</h4>
        <table class="specs-table">
          <tr><td>Material</td><td>${p.material}</td></tr>
          <tr><td>Compatible with</td><td>${p.category_name}</td></tr>
          <tr><td>Feature</td><td>${p.feature_tag || '—'}</td></tr>
          <tr><td>Colour options</td><td>${p.variants.length}</td></tr>
          <tr><td>Warranty</td><td>30-day fit &amp; quality guarantee</td></tr>
        </table>
      </div>
    </div>
  `;

  renderGallery();
  renderVariants();
  bindActions();

  relatedEl.innerHTML = related.length
    ? related.map(productCardHTML).join('')
    : '<p style="grid-column:1/-1;">No related covers yet.</p>';
}

function renderGallery() {
  document.getElementById('pd-gallery').innerHTML = phoneMockSVG(selectedVariant.color_hex, currentProduct.material);
}

function renderVariants() {
  const row = document.getElementById('variant-row');
  row.innerHTML = currentProduct.variants.map(v => `
    <button class="variant-swatch ${v.id === selectedVariant.id ? 'selected' : ''}" style="background:${v.color_hex}"
      data-id="${v.id}" title="${v.color_name}" aria-label="${v.color_name}"></button>
  `).join('');
  row.querySelectorAll('.variant-swatch').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedVariant = currentProduct.variants.find(v => v.id == btn.dataset.id);
      document.getElementById('variant-name').textContent = selectedVariant.color_name;
      renderGallery();
      renderVariants();
      updateStockNote();
    });
  });
  updateStockNote();
}

function updateStockNote() {
  const note = document.getElementById('stock-note');
  if (!note) return;
  if (selectedVariant.stock_qty <= 5) note.textContent = `Only ${selectedVariant.stock_qty} left`;
  else note.textContent = 'In stock';
}

function bindActions() {
  document.getElementById('qty-minus').addEventListener('click', () => { qty = Math.max(1, qty - 1); document.getElementById('qty-val').textContent = qty; });
  document.getElementById('qty-plus').addEventListener('click', () => { qty = Math.min(selectedVariant.stock_qty, qty + 1); document.getElementById('qty-val').textContent = qty; });
  document.getElementById('add-cart-btn').addEventListener('click', () => {
    addToCart({
      productId: currentProduct.id,
      variantId: selectedVariant.id,
      name: currentProduct.name,
      colorName: selectedVariant.color_name,
      colorHex: selectedVariant.color_hex,
      material: currentProduct.material,
      salePrice: currentProduct.sale_price,
      mrpPrice: currentProduct.mrp_price,
      qty,
    });
    showToast(`Added ${currentProduct.name} (${selectedVariant.color_name}) to cart`);
  });
}

loadProduct();
