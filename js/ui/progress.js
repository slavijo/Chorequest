import { STICKERS, RANDOM_STICKERS, THEMES, PAGES_CONFIG, STREAK_SAVER_LEVELS, EPIC_PULL_LEVELS, getStickerById, createStickerVisual, createLootVisual, getCumulativeXpForLevel, getTitleForLevel } from '../catalogs.js';
import { dom } from '../dom.js';
import { svgIcon, createIconEl } from './icons.js';
import {
  state,
  saveState,
  setLastAnimatedKey,
  rollOneEpicPlusSticker,
  checkCollector10Achievement,
} from '../state.js';
import { render, triggerAnimation } from './render.js';
import { playStickerPeel } from '../sfx.js';

export function openEpicPullModal() {
  const count = state.epicPulls || 0;
  if (count <= 0) return;

  dom.epicModalSubtitle.textContent = `Tap each card to reveal (${count} pull${count === 1 ? '' : 's'} available)`;
  dom.epicPullCardsGrid.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className =
      'rounded-2xl border-2 border-dashed border-[#7b2cbf] bg-[#f7ecff] hover:bg-[#efe0ff] p-3 flex flex-col items-center justify-center text-center min-h-[104px] transition cursor-pointer shadow-[0_3px_0_#9d4edd] active:translate-y-[1px]';

    const icon = document.createElement('div');
    icon.className = 'text-3xl mb-1';
    icon.appendChild(createLootVisual('epic', 'w-12 h-12', 'text-3xl'));

    const lbl = document.createElement('div');
    lbl.className = 'text-xs font-extrabold text-[#5a2282]';
    lbl.textContent = 'Tap to Reveal';

    card.appendChild(icon);
    card.appendChild(lbl);

    let revealed = false;
    card.addEventListener('click', () => {
      if (revealed || (state.epicPulls || 0) <= 0) return;
      const picked = rollOneEpicPlusSticker();
      if (!picked) return;

      revealed = true;
      playStickerPeel();
      state.epicPulls -= 1;
      state.stickerCounts[picked.id] = (state.stickerCounts[picked.id] || 0) + 1;
      state.stickerInventory[picked.id] = (state.stickerInventory[picked.id] || 0) + 1;
      checkCollector10Achievement();
      if (!state.calendarStickers[state.currentDate]) {
        state.calendarStickers[state.currentDate] = [];
      }
      state.calendarStickers[state.currentDate].push(picked.id);
      setLastAnimatedKey(`${state.currentDate}-${state.calendarStickers[state.currentDate].length - 1}`);

      card.disabled = true;
      card.className = `rounded-2xl border-2 p-3 flex flex-col items-center justify-center text-center min-h-[104px] animate-sticker-stamp ${picked.cardClass}`;
      card.innerHTML = '';

      const em = createStickerVisual(picked, 'w-12 h-12', 'text-3xl', 'mb-1');
      const nm = document.createElement('div');
      nm.className = 'text-xs font-extrabold text-[#4a2e16] leading-tight';
      nm.textContent = picked.name;
      const rb = document.createElement('span');
      rb.className = `mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${picked.badgeClass}`;
      rb.textContent = picked.rarity;

      card.appendChild(em);
      card.appendChild(nm);
      card.appendChild(rb);

      const left = state.epicPulls || 0;
      dom.epicModalSubtitle.textContent =
        left > 0
          ? `Tap another card or hit Done (${left} left)`
          : 'All Epic+ Pulls revealed! Hit Done to continue.';

      saveState();
      render();
    });

    dom.epicPullCardsGrid.appendChild(card);
  }

  dom.epicPullModal.classList.remove('hidden');
  triggerAnimation(dom.epicPullModal, 'modal-backdrop-in');
}

export function closeEpicPullModal() {
  dom.epicPullModal.classList.add('hidden');
  render();
}

