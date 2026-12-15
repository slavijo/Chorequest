import { PAGES_CONFIG, getXpForNextLevel, getTitleForLevel } from './catalogs.js';
import { dom } from './dom.js';
import { hydrateStaticIcons } from './ui/icons.js';
import { playUiClick, playStickerPeel } from './sfx.js';
import {
  state,
  saveState,
  syncToRealDate,
  rollRandomSticker,
  awardSticker,
  grantXp,
  vacationChoresExpanded,
  setVacationChoresExpanded,
} from './state.js';
import {
  turboStatus,
  turboEndTimestamp,
  setTurboStatus,
  setTurboRemainingSeconds,
  setTurboEndTimestamp,
  clearTurboTimer,
  requestTurboWakeLock,
  getTodaysTurboChallenge,
  startTurboInterval,
  restoreTurboTimerIfRunning,
  handleTurboButtonClick,
} from './turbo.js';
import {
  plannerDraft,
  setPlannerMode,
  addCustomPlannerItem,
  openChorePlanner,
  closeChorePlanner,
  saveAndBuildChorePlan,
} from './planner.js';
import { renderHeaderAndChores, renderMenu, renderTurboChallenge, completeDailyChallenge } from './ui/chores.js';
import { renderCalendar, setCalendarView, stepCalendarRange, toggleVacationPlanner } from './ui/calendar.js';
import {
  renderProgressSubtabs,
  openEpicPullModal,
  closeEpicPullModal,
  openMysteryPullModal,
  closeMysteryPullModal,
} from './ui/progress.js';
import {
  renderPages,
  changePage,
  selectedInventoryStickerId,
  clearSelectedInventorySticker,
} from './ui/pages.js';
import { closeBossVictoryModal } from './ui/boss.js';
import {
  renderDebugMenu,
  renderSoundToggle,
  renderDarkModeToggle,
  applyTheme,
  openMorningRecapIfPending,
  openWindDownSplash,
  showWindDownUnwrapStep,
  unwrapAllInWindDown,
  closeWindDownAndAdvanceDay,
  simulateNextDay,
  exportSaveFile,
  handleImportSaveFile,
} from './ui/modals.js';
import {
  render,
  switchTab,
  resetApp,
  footerDrawerOpen,
  setFooterDrawerOpen,
  renderFooterDrawer,
  triggerAnimation,
} from './ui/render.js';

dom.tabButtons.forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

dom.progressSubtabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    state.progressSubtab = btn.dataset.subtab;
    saveState();
    renderProgressSubtabs();
  });
});

dom.pagePrevBtn.addEventListener('click', () => changePage(-1));
dom.pageNextBtn.addEventListener('click', () => changePage(1));

dom.scrapbookCanvas.addEventListener('dragover', e => {
  e.preventDefault();
});

dom.scrapbookCanvas.addEventListener('drop', e => {
  e.preventDefault();
  if (!e.dataTransfer) return;
  let payload;
  try {
    payload = JSON.parse(e.dataTransfer.getData('application/json'));
  } catch (err) {
    return;
  }
  const rect = dom.scrapbookCanvas.getBoundingClientRect();
  const x = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
  const y = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
  const pageIdx = state.currentPageIndex;
  const pageCfg = PAGES_CONFIG[pageIdx];
  if (!pageCfg || state.level < pageCfg.unlockLevel) return;

  if (payload.type === 'new' && payload.stickerId) {
    if ((state.stickerInventory[payload.stickerId] || 0) <= 0) return;
    state.stickerInventory[payload.stickerId] -= 1;
    state.scrapbookPages[pageIdx].push({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      stickerId: payload.stickerId,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10
    });
    saveState();
    renderPages();
  } else if (payload.type === 'move' && payload.placedId) {
    const placed = state.scrapbookPages[pageIdx].find(p => p.id === payload.placedId);
    if (placed) {
      placed.x = Math.round(x * 10) / 10;
      placed.y = Math.round(y * 10) / 10;
      saveState();
      renderPages();
    }
  }
});

dom.scrapbookCanvas.addEventListener('click', e => {
  if (e.target.closest('.placed-sticker-node')) return;
  Array.from(dom.scrapbookCanvas.querySelectorAll('.placed-sticker-node.is-selected')).forEach(el => {
    el.classList.remove('is-selected');
  });
  const selId = selectedInventoryStickerId;
  if (!selId) return;
  const pageIdx = state.currentPageIndex;
  const pageCfg = PAGES_CONFIG[pageIdx];
  if (!pageCfg || state.level < pageCfg.unlockLevel) return;
  if ((state.stickerInventory[selId] || 0) <= 0) {
    clearSelectedInventorySticker();
    renderPages();
    return;
  }
  const rect = dom.scrapbookCanvas.getBoundingClientRect();
  const x = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
  const y = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
  state.stickerInventory[selId] -= 1;
  state.scrapbookPages[pageIdx].push({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    stickerId: selId,
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10
  });
  if ((state.stickerInventory[selId] || 0) <= 0) {
    clearSelectedInventorySticker();
  }
  saveState();
  renderPages();
});

