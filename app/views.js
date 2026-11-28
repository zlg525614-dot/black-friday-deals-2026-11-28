// Pure view builders, pricing math, verdict rules, and per-category inline SVG artwork.

import { CHECKED_DISPLAY } from './data.js';

export const STORES = ['All', 'Amazon', 'Best Buy', 'Walmart'];

export const DISCOUNT_TIERS = [
  { min: 0, label: 'All deals' },
  { min: 30, label: '30%+' },
  { min: 40, label: '40%+' },
  { min: 50, label: '50%+' },
];

export const SORT_OPTIONS = [
  { value: 'pct-desc', label: 'Biggest % off' },
  { value: 'save-desc', label: 'Biggest $ saving' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function discountPercent(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function dollarSaving(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function formatMoney(amount) {
  const rounded = Math.round(amount * 100) / 100;
  const whole = Math.abs(rounded - Math.round(rounded)) < 0.005;
  return '$' + rounded.toLocaleString('en-US', {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  });
}

export function formatUtcTimestamp(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!match) return CHECKED_DISPLAY;
  const [, , , day, hour, minute] = match;
  return `Nov ${Number(day)}, 2026 · ${hour}:${minute} UTC`;
}

export function verdictFor(deal) {
  const pct = discountPercent(deal);
  if (pct >= 50) {
    return {
      key: 'real',
      label: 'REAL DEAL',
      tier: '50%+ off',
      explanation: '50%+ off the usual price — cuts this deep are rare outside Black Friday.',
    };
  }
  if (pct >= 35) {
    return {
      key: 'strong',
      label: 'STRONG DEAL',
      tier: '35–49% off',
      explanation: '35–49% off the usual price — a strong holiday discount well below typical retail.',
    };
  }
  if (pct >= 20) {
    return {
      key: 'fair',
      label: 'FAIR DEAL',
      tier: '20–34% off',
      explanation: '20–34% off the usual price — a fair seasonal cut, though comparable promos can recur.',
    };
  }
  return {
    key: 'modest',
    label: 'MODEST CUT',
    tier: 'Under 20% off',
    explanation: 'Under 20% off the usual price — a modest cut; weigh any included bonus perks before buying.',
  };
}

export function storeSlug(store) {
  return store.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function computeBoardStats(deals) {
  const storeCount = new Set(deals.map((d) => d.store)).size;
  const avgDiscount = Math.round(
    deals.reduce((sum, d) => sum + discountPercent(d), 0) / deals.length,
  );
  let spotlight = deals[0];
  for (const d of deals) {
    if (dollarSaving(d) > dollarSaving(spotlight)) spotlight = d;
  }
  return {
    totalDeals: deals.length,
    storeCount,
    avgDiscount,
    spotlight,
    biggestSaving: dollarSaving(spotlight),
  };
}

export function getCategories(deals) {
  const counts = new Map();
  for (const d of deals) {
    counts.set(d.category, (counts.get(d.category) ?? 0) + 1);
  }
  const ordered = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);
  return ['All', ...ordered];
}

export function categoryIcon(category, size = 44) {
  const icons = {
    Audio: `
      <rect x="3" y="3" width="42" height="42" rx="11" fill="#182032" stroke="#2d3b56" stroke-width="1.5"/>
      <path d="M12 26v-2a12 12 0 0 1 24 0v2" fill="none" stroke="#f4f6fa" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="10" y="23" width="6.5" height="12" rx="3.2" fill="#ff5a1f"/>
      <rect x="31.5" y="23" width="6.5" height="12" rx="3.2" fill="#ff5a1f"/>
      <path d="M21 29.5c1.5-2 4.5-2 6 0" fill="none" stroke="#9da8bc" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="1.6" fill="#4ade80"/>`,
    TVs: `
      <rect x="3" y="3" width="42" height="42" rx="11" fill="#182032" stroke="#2d3b56" stroke-width="1.5"/>
      <rect x="8.5" y="12.5" width="31" height="20" rx="2.8" fill="#0d1320" stroke="#f4f6fa" stroke-width="2.2"/>
      <path d="M13 28.5 21 17l5.5 7 3.5-4 5 8.5Z" fill="#ff5a1f" opacity="0.88"/>
      <circle cx="15" cy="17.5" r="1.8" fill="#4ade80"/>
      <path d="M18 36.5h12M24 32.5v4" stroke="#9da8bc" stroke-width="2.2" stroke-linecap="round"/>`,
    Kitchen: `
      <rect x="3" y="3" width="42" height="42" rx="11" fill="#182032" stroke="#2d3b56" stroke-width="1.5"/>
      <path d="M16.5 13h15l-2 15.5h-11L16.5 13Z" fill="#0d1320" stroke="#f4f6fa" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M18.5 10h11" stroke="#ff5a1f" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M31.5 16h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-3.6" fill="none" stroke="#9da8bc" stroke-width="2" stroke-linecap="round"/>
      <rect x="14.5" y="28.5" width="19" height="8" rx="2.5" fill="#ff5a1f"/>
      <circle cx="24" cy="32.5" r="1.8" fill="#090b0f"/>`,
    Computers: `
      <rect x="3" y="3" width="42" height="42" rx="11" fill="#182032" stroke="#2d3b56" stroke-width="1.5"/>
      <rect x="11" y="12" width="26" height="17.5" rx="2.5" fill="#0d1320" stroke="#f4f6fa" stroke-width="2.2"/>
      <path d="M15.5 18h10M15.5 22.5h16" stroke="#ff5a1f" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M7.5 33.5h33l-2.5-3.5h-28l-2.5 3.5Z" fill="#9da8bc"/>`,
    Gaming: `
      <rect x="3" y="3" width="42" height="42" rx="11" fill="#182032" stroke="#2d3b56" stroke-width="1.5"/>
      <path d="M14.5 17.5h19a6.5 6.5 0 0 1 6.3 7.9l-1.4 6.2a3.5 3.5 0 0 1-5.7 1.9l-3.4-2.8h-10.6l-3.4 2.8a3.5 3.5 0 0 1-5.7-1.9l-1.4-6.2a6.5 6.5 0 0 1 6.3-7.9Z" fill="#0d1320" stroke="#f4f6fa" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M15 24h5M17.5 21.5v5" stroke="#ff5a1f" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="30" cy="22.5" r="1.7" fill="#4ade80"/>
      <circle cx="33.5" cy="25.5" r="1.7" fill="#ff5a1f"/>`,
    Home: `
      <rect x="3" y="3" width="42" height="42" rx="11" fill="#182032" stroke="#2d3b56" stroke-width="1.5"/>
      <circle cx="24" cy="25" r="12" fill="#0d1320" stroke="#f4f6fa" stroke-width="2.2"/>
      <circle cx="24" cy="25" r="5" fill="none" stroke="#ff5a1f" stroke-width="2.2"/>
      <circle cx="24" cy="25" r="1.8" fill="#4ade80"/>
      <path d="M16 12.5c2.3-1.4 5-2 8-2s5.7.6 8 2" fill="none" stroke="#9da8bc" stroke-width="1.9" stroke-linecap="round"/>`,
    Tech: `
      <rect x="3" y="3" width="42" height="42" rx="11" fill="#182032" stroke="#2d3b56" stroke-width="1.5"/>
      <rect x="13.5" y="10" width="21" height="28" rx="3.2" fill="#0d1320" stroke="#f4f6fa" stroke-width="2.2"/>
      <path d="M18 16.5h12M18 21h12M18 25.5h8" stroke="#9da8bc" stroke-width="2" stroke-linecap="round"/>
      <circle cx="24" cy="33" r="1.9" fill="#ff5a1f"/>`,
    Wearables: `
      <rect x="3" y="3" width="42" height="42" rx="11" fill="#182032" stroke="#2d3b56" stroke-width="1.5"/>
      <path d="M19 9.5h10v6H19zM19 32.5h10v6H19z" fill="#9da8bc" opacity="0.7"/>
      <rect x="14.5" y="14.5" width="19" height="19" rx="5" fill="#0d1320" stroke="#f4f6fa" stroke-width="2.2"/>
      <path d="M18 24.5h3l2-4.2 2.4 7.4 1.9-3.2H30" fill="none" stroke="#ff5a1f" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
    'Smart Home': `
      <rect x="3" y="3" width="42" height="42" rx="11" fill="#182032" stroke="#2d3b56" stroke-width="1.5"/>
      <circle cx="24" cy="26.5" r="10.5" fill="#0d1320" stroke="#f4f6fa" stroke-width="2.2"/>
      <ellipse cx="24" cy="21" rx="7" ry="2.2" fill="none" stroke="#2dd4bf" stroke-width="2"/>
      <path d="M17.5 13.5a9.5 9.5 0 0 1 13 0M20.5 16.5a5 5 0 0 1 7 0" fill="none" stroke="#ff5a1f" stroke-width="2" stroke-linecap="round"/>`,
  };
  const body = icons[category] ?? icons.Tech;
  return `<svg class="cat-icon" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${body}</svg>`;
}

function brandMark() {
  return `<svg class="brand-mark" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="#ff5a1f"/>
    <path d="M9.5 16.5 14 21l9-10" fill="none" stroke="#090b0f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function renderHeader(stats) {
  return `
    <div class="container header-inner">
      <div class="brand-block">
        <a class="brand-link" href="#/" aria-label="DealVerdict home">
          ${brandMark()}
          <span class="brand-name">DealVerdict</span>
        </a>
        <p class="tagline">
          Black Friday 2026 deals, found and price-checked by hand — every price verified Nov 28, 2026 (UTC)
        </p>
      </div>
      <dl class="stats-strip" aria-label="Board summary statistics">
        <div class="stat-item">
          <dt>Deals</dt>
          <dd>${stats.totalDeals} deals</dd>
        </div>
        <div class="stat-item">
          <dt>Stores</dt>
          <dd>${stats.storeCount} stores</dd>
        </div>
        <div class="stat-item">
          <dt>Average discount</dt>
          <dd>${stats.avgDiscount}% avg off</dd>
        </div>
        <div class="stat-item stat-item-accent">
          <dt>Biggest saving</dt>
          <dd>${formatMoney(stats.biggestSaving)} top save</dd>
        </div>
      </dl>
    </div>
  `;
}

export function renderSpotlight(deal) {
  const pct = discountPercent(deal);
  const save = dollarSaving(deal);
  const verdict = verdictFor(deal);
  return `
    <section class="spotlight" aria-labelledby="spotlight-heading">
      <div class="spotlight-visual">
        ${categoryIcon(deal.category, 72)}
        <span class="pct-badge pct-badge-lg">${pct}% OFF</span>
      </div>
      <div class="spotlight-body">
        <div class="spotlight-kicker">
          <span class="kicker-tag">BIGGEST DOLLAR SAVING</span>
          <span class="verdict-pill verdict-${verdict.key}">${verdict.label}</span>
          ${deal.flag ? `<span class="flag-chip">${escapeHtml(deal.flag)}</span>` : ''}
          <span class="store-badge store-${storeSlug(deal.store)}">${escapeHtml(deal.store)}</span>
        </div>
        <h1 id="spotlight-heading" class="spotlight-title">
          <a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a>
        </h1>
        <p class="spotlight-note">${escapeHtml(deal.note)}</p>
        <p class="spotlight-meta">Checked ${CHECKED_DISPLAY} · Source: ${escapeHtml(deal.source)}</p>
      </div>
      <div class="spotlight-cta">
        <div class="spotlight-pricing">
          <span class="price-sale price-sale-hero">${formatMoney(deal.price)}</span>
          <div class="price-sub">
            <span class="price-was">${formatMoney(deal.was)}</span>
            <span class="price-save">Save ${formatMoney(save)}</span>
          </div>
        </div>
        <div class="spotlight-actions">
          <a class="btn btn-primary" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">
            View at ${escapeHtml(deal.store)} <span aria-hidden="true">↗</span>
          </a>
          <a class="btn btn-ghost" href="#/deal/${encodeURIComponent(deal.id)}">
            Full verdict
          </a>
        </div>
      </div>
    </section>
  `;
}

export function renderVerdictLegend() {
  const bands = [
    { key: 'real', label: 'REAL DEAL', range: '50%+ off' },
    { key: 'strong', label: 'STRONG DEAL', range: '35–49%' },
    { key: 'fair', label: 'FAIR DEAL', range: '20–34%' },
    { key: 'modest', label: 'MODEST CUT', range: 'under 20%' },
  ];

  return `
    <section class="verdict-legend" aria-labelledby="verdict-legend-heading">
      <div class="legend-top">
        <h2 id="verdict-legend-heading" class="legend-title">How the signal works</h2>
        <ul class="legend-bands">
          ${bands
            .map(
              (band) => `
            <li class="legend-band">
              <span class="verdict-pill verdict-pill-sm verdict-${band.key}">${band.label}</span>
              <span class="legend-threshold">${band.range}</span>
            </li>`,
            )
            .join('')}
        </ul>
      </div>
      <p class="legend-note">
        The verdict compares the sale price with the usual price we recorded when we checked — a big percentage off an inflated 'usual' price still only earns the band its number deserves.
      </p>
    </section>
  `;
}

export function renderControls(deals, state, filteredCount) {
  const categories = getCategories(deals);
  const storeCounts = new Map();
  for (const d of deals) {
    storeCounts.set(d.store, (storeCounts.get(d.store) ?? 0) + 1);
  }
  const hasActiveFilter =
    state.query.trim() !== '' ||
    state.category !== 'All' ||
    state.store !== 'All' ||
    state.minDiscount > 0 ||
    state.realDealsOnly;

  return `
    <section class="controls" aria-label="Search, filter, and sort deals">
      <div class="controls-row controls-row-top">
        <div class="search-field">
          <label class="sr-only" for="deal-search">Search deals by product title</label>
          <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/>
            <path d="m16.5 16.5 4.2 4.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
          </svg>
          <input
            id="deal-search"
            type="search"
            class="search-input"
            placeholder="Search 35 deals..."
            value="${escapeHtml(state.query)}"
            autocomplete="off"
          >
        </div>

        <div class="filter-group" role="group" aria-label="Filter by store">
          <span class="filter-label">Store</span>
          <div class="chip-row">
            ${STORES.map((store) => {
              const pressed = state.store === store;
              const count = store === 'All' ? deals.length : (storeCounts.get(store) ?? 0);
              return `<button type="button" class="chip${pressed ? ' is-active' : ''}" data-filter-store="${escapeHtml(store)}" aria-pressed="${pressed}">${escapeHtml(store)} <span class="chip-count">${count}</span></button>`;
            }).join('')}
          </div>
        </div>

        <div class="filter-group" role="group" aria-label="Filter by verdict or minimum discount">
          <span class="filter-label">Discount</span>
          <div class="chip-row">
            <button type="button" class="chip chip-real-only${state.realDealsOnly ? ' is-active' : ''}" id="real-deals-toggle" data-filter-real-only aria-pressed="${state.realDealsOnly}">REAL DEALs only</button>
            ${DISCOUNT_TIERS.map((tier) => {
              const pressed = state.minDiscount === tier.min;
              return `<button type="button" class="chip${pressed ? ' is-active' : ''}" data-filter-discount="${tier.min}" aria-pressed="${pressed}">${escapeHtml(tier.label)}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="sort-field">
          <label class="filter-label" for="sort-select">Sort</label>
          <select id="sort-select" class="sort-select">
            ${SORT_OPTIONS.map(
              (opt) =>
                `<option value="${opt.value}"${state.sort === opt.value ? ' selected' : ''}>${escapeHtml(opt.label)}</option>`,
            ).join('')}
          </select>
        </div>
      </div>

      <div class="controls-row controls-row-bottom">
        <div class="filter-group filter-group-cats" role="group" aria-label="Filter by category">
          <span class="filter-label">Category</span>
          <div class="chip-row chip-row-cats">
            ${categories.map((cat) => {
              const pressed = state.category === cat;
              return `<button type="button" class="chip chip-cat${pressed ? ' is-active' : ''}" data-filter-category="${escapeHtml(cat)}" aria-pressed="${pressed}">${escapeHtml(cat)}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="results-meta">
          <p id="results-count" class="results-count" aria-live="polite">
            ${formatResultsSummary(filteredCount, deals.length, state)}
          </p>
          ${
            hasActiveFilter
              ? '<button type="button" class="reset-btn" id="reset-filters">Reset filters</button>'
              : ''
          }
        </div>
      </div>
    </section>
  `;
}

export function formatResultsSummary(shown, total, state) {
  const parts = [`Showing ${shown} of ${total} deals`];
  if (state.realDealsOnly) parts.push('REAL DEALs only');
  if (state.store !== 'All') parts.push(state.store);
  if (state.category !== 'All') parts.push(state.category);
  if (state.minDiscount > 0) parts.push(`${state.minDiscount}%+ off`);
  return parts.join(' · ');
}

export function renderDealCard(deal) {
  const pct = discountPercent(deal);
  const save = dollarSaving(deal);
  const verdict = verdictFor(deal);
  const detailHref = `#/deal/${encodeURIComponent(deal.id)}`;

  return `
    <article class="deal-card">
      <div class="card-top">
        <div class="card-icon-wrap">
          ${categoryIcon(deal.category, 44)}
        </div>
        <div class="card-badges">
          <div class="card-meta-row">
            <span class="store-badge store-${storeSlug(deal.store)}">${escapeHtml(deal.store)}</span>
            <span class="cat-label">${escapeHtml(deal.category)}</span>
          </div>
          ${deal.flag ? `<span class="flag-chip">${escapeHtml(deal.flag)}</span>` : ''}
        </div>
        <span class="pct-badge" aria-label="${pct} percent off">${pct}% OFF</span>
      </div>

      <h2 class="card-title">
        <a href="${detailHref}">${escapeHtml(deal.title)}</a>
      </h2>

      <div class="card-price-row">
        <div class="card-prices">
          <span class="price-sale">${formatMoney(deal.price)}</span>
          <span class="price-was" aria-label="Usual price ${formatMoney(deal.was)}">${formatMoney(deal.was)}</span>
          <span class="price-save-inline">Save ${formatMoney(save)}</span>
        </div>
        <span class="verdict-pill verdict-${verdict.key}">${verdict.label}</span>
      </div>

      <p class="card-note">${escapeHtml(deal.note)}</p>

      <div class="card-footer">
        <span class="checked-tag">Price checked ${CHECKED_DISPLAY}</span>
        <div class="card-actions">
          <a class="card-details-link" href="${detailHref}">Details</a>
          <a class="card-store-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">
            View at ${escapeHtml(deal.store)} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </article>
  `;
}

export function renderDealGrid(filteredDeals) {
  if (filteredDeals.length === 0) {
    return `
      <div class="empty-state">
        <h2>No matching deals</h2>
        <p>Try widening your search text, switching stores, or clearing the verdict and discount filters.</p>
        <button type="button" class="btn btn-primary" data-reset-all>Show all 35 deals</button>
      </div>
    `;
  }
  return `
    <section class="deals-grid" aria-label="Black Friday 2026 deals">
      ${filteredDeals.map(renderDealCard).join('')}
    </section>
  `;
}

export function renderHomeView(allDeals, filteredDeals, stats, state) {
  return `
    <div class="container home-layout">
      ${renderSpotlight(stats.spotlight)}
      ${renderVerdictLegend()}
      ${renderControls(allDeals, state, filteredDeals.length)}
      <div id="deals-region">
        ${renderDealGrid(filteredDeals)}
      </div>
    </div>
  `;
}

export function renderDealDetail(deal, allDeals) {
  const pct = discountPercent(deal);
  const save = dollarSaving(deal);
  const verdict = verdictFor(deal);
  const gaugePos = Math.min(100, Math.max(4, Math.round((pct / 75) * 100)));

  const peers = allDeals
    .filter((d) => d.category === deal.category && d.id !== deal.id)
    .sort((a, b) => discountPercent(b) - discountPercent(a) || dollarSaving(b) - dollarSaving(a))
    .slice(0, 3);

  return `
    <div class="container detail-layout">
      <nav class="detail-nav" aria-label="Breadcrumb">
        <a class="back-link" href="#/">
          <span aria-hidden="true">←</span> Back to all ${allDeals.length} deals
        </a>
        <span class="detail-crumb">${escapeHtml(deal.category)} · ${escapeHtml(deal.store)}</span>
      </nav>

      <article class="detail-card">
        <div class="detail-left">
          <div class="detail-stage">
            <div class="detail-stage-badges">
              <span class="pct-badge pct-badge-xl">${pct}% OFF</span>
              ${deal.flag ? `<span class="flag-chip flag-chip-lg">${escapeHtml(deal.flag)}</span>` : ''}
            </div>
            <div class="detail-art">
              ${categoryIcon(deal.category, 84)}
            </div>
            <span class="detail-stage-cat">${escapeHtml(deal.category)}</span>
          </div>

          <section class="verdict-panel verdict-panel-${verdict.key}" aria-labelledby="verdict-heading">
            <div class="verdict-panel-head">
              <span class="verdict-eyebrow" id="verdict-heading">DealVerdict Signal</span>
              <span class="verdict-pill verdict-pill-lg verdict-${verdict.key}">${verdict.label}</span>
            </div>
            <p class="verdict-explanation">${escapeHtml(verdict.explanation)}</p>

            <div class="verdict-meter" aria-hidden="true">
              <div class="meter-track">
                <span class="meter-seg meter-modest"></span>
                <span class="meter-seg meter-fair"></span>
                <span class="meter-seg meter-strong"></span>
                <span class="meter-seg meter-real"></span>
                <span class="meter-marker" style="left: ${gaugePos}%"></span>
              </div>
              <div class="meter-labels">
                <span>0%</span>
                <span>20% Fair</span>
                <span>35% Strong</span>
                <span>50%+ Real</span>
              </div>
            </div>
          </section>
        </div>

        <div class="detail-right">
          <div class="detail-badges">
            <span class="store-badge store-${storeSlug(deal.store)}">${escapeHtml(deal.store)}</span>
            <span class="cat-label">${escapeHtml(deal.category)}</span>
            ${deal.flag ? `<span class="flag-chip">${escapeHtml(deal.flag)}</span>` : ''}
          </div>

          <h1 class="detail-title">${escapeHtml(deal.title)}</h1>
          <p class="detail-note">${escapeHtml(deal.note)}</p>

          <section class="price-breakdown" aria-label="Price breakdown">
            <div class="breakdown-main">
              <div class="breakdown-col">
                <span class="breakdown-label">Sale price</span>
                <span class="price-sale price-sale-detail">${formatMoney(deal.price)}</span>
              </div>
              <div class="breakdown-col">
                <span class="breakdown-label">Usual price</span>
                <span class="price-was price-was-detail">${formatMoney(deal.was)}</span>
              </div>
            </div>
            <div class="breakdown-savings">
              <strong>You save ${formatMoney(save)}</strong>
              <span aria-hidden="true">·</span>
              <span>${pct}% off usual price</span>
            </div>
          </section>

          <dl class="verify-list" aria-label="Price verification details">
            <div class="verify-row">
              <dt>Source</dt>
              <dd>${escapeHtml(deal.source)}</dd>
            </div>
            <div class="verify-row">
              <dt>Price checked</dt>
              <dd>${formatUtcTimestamp(deal.checked)} <span class="iso-stamp">(${escapeHtml(deal.checked)})</span></dd>
            </div>
            <div class="verify-row">
              <dt>Retailer</dt>
              <dd>${escapeHtml(deal.store)}</dd>
            </div>
            <div class="verify-row">
              <dt>Verdict band</dt>
              <dd>${verdict.label} (${verdict.tier})</dd>
            </div>
          </dl>

          <div class="detail-cta-row">
            <a class="btn btn-primary btn-lg" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">
              View at ${escapeHtml(deal.store)} <span aria-hidden="true">↗</span>
            </a>
            <a class="btn btn-ghost btn-lg" href="#/">
              Browse all deals
            </a>
          </div>
        </div>
      </article>

      ${
        peers.length > 0
          ? `
        <section class="peers-section" aria-labelledby="peers-heading">
          <h2 id="peers-heading" class="peers-heading">Compare other ${escapeHtml(deal.category)} deals</h2>
          <div class="peers-grid">
            ${peers
              .map((peer) => {
                const pPct = discountPercent(peer);
                const pVerdict = verdictFor(peer);
                return `
                  <a class="peer-card" href="#/deal/${encodeURIComponent(peer.id)}">
                    <div class="peer-top">
                      <span class="store-badge store-${storeSlug(peer.store)}">${escapeHtml(peer.store)}</span>
                      <span class="pct-badge pct-badge-sm">${pPct}% OFF</span>
                    </div>
                    <div class="peer-title">${escapeHtml(peer.title)}</div>
                    <div class="peer-bottom">
                      <span class="peer-price">${formatMoney(peer.price)} <span class="peer-was">${formatMoney(peer.was)}</span></span>
                      <span class="verdict-pill verdict-pill-sm verdict-${pVerdict.key}">${pVerdict.label}</span>
                    </div>
                  </a>
                `;
              })
              .join('')}
          </div>
        </section>`
          : ''
      }
    </div>
  `;
}

export function renderNotFound(missingId) {
  return `
    <div class="container not-found">
      <div class="not-found-card">
        <span class="kicker-tag">404 · DEAL NOT FOUND</span>
        <h1>We couldn't find that deal</h1>
        <p>
          No verified Black Friday 2026 deal matches
          <code>${escapeHtml(missingId)}</code>. It may have been removed or mistyped.
        </p>
        <a class="btn btn-primary" href="#/">← Back to all 35 deals</a>
      </div>
    </div>
  `;
}