export function renderStickerRecord() {
  const pendingCount = state.pendingStickers.length;
  const pullsLeft = state.epicPulls || 0;

  if (pendingCount > 0 || pullsLeft > 0) {
    dom.pendingStickersBanner.classList.remove('hidden');
    const parts = [];
    if (pendingCount > 0) {
      parts.push(`Mystery: ${state.pendingStickers.map(() => '🎁').join(' ')}`);
    }
    if (pullsLeft > 0) {
      parts.push(`Epic+ Pulls ready: ${pullsLeft}`);
    }
    dom.pendingStickersPreview.textContent = parts.join('  ·  ');
  } else {
    dom.pendingStickersBanner.classList.add('hidden');
  }

  dom.stickAllBtn.textContent = `${pendingCount} new Sticker${pendingCount === 1 ? '' : 's'}!`;
  dom.stickAllBtn.disabled = pendingCount === 0;
  dom.stickAllBtn.className =
    pendingCount > 0
      ? 'toon-btn bg-[#ffd166] hover:bg-[#ffc43d] text-[#4a2e16] font-extrabold text-xs sm:text-sm px-4 py-2 rounded-xl cursor-pointer shrink-0'
      : 'px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 border-[#c9a97c] bg-[#f3e5c7] text-[#785233] opacity-65 cursor-default shrink-0';

  dom.epicPullBtn.innerHTML = `${svgIcon('crystal', 'w-3.5 h-3.5', 'mr-1')}Epic+ Pull (${pullsLeft})`;
  dom.epicPullBtn.disabled = pullsLeft === 0;
  dom.epicPullBtn.className =
    pullsLeft > 0
      ? 'toon-btn ml-auto bg-[#7b2cbf] hover:bg-[#641fa3] text-white font-extrabold text-xs sm:text-sm px-4 py-2 rounded-xl cursor-pointer shrink-0'
      : 'ml-auto px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 border-[#c7a4e0] bg-[#efe0ff] text-[#8d6aa8] opacity-65 cursor-default shrink-0';

  dom.stickerColHeaders.innerHTML = '';
  for (let lvl = 1; lvl <= 20; lvl++) {
    const isUnlockedLvl = lvl <= state.level;
    const pill = document.createElement('div');
    pill.className = `text-center text-[11px] font-extrabold py-1 px-2 rounded-full border-2 ${
      isUnlockedLvl
        ? 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]'
        : 'bg-[#f3e5c7] text-[#8c6d4e] border-[#d8be92]'
    }`;
    pill.textContent = `Level ${lvl}`;
    dom.stickerColHeaders.appendChild(pill);
  }

  const streaksPill = document.createElement('div');
  streaksPill.className =
    'col-span-3 text-center text-[11px] font-extrabold py-1 px-3 rounded-full border-2 bg-[#ffe89e] text-[#7a3e0e] border-[#8c5a32]';
  streaksPill.innerHTML = `${svgIcon('flame', 'w-3.5 h-3.5', 'mr-1')}Streaks`;
  dom.stickerColHeaders.appendChild(streaksPill);

  const achievementsPill = document.createElement('div');
  achievementsPill.className =
    'col-span-2 text-center text-[11px] font-extrabold py-1 px-3 rounded-full border-2 bg-[#f0dcff] text-[#5a2282] border-[#7b2cbf]';
  achievementsPill.innerHTML = `${svgIcon('medal', 'w-3.5 h-3.5', 'mr-1')}Achievements`;
  dom.stickerColHeaders.appendChild(achievementsPill);

  dom.stickerRecord.innerHTML = '';
  let discovered = 0;

  STICKERS.forEach(sticker => {
    const count = state.stickerCounts[sticker.id] || 0;
    const isCollected = count > 0;
    const isLevelLocked = typeof sticker.unlockLevel === 'number' && sticker.unlockLevel > state.level;
    if (isCollected) discovered += 1;

    const card = document.createElement('div');
    card.className = `rounded-xl border-2 p-1.5 flex flex-col items-center justify-between text-center transition h-[82px] ${
      isCollected
        ? sticker.cardClass
        : isLevelLocked
        ? 'border-dashed border-[#d8be92] bg-[#f3e5c7]/60 opacity-55'
        : 'border-dashed border-[#c7a477] bg-[#f7ecd5]/75 opacity-75'
    }`;

    let emoji;
    if (isLevelLocked) {
      emoji = document.createElement('div');
      emoji.className = 'text-xl leading-none grayscale opacity-50';
      emoji.appendChild(createIconEl('lock', 'w-5 h-5'));
    } else {
      emoji = createStickerVisual(
        sticker,
        'w-9 h-9',
        'text-xl',
        isCollected ? '' : 'grayscale opacity-50'
      );
    }

    const name = document.createElement('div');
    name.className = 'text-[10px] font-extrabold text-[#4a2e16] leading-tight truncate w-full';
    name.title = sticker.name;
    name.textContent = sticker.name;

    const metaRow = document.createElement('div');
    metaRow.className = 'flex items-center justify-center gap-1 w-full max-w-full overflow-hidden';

    const badge = document.createElement('span');
    badge.className = `text-[9px] font-bold px-1.5 py-0 rounded-full border leading-tight truncate ${sticker.badgeClass}`;
    badge.textContent = sticker.rarity;

    const countEl = document.createElement('span');
    countEl.className = 'text-[9px] font-bold text-[#7f5539] leading-none shrink-0';
    countEl.textContent = isCollected
      ? `×${count}`
      : isLevelLocked
      ? `Lv.${sticker.unlockLevel}`
      : '×0';

    metaRow.appendChild(badge);
    metaRow.appendChild(countEl);

    card.appendChild(emoji);
    card.appendChild(name);
    card.appendChild(metaRow);
    dom.stickerRecord.appendChild(card);
  });

  dom.recordUnlockedText.textContent = `${discovered} / ${STICKERS.length} discovered`;
}

