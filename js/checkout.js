const root = document.getElementById('checkout-root');
const cart = getCart();

if (!cart.length) {
  root.innerHTML = `<div class="empty-state"><p style="font-size:16px;">Your cart is empty — add something before checking out.</p><a href="shop.html" class="btn btn-accent" style="margin-top:14px;">Browse Covers</a></div>`;
} else {
  const subtotal = cartSubtotal();
  const shipping = subtotal >= 999 ? 0 : 79;
  const total = subtotal + shipping;

  root.innerHTML = `
    <div class="checkout-layout">
      <form id="checkout-form">
        <div class="pd-section" style="margin-top:0;padding-top:0;border-top:none;">
          <h4>Delivery Address</h4>
          <div class="field"><label for="name">Full name</label><input id="name" required placeholder="Ananya Rao"></div>
          <div class="field-row">
            <div class="field"><label for="email">Email</label><input id="email" type="email" placeholder="you@example.com"></div>
            <div class="field"><label for="phone">Phone</label><input id="phone" required placeholder="9876543210" pattern="[0-9]{10}"></div>
          </div>
          <div class="field"><label for="address">Address</label><input id="address" required placeholder="House no., street, locality"></div>
          <div class="field-row">
            <div class="field"><label for="city">City</label><input id="city" required placeholder="Mumbai"></div>
            <div class="field"><label for="state">State</label><input id="state" required placeholder="Maharashtra"></div>
          </div>
          <div class="field"><label for="pincode">Pincode</label><input id="pincode" required placeholder="400031" pattern="[0-9]{6}"></div>
        </div>

        <div class="pd-section">
          <h4>Payment Method</h4>
          <label class="pay-option selected"><input type="radio" name="payment" value="COD" checked> Cash on Delivery</label>
          <label class="pay-option"><input type="radio" name="payment" value="UPI"> UPI (GPay / PhonePe / Paytm)</label>
          <label class="pay-option"><input type="radio" name="payment" value="CARD"> Credit / Debit Card</label>
        </div>

        <button class="btn btn-accent btn-block" id="place-order-btn" type="submit">Place Order — ${formatPrice(total)}</button>
        <p id="checkout-error" style="color:#c0392b;font-size:13.5px;margin-top:10px;display:none;"></p>
      </form>

      <div class="summary-card">
        <h4 style="font-family:'IBM Plex Mono',monospace;font-size:12.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--titanium-dark);margin-bottom:14px;">Order Summary</h4>
        ${cart.map(i => `
          <div class="summary-row"><span>${i.name} (${i.colorName}) × ${i.qty}</span><span class="mono">${formatPrice(i.salePrice * i.qty)}</span></div>
        `).join('')}
        <div class="summary-row" style="border-top:1px solid var(--line);margin-top:10px;padding-top:12px;"><span>Subtotal</span><span class="mono">${formatPrice(subtotal)}</span></div>
        <div class="summary-row"><span>Shipping</span><span class="mono">${shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
        <div class="summary-row total"><span>Total</span><span class="mono">${formatPrice(total)}</span></div>
      </div>
    </div>
  `;

  document.querySelectorAll('.pay-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.pay-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      opt.querySelector('input').checked = true;
    });
  });

  document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('place-order-btn');
    const errorEl = document.getElementById('checkout-error');
    errorEl.style.display = 'none';
    btn.disabled = true;
    btn.textContent = 'Placing order…';

    const payload = {
      customer: {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        pincode: document.getElementById('pincode').value,
      },
      paymentMethod: document.querySelector('input[name="payment"]:checked').value,
      items: cart.map(i => ({ productId: i.productId, variantId: i.variantId, qty: i.qty })),
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not place order.');
      clearCart();
      location.href = `order-confirmation.html?order=${data.orderNumber}`;
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = `Place Order — ${formatPrice(total)}`;
    }
  });
}
