// Theme-aware cozy rounded SVG icons (recolor automatically via currentColor)

const SVG_PATHS = {
  chores:
    '<rect x="4" y="3" width="16" height="18" rx="3.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2.1"/><path d="M8.5 9.5l1.8 1.8 3.7-3.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 15.5h7" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
  calendar:
    '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2.1"/><path d="M3.5 9.5h17M8 3.2v3.3M16 3.2v3.3" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="8.5" cy="14.2" r="1.25" fill="currentColor"/><circle cx="12" cy="14.2" r="1.25" fill="currentColor"/><circle cx="15.5" cy="14.2" r="1.25" fill="currentColor"/>',
  progress:
    '<path d="M4 18.5h16" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path d="M5.5 15l4.2-4.5 3.3 2.5 5.5-6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.8 6.5h3.7v3.7" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
  stickers:
    '<path d="M12 3.2l2.6 5.2 5.7.8-4.1 4 1 5.7-5.2-2.7-5.2 2.7 1-5.7-4.1-4 5.7-.8L12 3.2z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>',
  pages:
    '<path d="M3.5 6.2c0-1.1.9-2 2-2H11a2 2 0 0 1 2 2v12.6a2 2 0 0 0-2-2H5.5a2 2 0 0 1-2-2V6.2z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="2.1"/><path d="M20.5 6.2c0-1.1-.9-2-2-2H13a2 2 0 0 0-2 2v12.6a2 2 0 0 1 2-2h5.5a2 2 0 0 0 2-2V6.2z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="2.1"/>',
  themes:
    '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2.2-.9 2.2-2 0-.6-.2-1.1-.5-1.5-.3-.4-.2-1 .3-1.2.4-.2.9-.3 1.5-.3h1.2a3.8 3.8 0 0 0 3.8-3.8c0-4.5-3.8-8.2-8.5-8.2z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2.1"/><circle cx="8" cy="10.5" r="1.2" fill="currentColor"/><circle cx="11.5" cy="7.8" r="1.2" fill="currentColor"/><circle cx="15.5" cy="9.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="14.5" r="1.2" fill="currentColor"/>',
  planner:
    '<rect x="5" y="4.5" width="14" height="16.5" rx="2.8" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="2.1"/><path d="M9 4.5V3.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 3.5v1" stroke="currentColor" stroke-width="2.1"/><path d="M8.5 10.5h7M8.5 14.5h7M8.5 18h4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  boss:
    '<path d="M5 19l11-11m0 0l2.5-3.5L15 7l-1 1M4.5 14.5l5 5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 19L8 8m0 0L5.5 4.5 9 7l1 1m9.5 6.5l-5 5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
  stats:
    '<rect x="4" y="12" width="4" height="8" rx="1.2" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/><rect x="10" y="7" width="4" height="13" rx="1.2" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/><rect x="16" y="4" width="4" height="16" rx="1.2" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/>',
  settings:
    '<circle cx="12" cy="12" r="3.2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2.1"/><path d="M12 3v2.2M12 18.8V21M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M3 12h2.2M18.8 12H21M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
  menu:
    '<path d="M4.5 7h15M4.5 12h15M4.5 17h15" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  star:
    '<path d="M12 3.5l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8L12 3.5z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>',
  flame:
    '<path d="M12.5 3c.5 3-1.5 4.8-1.5 7 0 1.4 1 2.5 2.3 2.5 1.5 0 2.5-1.3 2.7-3 2.3 1.7 3 4.2 3 6.3a7 7 0 1 1-14 0c0-4.2 3.2-8.2 7.5-12.8z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>',
  shield:
    '<path d="M12 3.5l7 2.8v5.5c0 4.5-3 7.8-7 9.2-4-1.4-7-4.7-7-9.2V6.3l7-2.8z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M9.3 12l2 2 3.7-3.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
  moon:
    '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>',
  lock:
    '<rect x="5" y="10.5" width="14" height="10" rx="2.8" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2.1"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
  bolt:
    '<path d="M13 3L5.5 13.5h6L10.5 21 18.5 10.5h-6L13 3z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>',
  crystal:
    '<path d="M12 3l6.5 5.5L16 20H8L5.5 8.5 12 3z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M5.5 8.5h13M12 3l-2.2 5.5L12 20l2.2-11.5L12 3z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  gift:
    '<rect x="4" y="9" width="16" height="11.5" rx="2.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2.1"/><path d="M12 9v11.5M4 13h16M12 9c-1.5-2.8-4.5-3.2-5.2-1.5-.6 1.5 1.7 1.5 5.2 1.5zm0 0c1.5-2.8 4.5-3.2 5.2-1.5.6 1.5-1.7 1.5-5.2 1.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  trophy:
    '<path d="M7 4.5h10v5.2a5 5 0 0 1-10 0V4.5z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.1"/><path d="M7 6H4.5a2 2 0 0 0 0 4H7M17 6h2.5a2 2 0 0 1 0 4H17M12 14.7V19M8.5 19.5h7" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
  medal:
    '<circle cx="12" cy="14" r="5.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.1"/><path d="M8.5 3.5l2 5.2M15.5 3.5l-2 5.2M12 11.8l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2.7-1.4z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  sparkle:
    '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" fill="currentColor"/>',
  check:
    '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2.1"/><path d="M8.5 12.2l2.3 2.3 4.7-4.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
};

export function svgIcon(name, sizeClass = 'w-4 h-4', extraClass = '') {
  const paths = SVG_PATHS[name] || SVG_PATHS.star;
  const cls = `cq-icon inline-flex items-center justify-center shrink-0 align-middle ${sizeClass} ${extraClass}`.trim();
  return `<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" class="w-full h-full">${paths}</svg></span>`;
}

export function createIconEl(name, sizeClass = 'w-4 h-4', extraClass = '') {
  const wrap = document.createElement('span');
  wrap.className = `cq-icon inline-flex items-center justify-center shrink-0 align-middle ${sizeClass} ${extraClass}`.trim();
  wrap.setAttribute('aria-hidden', 'true');
  const paths = SVG_PATHS[name] || SVG_PATHS.star;
  wrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full">${paths}</svg>`;
  return wrap;
}

export function hydrateStaticIcons(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const nodes = root.querySelectorAll('[data-cq-icon]');
  nodes.forEach(el => {
    const name = el.getAttribute('data-cq-icon');
    const paths = SVG_PATHS[name] || SVG_PATHS.star;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" class="w-full h-full">${paths}</svg>`;
  });
}
