import { dom } from '../dom.js';
import {
  state,
  setState,
  saveState,
  createInitialState,
  clearPersistedState,
  setLastAnimatedKey,
} from '../state.js';
import { clearTurboTimer, resetTurboUiState } from '../turbo.js';
import { renderHeaderAndChores, renderMenu, renderTurboChallenge } from './chores.js';
import { renderCalendar } from './calendar.js';
import { renderProgressSubtabs, renderStickerRecord, renderLevelProgress } from './progress.js';
import { renderPages, clearSelectedInventorySticker } from './pages.js';
import { applyTheme, renderThemes, renderStats, renderDebugMenu, renderSoundToggle, renderDarkModeToggle } from './modals.js';
import { playUiClick } from '../sfx.js';
import { renderBoss } from './boss.js';

export let footerDrawerOpen = false;

export function setFooterDrawerOpen(val) {
  footerDrawerOpen = Boolean(val);
}

export function triggerAnimation(el, className) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

export function renderTurboOnly() {
  renderTurboChallenge();
}

export function renderTabs() {
  const pendingCount = state.pendingStickers.length;
  if (pendingCount > 0) {
    dom.stickersWaitingDot.textContent = pendingCount;
    dom.stickersWaitingDot.classList.remove('hidden');
    dom.stickersWaitingDot.classList.add('flex');
  } else {
    dom.stickersWaitingDot.classList.add('hidden');
    dom.stickersWaitingDot.classList.remove('flex');
  }

  dom.tabButtons.forEach(btn => {
    const tabName = btn.dataset.tab;
    const isActive = tabName === state.activeTab;
    const isDrawerItem = ['pages', 'themes', 'boss', 'settings', 'stats'].includes(tabName);
    btn.dataset.active = isActive ? 'true' : 'false';
    if (isActive) {
      btn.style.backgroundColor = 'var(--tab-active-bg)';
      btn.style.borderColor = 'var(--tab-active-border)';
      btn.className = isDrawerItem
        ? 'tab-btn w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap text-white border-2 shadow-[0_2px_0_#1e1612]'
        : 'tab-btn relative py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center justify-center whitespace-nowrap text-white border-2 shadow-[0_2px_0_#1e1612]';
    } else {
      btn.style.backgroundColor = '';
      btn.style.borderColor = '';
      btn.className = isDrawerItem
        ? 'tab-btn w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap text-[#5c371c] hover:bg-[#f5e6c8]/70'
        : 'tab-btn relative py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center justify-center whitespace-nowrap text-[#5c371c] hover:bg-[#f5e6c8]/60';
    }
  });

  const isMoreActive = ['pages', 'themes', 'boss', 'settings', 'stats'].includes(state.activeTab);
  dom.footerDrawerBtn.dataset.active = isMoreActive ? 'true' : 'false';
  if (isMoreActive) {
    dom.footerDrawerBtn.style.backgroundColor = 'var(--tab-active-bg)';
    dom.footerDrawerBtn.style.borderColor = 'var(--tab-active-border)';
    dom.footerDrawerBtn.className =
      'py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap text-white border-2 shadow-[0_2px_0_#1e1612]';
  } else {
    dom.footerDrawerBtn.style.backgroundColor = '';
    dom.footerDrawerBtn.style.borderColor = '';
    dom.footerDrawerBtn.className =
      'py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap text-[#5c371c] hover:bg-[#f5e6c8]/60';
  }

  Object.entries(dom.tabPanels).forEach(([name, panel]) => {
    if (name === state.activeTab) {
      panel.classList.remove('hidden');
    } else {
      panel.classList.add('hidden');
    }
  });
}

export function renderActiveTabPanel() {
  if (state.activeTab === 'calendar') {
    renderCalendar();
  } else if (state.activeTab === 'stickers') {
    renderProgressSubtabs();
    renderStickerRecord();
    renderLevelProgress();
  } else if (state.activeTab === 'pages') {
    renderPages();
  } else if (state.activeTab === 'themes') {
    renderThemes();
  } else if (state.activeTab === 'boss') {
    renderBoss();
  } else if (state.activeTab === 'stats') {
    renderStats();
  }
}

export function render() {
  applyTheme();
  renderTabs();
  renderHeaderAndChores();
  renderActiveTabPanel();
  renderDebugMenu();
  renderSoundToggle();
  renderDarkModeToggle();
}

export function renderFooterDrawer() {
  dom.footerDrawerBtn.setAttribute('aria-expanded', footerDrawerOpen ? 'true' : 'false');
  if (footerDrawerOpen) {
    dom.footerDrawer.classList.remove('hidden');
    triggerAnimation(dom.footerDrawer, 'menu-pop-in-br');
  } else {
    dom.footerDrawer.classList.add('hidden');
  }
}

export function switchTab(tabName) {
  playUiClick();
  state.activeTab = tabName;
  state.menuOpen = false;
  footerDrawerOpen = false;
  saveState();
  renderTabs();
  renderActiveTabPanel();
  triggerAnimation(dom.tabPanels[tabName], 'panel-enter');
  renderMenu();
  renderFooterDrawer();
}

export function resetApp() {
  clearTurboTimer();
  resetTurboUiState();
  setLastAnimatedKey(null);
  clearSelectedInventorySticker();
  setState(createInitialState());
  clearPersistedState();
  render();
}
