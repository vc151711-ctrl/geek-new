import {
  fetchProducts,
  createProductCard,
  bindProductGridEvents,
  escapeHtml
} from './main.js';

const CATEGORY_ICONS = {
  'Computación': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  'Audio': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
  'Periféricos': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>`,
  'Monitores y Almacenamiento': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/><path d="M12 16v4"/></svg>`,
  'Redes y Conectividad': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/></svg>`,
  'Energía y Respaldo': `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
};

function renderCategories(products) {
  const container = document.getElementById('categories-grid');
  if (!container) return;

  const counts = products.reduce((acc, product) => {
    acc[product.categoria] = (acc[product.categoria] || 0) + 1;
    return acc;
  }, {});

  container.innerHTML = '';

  Object.entries(counts).forEach(([category, count]) => {
    const card = document.createElement('a');
    card.className = 'category-card';
    card.href = `catalogo.html?categoria=${encodeURIComponent(category)}`;
    const iconSvg =
      CATEGORY_ICONS[category] ||
      `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>`;

    card.innerHTML = `
      <div class="category-icon">${iconSvg}</div>
      <h3 class="category-title">${escapeHtml(category)}</h3>
      <p class="category-meta">${count} ${count === 1 ? 'producto disponible' : 'productos disponibles'}</p>
    `;
    container.appendChild(card);
  });
}

function renderFeaturedProducts(products) {
  const container = document.getElementById('featured-products');
  if (!container) return;

  const featured = products.filter((item) => item.destacado);
  const itemsToRender = (featured.length > 0 ? featured : products).slice(0, 6);

  container.innerHTML = '';
  itemsToRender.forEach((product) => {
    container.appendChild(createProductCard(product));
  });

  bindProductGridEvents(container, products);
}

async function initHomePage() {
  const featuredContainer = document.getElementById('featured-products');
  try {
    const products = await fetchProducts();
    renderCategories(products);
    renderFeaturedProducts(products);
  } catch (error) {
    if (featuredContainer) {
      featuredContainer.innerHTML = `
        <div class="state-box" style="grid-column: 1 / -1;">
          <h3>No se pudieron cargar los productos</h3>
          <p>${escapeHtml(error.message)} Ejecuta el proyecto desde un servidor HTTP local.</p>
        </div>
      `;
    }
  }
}

document.addEventListener('DOMContentLoaded', initHomePage);
