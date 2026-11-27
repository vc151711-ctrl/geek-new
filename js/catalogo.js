import {
  fetchProducts,
  createProductCard,
  bindProductGridEvents,
  normalizeText,
  getFavorites,
  escapeHtml
} from './main.js';

const state = {
  products: [],
  search: '',
  category: 'all',
  pricePreset: 'all',
  minPrice: '',
  maxPrice: '',
  sort: 'featured',
  onlyFavorites: false
};

function readInitialQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  const categoria = params.get('categoria');
  const favoritos = params.get('favoritos');

  if (q) {
    state.search = q.trim();
    const searchInput = document.getElementById('catalog-search');
    if (searchInput) searchInput.value = state.search;
  }

  if (categoria) {
    state.category = categoria;
  }

  if (favoritos === '1' || favoritos === 'true') {
    state.onlyFavorites = true;
  }
}

function renderCategoryFilters() {
  const container = document.getElementById('category-filters');
  if (!container) return;

  const counts = state.products.reduce((acc, product) => {
    acc[product.categoria] = (acc[product.categoria] || 0) + 1;
    return acc;
  }, {});

  const categories = ['all', ...Object.keys(counts)];
  container.innerHTML = '';

  categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-option-btn ${state.category === cat ? 'is-active' : ''}`;
    btn.dataset.category = cat;
    const label = cat === 'all' ? 'Todas las categorías' : cat;
    const count = cat === 'all' ? state.products.length : counts[cat];

    btn.innerHTML = `
      <span>${escapeHtml(label)}</span>
      <span class="tabular-nums">${count}</span>
    `;

    btn.addEventListener('click', () => {
      state.category = cat;
      updateCategoryButtonsUI();
      applyFiltersAndRender();
    });

    container.appendChild(btn);
  });
}

function updateCategoryButtonsUI() {
  document.querySelectorAll('#category-filters .filter-option-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.category === state.category);
  });
}

function updatePricePresetButtonsUI() {
  document.querySelectorAll('[data-price-preset]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.pricePreset === state.pricePreset);
  });
}

function updateFavoriteToggleUI() {
  const favBtn = document.getElementById('filter-favorites-btn');
  if (favBtn) {
    favBtn.classList.toggle('is-active', state.onlyFavorites);
    favBtn.setAttribute('aria-pressed', state.onlyFavorites ? 'true' : 'false');
  }
}

function getFilteredProducts() {
  const query = normalizeText(state.search);
  const favorites = getFavorites();

  let min = state.minPrice !== '' ? Number(state.minPrice) : null;
  let max = state.maxPrice !== '' ? Number(state.maxPrice) : null;

  if (state.pricePreset === 'under-3500') {
    min = 0;
    max = 3500;
  } else if (state.pricePreset === '3500-12000') {
    min = 3500;
    max = 12000;
  } else if (state.pricePreset === 'over-12000') {
    min = 12000;
    max = null;
  }

  const filtered = state.products.filter((product) => {
    if (state.onlyFavorites && !favorites.includes(product.id)) {
      return false;
    }

    if (state.category !== 'all' && product.categoria !== state.category) {
      return false;
    }

    if (query) {
      const haystack = normalizeText(
        `${product.nombre} ${product.descripcion} ${product.categoria}`
      );
      if (!haystack.includes(query)) {
        return false;
      }
    }

    if (min !== null && !Number.isNaN(min) && product.precio < min) {
      return false;
    }
    if (max !== null && !Number.isNaN(max) && product.precio > max) {
      return false;
    }

    return true;
  });

  return filtered.sort((a, b) => {
    switch (state.sort) {
      case 'price-asc':
        return a.precio - b.precio;
      case 'price-desc':
        return b.precio - a.precio;
      case 'name-asc':
        return a.nombre.localeCompare(b.nombre, 'es');
      case 'name-desc':
        return b.nombre.localeCompare(a.nombre, 'es');
      default:
        return Number(Boolean(b.destacado)) - Number(Boolean(a.destacado));
    }
  });
}

function applyFiltersAndRender() {
  const grid = document.getElementById('catalog-grid');
  const emptyBox = document.getElementById('catalog-empty');
  const resultsEl = document.getElementById('results-count');
  if (!grid || !emptyBox || !resultsEl) return;

  const filtered = getFilteredProducts();
  resultsEl.textContent = `Mostrando ${filtered.length} de ${state.products.length} productos`;

  grid.innerHTML = '';

  if (filtered.length === 0) {
    grid.hidden = true;
    emptyBox.hidden = false;
  } else {
    grid.hidden = false;
    emptyBox.hidden = true;
    filtered.forEach((product) => {
      grid.appendChild(createProductCard(product));
    });
  }
}

function resetAllFilters() {
  state.search = '';
  state.category = 'all';
  state.pricePreset = 'all';
  state.minPrice = '';
  state.maxPrice = '';
  state.sort = 'featured';
  state.onlyFavorites = false;

  const searchInput = document.getElementById('catalog-search');
  const minInput = document.getElementById('price-min');
  const maxInput = document.getElementById('price-max');
  const sortSelect = document.getElementById('catalog-sort');

  if (searchInput) searchInput.value = '';
  if (minInput) minInput.value = '';
  if (maxInput) maxInput.value = '';
  if (sortSelect) sortSelect.value = 'featured';

  updateCategoryButtonsUI();
  updatePricePresetButtonsUI();
  updateFavoriteToggleUI();
  applyFiltersAndRender();
}

function bindCatalogControls() {
  const searchInput = document.getElementById('catalog-search');
  const minInput = document.getElementById('price-min');
  const maxInput = document.getElementById('price-max');
  const sortSelect = document.getElementById('catalog-sort');
  const favToggleBtn = document.getElementById('filter-favorites-btn');
  const resetSidebarBtn = document.getElementById('reset-filters-btn');
  const resetEmptyBtn = document.getElementById('empty-reset-btn');
  const grid = document.getElementById('catalog-grid');

  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      state.search = event.target.value.trim();
      applyFiltersAndRender();
    });
  }

  document.querySelectorAll('[data-price-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.pricePreset = btn.dataset.pricePreset;
      state.minPrice = '';
      state.maxPrice = '';
      if (minInput) minInput.value = '';
      if (maxInput) maxInput.value = '';
      updatePricePresetButtonsUI();
      applyFiltersAndRender();
    });
  });

  const handleCustomPrice = () => {
    state.pricePreset = 'custom';
    state.minPrice = minInput ? minInput.value.trim() : '';
    state.maxPrice = maxInput ? maxInput.value.trim() : '';
    updatePricePresetButtonsUI();
    applyFiltersAndRender();
  };

  if (minInput) minInput.addEventListener('input', handleCustomPrice);
  if (maxInput) maxInput.addEventListener('input', handleCustomPrice);

  if (sortSelect) {
    sortSelect.addEventListener('change', (event) => {
      state.sort = event.target.value;
      applyFiltersAndRender();
    });
  }

  if (favToggleBtn) {
    favToggleBtn.addEventListener('click', () => {
      state.onlyFavorites = !state.onlyFavorites;
      updateFavoriteToggleUI();
      applyFiltersAndRender();
    });
  }

  if (resetSidebarBtn) {
    resetSidebarBtn.addEventListener('click', resetAllFilters);
  }
  if (resetEmptyBtn) {
    resetEmptyBtn.addEventListener('click', resetAllFilters);
  }

  if (grid) {
    bindProductGridEvents(grid, state.products, () => {
      if (state.onlyFavorites) {
        applyFiltersAndRender();
      }
    });
  }
}

async function initCatalogPage() {
  const grid = document.getElementById('catalog-grid');
  try {
    state.products = await fetchProducts();
    readInitialQueryParams();

    // Si la categoría pasada por URL no existe, volver a 'all'
    if (
      state.category !== 'all' &&
      !state.products.some((p) => p.categoria === state.category)
    ) {
      state.category = 'all';
    }

    renderCategoryFilters();
    updatePricePresetButtonsUI();
    updateFavoriteToggleUI();
    bindCatalogControls();
    applyFiltersAndRender();
  } catch (error) {
    if (grid) {
      grid.innerHTML = `
        <div class="state-box" style="grid-column: 1 / -1;">
          <h3>Error al cargar el catálogo</h3>
          <p>${escapeHtml(error.message)} Asegúrate de iniciar un servidor local.</p>
        </div>
      `;
    }
  }
}

document.addEventListener('DOMContentLoaded', initCatalogPage);