export function renderProgressSubtabs() {
  dom.progressSubtabButtons.forEach(btn => {
    const isActive = btn.dataset.subtab === state.progressSubtab;
    if (isActive) {
      btn.style.backgroundColor = 'var(--card-bg)';
      btn.style.borderColor = 'var(--ink)';
      btn.style.color = 'var(--ink)';
      btn.className =
        'progress-subtab-btn relative z-10 -mb-[3px] py-2.5 px-3 rounded-t-2xl text-xs sm:text-sm font-extrabold transition cursor-pointer border-[3px] border-b-0 shadow-[2px_-1px_0_rgba(0,0,0,0.06)]';
    } else {
      btn.style.backgroundColor = 'var(--nav-bg)';
      btn.style.borderColor = 'var(--ink)';
      btn.style.color = 'var(--ink-muted)';
      btn.className =
        'progress-subtab-btn relative z-0 mt-1.5 py-2 px-3 rounded-t-2xl text-xs font-bold transition cursor-pointer border-[2.5px] border-b-0 opacity-85 hover:opacity-100';
    }
  });

  if (state.progressSubtab === 'levels') {
    dom.progressPanelRecord.classList.add('hidden');
    dom.progressPanelLevels.classList.remove('hidden');
    triggerAnimation(dom.progressPanelLevels, 'panel-enter');
  } else {
    dom.progressPanelLevels.classList.add('hidden');
    dom.progressPanelRecord.classList.remove('hidden');
    triggerAnimation(dom.progressPanelRecord, 'panel-enter');
  }
}

