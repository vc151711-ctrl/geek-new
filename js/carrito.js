import {
  fetchProducts,
  getCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  formatPrice,
  showToast,
  buildWhatsAppUrl,
  escapeHtml
} from './main.js';

const FREE_SHIPPING_THRESHOLD = 4500;
const STANDARD_SHIPPING_COST = 250;

let catalogProducts = [];

function renderCartView() {
  const layout = document.getElementById('cart-layout');
  const emptyBox = document.getElementById('cart-empty');
  const listEl = document.getElementById('cart-items-list');
  const receiptEl = document.getElementById('order-receipt');

  if (!layout || !emptyBox || !listEl) return;
  if (receiptEl && !receiptEl.hidden) return;

  const cartEntries = getCart();
  const detailedItems = cartEntries
    .map((entry) => {
      const product = catalogProducts.find((p) => p.id === entry.id);
      if (!product) return null;
      const qty = Math.min(Math.max(1, Number(entry.cantidad) || 1), product.stock);
      return { product, cantidad: qty };
    })
    .filter(Boolean);

  if (detailedItems.length === 0) {
    layout.hidden = true;
    emptyBox.hidden = false;
    return;
  }

  layout.hidden = false;
  emptyBox.hidden = true;
  listEl.innerHTML = '';

  let subtotal = 0;
  let totalItems = 0;

  detailedItems.forEach(({ product, cantidad }) => {
    const lineTotal = product.precio * cantidad;
    subtotal += lineTotal;
    totalItems += cantidad;

    const itemEl = document.createElement('article');
    itemEl.className = 'cart-item';
    itemEl.innerHTML = `
      <a href="producto.html?id=${encodeURIComponent(product.id)}" class="cart-item-media">
        <img src="${escapeHtml(product.imagen)}" alt="${escapeHtml(product.nombre)}" />
      </a>

      <div class="cart-item-details">
        <h2 class="cart-item-title">
          <a href="producto.html?id=${encodeURIComponent(product.id)}">${escapeHtml(product.nombre)}</a>
        </h2>
        <p class="cart-item-meta">${escapeHtml(product.categoria)} · Precio unitario: <span class="tabular-nums">${formatPrice(product.precio)}</span></p>
        <p class="cart-item-meta">Disponibilidad: ${product.stock} unidades</p>
      </div>

      <div class="cart-item-controls">
        <span class="cart-item-subtotal">${formatPrice(lineTotal)}</span>
        <div class="cart-item-actions">
          <div class="qty-stepper" aria-label="Cantidad de ${escapeHtml(product.nombre)}">
            <button
              type="button"
              class="js-cart-dec"
              data-id="${escapeHtml(product.id)}"
              aria-label="Disminuir cantidad"
            >−</button>
            <span class="tabular-nums">${cantidad}</span>
            <button
              type="button"
              class="js-cart-inc"
              data-id="${escapeHtml(product.id)}"
              ${cantidad >= product.stock ? 'disabled' : ''}
              aria-label="Aumentar cantidad"
            >+</button>
          </div>
          <button
            type="button"
            class="btn btn-danger-ghost btn-sm js-cart-remove"
            data-id="${escapeHtml(product.id)}"
            aria-label="Eliminar ${escapeHtml(product.nombre)} del carrito"
          >
            Eliminar
          </button>
        </div>
      </div>
    `;
    listEl.appendChild(itemEl);
  });

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const total = subtotal + shipping;

  const countEl = document.getElementById('summary-items-count');
  const subtotalEl = document.getElementById('summary-subtotal');
  const shippingEl = document.getElementById('summary-shipping');
  const totalEl = document.getElementById('summary-total');
  const shippingHintEl = document.getElementById('shipping-hint');
  const waCheckoutBtn = document.getElementById('whatsapp-checkout-btn');

  if (countEl) countEl.textContent = String(totalItems);
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (shippingEl) {
    shippingEl.textContent = shipping === 0 ? 'Gratis' : formatPrice(shipping);
  }
  if (totalEl) totalEl.textContent = formatPrice(total);

  if (shippingHintEl) {
    if (shipping === 0) {
      shippingHintEl.textContent = 'Tu pedido califica para envío estándar gratuito.';
    } else {
      const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
      shippingHintEl.textContent = `Agrega ${formatPrice(remaining)} más para obtener envío gratuito.`;
    }
  }

  if (waCheckoutBtn) {
    const lines = detailedItems.map(
      ({ product, cantidad }) =>
        `- ${cantidad}x ${product.nombre} (${formatPrice(product.precio * cantidad)})`
    );
    const message = [
      'Hola GeekNew, quiero realizar el siguiente pedido:',
      ...lines,
      `Subtotal: ${formatPrice(subtotal)}`,
      `Envío: ${shipping === 0 ? 'Gratis' : formatPrice(shipping)}`,
      `Total: ${formatPrice(total)}`
    ].join('\n');
    waCheckoutBtn.href = buildWhatsAppUrl(message);
  }
}

