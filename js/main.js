async function loadGrid(url, elId) {
  const el = document.getElementById(elId);
  try {
    const res = await fetch(url);
    const products = await res.json();
    if (!products.length) { el.innerHTML = '<p>No products found yet.</p>'; return; }
    el.innerHTML = products.map(productCardHTML).join('');
  } catch (e) {
    el.innerHTML = '<p>Could not load products. Is the server running?</p>';
  }
}

loadGrid('/api/products?bestseller=1&limit=8', 'bestsellers');
loadGrid('/api/products?sort=newest&limit=8', 'new-arrivals');