export function renderLevelProgress() {
  dom.levelProgressSummary.textContent = `Lv. ${Math.min(20, state.level)} / 20`;
  dom.levelProgressTrack.innerHTML = '';

  for (let lvl = 1; lvl <= 20; lvl++) {
    const isUnlocked = state.level >= lvl;
    const isCurrent = state.level === lvl;
    const levelStickers = RANDOM_STICKERS.filter(st => st.unlockLevel === lvl);
    const levelTheme = THEMES.find(t => t.unlockLevel === lvl && t.id !== 'standard');
    const levelPage = PAGES_CONFIG.find(p => p.unlockLevel === lvl && p.id !== 'blank');

    const card = document.createElement('div');
    card.className = `w-[204px] shrink-0 rounded-2xl border-[2.5px] p-3.5 flex flex-col justify-between gap-2.5 transition ${
      isCurrent
        ? 'border-[#3c5e2b] bg-[#eef9e8] shadow-[0_4px_0_#588157] ring-2 ring-[#6a994e]'
        : isUnlocked
        ? 'border-[#8c5a32] bg-[#fffaf0] shadow-[0_3px_0_#c7a477]'
        : 'border-dashed border-[#c7a477] bg-[#f3e5c7]/65 opacity-75'
    }`;

    // Top row: Level + status pill
    const top = document.createElement('div');
    top.className = 'flex items-center justify-between gap-1.5';
    const lvlLabel = document.createElement('span');
    lvlLabel.className = 'text-base font-extrabold font-toon text-[#4a2e16]';
    lvlLabel.textContent = `Level ${lvl}`;

    const statusPill = document.createElement('span');
    statusPill.className = `text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
      isCurrent
        ? 'bg-[#6a994e] text-white border-[#3c5e2b]'
        : isUnlocked
        ? 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]'
        : 'bg-[#e8d2ab] text-[#6b4226] border-[#b08968]'
    }`;
    statusPill.innerHTML = isCurrent ? 'Current' : isUnlocked ? 'Unlocked ✓' : `${svgIcon('lock', 'w-3 h-3', 'mr-0.5')}Locked`;
    top.appendChild(lvlLabel);
    top.appendChild(statusPill);

    // Title & XP requirement
    const meta = document.createElement('div');
    meta.className = 'space-y-0.5';
    const rank = document.createElement('div');
    rank.className = 'text-xs font-extrabold text-[#7a3e0e]';
    rank.innerHTML = `${svgIcon('star', 'w-3.5 h-3.5', 'mr-1')}${getTitleForLevel(lvl)}`;
    const xpReq = document.createElement('div');
    xpReq.className = 'text-[11px] font-bold text-[#7f5539]';
    xpReq.textContent = lvl === 1 ? 'Starting Rank (0 XP)' : `Total XP: ${getCumulativeXpForLevel(lvl)} XP`;
    meta.appendChild(rank);
    meta.appendChild(xpReq);

    // Unlocks section: Theme & Page first, then 5 Stickers (3 & 2 centered) at bottom
    const unlocks = document.createElement('div');
    unlocks.className = 'space-y-1.5 pt-1';

    if (levelTheme) {
      const thRow = document.createElement('div');
      thRow.className = 'text-[11px] font-extrabold text-[#5a2282] bg-[#f0dcff] border border-[#9d4edd] rounded-xl px-2 py-1';
      thRow.textContent = `${levelTheme.emoji} Theme: ${levelTheme.name}`;
      unlocks.appendChild(thRow);
    }

    if (levelPage) {
      const pgRow = document.createElement('div');
      pgRow.className = 'text-[11px] font-extrabold text-[#1d4e7a] bg-[#d8effc] border border-[#4ea8de] rounded-xl px-2 py-1';
      pgRow.innerHTML = `${svgIcon('pages', 'w-3.5 h-3.5', 'mr-1')}Page: ${levelPage.name}`;
      unlocks.appendChild(pgRow);
    }

    if (STREAK_SAVER_LEVELS.includes(lvl)) {
      const ssRow = document.createElement('div');
      ssRow.className = 'text-[11px] font-extrabold text-[#1d4e7a] bg-[#d8effc] border border-[#4ea8de] rounded-xl px-2 py-1';
      ssRow.innerHTML = `${svgIcon('shield', 'w-3.5 h-3.5', 'mr-1')}+1 Streak Saver`;
      unlocks.appendChild(ssRow);
    }

    if (EPIC_PULL_LEVELS[lvl]) {
      const epCount = EPIC_PULL_LEVELS[lvl];
      const epRow = document.createElement('div');
      epRow.className = 'text-[11px] font-extrabold text-[#5a2282] bg-[#f0dcff] border border-[#9d4edd] rounded-xl px-2 py-1';
      epRow.innerHTML = `${svgIcon('crystal', 'w-3.5 h-3.5', 'mr-1')}+${epCount} Epic+ Pull${epCount > 1 ? 's' : ''}`;
      unlocks.appendChild(epRow);
    }

    const stickerBox = document.createElement('div');
    stickerBox.className = 'bg-[#f7ecd5] border border-[#d8be92] rounded-xl px-2 py-2 space-y-1 text-center';

    const stTag = document.createElement('div');
    stTag.className = 'text-[10px] font-extrabold uppercase tracking-wider text-[#7f5539]';
    stTag.textContent = '+5 Stickers';

    const makeRoadmapSlot = st => {
      if (!isUnlocked) {
        const sp = document.createElement('span');
        sp.appendChild(createIconEl('lock', 'w-4 h-4', 'opacity-65'));
        return sp;
      }
      return createStickerVisual(st, 'w-5 h-5', 'text-base');
    };
    const rowTop = document.createElement('div');
    rowTop.className = 'flex items-center justify-center gap-2 text-base leading-none';
    levelStickers.slice(0, 3).forEach(st => rowTop.appendChild(makeRoadmapSlot(st)));

    const rowBot = document.createElement('div');
    rowBot.className = 'flex items-center justify-center gap-2 text-base leading-none';
    levelStickers.slice(3, 5).forEach(st => rowBot.appendChild(makeRoadmapSlot(st)));

    stickerBox.appendChild(stTag);
    stickerBox.appendChild(rowTop);
    stickerBox.appendChild(rowBot);
    unlocks.appendChild(stickerBox);

    const headerGroup = document.createElement('div');
    headerGroup.className = 'space-y-1';
    headerGroup.appendChild(top);
    headerGroup.appendChild(meta);

    card.appendChild(headerGroup);
    card.appendChild(unlocks);
    dom.levelProgressTrack.appendChild(card);
  }
}

