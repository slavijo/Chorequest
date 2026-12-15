import {
  THEMES,
  STICKERS,
  RANDOM_STICKERS,
  PAGES_CONFIG,
  STREAK_SAVER_LEVELS,
  EPIC_PULL_LEVELS,
  XP_REWARDS,
  getStickerById,
  createStickerVisual,
  createLootVisual,
  getXpForNextLevel,
  getCumulativeXpForLevel,
  getTitleForLevel,
} from '../catalogs.js';
import { dom } from '../dom.js';
import { svgIcon, createIconEl } from './icons.js';
import {
  state,
  setState,
  saveState,
  normalizeLoadedState,
  getRealTodayKey,
  formatReadableDate,
  getChoresForDate,
  getTotalPlacedStickers,
  isVacationToday,
  getRelicBonusXp,
  getWeekRangeForDate,
  awardSticker,
  checkCollector10Achievement,
  grantXp,
  setLastAnimatedKey,
  advanceDayCore,
} from '../state.js';
import {
  turboStatus,
  setTurboStatus,
  setTurboRemainingSeconds,
  clearTurboTimer,
  restoreTurboTimerIfRunning,
} from '../turbo.js';
import { clearSelectedInventorySticker } from './pages.js';
import { render, triggerAnimation } from './render.js';
import { playStickerPeel, playLevelUp } from '../sfx.js';

export function applyTheme() {
  const current = THEMES.find(t => t.id === state.theme);
  if (!current || state.level < current.unlockLevel) {
    state.theme = 'standard';
  }
  document.body.dataset.theme = state.theme;
  document.body.dataset.dark = state.darkMode ? 'true' : 'false';
}

export function renderStats() {
  const totalStickersCollected = Object.values(state.stickerCounts).reduce((sum, n) => sum + n, 0);
  const uniqueDiscovered = STICKERS.filter(st => (state.stickerCounts[st.id] || 0) > 0).length;
  const totalCalendarStickers = getTotalPlacedStickers();
  const totalPagesStickers = state.scrapbookPages.reduce((sum, pg) => sum + pg.length, 0);
  const totalXpEarned = getCumulativeXpForLevel(state.level) + state.xp;

  const statCards = [
    { label: 'Current Level', value: `Lv. ${state.level}`, sub: getTitleForLevel(state.level), iconName: 'star' },
    { label: 'Lifetime XP', value: `${totalXpEarned} XP`, sub: `Day ${state.day}`, iconName: 'sparkle' },
    { label: 'Current Streak', value: `${state.streak}d`, sub: `${state.streakSavers || 0} Streak Savers`, iconName: 'flame' },
    { label: 'Stickers Found', value: `${uniqueDiscovered} / ${STICKERS.length}`, sub: `${totalStickersCollected} total collected`, iconName: 'medal' },
    { label: 'Calendar & Pages', value: `${totalCalendarStickers + totalPagesStickers}`, sub: `${totalCalendarStickers} cal · ${totalPagesStickers} pages`, iconName: 'pages' },
    { label: 'Turbos Beat', value: `${state.turboCompletedCount || 0}`, sub: `${state.completedChoreDates.length} 100% chore days`, iconName: 'bolt' }
  ];

  dom.statsGrid.innerHTML = '';
  statCards.forEach(st => {
    const card = document.createElement('div');
    card.className = 'rounded-2xl border-2 border-[#c9a97c] bg-[#fff5e0] p-3 text-center space-y-1';
    const ic = document.createElement('div');
    ic.className = 'flex justify-center text-[#7a3e0e]';
    ic.appendChild(createIconEl(st.iconName || 'star', 'w-6 h-6'));
    const val = document.createElement('div');
    val.className = 'text-lg font-extrabold font-toon text-[#4a2e16] leading-tight';
    val.textContent = st.value;
    const lbl = document.createElement('div');
    lbl.className = 'text-[11px] font-extrabold text-[#7f5539]';
    lbl.textContent = st.label;
    const sub = document.createElement('div');
    sub.className = 'text-[10px] font-semibold text-[#785233]';
    sub.textContent = st.sub;
    card.appendChild(ic);
    card.appendChild(val);
    card.appendChild(lbl);
    card.appendChild(sub);
    dom.statsGrid.appendChild(card);
  });
}