function bindCartEvents() {
  const listEl = document.getElementById('cart-items-list');
  const clearBtn = document.getElementById('clear-cart-btn');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (listEl) {
    listEl.addEventListener('click', (event) => {
      const decBtn = event.target.closest('.js-cart-dec');
      const incBtn = event.target.closest('.js-cart-inc');
      const removeBtn = event.target.closest('.js-cart-remove');

      if (!decBtn && !incBtn && !removeBtn) return;

      const id = (decBtn || incBtn || removeBtn).dataset.id;
      const product = catalogProducts.find((p) => p.id === id);
      const cart = getCart();
      const entry = cart.find((item) => item.id === id);

      if (decBtn && entry && product) {
        updateCartQuantity(id, entry.cantidad - 1, product.stock);
        renderCartView();
      } else if (incBtn && entry && product) {
        if (entry.cantidad < product.stock) {
          updateCartQuantity(id, entry.cantidad + 1, product.stock);
          renderCartView();
        }
      } else if (removeBtn) {
        removeFromCart(id);
        showToast(
          product ? `${product.nombre} eliminado del carrito.` : 'Producto eliminado.',
          'info'
        );
        renderCartView();
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearCart();
      showToast('Se vació el carrito de compras.', 'info');
      renderCartView();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const cart = getCart();
      if (cart.length === 0) return;

      const orderNumber = `GN-${Math.floor(100000 + Math.random() * 900000)}`;
      const subtotal = cart.reduce((sum, entry) => {
        const product = catalogProducts.find((p) => p.id === entry.id);
        return sum + (product ? product.precio * entry.cantidad : 0);
      }, 0);
      const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
      const total = subtotal + shipping;

      clearCart();

      const layout = document.getElementById('cart-layout');
      const emptyBox = document.getElementById('cart-empty');
      const receiptEl = document.getElementById('order-receipt');
      const receiptOrderEl = document.getElementById('receipt-order-id');
      const receiptTotalEl = document.getElementById('receipt-order-total');

      if (layout) layout.hidden = true;
      if (emptyBox) emptyBox.hidden = true;
      if (receiptOrderEl) receiptOrderEl.textContent = orderNumber;
      if (receiptTotalEl) receiptTotalEl.textContent = formatPrice(total);
      if (receiptEl) receiptEl.hidden = false;

      showToast(`Pedido ${orderNumber} confirmado correctamente.`, 'success');
    });
  }
}

async function initCartPage() {
  try {
    catalogProducts = await fetchProducts();
    bindCartEvents();
    renderCartView();
  } catch (error) {
    const layout = document.getElementById('cart-layout');
    if (layout) {
      layout.innerHTML = `
        <div class="state-box" style="grid-column: 1 / -1;">
          <h3>No se pudo cargar tu carrito</h3>
          <p>${escapeHtml(error.message)}</p>
        </div>
      `;
    }
  }
}

document.addEventListener('DOMContentLoaded', initCartPage);