export function openMysteryPullModal() {
  const queue = [...state.pendingStickers];
  if (queue.length === 0) return;

  dom.mysteryModalSubtitle.textContent = `Tap each gift to reveal (${queue.length} sticker${queue.length === 1 ? '' : 's'} waiting)`;
  dom.mysteryPullCardsGrid.innerHTML = '';

  queue.forEach(item => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className =
      'rounded-2xl border-2 border-dashed border-[#8c5a32] bg-[#fff5e0] hover:bg-[#ffebbd] p-3 flex flex-col items-center justify-center text-center min-h-[104px] transition cursor-pointer shadow-[0_3px_0_#c7a477] active:translate-y-[1px]';

    const icon = document.createElement('div');
    icon.className = 'text-3xl mb-1';
    icon.appendChild(createLootVisual('mystery', 'w-12 h-12', 'text-3xl'));

    const lbl = document.createElement('div');
    lbl.className = 'text-xs font-extrabold text-[#7f5539]';
    lbl.textContent = 'Tap to Reveal';

    card.appendChild(icon);
    card.appendChild(lbl);

    let revealed = false;
    card.addEventListener('click', () => {
      if (revealed) return;
      const idxInPending = state.pendingStickers.findIndex(
        p => p.stickerId === item.stickerId && p.day === item.day
      );
      if (idxInPending === -1) return;

      revealed = true;
      playStickerPeel();
      state.pendingStickers.splice(idxInPending, 1);
      const targetDay = item.day || state.currentDate;

      state.stickerCounts[item.stickerId] = (state.stickerCounts[item.stickerId] || 0) + 1;
      state.stickerInventory[item.stickerId] = (state.stickerInventory[item.stickerId] || 0) + 1;
      checkCollector10Achievement();

      if (!state.calendarStickers[targetDay]) {
        state.calendarStickers[targetDay] = [];
      }
      state.calendarStickers[targetDay].push(item.stickerId);
      setLastAnimatedKey(`${targetDay}-${state.calendarStickers[targetDay].length - 1}`);

      const sticker = getStickerById(item.stickerId);
      if (sticker) {
        card.disabled = true;
        card.className = `rounded-2xl border-2 p-3 flex flex-col items-center justify-center text-center min-h-[104px] animate-sticker-stamp ${sticker.cardClass}`;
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

      const left = state.pendingStickers.length;
      dom.mysteryModalSubtitle.textContent =
        left > 0
          ? `Tap another gift or hit Done (${left} left)`
          : 'All stickers revealed! Hit Done to continue.';

      saveState();
      render();
    });

    dom.mysteryPullCardsGrid.appendChild(card);
  });

  dom.mysteryPullModal.classList.remove('hidden');
  triggerAnimation(dom.mysteryPullModal, 'modal-backdrop-in');
}

export function closeMysteryPullModal() {
  dom.mysteryPullModal.classList.add('hidden');
  render();
}