dom.calSubtabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    state.calendarSubtab = btn.dataset.calSubtab;
    saveState();
    renderCalendar();
    triggerAnimation(dom.calendarGrid, 'panel-enter');
  });
});

dom.calViewButtons.forEach(btn => {
  btn.addEventListener('click', () => setCalendarView(btn.dataset.view));
});
dom.calPrevBtn.addEventListener('click', () => stepCalendarRange(-1));
dom.calNextBtn.addEventListener('click', () => stepCalendarRange(1));
dom.vacationPlannerBtn.addEventListener('click', () => {
  toggleVacationPlanner();
});

dom.calChorePlannerBtn.addEventListener('click', openChorePlanner);

dom.calTodayBtn.addEventListener('click', () => {
  state.selectedDate = state.currentDate;
  saveState();
  renderCalendar();
});

dom.dismissLevelBtn.addEventListener('click', () => {
  state.levelUpMessage = null;
  state.endOfDayMessage = null;
  saveState();
  renderHeaderAndChores();
});

dom.windDownBtn.addEventListener('click', openWindDownSplash);
dom.windDownNextBtn.addEventListener('click', showWindDownUnwrapStep);
dom.windDownUnwrapBtn.addEventListener('click', unwrapAllInWindDown);
dom.windDownSkipSummaryBtn.addEventListener('click', closeWindDownAndAdvanceDay);
dom.windDownCloseBtn.addEventListener('click', closeWindDownAndAdvanceDay);
dom.bossVictoryCloseBtn.addEventListener('click', closeBossVictoryModal);

dom.epicPullBtn.addEventListener('click', openEpicPullModal);
dom.epicPullDoneBtn.addEventListener('click', closeEpicPullModal);
dom.challengeBtn.addEventListener('click', completeDailyChallenge);
dom.turboBtn.addEventListener('click', handleTurboButtonClick);
dom.stickAllBtn.addEventListener('click', openMysteryPullModal);
dom.mysteryPullDoneBtn.addEventListener('click', closeMysteryPullModal);

dom.choreMenuBtn.addEventListener('click', e => {
  e.stopPropagation();
  state.menuOpen = !state.menuOpen;
  renderMenu();
});

dom.footerDrawerBtn.addEventListener('click', e => {
  e.stopPropagation();
  setFooterDrawerOpen(!footerDrawerOpen);
  renderFooterDrawer();
});

dom.footerPlannerBtn.addEventListener('click', () => {
  setFooterDrawerOpen(false);
  renderFooterDrawer();
  openChorePlanner();
});

document.addEventListener('click', e => {
  if (state.menuOpen && !dom.choreMenuDropdown.contains(e.target) && e.target !== dom.choreMenuBtn) {
    state.menuOpen = false;
    renderMenu();
  }
  if (footerDrawerOpen && !dom.footerDrawer.contains(e.target) && !dom.footerDrawerBtn.contains(e.target)) {
    setFooterDrawerOpen(false);
    renderFooterDrawer();
  }
});

dom.menuPlannerBtn.addEventListener('click', openChorePlanner);
dom.toggleVacationChoresBtn.addEventListener('click', () => {
  setVacationChoresExpanded(!vacationChoresExpanded);
  renderHeaderAndChores();
});
dom.plannerBackBtn.addEventListener('click', closeChorePlanner);
dom.plannerSaveBtn.addEventListener('click', saveAndBuildChorePlan);

dom.plannerModeGuided.addEventListener('click', () => {
  if (!plannerDraft) return;
  setPlannerMode('guided');
});

dom.plannerModeManual.addEventListener('click', () => {
  if (!plannerDraft) return;
  setPlannerMode('manual');
});

dom.plannerCustomForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!plannerDraft) return;
  const title = dom.plannerCustomTitle.value.trim();
  if (!title) return;
  addCustomPlannerItem(title, dom.plannerCustomIcon.value, dom.plannerCustomEffort.value);
  dom.plannerCustomTitle.value = '';
});



dom.settingsExportBtn.addEventListener('click', exportSaveFile);
dom.settingsImportBtn.addEventListener('click', () => dom.settingsImportInput.click());
dom.settingsImportInput.addEventListener('change', e => {
  const file = e.target.files && e.target.files[0];
  handleImportSaveFile(file);
});

dom.debugLevelBtn.addEventListener('click', () => {
  const needed = Math.max(1, getXpForNextLevel(state.level) - state.xp);
  grantXp(needed);
  saveState();
  render();
});