export function renderDarkModeToggle() {
  const enabled = Boolean(state.darkMode);
  if (dom.settingsDarkToggle) {
    if (enabled) {
      dom.settingsDarkToggle.textContent = 'On';
      dom.settingsDarkToggle.className =
        'toon-btn px-3.5 py-2 rounded-xl bg-[#6a994e] hover:bg-[#588157] text-white text-xs font-extrabold cursor-pointer';
    } else {
      dom.settingsDarkToggle.textContent = 'Off';
      dom.settingsDarkToggle.className =
        'toon-btn px-3.5 py-2 rounded-xl bg-[#f3e5c7] hover:bg-[#e8d2ab] text-[#5c371c] text-xs font-extrabold cursor-pointer';
    }
  }
  if (dom.themesDarkToggle) {
    if (enabled) {
      dom.themesDarkToggle.textContent = '🌙 Dark: On';
      dom.themesDarkToggle.className =
        'toon-btn px-3.5 py-2 rounded-xl bg-[#6a994e] hover:bg-[#588157] text-white text-xs font-extrabold cursor-pointer';
    } else {
      dom.themesDarkToggle.textContent = '☀️ Dark: Off';
      dom.themesDarkToggle.className =
        'toon-btn px-3.5 py-2 rounded-xl bg-[#f3e5c7] hover:bg-[#e8d2ab] text-[#5c371c] text-xs font-extrabold cursor-pointer';
    }
  }
}

