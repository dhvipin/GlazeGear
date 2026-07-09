const params = new URLSearchParams(location.search);
const state = {
  brand: params.get('brand') || '',
  category: params.get('category') || '',
  material: params.get('material') || '',
  price: params.get('price') || '',
  sort: params.get('sort') || '',
  bestseller: params.get('bestseller') || '',
};

const modelFiltersEl = document.getElementById('model-filters');
const gridEl = document.getElementById('product-grid');
const countEl = document.getElementById('result-count');
const titleEl = document.getElementById('page-title');
const crumbEl = document.getElementById('crumb');
const sortSelect = document.getElementById('sort-select');

function setRadioChecked(name, value) {
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => {
    el.checked = el.value === (value || '');
  });
}
function setCheckboxChecked(name, value) {
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => {
    el.checked = value ? el.value === value : el.value === '';
  });
}

async function loadModelFilters() {
  const url = state.brand ? `/api/categories?brand=${state.brand}` : '/api/categories';
  const res = await fetch(url);
  const cats = await res.json();
  modelFiltersEl.innerHTML = '<label class="filter-chip"><input type="radio" name="category" value=""> All Models</label>' +
    cats.map(c => `<label class="filter-chip"><input type="radio" name="category" value="${c.slug}"> ${c.name}</label>`).join('');
  setRadioChecked('category', state.category);
  modelFiltersEl.querySelectorAll('input').forEach(el => el.addEventListener('change', () => {
    state.category = el.value; syncAndLoad();
  }));
}

function updateHeading() {
  if (state.category) {
    const checked = document.querySelector('input[name="category"]:checked');
    const label = checked ? checked.parentElement.textContent.trim() : 'Covers';
    titleEl.textContent = `${label} Covers`;
    crumbEl.textContent = label;
  } else if (state.brand === 'apple') {
    titleEl.textContent = 'All iPhone Covers'; crumbEl.textContent = 'iPhone Covers';
  } else if (state.brand === 'samsung') {
    titleEl.textContent = 'All Samsung Covers'; crumbEl.textContent = 'Samsung Covers';
  } else if (state.bestseller) {
    titleEl.textContent = 'Bestselling Covers'; crumbEl.textContent = 'Bestsellers';
  } else {
    titleEl.textContent = 'Shop All Covers'; crumbEl.textContent = 'Shop All';
  }
}

function buildQuery() {
  const q = new URLSearchParams();
  if (state.brand) q.set('brand', state.brand);
  if (state.category) q.set('category', state.category);
  if (state.material) q.set('material', state.material);
  if (state.sort) q.set('sort', state.sort);
  if (state.bestseller) q.set('bestseller', state.bestseller);
  if (state.price) {
    const [min, max] = state.price.split('-');
    q.set('minPrice', min); q.set('maxPrice', max);
  }
  return q;
}

async function loadProducts() {
  gridEl.innerHTML = Array(8).fill('<div class="skeleton" style="aspect-ratio:3/4.3"></div>').join('');
  const q = buildQuery();
  const res = await fetch('/api/products?' + q.toString());
  const products = await res.json();
  countEl.textContent = `${products.length} cover${products.length === 1 ? '' : 's'} found`;
  gridEl.innerHTML = products.length
    ? products.map(productCardHTML).join('')
    : '<div class="empty-state" style="grid-column:1/-1;">No covers match these filters yet.<br>Try clearing a filter.</div>';
  updateHeading();

  // reflect state in URL without reloading
  history.replaceState(null, '', 'shop.html?' + q.toString());
}

function syncAndLoad() {
  loadModelFilters();
  loadProducts();
}

document.querySelectorAll('input[name="brand"]').forEach(el => el.addEventListener('change', () => {
  state.brand = el.value; state.category = ''; syncAndLoad();
}));
document.querySelectorAll('input[name="material"]').forEach(el => el.addEventListener('change', () => {
  state.material = el.checked ? el.value : '';
  setCheckboxChecked('material', state.material);
  loadProducts();
}));
document.querySelectorAll('input[name="price"]').forEach(el => el.addEventListener('change', () => {
  state.price = el.value; loadProducts();
}));
sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; loadProducts(); });
document.getElementById('clear-filters').addEventListener('click', () => {
  state.brand = ''; state.category = ''; state.material = ''; state.price = ''; state.sort = ''; state.bestseller = '';
  setRadioChecked('brand', ''); setCheckboxChecked('material', ''); setRadioChecked('price', ''); sortSelect.value = '';
  syncAndLoad();
});

// initial UI sync
setRadioChecked('brand', state.brand);
setCheckboxChecked('material', state.material);
setRadioChecked('price', state.price);
sortSelect.value = state.sort;
loadModelFilters().then(loadProducts);
