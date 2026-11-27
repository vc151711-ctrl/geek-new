const STORAGE_KEYS = {
  THEME: 'geeknew_theme',
  CART: 'geeknew_cart',
  FAVORITES: 'geeknew_favorites'
};

export const WHATSAPP_DISPLAY = '3329256959';
export const WHATSAPP_E164 = '523329256959';

let cachedProducts = null;

/**
 * Construye un enlace directo a WhatsApp Web / App con mensaje prellenado.
 */
export function buildWhatsAppUrl(message) {
  const encoded = encodeURIComponent(message || 'Hola GeekNew, me gustaría recibir asesoría.');
  return `https://wa.me/${WHATSAPP_E164}?text=${encoded}`;
}

/**
 * Escapa caracteres HTML para evitar inyección en plantillas.
 */
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Normaliza texto eliminando acentos y pasando a minúsculas.
 */
export function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Formatea un número en pesos mexicanos (MXN).
 */
export function formatPrice(amount) {
  const formatted = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);
  return `${formatted} MXN`;
}

/**
 * Carga la lista de productos desde data/productos.json.
 */
export async function fetchProducts() {
  if (cachedProducts) {
    return cachedProducts;
  }

  const response = await fetch('data/productos.json');
  if (!response.ok) {
    throw new Error(`No se pudo cargar el catálogo (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('El formato de productos.json no es válido.');
  }

  cachedProducts = data;
  return cachedProducts;
}

/* ===========================
   GESTIÓN DE TEMA (CLARO/OSCURO)
   =========================== */
export function getTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  return 'dark';
}

export function applyTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', normalized);
  document.documentElement.classList.toggle('dark', normalized === 'dark');
  localStorage.setItem(STORAGE_KEYS.THEME, normalized);

  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    const isDark = normalized === 'dark';
    toggleBtn.setAttribute(
      'aria-label',
      isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
    );
    toggleBtn.setAttribute('title', isDark ? 'Modo claro' : 'Modo oscuro');
    toggleBtn.innerHTML = isDark
      ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
  }
}

export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
}

/* ===========================
   CARRITO EN LOCALSTORAGE
   =========================== */
export function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  updateHeaderCounters();
}

export function getCartCount() {
  return getCart().reduce((sum, item) => sum + (Number(item.cantidad) || 0), 0);
}

export function addToCart(product, quantity = 1) {
  if (!product || product.stock <= 0) {
    showToast('Este producto no tiene stock disponible.', 'error');
    return false;
  }

  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);
  const qtyToAdd = Math.max(1, Number(quantity) || 1);

  if (existing) {
    const nextQty = existing.cantidad + qtyToAdd;
    if (nextQty > product.stock) {
      existing.cantidad = product.stock;
      saveCart(cart);
      showToast(`Stock máximo alcanzado (${product.stock} unidades) para ${product.nombre}.`, 'info');
      return true;
    }
    existing.cantidad = nextQty;
  } else {
    cart.push({
      id: product.id,
      cantidad: Math.min(qtyToAdd, product.stock)
    });
  }

  saveCart(cart);
  showToast(`${product.nombre} agregado al carrito.`, 'success');
  return true;
}

export function updateCartQuantity(productId, newQty, maxStock) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  if (newQty <= 0) {
    const filtered = cart.filter((entry) => entry.id !== productId);
    saveCart(filtered);
    return;
  }

  const clamped = typeof maxStock === 'number' ? Math.min(newQty, maxStock) : newQty;
  item.cantidad = clamped;
  saveCart(cart);
}

export function removeFromCart(productId) {
  const cart = getCart().filter((entry) => entry.id !== productId);
  saveCart(cart);
}

export function clearCart() {
  saveCart([]);
}

/* ===========================
   FAVORITOS EN LOCALSTORAGE
   =========================== */
export function getFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites) {
  localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  updateHeaderCounters();
}

export function isFavorite(productId) {
  return getFavorites().includes(productId);
}

export function toggleFavorite(productId, productName = 'Producto') {
  const favorites = getFavorites();
  const exists = favorites.includes(productId);
  const updated = exists
    ? favorites.filter((id) => id !== productId)
    : [...favorites, productId];

  saveFavorites(updated);
  showToast(
    exists
      ? `${productName} eliminado de favoritos.`
      : `${productName} guardado en favoritos.`,
    exists ? 'info' : 'success'
  );
  return !exists;
}

export function getFavoritesCount() {
  return getFavorites().length;
}

/* ===========================
   CONTADORES Y NOTIFICACIONES
   =========================== */
export function updateHeaderCounters() {
  const cartCount = getCartCount();
  const favCount = getFavoritesCount();

  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = String(cartCount);
    el.classList.toggle('is-empty', cartCount === 0);
  });

  document.querySelectorAll('[data-fav-count]').forEach((el) => {
    el.textContent = String(favCount);
    el.classList.toggle('is-empty', favCount === 0);
  });
}

export function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-dot" aria-hidden="true"></span>
    <span>${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 160ms ease, transform 160ms ease';
    window.setTimeout(() => toast.remove(), 180);
  }, 2600);
}

/* ===========================
   COMPONENTES DE TARJETA
   =========================== */
export function getStockStatus(stock) {
  const count = Number(stock) || 0;
  if (count <= 0) {
    return { label: 'Agotado', className: 'stock-text-out' };
  }
  if (count <= 5) {
    return { label: `Últimas ${count} unidades`, className: 'stock-text-low' };
  }
  return { label: `En stock (${count})`, className: 'stock-text-ok' };
}

export function createProductCard(product) {
  const favActive = isFavorite(product.id);
  const stockInfo = getStockStatus(product.stock);
  const detailUrl = `producto.html?id=${encodeURIComponent(product.id)}`;

  const article = document.createElement('article');
  article.className = 'product-card';
  article.innerHTML = `
    <a href="${detailUrl}" class="product-card-media" aria-label="Ver detalles de ${escapeHtml(product.nombre)}">
      <img src="${escapeHtml(product.imagen)}" alt="${escapeHtml(product.nombre)}" loading="lazy" />
    </a>
    <div class="product-card-body">
      <div class="product-card-meta">
        <span>${escapeHtml(product.categoria)}</span>
        <span aria-hidden="true">·</span>
        <span class="${stockInfo.className}">${escapeHtml(stockInfo.label)}</span>
      </div>
      <h3 class="product-card-title">
        <a href="${detailUrl}">${escapeHtml(product.nombre)}</a>
      </h3>
      <p class="product-card-desc">${escapeHtml(product.descripcion)}</p>
      <div class="product-card-footer">
        <span class="product-price">${formatPrice(product.precio)}</span>
        <div class="product-card-actions">
          <button
            type="button"
            class="fav-btn js-toggle-fav ${favActive ? 'is-active' : ''}"
            data-id="${escapeHtml(product.id)}"
            aria-pressed="${favActive ? 'true' : 'false'}"
            aria-label="${favActive ? 'Quitar de favoritos' : 'Agregar a favoritos'}"
            title="${favActive ? 'Quitar de favoritos' : 'Agregar a favoritos'}"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
            </svg>
          </button>
          <button
            type="button"
            class="btn btn-primary btn-sm js-add-cart"
            data-id="${escapeHtml(product.id)}"
            ${product.stock <= 0 ? 'disabled' : ''}
          >
            ${product.stock <= 0 ? 'Agotado' : 'Agregar'}
          </button>
        </div>
      </div>
    </div>
  `;
  return article;
}

/**
 * Delega eventos de "Agregar al carrito" y "Favoritos" en cualquier contenedor de tarjetas.
 */
export function bindProductGridEvents(container, products, onFavoritesUpdated = null) {
  if (!container) return;

  container.addEventListener('click', (event) => {
    const addBtn = event.target.closest('.js-add-cart');
    if (addBtn) {
      const id = addBtn.dataset.id;
      const product = products.find((p) => p.id === id);
      if (product) {
        addToCart(product, 1);
      }
      return;
    }

    const favBtn = event.target.closest('.js-toggle-fav');
    if (favBtn) {
      const id = favBtn.dataset.id;
      const product = products.find((p) => p.id === id);
      const active = toggleFavorite(id, product ? product.nombre : 'Producto');
      favBtn.classList.toggle('is-active', active);
      favBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      favBtn.setAttribute('aria-label', active ? 'Quitar de favoritos' : 'Agregar a favoritos');
      favBtn.setAttribute('title', active ? 'Quitar de favoritos' : 'Agregar a favoritos');

      if (typeof onFavoritesUpdated === 'function') {
        onFavoritesUpdated(id, active);
      }
    }
  });
}

/* ===========================
   INICIALIZACIÓN GLOBAL DE UI
   =========================== */
function highlightCurrentNav() {
  const pathname = window.location.pathname;
  const pageName = pathname.split('/').pop() || 'index.html';

  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((link) => {
    const href = link.getAttribute('href') || '';
    const linkPage = href.split('?')[0];
    const isFavLink = href.includes('favoritos=1');
    const currentIsFav = window.location.search.includes('favoritos=1');

    if (isFavLink) {
      link.classList.toggle('is-active', pageName === 'catalogo.html' && currentIsFav);
    } else if (linkPage === 'catalogo.html') {
      link.classList.toggle('is-active', pageName === 'catalogo.html' && !currentIsFav);
    } else {
      link.classList.toggle('is-active', linkPage === pageName);
    }
  });
}

function initHeaderControls() {
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', toggleTheme);
  }

  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('is-open');
      mobileBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  const searchToggle = document.getElementById('search-toggle');
  const searchDrawer = document.getElementById('search-drawer');
  const searchInput = document.getElementById('header-search-input');
  const searchForm = document.getElementById('header-search-form');

  if (searchToggle && searchDrawer) {
    searchToggle.addEventListener('click', () => {
      const isOpen = searchDrawer.classList.toggle('is-open');
      searchToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      searchToggle.classList.toggle('is-active', isOpen);
      if (isOpen && searchInput) {
        searchInput.focus();
      }
    });
  }

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const query = searchInput.value.trim();
      const target = query
        ? `catalogo.html?q=${encodeURIComponent(query)}`
        : 'catalogo.html';
      window.location.href = target;
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(getTheme());
  updateHeaderCounters();
  highlightCurrentNav();
  initHeaderControls();
});

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEYS.THEME) {
    applyTheme(getTheme());
  }
  if (event.key === STORAGE_KEYS.CART || event.key === STORAGE_KEYS.FAVORITES) {
    updateHeaderCounters();
  }
});
