// DealVerdict client router, filter/sort state engine, and DOM bindings.
// Routes:
//   #/            board view (spotlight, live search, filters, sort, deal grid)
//   #/deal/<id>   verified deal detail page

import { deals } from './data.js';
import {
  computeBoardStats,
  discountPercent,
  dollarSaving,
  formatResultsSummary,
  renderDealDetail,
  renderDealGrid,
  renderHeader,
  renderHomeView,
  renderNotFound,
  verdictFor,
} from './views.js';

const headerEl = document.getElementById('site-header');
const mainEl = document.getElementById('main-content');
const boardStats = computeBoardStats(deals);

const state = {
  query: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  realDealsOnly: false,
  sort: 'pct-desc',
};

function filterAndSortDeals(allDeals, current) {
  const q = current.query.trim().toLowerCase();

  const matched = allDeals.filter((deal) => {
    if (current.realDealsOnly && verdictFor(deal).key !== 'real') return false;
    if (current.category !== 'All' && deal.category !== current.category) return false;
    if (current.store !== 'All' && deal.store !== current.store) return false;
    if (current.minDiscount > 0 && discountPercent(deal) < current.minDiscount) return false;
    if (q !== '' && !deal.title.toLowerCase().includes(q)) return false;
    return true;
  });

  matched.sort((a, b) => {
    switch (current.sort) {
      case 'save-desc':
        return (
          dollarSaving(b) - dollarSaving(a) ||
          discountPercent(b) - discountPercent(a) ||
          a.title.localeCompare(b.title)
        );
      case 'price-asc':
        return a.price - b.price || discountPercent(b) - discountPercent(a);
      case 'price-desc':
        return b.price - a.price || discountPercent(b) - discountPercent(a);
      case 'pct-desc':
      default:
        return (
          discountPercent(b) - discountPercent(a) ||
          dollarSaving(b) - dollarSaving(a) ||
          a.title.localeCompare(b.title)
        );
    }
  });

  return matched;
}

function updateDealsListInPlace() {
  const filtered = filterAndSortDeals(deals, state);
  const region = document.getElementById('deals-region');
  const countEl = document.getElementById('results-count');
  if (region) {
    region.innerHTML = renderDealGrid(filtered);
  }
  if (countEl) {
    countEl.textContent = formatResultsSummary(filtered.length, deals.length, state);
  }
  syncControlsVisualState();
}

function syncControlsVisualState() {
  for (const btn of mainEl.querySelectorAll('[data-filter-store]')) {
    const active = btn.dataset.filterStore === state.store;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  }
  for (const btn of mainEl.querySelectorAll('[data-filter-category]')) {
    const active = btn.dataset.filterCategory === state.category;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  }
  for (const btn of mainEl.querySelectorAll('[data-filter-discount]')) {
    const active = Number(btn.dataset.filterDiscount) === state.minDiscount;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  }
  const realOnlyBtn = mainEl.querySelector('[data-filter-real-only]');
  if (realOnlyBtn) {
    realOnlyBtn.classList.toggle('is-active', state.realDealsOnly);
    realOnlyBtn.setAttribute('aria-pressed', String(state.realDealsOnly));
  }
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect && sortSelect.value !== state.sort) {
    sortSelect.value = state.sort;
  }

  const meta = mainEl.querySelector('.results-meta');
  if (meta) {
    const hasActiveFilter =
      state.query.trim() !== '' ||
      state.category !== 'All' ||
      state.store !== 'All' ||
      state.minDiscount > 0 ||
      state.realDealsOnly;
    const existingReset = document.getElementById('reset-filters');
    if (hasActiveFilter && !existingReset) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'reset-btn';
      btn.id = 'reset-filters';
      btn.textContent = 'Reset filters';
      meta.appendChild(btn);
    } else if (!hasActiveFilter && existingReset) {
      existingReset.remove();
    }
  }
}

function resetFilters() {
  state.query = '';
  state.category = 'All';
  state.store = 'All';
  state.minDiscount = 0;
  state.realDealsOnly = false;
  const searchInput = document.getElementById('deal-search');
  if (searchInput) searchInput.value = '';
  updateDealsListInPlace();
}

function bindHomeInteractions() {
  const searchInput = document.getElementById('deal-search');
  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      state.query = event.target.value;
      updateDealsListInPlace();
    });
  }

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (event) => {
      state.sort = event.target.value;
      updateDealsListInPlace();
    });
  }
}

function handleMainClick(event) {
  const target = event.target.closest('button');
  if (!target) return;

  if (target.dataset.filterStore !== undefined) {
    state.store = target.dataset.filterStore;
    updateDealsListInPlace();
    return;
  }
  if (target.dataset.filterCategory !== undefined) {
    state.category = target.dataset.filterCategory;
    updateDealsListInPlace();
    return;
  }
  if (target.hasAttribute('data-filter-real-only')) {
    state.realDealsOnly = !state.realDealsOnly;
    updateDealsListInPlace();
    return;
  }
  if (target.dataset.filterDiscount !== undefined) {
    state.minDiscount = Number(target.dataset.filterDiscount);
    updateDealsListInPlace();
    return;
  }
  if (target.id === 'reset-filters' || target.hasAttribute('data-reset-all')) {
    resetFilters();
  }
}

function parseRoute() {
  const hash = window.location.hash || '#/';
  const detailMatch = /^#\/deal\/([^/?#]+)/.exec(hash);
  if (detailMatch) {
    let id = detailMatch[1];
    try {
      id = decodeURIComponent(id);
    } catch {
      // Keep raw segment if malformed percent-encoding.
    }
    return { view: 'detail', id };
  }
  return { view: 'home' };
}

function renderRoute() {
  window.__shotReady = false;
  const route = parseRoute();

  if (route.view === 'detail') {
    const deal = deals.find((d) => d.id === route.id);
    if (deal) {
      document.title = `${deal.title} — DealVerdict`;
      mainEl.innerHTML = renderDealDetail(deal, deals);
    } else {
      document.title = 'Deal not found — DealVerdict';
      mainEl.innerHTML = renderNotFound(route.id);
    }
  } else {
    document.title = 'DealVerdict — Black Friday 2026 Verified Deal Finder';
    const filtered = filterAndSortDeals(deals, state);
    mainEl.innerHTML = renderHomeView(deals, filtered, boardStats, state);
    bindHomeInteractions();
  }

  window.scrollTo(0, 0);
  window.__shotReady = true;
}

headerEl.innerHTML = renderHeader(boardStats);
mainEl.addEventListener('click', handleMainClick);
window.addEventListener('hashchange', renderRoute);
renderRoute();
