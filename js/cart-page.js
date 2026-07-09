function renderCart() {
  const root = document.getElementById('cart-root');
  const cart = getCart();

  if (!cart.length) {
    root.innerHTML = `
      <div class="empty-state">
        <p style="font-size:16px;">Your cart is empty.</p>
        <a href="shop.html" class="btn btn-accent" style="margin-top:14px;">Continue Shopping</a>
      </div>`;
    return;
  }

  const subtotal = cartSubtotal();
  const shipping = subtotal >= 999 ? 0 : 79;
  const total = subtotal + shipping;

  const rows = cart.map(item => `
    <div class="cart-row" data-variant="${item.variantId}">
      <div>${phoneMockSVG(item.colorHex, item.material)}</div>
      <div>
        <div class="ci-title">${item.name}</div>
        <div class="ci-meta">Colour: ${item.colorName} · ${formatPrice(item.salePrice)} each</div>
        <div class="qty-stepper" style="margin-top:10px;width:fit-content;">
          <button class="cart-minus" aria-label="Decrease quantity">−</button>
          <span>${item.qty}</span>
          <button class="cart-plus" aria-label="Increase quantity">+</button>
        </div>
        <a href="#" class="ci-remove cart-remove">Remove</a>
      </div>
      <div class="mono" style="font-weight:700;">${formatPrice(item.salePrice * item.qty)}</div>
    </div>
  `).join('');

  root.innerHTML = `
    <div class="cart-layout">
      <div>${rows}</div>
      <div class="summary-card">
        <div class="summary-row"><span>Subtotal</span><span class="mono">${formatPrice(subtotal)}</span></div>
        <div class="summary-row"><span>Shipping</span><span class="mono">${shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
        ${shipping > 0 ? `<div class="summary-row" style="color:var(--titanium-dark);font-size:13px;">Add ${formatPrice(999 - subtotal)} more for free shipping</div>` : ''}
        <div class="summary-row total"><span>Total</span><span class="mono">${formatPrice(total)}</span></div>
        <a href="checkout.html" class="btn btn-accent btn-block" style="margin-top:18px;">Proceed to Checkout</a>
        <a href="shop.html" class="btn btn-outline btn-block" style="margin-top:10px;">Continue Shopping</a>
      </div>
    </div>
  `;

  root.querySelectorAll('.cart-row').forEach(row => {
    const vid = Number(row.dataset.variant);
    row.querySelector('.cart-minus').addEventListener('click', () => {
      const item = getCart().find(c => c.variantId === vid);
      if (item) updateCartQty(vid, item.qty - 1);
      renderCart();
    });
    row.querySelector('.cart-plus').addEventListener('click', () => {
      const item = getCart().find(c => c.variantId === vid);
      if (item) updateCartQty(vid, item.qty + 1);
      renderCart();
    });
    row.querySelector('.cart-remove').addEventListener('click', (e) => {
      e.preventDefault();
      removeFromCart(vid);
      renderCart();
    });
  });
}

renderCart();