export function renderSoundToggle() {
  if (!dom.settingsSoundToggle) return;
  const enabled = state.soundEnabled !== false;
  if (enabled) {
    dom.settingsSoundToggle.textContent = 'On';
    dom.settingsSoundToggle.className =
      'toon-btn px-3.5 py-2 rounded-xl bg-[#6a994e] hover:bg-[#588157] text-white text-xs font-extrabold cursor-pointer';
    if (dom.settingsSoundTestBtn) {
      dom.settingsSoundTestBtn.disabled = false;
      dom.settingsSoundTestBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
  } else {
    dom.settingsSoundToggle.textContent = 'Off';
    dom.settingsSoundToggle.className =
      'toon-btn px-3.5 py-2 rounded-xl bg-[#f3e5c7] hover:bg-[#e8d2ab] text-[#5c371c] text-xs font-extrabold cursor-pointer';
    if (dom.settingsSoundTestBtn) {
      dom.settingsSoundTestBtn.disabled = true;
      dom.settingsSoundTestBtn.classList.add('opacity-50', 'cursor-not-allowed');
    }
  }
}

export function renderDebugMenu() {
  const enabled = Boolean(state.showDebugMenu);
  if (enabled) {
    dom.debugFooter.classList.remove('hidden');
    dom.settingsDebugToggle.textContent = 'On';
    dom.settingsDebugToggle.className =
      'toon-btn px-3.5 py-2 rounded-xl bg-[#6a994e] hover:bg-[#588157] text-white text-xs font-extrabold cursor-pointer';
  } else {
    dom.debugFooter.classList.add('hidden');
    dom.settingsDebugToggle.textContent = 'Off';
    dom.settingsDebugToggle.className =
      'toon-btn px-3.5 py-2 rounded-xl bg-[#f3e5c7] hover:bg-[#e8d2ab] text-[#5c371c] text-xs font-extrabold cursor-pointer';
  }
}

export function renderThemes() {
  dom.themesGrid.innerHTML = '';
  THEMES.forEach(t => {
    const isUnlocked = state.level >= t.unlockLevel;
    const isSelected = state.theme === t.id && isUnlocked;
    const card = document.createElement('button');
    card.type = 'button';
    card.disabled = !isUnlocked;
    card.className = `rounded-2xl border-[2.5px] p-4 text-left flex flex-col justify-between gap-3 transition ${
      !isUnlocked
        ? 'border-dashed border-[#b08968] bg-[#f3e5c7]/65 opacity-65 cursor-not-allowed'
        : isSelected
        ? 'border-[#4a2e16] bg-[#fff5d6] shadow-[0_4px_0_#4a2e16] ring-2 ring-[#6a994e] cursor-pointer'
        : 'border-[#8c5a32] bg-[#fffaf0] hover:bg-[#fff3d6] shadow-[0_3px_0_#8c5a32] cursor-pointer'
    }`;

    const top = document.createElement('div');
    top.className = 'flex items-center justify-between gap-2';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'flex items-center gap-2';
    const em = document.createElement('span');
    em.className = `text-2xl leading-none ${isUnlocked ? '' : 'grayscale opacity-60'}`;
    if (isUnlocked) { em.textContent = t.emoji; } else { em.appendChild(createIconEl('lock', 'w-5 h-5')); }
    const nm = document.createElement('span');
    nm.className = 'text-sm font-extrabold text-[#4a2e16]';
    nm.textContent = t.name;
    titleWrap.appendChild(em);
    titleWrap.appendChild(nm);

    const pill = document.createElement('span');
    pill.className = `text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
      !isUnlocked
        ? 'bg-[#e8d2ab] text-[#6b4226] border-[#b08968]'
        : isSelected
        ? 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]'
        : 'bg-[#f7ecd5] text-[#7f5539] border-[#c9a97c]'
    }`;
    pill.textContent = !isUnlocked ? `Lv. ${t.unlockLevel}` : isSelected ? 'Active' : 'Select';
    top.appendChild(titleWrap);
    top.appendChild(pill);

    const desc = document.createElement('p');
    desc.className = 'text-xs font-semibold text-[#7f5539] leading-snug';
    desc.textContent = isUnlocked ? t.desc : `Unlocks at Level ${t.unlockLevel}`;

    const swatchRow = document.createElement('div');
    swatchRow.className = `flex items-center gap-1.5 ${isUnlocked ? '' : 'opacity-60'}`;
    t.swatches.forEach(hex => {
      const sw = document.createElement('span');
      sw.className = 'w-5 h-5 rounded-full border-2 border-[#4a2e16]';
      sw.style.backgroundColor = hex;
      swatchRow.appendChild(sw);
    });

    card.appendChild(top);
    card.appendChild(desc);
    card.appendChild(swatchRow);
    if (isUnlocked) {
      card.addEventListener('click', () => {
        state.theme = t.id;
        saveState();
        render();
      });
    }
    dom.themesGrid.appendChild(card);
  });
}

export function spawnLevelUpParticles() {
  const symbols = ['✨', '⭐', '🌟', '🎉', '🍂', '💫'];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('span');
    p.className = 'xp-particle';
    p.textContent = symbols[i % symbols.length];
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
    const distance = 45 + Math.random() * 55;
    const tx = Math.round(Math.cos(angle) * distance);
    const ty = Math.round(Math.sin(angle) * distance - 12);
    const rot = Math.round((Math.random() - 0.5) * 160);
    p.style.setProperty('--tx', `${tx}px`);
    p.style.setProperty('--ty', `${ty}px`);
    p.style.setProperty('--rot', `${rot}deg`);
    dom.windDownXpCard.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}

function renderWindDownLevelUpCallout(startLevel, endLevel) {
  const callout = dom.windDownLevelupCallout;
  callout.innerHTML = '';

  const headline = document.createElement('div');
  headline.className = 'text-center text-xs font-extrabold text-[#2d4f27]';
  headline.textContent = `🎊 Level Up! You are now Lv. ${endLevel} — ${getTitleForLevel(endLevel)}!`;
  callout.appendChild(headline);

  const unlocks = [];
  for (let lvl = startLevel + 1; lvl <= endLevel; lvl++) {
    if (getTitleForLevel(lvl) !== getTitleForLevel(lvl - 1)) {
      unlocks.push({ label: `⭐ Title: ${getTitleForLevel(lvl)}`, cls: 'bg-[#ffe89e] text-[#7a3e0e] border-[#d98a1c]' });
    }
    const theme = THEMES.find(t => t.unlockLevel === lvl && t.id !== 'standard');
    if (theme) {
      unlocks.push({ label: `${theme.emoji} Theme: ${theme.name}`, cls: 'bg-[#f0dcff] text-[#5a2282] border-[#9d4edd]' });
    }
    const page = PAGES_CONFIG.find(p => p.unlockLevel === lvl && p.id !== 'blank');
    if (page) {
      unlocks.push({ label: `📖 Page: ${page.name}`, cls: 'bg-[#d8effc] text-[#1d4e7a] border-[#4ea8de]' });
    }
    if (STREAK_SAVER_LEVELS.includes(lvl)) {
      unlocks.push({ label: '🛡️ +1 Streak Saver', cls: 'bg-[#d8effc] text-[#1d4e7a] border-[#4ea8de]' });
    }
    if (EPIC_PULL_LEVELS[lvl]) {
      const cnt = EPIC_PULL_LEVELS[lvl];
      unlocks.push({ label: `🔮 +${cnt} Epic+ Pull${cnt > 1 ? 's' : ''}`, cls: 'bg-[#f0dcff] text-[#5a2282] border-[#9d4edd]' });
    }
    const newStickers = RANDOM_STICKERS.filter(st => st.unlockLevel === lvl);
    if (newStickers.length > 0) {
      const icons = newStickers.map(st => st.emoji).join(' ');
      unlocks.push({ label: `+${newStickers.length} Stickers (${icons})`, cls: 'bg-[#fff5e0] text-[#5c371c] border-[#c9a97c]' });
    }
  }

  if (unlocks.length > 0) {
    const sub = document.createElement('div');
    sub.className = 'text-[10px] font-extrabold uppercase tracking-wider text-[#3c6e31] mt-2 mb-1 text-center';
    sub.textContent = 'Unlocked!';
    callout.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'flex flex-wrap items-center justify-center gap-1.5';
    unlocks.forEach(u => {
      const pill = document.createElement('span');
      pill.className = `text-[11px] font-extrabold px-2 py-0.5 rounded-full border ${u.cls}`;
      pill.textContent = u.label;
      wrap.appendChild(pill);
    });
    callout.appendChild(wrap);
  }
}

function presentSummarySplash({
  icon,
  title,
  subtitle,
  rows,
  totalGained,
  startLevel,
  startXp,
  endLevel,
  endXp,
  leveledUp,
  doneLabel
}) {
  if (icon === '🌙') { dom.windDownIcon.innerHTML = svgIcon('moon', 'w-8 h-8', 'text-[#5e548e]'); } else if (icon === '☀️') { dom.windDownIcon.innerHTML = svgIcon('sparkle', 'w-8 h-8', 'text-[#d98a1c]'); } else { dom.windDownIcon.textContent = icon; }
  dom.windDownTitle.textContent = title;
  dom.windDownDaySubtitle.textContent = subtitle;
  dom.windDownCloseBtn.textContent = doneLabel;

  dom.windDownBreakdown.innerHTML = '';
  rows.forEach(([label, val]) => {
    const row = document.createElement('div');
    row.className = 'flex items-center justify-between';
    const lSpan = document.createElement('span');
    lSpan.textContent = label;
    const vSpan = document.createElement('span');
    vSpan.textContent = val;
    vSpan.className = val === '0 XP' ? 'text-[#785233]' : 'text-[#3c6e31]';
    row.appendChild(lSpan);
    row.appendChild(vSpan);
    dom.windDownBreakdown.appendChild(row);
  });

  const totalRow = document.createElement('div');
  totalRow.className = 'flex items-center justify-between pt-2 border-t-2 border-[#c9a97c] text-sm font-extrabold text-[#4a2e16]';
  const tLabel = document.createElement('span');
  tLabel.textContent = 'Total XP Gained';
  const tVal = document.createElement('span');
  tVal.textContent = `+${totalGained} XP`;
  tVal.className = 'text-[#3c6e31]';
  totalRow.appendChild(tLabel);
  totalRow.appendChild(tVal);
  dom.windDownBreakdown.appendChild(totalRow);

  const startNeeded = getXpForNextLevel(startLevel);
  const startPct = Math.min(100, Math.round((startXp / startNeeded) * 100));
  dom.windDownLevelLabel.textContent = `Lv. ${startLevel} · ${getTitleForLevel(startLevel)}`;
  dom.windDownXpText.textContent = `${startXp} / ${startNeeded} XP`;
  dom.windDownXpBar.style.transition = 'none';
  dom.windDownXpBar.style.width = `${startPct}%`;
  dom.windDownLevelupCallout.classList.add('hidden');
  dom.windDownLevelLabel.classList.remove('animate-level-pop');

  const pendingCount = state.pendingStickers.length;
  const finalBtnLabel =
    pendingCount > 0
      ? `🎁 Unwrap Stickers (${pendingCount}) →`
      : doneLabel;
  dom.windDownNextBtn.textContent = '✨ Tallying XP...';
  dom.windDownNextBtn.disabled = true;
  dom.windDownSkipSummaryBtn.classList.add('hidden');

  dom.windDownStepSummary.classList.remove('hidden');
  dom.windDownStepUnwrap.classList.add('hidden');
  dom.windDownModal.classList.remove('hidden');
  triggerAnimation(dom.windDownModal, 'modal-backdrop-in');

  setTimeout(() => {
    dom.windDownXpBar.style.transition = 'width 650ms cubic-bezier(0.22, 1, 0.36, 1)';
    if (leveledUp) {
      dom.windDownXpBar.style.width = '100%';
      dom.windDownXpText.textContent = `${startNeeded} / ${startNeeded} XP`;

      setTimeout(() => {
        playLevelUp();
        spawnLevelUpParticles();
        dom.windDownLevelLabel.textContent = `Lv. ${endLevel} · ${getTitleForLevel(endLevel)}`;
        dom.windDownLevelLabel.classList.add('animate-level-pop');
        renderWindDownLevelUpCallout(startLevel, endLevel);
        dom.windDownLevelupCallout.classList.remove('hidden');

        const endNeeded = getXpForNextLevel(endLevel);
        const endPct = Math.min(100, Math.round((endXp / endNeeded) * 100));
        dom.windDownXpBar.style.transition = 'none';
        dom.windDownXpBar.style.width = '0%';
        void dom.windDownXpBar.offsetWidth;
        dom.windDownXpBar.style.transition = 'width 550ms cubic-bezier(0.22, 1, 0.36, 1)';
        dom.windDownXpBar.style.width = `${endPct}%`;
        dom.windDownXpText.textContent = `${endXp} / ${endNeeded} XP`;

        setTimeout(() => {
          dom.windDownNextBtn.textContent = finalBtnLabel;
          dom.windDownNextBtn.disabled = false;
          if (pendingCount > 0) dom.windDownSkipSummaryBtn.classList.remove('hidden');
        }, 450);
      }, 680);
    } else {
      const endNeeded = getXpForNextLevel(endLevel);
      const endPct = Math.min(100, Math.round((endXp / endNeeded) * 100));
      dom.windDownXpBar.style.width = `${endPct}%`;
      dom.windDownXpText.textContent = `${endXp} / ${endNeeded} XP`;

      setTimeout(() => {
        dom.windDownNextBtn.textContent = finalBtnLabel;
        dom.windDownNextBtn.disabled = false;
        if (pendingCount > 0) dom.windDownSkipSummaryBtn.classList.remove('hidden');
      }, 680);
    }
  }, 450);
}

export function openMorningRecapIfPending() {
  const recap = state.pendingMorningRecap;
  if (!recap) return false;
  state.pendingMorningRecap = null;
  saveState();

  presentSummarySplash({
    icon: '☀️',
    title: "Yesterday's Recap",
    subtitle: `${formatReadableDate(recap.date)} (Day ${recap.day})`,
    rows: [
      [`Chores Completed (${recap.doneCount}/${recap.totalChores})`, `+${recap.choreXp} XP`],
      ['All-Chores Bonus', recap.allBonusXp > 0 ? `+${recap.allBonusXp} XP` : '0 XP'],
      ['Daily Challenge', recap.dcXp > 0 ? `+${recap.dcXp} XP` : '0 XP'],
      ['Turbo Challenge', recap.tcXp > 0 ? `+${recap.tcXp} XP` : '0 XP'],
      ['🌙 Wind Down Bonus', '0 XP']
    ],
    totalGained: recap.totalGained,
    startLevel: recap.startLevel,
    startXp: recap.startXp,
    endLevel: recap.endLevel,
    endXp: recap.endXp,
    leveledUp: recap.leveledUp,
    doneLabel: "Let's Conquer Today!"
  });
  return true;
}

export function openWindDownSplash() {
  if (state.windDownDoneToday) return;
  clearTurboTimer();
  if (turboStatus === 'running') {
    setTurboStatus('idle');
  }

  const startLevel = state.level;
  const startXp = state.xp;

  const todayChores = getChoresForDate(state.currentDate);
  const doneCount = todayChores.filter(c => c.done).length;
  const totalChores = todayChores.length;
  const allDone = totalChores > 0 && doneCount === totalChores;

  const choreXp = todayChores
    .filter(c => c.done)
    .reduce((sum, c) => sum + (typeof c.xpValue === 'number' ? c.xpValue : XP_REWARDS.chore), 0);
  const allBonusXp = allDone ? XP_REWARDS.allChoresBonus + getRelicBonusXp('allChoresBonus') : 0;
  const vac = isVacationToday();
  const dcXp = state.challengeDoneToday ? (vac ? XP_REWARDS.vacationDailyChallenge : XP_REWARDS.dailyChallenge) + getRelicBonusXp('dailyChallenge') : 0;
  const tcXp = state.turboDoneToday ? (vac ? XP_REWARDS.vacationMeditation : XP_REWARDS.turboChallenge) + getRelicBonusXp('turboChallenge') : 0;
  const wdXp = XP_REWARDS.windDownBonus + getRelicBonusXp('windDownBonus');
  const totalGained = choreXp + allBonusXp + dcXp + tcXp + wdXp;

  state.windDownStreak += 1;
  if (state.windDownStreak === 3) {
    awardSticker(getStickerById('wd_3streak'));
  }
  if (!state.windDownDays.includes(state.currentDate)) {
    state.windDownDays.push(state.currentDate);
  }
  const { weekRow: wdWeekRow, days: wdWeekDays } = getWeekRangeForDate(state.currentDate);
  if (
    wdWeekDays.every(d => d !== null && state.windDownDays.includes(d)) &&
    !state.wdWeekAwarded.includes(wdWeekRow)
  ) {
    state.wdWeekAwarded.push(wdWeekRow);
    awardSticker(getStickerById('wd_7week'));
  }

  state.windDownDoneToday = true;
  const leveledUp = grantXp(totalGained);
  const endLevel = state.level;
  const endXp = state.xp;
  saveState();
  render();

  presentSummarySplash({
    icon: '🌙',
    title: 'End of Day Summary',
    subtitle: `${formatReadableDate(state.currentDate)} (Day ${state.day})`,
    rows: [
      [`Chores Completed (${doneCount}/${totalChores})`, `+${choreXp} XP`],
      ['All-Chores Bonus', allBonusXp > 0 ? `+${allBonusXp} XP` : '0 XP'],
      ['Daily Challenge', dcXp > 0 ? `+${dcXp} XP` : '0 XP'],
      ['Turbo Challenge', tcXp > 0 ? `+${tcXp} XP` : '0 XP'],
      ['🌙 Wind Down Bonus', `+${wdXp} XP`]
    ],
    totalGained,
    startLevel,
    startXp,
    endLevel,
    endXp,
    leveledUp,
    doneLabel: 'Good Job and Good Night!'
  });
}

let windDownPendingCards = [];

function peelPendingStickerCard(item, card, shouldPersist = true) {
  if (!card || card.dataset.peeled === 'true') return;
  card.dataset.peeled = 'true';

  const idx = state.pendingStickers.indexOf(item);
  if (idx !== -1) {
    state.pendingStickers.splice(idx, 1);
  }

  const targetDay = item.day || state.currentDate;
  state.stickerCounts[item.stickerId] = (state.stickerCounts[item.stickerId] || 0) + 1;
  state.stickerInventory[item.stickerId] = (state.stickerInventory[item.stickerId] || 0) + 1;
  checkCollector10Achievement();
  if (!state.calendarStickers[targetDay]) {
    state.calendarStickers[targetDay] = [];
  }
  state.calendarStickers[targetDay].push(item.stickerId);

  const sticker = getStickerById(item.stickerId);
  if (sticker) {
    card.className = `rounded-2xl border-2 p-3 flex flex-col items-center justify-center text-center min-h-[96px] animate-sticker-stamp ${sticker.cardClass}`;
    card.disabled = true;
    card.innerHTML = '';

    const em = createStickerVisual(sticker, 'w-12 h-12', 'text-3xl', 'mb-1');
    const nm = document.createElement('div');
    nm.className = 'text-xs font-extrabold text-[#4a2e16] leading-tight';
    nm.textContent = sticker.name;
    const rb = document.createElement('span');
    rb.className = `mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${sticker.badgeClass}`;
    rb.textContent = sticker.rarity;

    card.appendChild(em);
    card.appendChild(nm);
    card.appendChild(rb);
  }

  if (shouldPersist) {
    playStickerPeel();
    saveState();
    render();
    if (state.pendingStickers.length === 0) {
      dom.windDownUnwrapBtn.classList.add('hidden');
      dom.windDownCloseBtn.classList.remove('hidden');
    } else {
      dom.windDownUnwrapBtn.textContent = `✨ Unwrap and stick all! (${state.pendingStickers.length})`;
    }
  }
}

export function showWindDownUnwrapStep() {
  const pending = state.pendingStickers;
  if (pending.length === 0) {
    closeWindDownAndAdvanceDay();
    return;
  }

  dom.windDownStepSummary.classList.add('hidden');
  dom.windDownStepUnwrap.classList.remove('hidden');
  dom.windDownUnwrapBtn.classList.remove('hidden');
  dom.windDownUnwrapBtn.disabled = false;
  dom.windDownUnwrapBtn.textContent = '✨ Unwrap and stick all!';
  dom.windDownCloseBtn.classList.add('hidden');

  dom.windDownStickerGrid.innerHTML = '';
  windDownPendingCards = [];

  pending.forEach(item => {
    const card = document.createElement('button');
    card.type = 'button';
    card.dataset.peeled = 'false';
    card.className =
      'rounded-2xl border-2 border-dashed border-[#8c5a32] bg-[#fff5e0] hover:bg-[#ffebc2] active:scale-95 transition p-3 flex flex-col items-center justify-center text-center min-h-[96px] cursor-pointer';
    const gift = document.createElement('div');
    gift.className = 'text-3xl mb-1';
    gift.appendChild(createLootVisual('mystery', 'w-12 h-12', 'text-3xl'));
    const label = document.createElement('div');
    label.className = 'text-xs font-extrabold text-[#7f5539]';
    label.textContent = 'Mystery Sticker';
    const hint = document.createElement('div');
    hint.className = 'text-[10px] font-bold text-[#785233] mt-0.5';
    hint.textContent = 'Tap to peel';
    card.appendChild(gift);
    card.appendChild(label);
    card.appendChild(hint);

    card.addEventListener('click', () => {
      peelPendingStickerCard(item, card, true);
    });

    windDownPendingCards.push({ item, card });
    dom.windDownStickerGrid.appendChild(card);
  });
}

export function unwrapAllInWindDown() {
  if (state.pendingStickers.length === 0) return;
  dom.windDownUnwrapBtn.disabled = true;

  windDownPendingCards.forEach(({ item, card }) => {
    if (card.dataset.peeled !== 'true') {
      peelPendingStickerCard(item, card, false);
    }
  });

  playStickerPeel();
  state.pendingStickers = [];
  saveState();
  render();
  dom.windDownUnwrapBtn.classList.add('hidden');
  dom.windDownCloseBtn.classList.remove('hidden');
}

export function closeWindDownAndAdvanceDay() {
  dom.windDownModal.classList.add('hidden');
  saveState();
  render();
}

export function simulateNextDay() {
  advanceDayCore(!state.windDownDoneToday);
  render();
  openMorningRecapIfPending();
}

export function showSettingsSaveStatus(message, isError = false) {
  dom.settingsSaveStatus.textContent = message;
  dom.settingsSaveStatus.className = `text-xs font-extrabold ${
    isError ? 'text-[#8c2f1b]' : 'text-[#2d4f27]'
  }`;
  dom.settingsSaveStatus.classList.remove('hidden');
}

export function exportSaveFile() {
  const payload = {
    app: 'Chore Quest',
    version: '1.0.1',
    exportedAt: new Date().toISOString(),
    state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `chore-quest-save-${state.currentDate || getRealTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showSettingsSaveStatus('Save exported!');
}

export function handleImportSaveFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || ''));
      const candidate = parsed && typeof parsed === 'object' && parsed.state && typeof parsed.state === 'object'
        ? parsed.state
        : parsed;
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
        showSettingsSaveStatus('Invalid save file — expected a Chore Quest JSON object.', true);
        return;
      }
      const hasExpectedKeys =
        'level' in candidate || 'chores' in candidate || 'calendarStickers' in candidate || 'day' in candidate;
      if (!hasExpectedKeys) {
        showSettingsSaveStatus('Invalid save file — missing Chore Quest save fields.', true);
        return;
      }
      clearTurboTimer();
      setTurboStatus('idle');
      setTurboRemainingSeconds(0);
      setLastAnimatedKey(null);
      clearSelectedInventorySticker();
      setState(normalizeLoadedState(candidate));
      saveState();
      restoreTurboTimerIfRunning();
      render();
      showSettingsSaveStatus(`Save imported! (Lv. ${state.level} · Day ${state.day})`);
    } catch (err) {
      showSettingsSaveStatus('Could not read save file — invalid JSON.', true);
    } finally {
      dom.settingsImportInput.value = '';
    }
  };
  reader.readAsText(file);
}