dom.debugMysteryBtn.addEventListener('click', () => {
  awardSticker(rollRandomSticker(false));
  saveState();
  render();
});

dom.debugTurboBtn.addEventListener('click', () => {
  if (state.turboDoneToday) return;
  const turbo = getTodaysTurboChallenge();
  if (turbo.allDone) return;
  clearTurboTimer();
  setTurboRemainingSeconds(2);
  setTurboEndTimestamp(Date.now() + 2000);
  state.turboEndTimestamp = Date.now() + 2000;
  setTurboStatus('running');
  saveState();
  requestTurboWakeLock();
  renderTurboChallenge();
  startTurboInterval(turbo);
});

dom.debugEpicBtn.addEventListener('click', () => {
  state.epicPulls = (state.epicPulls || 0) + 1;
  saveState();
  render();
});
dom.debugSaverBtn.addEventListener('click', () => {
  state.streakSavers = (state.streakSavers || 0) + 1;
  saveState();
  render();
});
dom.nextDayBtn.addEventListener('click', simulateNextDay);
dom.resetBtn.addEventListener('click', resetApp);
dom.settingsResetBtn.addEventListener('click', resetApp);
const handleDarkModeToggle = () => {
  state.darkMode = !state.darkMode;
  saveState();
  applyTheme();
  renderDarkModeToggle();
  playUiClick();
};
if (dom.settingsDarkToggle) dom.settingsDarkToggle.addEventListener('click', handleDarkModeToggle);
if (dom.themesDarkToggle) dom.themesDarkToggle.addEventListener('click', handleDarkModeToggle);
if (dom.settingsSoundToggle) {
  dom.settingsSoundToggle.addEventListener('click', () => {
    state.soundEnabled = state.soundEnabled === false;
    saveState();
    renderSoundToggle();
    if (state.soundEnabled) playUiClick();
  });
}
if (dom.settingsSoundTestBtn) {
  dom.settingsSoundTestBtn.addEventListener('click', () => {
    playStickerPeel();
  });
}
dom.settingsDebugToggle.addEventListener('click', () => {
  state.showDebugMenu = !state.showDebugMenu;
  saveState();
  renderDebugMenu();
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (syncToRealDate()) {
      render();
      openMorningRecapIfPending();
    }
    if (turboStatus === 'running' && turboEndTimestamp) {
      requestTurboWakeLock();
      setTurboRemainingSeconds(Math.max(0, Math.ceil((turboEndTimestamp - Date.now()) / 1000)));
      renderTurboChallenge();
    }
  }
});


function initStartupSplash() {
  window.__cqSplashHandled = true;
  const splash = dom.startupSplash;
  if (!splash) {
    openMorningRecapIfPending();
    return;
  }

  const parts = [`Lv. ${state.level} · ${getTitleForLevel(state.level)}`];
  if (state.streak > 0) parts.push(`🔥 ${state.streak}-Day Streak`);
  if (dom.startupSplashSubtitle) {
    dom.startupSplashSubtitle.textContent = parts.join('  ·  ');
  }

  if (dom.startupSplashBar) {
    requestAnimationFrame(() => {
      dom.startupSplashBar.style.width = '100%';
    });
  }

  let dismissed = false;
  const dismissSplash = () => {
    if (dismissed) return;
    dismissed = true;
    splash.classList.add('is-leaving');
    setTimeout(() => {
      splash.classList.add('hidden');
      splash.classList.remove('flex');
      splash.style.display = 'none';
      openMorningRecapIfPending();
    }, 280);
  };

  splash.addEventListener('click', dismissSplash);
  setTimeout(dismissSplash, 780);
}

// Sync date after all state variables are initialized, restore any running timer, then render
try {
  hydrateStaticIcons();
  syncToRealDate();
  restoreTurboTimerIfRunning();
  render();
} catch (err) {
  console.error('Startup render error:', err);
} finally {
  initStartupSplash();
}

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (dom.bossVictoryModal && !dom.bossVictoryModal.classList.contains('hidden')) {
    closeBossVictoryModal();
  } else if (dom.epicPullModal && !dom.epicPullModal.classList.contains('hidden')) {
    closeEpicPullModal();
  } else if (dom.mysteryPullModal && !dom.mysteryPullModal.classList.contains('hidden')) {
    closeMysteryPullModal();
  } else if (dom.windDownModal && !dom.windDownModal.classList.contains('hidden')) {
    closeWindDownAndAdvanceDay();
  } else if (state.menuOpen || footerDrawerOpen) {
    state.menuOpen = false;
    setFooterDrawerOpen(false);
    renderMenu();
    renderFooterDrawer();
  }
});

if (dom.startupSplash) {
  dom.startupSplash.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      dom.startupSplash.click();
    }
  });
}
