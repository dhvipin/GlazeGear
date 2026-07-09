const orderNumber = new URLSearchParams(location.search).get('order');
const root = document.getElementById('confirm-root');

async function loadOrder() {
  if (!orderNumber) { root.querySelector('p').textContent = 'No order reference given.'; return; }
  try {
    const res = await fetch(`/api/orders/${orderNumber}`);
    if (!res.ok) throw new Error('not found');
    const order = await res.json();

    const itemsHTML = order.items.map(i => `
      <div class="summary-row"><span>${i.product_name} (${i.color_name}) × ${i.quantity}</span><span class="mono">${formatPrice(i.line_total)}</span></div>
    `).join('');

    root.innerHTML = `
      <div class="confirm-check">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none"><path d="M4 12l5 5L20 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <h1 style="font-size:28px;">Order placed!</h1>
      <p>Thanks, ${order.customer_name.split(' ')[0]} — we're getting your covers ready.</p>
      <div class="order-number">${order.order_number}</div>
      <div class="summary-card" style="text-align:left;margin-top:24px;">
        ${itemsHTML}
        <div class="summary-row" style="border-top:1px solid var(--line);margin-top:10px;padding-top:12px;"><span>Subtotal</span><span class="mono">${formatPrice(order.subtotal)}</span></div>
        <div class="summary-row"><span>Shipping</span><span class="mono">${order.shipping_fee === 0 ? 'FREE' : formatPrice(order.shipping_fee)}</span></div>
        <div class="summary-row total"><span>Total (${order.payment_method})</span><span class="mono">${formatPrice(order.total)}</span></div>
      </div>
      <p style="margin-top:20px;font-size:13.5px;">Shipping to: ${order.address_line}, ${order.city}, ${order.state} ${order.pincode}</p>
      <a href="shop.html" class="btn btn-accent" style="margin-top:20px;">Continue Shopping</a>
    `;
  } catch (e) {
    root.querySelector('p').textContent = 'Could not find this order.';
  }
}

loadOrder();
