import {
  fetchProducts,
  formatPrice,
  getStockStatus,
  addToCart,
  isFavorite,
  toggleFavorite,
  createProductCard,
  bindProductGridEvents,
  buildWhatsAppUrl,
  WHATSAPP_DISPLAY,
  escapeHtml
} from './main.js';

function renderProductNotFound(container) {
  document.title = 'Producto no encontrado — GeekNew';
  container.innerHTML = `
    <div class="state-box">
      <div class="state-box-icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      </div>
      <h2>Producto no encontrado</h2>
      <p>El artículo que buscas no existe o fue retirado del catálogo actual.</p>
      <div class="error-404-actions">
        <a href="catalogo.html" class="btn btn-primary">Explorar catálogo</a>
        <a href="index.html" class="btn btn-secondary">Volver al inicio</a>
      </div>
    </div>
  `;
}

function renderProductDetail(product, container) {
  document.title = `${product.nombre} — GeekNew`;

  const breadcrumbCategory = document.getElementById('breadcrumb-category');
  const breadcrumbProduct = document.getElementById('breadcrumb-product');
  if (breadcrumbCategory) {
    breadcrumbCategory.textContent = product.categoria;
    breadcrumbCategory.href = `catalogo.html?categoria=${encodeURIComponent(product.categoria)}`;
  }
  if (breadcrumbProduct) {
    breadcrumbProduct.textContent = product.nombre;
  }

  const stockInfo = getStockStatus(product.stock);
  const favActive = isFavorite(product.id);
  let quantity = 1;

  const specsHtml = Array.isArray(product.caracteristicas)
    ? product.caracteristicas
        .map(
          (feat) => `
          <li>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
            <span>${escapeHtml(feat)}</span>
          </li>
        `
        )
        .join('')
    : '';

  const getProductWhatsAppHref = (qty) =>
    buildWhatsAppUrl(
      `Hola GeekNew, me interesa el producto "${product.nombre}" (${formatPrice(product.precio)}), cantidad: ${qty}. ¿Me puedes dar más información?`
    );

  container.innerHTML = `
    <div class="pdp-grid">
      <div class="pdp-gallery">
        <img src="${escapeHtml(product.imagen)}" alt="${escapeHtml(product.nombre)}" />
      </div>

      <div class="pdp-info">
        <div class="pdp-meta">
          <a href="catalogo.html?categoria=${encodeURIComponent(product.categoria)}">${escapeHtml(product.categoria)}</a>
          <span aria-hidden="true">·</span>
          <span class="${stockInfo.className}">${escapeHtml(stockInfo.label)}</span>
        </div>

        <h1>${escapeHtml(product.nombre)}</h1>

        <div class="pdp-price">${formatPrice(product.precio)}</div>

        <p class="pdp-description">${escapeHtml(product.descripcion)}</p>

        <div class="pdp-specs">
          <h2 class="pdp-specs-title">Especificaciones destacadas</h2>
          <ul class="pdp-specs-list">
            ${specsHtml}
          </ul>
        </div>

        <div class="pdp-purchase-bar">
          <div class="qty-stepper" aria-label="Cantidad a agregar">
            <button type="button" id="pdp-qty-minus" aria-label="Disminuir cantidad">−</button>
            <span id="pdp-qty-value">1</span>
            <button type="button" id="pdp-qty-plus" aria-label="Aumentar cantidad">+</button>
          </div>

          <button
            type="button"
            id="pdp-add-cart"
            class="btn btn-primary"
            ${product.stock <= 0 ? 'disabled' : ''}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
            <span>${product.stock <= 0 ? 'Producto agotado' : 'Agregar al carrito'}</span>
          </button>

          <button
            type="button"
            id="pdp-toggle-fav"
            class="btn btn-secondary ${favActive ? 'is-active' : ''}"
            aria-pressed="${favActive ? 'true' : 'false'}"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${favActive ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
            </svg>
            <span id="pdp-fav-label">${favActive ? 'En favoritos' : 'Agregar a favoritos'}</span>
          </button>

          <a
            id="pdp-whatsapp-link"
            href="${getProductWhatsAppHref(1)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-whatsapp"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            <span>WhatsApp (${WHATSAPP_DISPLAY})</span>
          </a>
        </div>
      </div>
    </div>
  `;

  const minusBtn = document.getElementById('pdp-qty-minus');
  const plusBtn = document.getElementById('pdp-qty-plus');
  const qtyDisplay = document.getElementById('pdp-qty-value');
  const addBtn = document.getElementById('pdp-add-cart');
  const favBtn = document.getElementById('pdp-toggle-fav');
  const favLabel = document.getElementById('pdp-fav-label');
  const waLink = document.getElementById('pdp-whatsapp-link');

  const syncQtyButtons = () => {
    qtyDisplay.textContent = String(quantity);
    minusBtn.disabled = quantity <= 1 || product.stock <= 0;
    plusBtn.disabled = quantity >= product.stock || product.stock <= 0;
    if (waLink) {
      waLink.href = getProductWhatsAppHref(quantity);
    }
  };

  syncQtyButtons();

  minusBtn.addEventListener('click', () => {
    if (quantity > 1) {
      quantity -= 1;
      syncQtyButtons();
    }
  });

  plusBtn.addEventListener('click', () => {
    if (quantity < product.stock) {
      quantity += 1;
      syncQtyButtons();
    }
  });

  addBtn.addEventListener('click', () => {
    addToCart(product, quantity);
  });

  favBtn.addEventListener('click', () => {
    const active = toggleFavorite(product.id, product.nombre);
    favBtn.classList.toggle('is-active', active);
    favBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    favLabel.textContent = active ? 'En favoritos' : 'Agregar a favoritos';
    const svg = favBtn.querySelector('svg');
    if (svg) svg.setAttribute('fill', active ? 'currentColor' : 'none');
  });
}

function renderRelatedProducts(product, allProducts) {
  const section = document.getElementById('related-section');
  const grid = document.getElementById('related-products');
  if (!section || !grid) return;

  const sameCategory = allProducts.filter(
    (item) => item.id !== product.id && item.categoria === product.categoria
  );
  const others = allProducts.filter(
    (item) => item.id !== product.id && item.categoria !== product.categoria
  );
  const related = [...sameCategory, ...others].slice(0, 3);

  if (related.length === 0) {
    section.hidden = true;
    return;
  }

  section.hidden = false;
  grid.innerHTML = '';
  related.forEach((item) => {
    grid.appendChild(createProductCard(item));
  });

  bindProductGridEvents(grid, allProducts);
}

async function initProductPage() {
  const container = document.getElementById('product-detail-container');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  try {
    const products = await fetchProducts();
    const product = products.find((item) => item.id === productId);

    if (!product) {
      renderProductNotFound(container);
      return;
    }

    renderProductDetail(product, container);
    renderRelatedProducts(product, products);
  } catch (error) {
    container.innerHTML = `
      <div class="state-box">
        <h3>Error al cargar el producto</h3>
        <p>${escapeHtml(error.message)}</p>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', initProductPage);
