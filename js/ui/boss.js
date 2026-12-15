import {
  BOSS_UNLOCK_LEVEL,
  BOSS_TILE_XP,
  BOSS_CATALOG,
  getBossById,
  getStickerById,
  createStickerVisual,
  createChoreVisual,
  createRelicVisual,
  choreImgHtml,
  relicImgHtml,
  getXpForNextLevel,
  getTitleForLevel,
  MONTH_NAMES,
  CALENDAR_MIN_DATE,
  CALENDAR_MAX_DATE,
} from '../catalogs.js';
import { dom } from '../dom.js';
import { svgIcon, createIconEl } from './icons.js';

function bossThumbHtml(boss, cls = 'w-full h-28 rounded-xl') {
  if (boss && boss.image) {
    return `<div class="${cls} overflow-hidden border-2 border-[#6b4226] bg-[#2b1a0c] shrink-0"><img src="${boss.image}" alt="${boss.name}" class="w-full h-full object-cover select-none pointer-events-none" /></div>`;
  }
  return `<div class="${cls} flex items-center justify-center text-4xl leading-none shrink-0">${boss ? boss.avatar : '⚔️'}</div>`;
}

import {
  state,
  saveState,
  grantXp,
  rollRandomSticker,
  checkCollector10Achievement,
  getActiveBossBattle,
  getDaysBetweenDateKeys,
  formatReadableDate,
  addDaysToDateKey,
  parseDateKey,
  formatDateKey,
} from '../state.js';
import { render, triggerAnimation, switchTab } from './render.js';
import { playBossHit, playBossVictory } from '../sfx.js';

let setupStep = 1;
let setupCalendarMonth = null;
let setupDraft = {
  bossId: BOSS_CATALOG[0].id,
  choreIds: BOSS_CATALOG[0].chores.slice(0, 4).map(c => c.id),
  mode: 'free',
  scheduledDate: null,
};

let rescheduleOpen = false;
let bossTimerInterval = null;
let lastLootNotice = null;

function clearBossTimer() {
  if (bossTimerInterval) {
    clearInterval(bossTimerInterval);
    bossTimerInterval = null;
  }
}

function formatDurationMs(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatMinutesLabel(mins) {
  if (mins % 60 === 0) {
    const h = mins / 60;
    return `${h} hr${h === 1 ? '' : 's'}`;
  }
  if (mins > 90) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  }
  return `${mins} min`;
}

function getTimedOptionsForTaskCount(count) {
  const safeCount = Math.max(3, Math.min(6, count || 4));
  const fastMins = safeCount * 20; // 3->60m (1 hr), 6->120m (2 hrs)
  const steadyMins = safeCount * 30; // 3->90m, 6->180m (3 hrs)
  return {
    fast: {
      id: 'timed_fast',
      minutes: fastMins,
      label: formatMinutesLabel(fastMins),
      bonusPct: 0.5,
      bonusText: '+50% XP',
    },
    steady: {
      id: 'timed_steady',
      minutes: steadyMins,
      label: formatMinutesLabel(steadyMins),
      bonusPct: 0.25,
      bonusText: '+25% XP',
    },
  };
}

function getDefaultScheduleDate() {
  const tomorrow = addDaysToDateKey(state.currentDate, 1);
  return tomorrow <= '2029-12-31' ? tomorrow : state.currentDate;
}

function getModeLabel(mode, taskCount = 4) {
  const opts = getTimedOptionsForTaskCount(taskCount);
  if (mode === 'timed_fast' || mode === 'timed_2h') {
    return `⏱️ ${opts.fast.label} (${opts.fast.bonusText})`;
  }
  if (mode === 'timed_steady' || mode === 'timed_3h') {
    return `⏳ ${opts.steady.label} (${opts.steady.bonusText})`;
  }
  return '🆓 Free Fight';
}

function revealAndStickBossSticker(sticker) {
  if (!sticker) return;
  state.stickerCounts[sticker.id] = (state.stickerCounts[sticker.id] || 0) + 1;
  state.stickerInventory[sticker.id] = (state.stickerInventory[sticker.id] || 0) + 1;
  checkCollector10Achievement();
  if (!state.calendarStickers[state.currentDate]) {
    state.calendarStickers[state.currentDate] = [];
  }
  state.calendarStickers[state.currentDate].push(sticker.id);
}

function awardBossTileLoot(battle, boss, hitIndex) {
  if (!Array.isArray(battle.earnedLoot)) battle.earnedLoot = [];

  if (hitIndex === 0) {
    state.epicPulls = (state.epicPulls || 0) + 1;
    const entry = {
      type: 'epic_pull',
      icon: '🔮',
      title: '+1 Epic+ Pull',
      sub: 'Open in Progress tab',
    };
    battle.earnedLoot.push(entry);
    return entry;
  }

  if (hitIndex === 1) {
    const bossSticker = getStickerById(boss.stickerId);
    revealAndStickBossSticker(bossSticker);
    const entry = {
      type: 'boss_sticker',
      stickerId: bossSticker ? bossSticker.id : null,
      icon: bossSticker ? bossSticker.emoji : '🏅',
      title: bossSticker ? bossSticker.name : 'Boss Sticker',
      sub: 'Boss Sticker (Revealed & stuck!)',
    };
    battle.earnedLoot.push(entry);
    return entry;
  }

  if (hitIndex === 2) {
    const alreadyOwned = boss.relic && state.bossRelics.includes(boss.relic.id);
    if (!alreadyOwned && boss.relic) {
      state.bossRelics.push(boss.relic.id);
      const entry = {
        type: 'relic',
        icon: boss.relic.emoji,
        title: boss.relic.name,
        sub: `NEW RELIC! ${boss.relic.perkText}`,
      };
      battle.earnedLoot.push(entry);
      return entry;
    }
    const bonusSticker = rollRandomSticker(false);
    revealAndStickBossSticker(bonusSticker);
    const entry = {
      type: 'mystery_sticker',
      stickerId: bonusSticker ? bonusSticker.id : null,
      icon: bonusSticker ? bonusSticker.emoji : '🎁',
      title: bonusSticker ? bonusSticker.name : 'Mystery Sticker',
      sub: `${boss.relic ? boss.relic.name + ' owned · ' : ''}Bonus Sticker stuck!`,
    };
    battle.earnedLoot.push(entry);
    return entry;
  }

  // Tasks 4-6: 50/50 Mystery Sticker (revealed immediately) or Epic+ Pull
  if (Math.random() < 0.5) {
    state.epicPulls = (state.epicPulls || 0) + 1;
    const entry = {
      type: 'epic_pull',
      icon: '🔮',
      title: '+1 Bonus Epic+ Pull',
      sub: 'Bonus task reward · Progress tab',
    };
    battle.earnedLoot.push(entry);
    return entry;
  }

  const mysterySticker = rollRandomSticker(false);
  revealAndStickBossSticker(mysterySticker);
  const entry = {
    type: 'mystery_sticker',
    stickerId: mysterySticker ? mysterySticker.id : null,
    icon: mysterySticker ? mysterySticker.emoji : '🎁',
    title: mysterySticker ? mysterySticker.name : 'Mystery Sticker',
    sub: `Bonus ${mysterySticker ? mysterySticker.rarity : ''} Sticker stuck!`.trim(),
  };
  battle.earnedLoot.push(entry);
  return entry;
}

export function renderBossTelegraphBanner() {
  const banner = dom.bossTelegraphBanner;
  if (!banner) return;

  const battle = getActiveBossBattle();
  if (!battle || state.level < BOSS_UNLOCK_LEVEL) {
    banner.classList.add('hidden');
    banner.innerHTML = '';
    return;
  }

  const boss = getBossById(battle.bossId);
  if (!boss) {
    banner.classList.add('hidden');
    return;
  }

  const daysUntil = getDaysBetweenDateKeys(state.currentDate, battle.scheduledDate);

  // Day of (or overdue active battle): persistent battle-day banner with action button
  if (daysUntil <= 0 || battle.status === 'active') {
    banner.className =
      'rounded-2xl border-2 border-[#c1492f] bg-[#ffe5dc] p-3.5 flex items-center justify-between gap-3 shadow-[0_3px_0_#c1492f]';
    banner.innerHTML = '';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-2.5 min-w-0';
    const ic = document.createElement('span');
    ic.className = 'text-2xl leading-none shrink-0';
    ic.textContent = boss.avatar;
    const textWrap = document.createElement('div');
    textWrap.className = 'min-w-0';
    const title = document.createElement('div');
    title.className = 'text-xs sm:text-sm font-extrabold text-[#7a1f10]';
    title.textContent =
      battle.status === 'active'
        ? `⚔️ Boss Battle In Progress: ${boss.name}!`
        : `⚔️ Boss Day: ${boss.name} (${boss.area})!`;
    const sub = document.createElement('div');
    sub.className = 'text-[11px] font-bold text-[#8c3b2b]';
    const doneCount = (battle.completedChoreIds || []).length;
    sub.textContent =
      battle.status === 'active'
        ? `${doneCount} / ${battle.choreIds.length} deep-clean tiles completed`
        : `${battle.choreIds.length} deep-clean tasks · ${getModeLabel(battle.mode, battle.choreIds.length)}`;
    textWrap.appendChild(title);
    textWrap.appendChild(sub);
    left.appendChild(ic);
    left.appendChild(textWrap);

    const goBtn = document.createElement('button');
    goBtn.type = 'button';
    goBtn.className =
      'toon-btn shrink-0 px-3.5 py-2 rounded-xl bg-[#d65a3c] hover:bg-[#c1492f] text-white text-xs font-extrabold cursor-pointer';
    goBtn.innerHTML = battle.status === 'active' ? `${svgIcon('boss', 'w-4 h-4', 'mr-1')}Resume Fight` : `${svgIcon('boss', 'w-4 h-4', 'mr-1')}Enter Boss Battle`;
    goBtn.addEventListener('click', () => switchTab('boss'));

    banner.appendChild(left);
    banner.appendChild(goBtn);
    banner.classList.remove('hidden');
    return;
  }

  // Day before (full day): replaces countdown banner, persists until dismissed
  if (daysUntil === 1) {
    if (state.bossEveDismissedForId === battle.id) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
      return;
    }
    banner.className =
      'rounded-2xl border-2 border-[#d98a1c] bg-[#fff1c9] p-3.5 flex items-center justify-between gap-3 shadow-[0_3px_0_#d98a1c]';
    banner.innerHTML = '';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-2.5 min-w-0';
    const ic = document.createElement('span');
    ic.className = 'text-2xl leading-none shrink-0';
    ic.textContent = '🌙';
    const textWrap = document.createElement('div');
    textWrap.className = 'min-w-0';
    const title = document.createElement('div');
    title.className = 'text-xs sm:text-sm font-extrabold text-[#6b3b0e]';
    title.textContent = `Boss Battle Tomorrow: ${boss.name}`;
    const sub = document.createElement('div');
    sub.className = 'text-[11px] font-bold text-[#8c5a32]';
    sub.textContent = `${boss.area} deep clean (${battle.choreIds.length} tasks) · ${getModeLabel(battle.mode, battle.choreIds.length)}`;
    textWrap.appendChild(title);
    textWrap.appendChild(sub);
    left.appendChild(ic);
    left.appendChild(textWrap);

    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.className =
      'text-xs font-extrabold text-[#7a3e0e] hover:text-[#4a2e16] bg-[#ffe4a0] border border-[#c87d12] px-2.5 py-1 rounded-lg cursor-pointer shrink-0';
    dismissBtn.textContent = 'Dismiss';
    dismissBtn.addEventListener('click', () => {
      state.bossEveDismissedForId = battle.id;
      saveState();
      renderBossTelegraphBanner();
    });

    banner.appendChild(left);
    banner.appendChild(dismissBtn);
    banner.classList.remove('hidden');
    return;
  }

  // 2-7 days out: gentle notice on first open of the day
  if (daysUntil >= 2 && daysUntil <= 7 && state.bossNoticeSeenDate !== state.currentDate) {
    banner.className =
      'rounded-2xl border-2 border-[#8c5a32] bg-[#fff5e0] p-3 flex items-center justify-between gap-3';
    banner.innerHTML = '';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-2 min-w-0';
    const ic = document.createElement('span');
    ic.className = 'text-xl leading-none shrink-0';
    ic.textContent = '📣';
    const text = document.createElement('p');
    text.className = 'text-xs font-bold text-[#5c371c]';
    text.textContent = `There is a boss scheduled in ${daysUntil} more day${daysUntil === 1 ? '' : 's'}: ${boss.name} (${boss.area} · ${formatReadableDate(battle.scheduledDate)}).`;
    left.appendChild(ic);
    left.appendChild(text);

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className =
      'text-xs font-extrabold text-[#5c371c] bg-[#f3e5c7] hover:bg-[#ead4aa] border border-[#b08968] px-2.5 py-1 rounded-lg cursor-pointer shrink-0';
    okBtn.textContent = 'Got it';
    okBtn.addEventListener('click', () => {
      state.bossNoticeSeenDate = state.currentDate;
      saveState();
      renderBossTelegraphBanner();
    });

    banner.appendChild(left);
    banner.appendChild(okBtn);
    banner.classList.remove('hidden');
    return;
  }

  banner.classList.add('hidden');
  banner.innerHTML = '';
}

function renderRelicsShelf() {
  const card = document.createElement('section');
  card.className = 'scrapbook-card rounded-3xl p-5 space-y-3';

  const header = document.createElement('div');
  header.className = 'flex items-center justify-between gap-2';
  const title = document.createElement('h3');
  title.className = 'text-sm font-extrabold uppercase tracking-wider text-[#5c371c]';
  title.innerHTML = `${svgIcon('trophy', 'w-4 h-4', 'mr-1')}Boss Relics & Perks`;
  const count = document.createElement('span');
  count.className = 'text-xs font-extrabold text-[#7f5539] bg-[#f7ecd5] border border-[#c9a97c] px-2.5 py-0.5 rounded-full';
  count.textContent = `${state.bossRelics.length} / ${BOSS_CATALOG.length} Relics`;
  header.appendChild(title);
  header.appendChild(count);
  card.appendChild(header);

  const grid = document.createElement('div');
  grid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2.5';

  BOSS_CATALOG.forEach(boss => {
    const owned = state.bossRelics.includes(boss.relic.id);
    const tile = document.createElement('div');
    tile.className = `rounded-2xl border-2 p-3 flex items-center gap-3 ${
      owned
        ? 'border-[#d98a1c] bg-[#fff6d6]'
        : 'border-dashed border-[#c9a97c] bg-[#f7ecd5]/60 opacity-75'
    }`;

    const ic = document.createElement('div');
    ic.className = 'text-2xl leading-none shrink-0';
    if (owned) { ic.appendChild(createRelicVisual(boss.relic, 'w-7 h-7', 'text-xl')); } else { ic.appendChild(createIconEl('lock', 'w-4 h-4')); }

    const info = document.createElement('div');
    info.className = 'min-w-0';
    const nm = document.createElement('div');
    nm.className = 'text-xs font-extrabold text-[#4a2e16]';
    nm.textContent = owned ? boss.relic.name : `${boss.name} Relic`;
    const pk = document.createElement('div');
    pk.className = 'text-[11px] font-bold text-[#7f5539]';
    pk.textContent = owned ? boss.relic.perkText : `Defeat ${boss.name} to unlock`;
    info.appendChild(nm);
    info.appendChild(pk);

    tile.appendChild(ic);
    tile.appendChild(info);
    grid.appendChild(tile);
  });

  card.appendChild(grid);
  return card;
}

function renderLockedBossView(root) {
  const card = document.createElement('section');
  card.className = 'scrapbook-card rounded-3xl p-6 text-center space-y-3';
  card.innerHTML = `
    <div class="flex justify-center text-[#7f5539]">${svgIcon('lock', 'w-10 h-10')}</div>
    <span class="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#8c2f1b] bg-[#ffd6cc] border border-[#8c2f1b] px-2.5 py-0.5 rounded-full">
      Unlocks at Level ${BOSS_UNLOCK_LEVEL}
    </span>
    <h2 class="text-xl font-bold text-[#4a2e16]">Boss Battles</h2>
    <p class="text-sm font-semibold text-[#7f5539] max-w-md mx-auto">
      Reach <strong>Level ${BOSS_UNLOCK_LEVEL}</strong> to schedule deep-clean Boss Battles for bonus XP, Epic+ pulls, Boss Stickers, and permanent Boss Relics!
    </p>
    <p class="text-xs font-extrabold text-[#5c371c]">Current Level: Lv. ${state.level} · ${getTitleForLevel(state.level)}</p>
  `;
  root.appendChild(card);
  root.appendChild(renderRelicsShelf());
}

function renderScheduleSetupView(root, animateStep = false) {
  if (!setupDraft.scheduledDate || setupDraft.scheduledDate < state.currentDate) {
    setupDraft.scheduledDate = getDefaultScheduleDate();
  }
  if (!setupCalendarMonth) {
    const dt = parseDateKey(setupDraft.scheduledDate);
    setupCalendarMonth = { year: dt.getFullYear(), month: dt.getMonth() };
  }
  const selectedBoss = getBossById(setupDraft.bossId) || BOSS_CATALOG[0];

  const card = document.createElement('section');
  card.className = `scrapbook-card rounded-3xl p-5 space-y-4${animateStep ? ' panel-enter' : ''}`;

  const head = document.createElement('div');
  head.className = 'flex items-center justify-between gap-2 flex-wrap';
  const stepTitles = {
    1: '⚔️ Step 1 of 3 · Choose Your Boss',
    2: '🧹 Step 2 of 3 · Chores & Time Limit',
    3: '📅 Step 3 of 3 · Pick Battle Day',
  };
  head.innerHTML = `
    <div>
      <h2 class="text-lg font-bold text-[#4a2e16]">${stepTitles[setupStep]}</h2>
      <p class="text-xs font-semibold text-[#7f5539] mt-0.5">
        ${
          setupStep === 1
            ? 'Select one of the 4 deep-clean bosses to challenge.'
            : setupStep === 2
            ? `${selectedBoss.areaEmoji} ${selectedBoss.name} · Pick 3–6 tasks (time limits scale with tasks).`
            : 'Choose a day on the calendar for your boss encounter.'
        }
      </p>
    </div>
    <span class="text-xs font-extrabold text-[#7f5539] bg-[#f7ecd5] border border-[#c9a97c] px-2.5 py-0.5 rounded-full">
      Defeated: ${state.bossesDefeatedCount || 0}
    </span>
  `;
  card.appendChild(head);

  if (setupStep === 1) {
    const bossGrid = document.createElement('div');
    bossGrid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';

    BOSS_CATALOG.forEach(b => {
      const isSel = b.id === selectedBoss.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `relative overflow-hidden text-left rounded-2xl border-0 min-h-[215px] transition cursor-pointer flex flex-col justify-end group ${
        isSel
          ? 'ring-4 ring-[#e76f51] shadow-[0_6px_16px_rgba(214,90,60,0.45)]'
          : 'shadow-[0_4px_12px_rgba(42,24,10,0.28)] hover:scale-[1.01]'
      }`;

      btn.innerHTML = `
        ${
          b.image
            ? `<img src="${b.image}" alt="${b.name}" class="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 select-none pointer-events-none" />`
            : `<div class="absolute inset-0 bg-[#3b2316] flex items-center justify-center text-6xl">${b.avatar}</div>`
        }
        <div
          class="absolute inset-0 pointer-events-none"
          style="background: linear-gradient(180deg, rgba(18,10,4,0) 0%, rgba(18,10,4,0) 58%, rgba(18,10,4,0.70) 80%, rgba(14,8,3,0.90) 100%);"
        ></div>
        <div class="relative z-10 p-3.5 space-y-2">
          <div>
            <span class="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#ffe3d3] bg-[#8c2f1b]/85 px-2 py-0.5 rounded-full">
              ${b.areaEmoji} ${b.area}
            </span>
            <h3 class="text-base font-bold text-white mt-1 leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">${b.name}</h3>
            <p class="text-[11px] font-semibold text-[#f3e5c7] mt-0.5 leading-snug drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">${b.tagline}</p>
          </div>
          <div class="flex items-center justify-between gap-2 pt-1.5 border-t border-white/20 text-[11px] font-extrabold text-[#ffe89e]">
            <span class="inline-flex items-center gap-1">${relicImgHtml(b.relic, 'w-4 h-4')}<span>${b.relic.name}</span></span>
            <span class="text-white">Select →</span>
          </div>
        </div>
      `;

      btn.addEventListener('click', () => {
        if (setupDraft.bossId !== b.id) {
          setupDraft.bossId = b.id;
          setupDraft.choreIds = b.chores.slice(0, 4).map(c => c.id);
        }
        setupStep = 2;
        renderBoss(true);
      });
      bossGrid.appendChild(btn);
    });

    card.appendChild(bossGrid);
  } else if (setupStep === 2) {
    const bossPill = document.createElement('div');
    bossPill.className = 'rounded-2xl border-2 border-[#c9a97c] bg-[#fffaf0] p-3 flex items-center gap-3';
    bossPill.innerHTML = `
      ${bossThumbHtml(selectedBoss, 'w-14 h-10 rounded-xl')}
      <div class="min-w-0">
        <div class="text-xs font-extrabold text-[#8c2f1b]">${selectedBoss.areaEmoji} ${selectedBoss.area}</div>
        <div class="text-sm font-bold text-[#4a2e16]">${selectedBoss.name}</div>
      </div>
    `;
    card.appendChild(bossPill);

    const step2 = document.createElement('div');
    step2.className = 'space-y-2';
    const s2Header = document.createElement('div');
    s2Header.className = 'flex items-center justify-between gap-2';
    const s2Label = document.createElement('div');
    s2Label.className = 'text-xs font-extrabold uppercase tracking-wider text-[#5c371c]';
    s2Label.textContent = `Pick 3–6 ${selectedBoss.area} Chores`;
    const s2Count = document.createElement('span');
    const selCount = setupDraft.choreIds.length;
    s2Count.className = `text-xs font-extrabold px-2 py-0.5 rounded-full border ${
      selCount >= 3
        ? 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]'
        : 'bg-[#ffe5dc] text-[#8c2f1b] border-[#d65a3c]'
    }`;
    s2Count.textContent = `${selCount} / 6 selected`;
    s2Header.appendChild(s2Label);
    s2Header.appendChild(s2Count);
    step2.appendChild(s2Header);

    const choreGrid = document.createElement('div');
    choreGrid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2';
    selectedBoss.chores.forEach(ch => {
      const checked = setupDraft.choreIds.includes(ch.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `text-left rounded-xl border-2 px-3 py-2.5 flex items-center gap-2.5 transition cursor-pointer ${
        checked
          ? 'border-[#588157] bg-[#e9f5e1] text-[#2d4f27]'
          : 'border-[#c9a97c] bg-[#fffaf0] text-[#5c371c] hover:bg-[#f7ecd5]'
      }`;
      const box = document.createElement('span');
      box.className = `w-5 h-5 rounded-md border-2 flex items-center justify-center text-xs font-black shrink-0 ${
        checked ? 'bg-[#6a994e] border-[#3c5e2b] text-white' : 'bg-white border-[#b08968]'
      }`;
      box.textContent = checked ? '✓' : '';
      const ic = createChoreVisual(ch.icon, 'w-6 h-6', 'text-lg');
      const title = document.createElement('span');
      title.className = 'text-xs font-bold leading-snug';
      title.textContent = ch.title;

      btn.appendChild(box);
      btn.appendChild(ic);
      btn.appendChild(title);
      btn.addEventListener('click', () => {
        if (checked) {
          if (setupDraft.choreIds.length <= 3) return;
          setupDraft.choreIds = setupDraft.choreIds.filter(id => id !== ch.id);
        } else {
          if (setupDraft.choreIds.length >= 6) return;
          setupDraft.choreIds = [...setupDraft.choreIds, ch.id];
        }
        renderBoss(false);
      });
      choreGrid.appendChild(btn);
    });
    step2.appendChild(choreGrid);
    card.appendChild(step2);

    // Loot preview for task count
    const lootPreview = document.createElement('div');
    lootPreview.className = 'rounded-2xl border border-[#c9a97c] bg-[#fffaf0] px-3 py-2 text-[11px] font-bold text-[#5c371c]';
    const extraCount = Math.max(0, selCount - 3);
    lootPreview.textContent =
      extraCount > 0
        ? `🎁 Per-tile loot: 🔮 Epic+ Pull, 🏅 Boss Sticker, 🏆 Relic, plus ${extraCount} bonus roll${extraCount === 1 ? '' : 's'} (🎁 Mystery or 🔮 Epic+)`
        : '🎁 Per-tile loot: 🔮 Epic+ Pull, 🏅 Boss Sticker & 🏆 Boss Relic';
    card.appendChild(lootPreview);

    const step3 = document.createElement('div');
    step3.className = 'space-y-2';
    const s3Label = document.createElement('div');
    s3Label.className = 'text-xs font-extrabold uppercase tracking-wider text-[#5c371c]';
    s3Label.textContent = `Time Limit (Scaled to ${selCount} Tasks)`;
    step3.appendChild(s3Label);

    const timedOpts = getTimedOptionsForTaskCount(selCount);
    const modes = [
      { id: 'free', title: '🆓 Free Fight', desc: 'No timer · 25 XP/tile' },
      { id: timedOpts.fast.id, title: `⏱️ ${timedOpts.fast.label}`, desc: timedOpts.fast.bonusText },
      { id: timedOpts.steady.id, title: `⏳ ${timedOpts.steady.label}`, desc: timedOpts.steady.bonusText },
    ];
    const modeRow = document.createElement('div');
    modeRow.className = 'grid grid-cols-3 gap-2';
    modes.forEach(m => {
      const active = setupDraft.mode === m.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `rounded-xl border-2 p-2.5 text-center transition cursor-pointer ${
        active
          ? 'border-[#d98a1c] bg-[#fff1c9] shadow-[0_2px_0_#d98a1c]'
          : 'border-[#c9a97c] bg-[#fffaf0] hover:bg-[#f7ecd5]'
      }`;
      btn.innerHTML = `
        <div class="text-xs font-extrabold text-[#4a2e16]">${m.title}</div>
        <div class="text-[10px] font-bold text-[#7f5539] mt-0.5">${m.desc}</div>
      `;
      btn.addEventListener('click', () => {
        setupDraft.mode = m.id;
        renderBoss(false);
      });
      modeRow.appendChild(btn);
    });
    step3.appendChild(modeRow);
    card.appendChild(step3);

    const navRow = document.createElement('div');
    navRow.className = 'flex items-center justify-between gap-3 pt-2';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className =
      'toon-btn px-4 py-2.5 rounded-xl bg-[#fff4dc] hover:bg-[#ffe8b8] text-[#5c371c] text-xs sm:text-sm font-extrabold cursor-pointer';
    backBtn.textContent = '← Back';
    backBtn.addEventListener('click', () => {
      setupStep = 1;
      renderBoss(true);
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className =
      'toon-btn px-5 py-2.5 rounded-xl bg-[#d65a3c] hover:bg-[#c1492f] text-white text-xs sm:text-sm font-extrabold cursor-pointer';
    nextBtn.textContent = 'Next: Pick Day →';
    nextBtn.addEventListener('click', () => {
      if (setupDraft.choreIds.length < 3) return;
      setupStep = 3;
      renderBoss(true);
    });

    navRow.appendChild(backBtn);
    navRow.appendChild(nextBtn);
    card.appendChild(navRow);
  } else {
    const { year, month } = setupCalendarMonth;

    const navBar = document.createElement('div');
    navBar.className =
      'flex items-center justify-between bg-[#f3e5c7] border-2 border-[#b08968] rounded-xl px-3 py-2';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'text-xs font-extrabold text-[#5c371c] hover:text-[#2d1a0b] px-2 py-1 rounded-lg cursor-pointer';
    prevBtn.textContent = '← Prev';
    prevBtn.addEventListener('click', () => {
      const prevDt = new Date(year, month - 1, 1);
      if (formatDateKey(prevDt) >= CALENDAR_MIN_DATE.slice(0, 7) + '-01') {
        setupCalendarMonth = { year: prevDt.getFullYear(), month: prevDt.getMonth() };
        renderBoss(false);
      }
    });

    const monthLabel = document.createElement('div');
    monthLabel.className = 'text-sm font-extrabold text-[#4a2e16]';
    monthLabel.textContent = `${MONTH_NAMES[month]} ${year}`;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'text-xs font-extrabold text-[#5c371c] hover:text-[#2d1a0b] px-2 py-1 rounded-lg cursor-pointer';
    nextBtn.textContent = 'Next →';
    nextBtn.addEventListener('click', () => {
      const nextDt = new Date(year, month + 1, 1);
      if (formatDateKey(nextDt) <= CALENDAR_MAX_DATE) {
        setupCalendarMonth = { year: nextDt.getFullYear(), month: nextDt.getMonth() };
        renderBoss(false);
      }
    });

    navBar.appendChild(prevBtn);
    navBar.appendChild(monthLabel);
    navBar.appendChild(nextBtn);
    card.appendChild(navBar);

    const wkRow = document.createElement('div');
    wkRow.className = 'grid grid-cols-7 gap-1.5 text-center text-[11px] font-extrabold uppercase tracking-wider text-[#7f5539]';
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(w => {
      const cell = document.createElement('div');
      cell.textContent = w;
      wkRow.appendChild(cell);
    });
    card.appendChild(wkRow);

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-7 gap-1.5';
    const firstOffset = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstOffset; i++) {
      const empty = document.createElement('div');
      empty.className = 'h-14 rounded-xl bg-[#f3e5c7]/50';
      grid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dKey = formatDateKey(new Date(year, month, d));
      const isPast = dKey < state.currentDate;
      const isToday = dKey === state.currentDate;
      const isSelected = dKey === setupDraft.scheduledDate;

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.disabled = isPast;
      cell.className = `h-14 rounded-xl border-2 p-1.5 flex flex-col items-center justify-between transition ${
        isPast
          ? 'border-[#e2d4bc] bg-[#f5ebd6]/50 text-[#bfa786] opacity-60 cursor-not-allowed'
          : isSelected
          ? 'border-[#c1492f] bg-[#ffe5dc] text-[#8c2f1b] ring-2 ring-[#c1492f] shadow-[0_2px_0_#c1492f] cursor-pointer'
          : isToday
          ? 'border-[#d98a1c] bg-[#fff3b0] text-[#8c4a08] hover:border-[#b56b08] cursor-pointer'
          : 'border-[#cfb48c] bg-[#fffdf7] text-[#5c371c] hover:border-[#8c5a32] cursor-pointer'
      }`;

      const num = document.createElement('span');
      num.className = 'text-xs font-extrabold leading-none self-start';
      num.textContent = String(d);
      cell.appendChild(num);

      const mark = document.createElement('span');
      mark.className = 'text-sm leading-none';
      mark.textContent = isSelected ? '⚔️' : isToday ? 'Today' : '';
      if (isToday && !isSelected) {
        mark.className = 'text-[9px] font-extrabold uppercase text-[#8c4a08]';
      }
      cell.appendChild(mark);

      if (!isPast) {
        cell.addEventListener('click', () => {
          setupDraft.scheduledDate = dKey;
          renderBoss(false);
        });
      }

      grid.appendChild(cell);
    }
    card.appendChild(grid);

    const baseTotal = setupDraft.choreIds.length * BOSS_TILE_XP;
    const mult = setupDraft.mode === 'timed_fast' ? 1.5 : setupDraft.mode === 'timed_steady' ? 1.25 : 1;
    const estXp = Math.round(baseTotal * mult);

    const summaryBar = document.createElement('div');
    summaryBar.className =
      'rounded-2xl border-2 border-[#c9a97c] bg-[#fffaf0] px-4 py-3 flex flex-wrap items-center justify-between gap-2';
    summaryBar.innerHTML = `
      <div>
        <div class="text-[10px] font-extrabold uppercase tracking-wider text-[#7f5539]">Selected Battle Date</div>
        <div class="text-sm font-extrabold text-[#4a2e16]">📅 ${formatReadableDate(setupDraft.scheduledDate)}</div>
      </div>
      <span class="text-xs font-extrabold text-[#3c6e31] bg-[#dff2d8] border border-[#6a994e] px-2.5 py-1 rounded-xl">
        +${estXp} XP · ${setupDraft.choreIds.length} Loot Drops
      </span>
    `;
    card.appendChild(summaryBar);

    const navRow = document.createElement('div');
    navRow.className = 'flex items-center justify-between gap-3 pt-1';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className =
      'toon-btn px-4 py-2.5 rounded-xl bg-[#fff4dc] hover:bg-[#ffe8b8] text-[#5c371c] text-xs sm:text-sm font-extrabold cursor-pointer';
    backBtn.textContent = '← Back';
    backBtn.addEventListener('click', () => {
      setupStep = 2;
      renderBoss(true);
    });

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className =
      'toon-btn px-5 py-2.5 rounded-xl bg-[#d65a3c] hover:bg-[#c1492f] text-white text-xs sm:text-sm font-extrabold cursor-pointer';
    confirmBtn.innerHTML = `${svgIcon('boss', 'w-4 h-4', 'mr-1')}Confirm & Schedule`;
    confirmBtn.addEventListener('click', () => {
      if (setupDraft.choreIds.length < 3 || setupDraft.choreIds.length > 6) return;
      const chosenDate = setupDraft.scheduledDate || getDefaultScheduleDate();
      const timedOpts = getTimedOptionsForTaskCount(setupDraft.choreIds.length);
      const timeLimitMinutes =
        setupDraft.mode === 'timed_fast'
          ? timedOpts.fast.minutes
          : setupDraft.mode === 'timed_steady'
          ? timedOpts.steady.minutes
          : null;

      const newBattle = {
        id: `boss_${Date.now()}`,
        bossId: selectedBoss.id,
        scheduledDate: chosenDate,
        mode: setupDraft.mode,
        originalMode: setupDraft.mode,
        timeLimitMinutes,
        choreIds: [...setupDraft.choreIds],
        completedChoreIds: [],
        earnedLoot: [],
        status: 'scheduled',
        startedAt: null,
        endsAt: null,
        timerExpired: false,
        xpPerTile: BOSS_TILE_XP,
      };
      state.bossBattles.push(newBattle);
      state.bossNoticeSeenDate = null;
      state.bossEveDismissedForId = null;
      setupStep = 1;
      rescheduleOpen = false;
      lastLootNotice = null;
      saveState();
      render();
    });

    navRow.appendChild(backBtn);
    navRow.appendChild(confirmBtn);
    card.appendChild(navRow);
  }

  root.appendChild(card);
  root.appendChild(renderRelicsShelf());
}

function renderScheduledBossView(root, battle, boss) {
  const daysUntil = getDaysBetweenDateKeys(state.currentDate, battle.scheduledDate);
  const isBattleDay = daysUntil <= 0;

  const card = document.createElement('section');
  card.className = 'scrapbook-card rounded-3xl p-5 space-y-4';

  const top = document.createElement('div');
  top.className = 'flex items-start justify-between gap-3';
  top.innerHTML = `
    <div class="flex items-center gap-3 min-w-0">
      ${bossThumbHtml(boss, 'w-20 h-14 rounded-xl boss-float')}
      <div class="min-w-0">
        <span class="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#8c2f1b] bg-[#ffe3d3] border border-[#e76f51] px-2 py-0.5 rounded-full">
          ${boss.areaEmoji} ${boss.area}
        </span>
        <h2 class="text-xl font-bold text-[#4a2e16] mt-0.5">${boss.name}</h2>
        <p class="text-xs font-bold text-[#7f5539]">
          ${isBattleDay ? '⚔️ Ready Today!' : `📅 ${formatReadableDate(battle.scheduledDate)} (in ${daysUntil} day${daysUntil === 1 ? '' : 's'})`} · ${getModeLabel(battle.mode, battle.choreIds.length)}
        </p>
      </div>
    </div>
  `;
  card.appendChild(top);

  const listWrap = document.createElement('div');
  listWrap.className = 'rounded-2xl border-2 border-[#c9a97c] bg-[#fffaf0] p-3.5 space-y-1.5';
  const listTitle = document.createElement('div');
  listTitle.className = 'text-xs font-extrabold uppercase tracking-wider text-[#7f5539]';
  listTitle.textContent = `Planned Deep-Clean Tasks (${battle.choreIds.length})`;
  listWrap.appendChild(listTitle);

  battle.choreIds.forEach(cid => {
    const ch = boss.chores.find(c => c.id === cid);
    if (!ch) return;
    const row = document.createElement('div');
    row.className = 'text-xs font-bold text-[#4a2e16] flex items-center gap-2';
    row.innerHTML = `${choreImgHtml(ch.icon, 'w-5 h-5')}<span>${ch.title}</span>`;
    listWrap.appendChild(row);
  });
  card.appendChild(listWrap);

  if (isBattleDay) {
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className =
      'toon-btn w-full bg-[#d65a3c] hover:bg-[#c1492f] text-white font-extrabold text-sm py-3 px-4 rounded-xl cursor-pointer';
    startBtn.innerHTML = `${svgIcon('boss', 'w-4 h-4', 'mr-1')}Begin Boss Battle!`;
    startBtn.addEventListener('click', () => {
      battle.status = 'active';
      battle.startedAt = Date.now();
      const timedOpts = getTimedOptionsForTaskCount(battle.choreIds.length);
      if (battle.mode === 'timed_fast' || battle.mode === 'timed_2h') {
        const mins = battle.timeLimitMinutes || timedOpts.fast.minutes;
        battle.endsAt = battle.startedAt + mins * 60 * 1000;
      } else if (battle.mode === 'timed_steady' || battle.mode === 'timed_3h') {
        const mins = battle.timeLimitMinutes || timedOpts.steady.minutes;
        battle.endsAt = battle.startedAt + mins * 60 * 1000;
      } else {
        battle.endsAt = null;
      }
      lastLootNotice = null;
      saveState();
      render();
    });
    card.appendChild(startBtn);
  }

  const actions = document.createElement('div');
  actions.className = 'flex flex-wrap items-center gap-2 pt-1';

  const reschedBtn = document.createElement('button');
  reschedBtn.type = 'button';
  reschedBtn.className =
    'toon-btn px-3.5 py-2 rounded-xl bg-[#fff4dc] hover:bg-[#ffe8b8] text-[#5c371c] text-xs font-extrabold cursor-pointer';
  reschedBtn.textContent = rescheduleOpen ? 'Close Reschedule' : '📅 Reschedule';
  reschedBtn.addEventListener('click', () => {
    rescheduleOpen = !rescheduleOpen;
    renderBoss();
  });

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className =
    'px-3.5 py-2 rounded-xl border-2 border-[#d65a3c] bg-[#fff0e8] hover:bg-[#ffe0d1] text-[#8c2f1b] text-xs font-extrabold cursor-pointer';
  cancelBtn.textContent = 'Cancel Boss';
  cancelBtn.addEventListener('click', () => {
    state.bossBattles = state.bossBattles.filter(b => b.id !== battle.id);
    rescheduleOpen = false;
    saveState();
    render();
  });

  actions.appendChild(reschedBtn);
  actions.appendChild(cancelBtn);
  card.appendChild(actions);

  if (rescheduleOpen) {
    const resWrap = document.createElement('div');
    resWrap.className = 'rounded-2xl border-2 border-[#c9a97c] bg-[#f7ecd5] p-3 flex flex-wrap items-center gap-2';
    const inp = document.createElement('input');
    inp.type = 'date';
    inp.min = state.currentDate;
    inp.max = '2029-12-31';
    inp.value = battle.scheduledDate;
    inp.className = 'rounded-xl border-2 border-[#8c5a32] bg-[#fffaf0] px-3 py-1.5 text-xs font-extrabold text-[#4a2e16]';
    const saveDateBtn = document.createElement('button');
    saveDateBtn.type = 'button';
    saveDateBtn.className = 'toon-btn px-3.5 py-1.5 rounded-xl bg-[#6a994e] text-white text-xs font-extrabold cursor-pointer';
    saveDateBtn.textContent = 'Save New Date';
    saveDateBtn.addEventListener('click', () => {
      if (!inp.value) return;
      battle.scheduledDate = inp.value;
      state.bossNoticeSeenDate = null;
      state.bossEveDismissedForId = null;
      rescheduleOpen = false;
      saveState();
      render();
    });
    resWrap.appendChild(inp);
    resWrap.appendChild(saveDateBtn);
    card.appendChild(resWrap);
  }

  root.appendChild(card);
  root.appendChild(renderRelicsShelf());
}

function flingTileToBoss(tileEl, avatarEl, hpWrapEl, onImpact) {
  if (!tileEl || !avatarEl) {
    onImpact();
    return;
  }
  const startRect = tileEl.getBoundingClientRect();
  const targetRect = (hpWrapEl || avatarEl).getBoundingClientRect();

  const clone = tileEl.cloneNode(true);
  clone.style.position = 'fixed';
  clone.style.left = `${startRect.left}px`;
  clone.style.top = `${startRect.top}px`;
  clone.style.width = `${startRect.width}px`;
  clone.style.height = `${startRect.height}px`;
  clone.style.margin = '0';
  clone.style.zIndex = '70';
  clone.style.pointerEvents = 'none';
  clone.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-in';
  document.body.appendChild(clone);

  const dx = targetRect.left + targetRect.width / 2 - (startRect.left + startRect.width / 2);
  const dy = targetRect.top + targetRect.height / 2 - (startRect.top + startRect.height / 2);

  requestAnimationFrame(() => {
    clone.style.transform = `translate(${dx}px, ${dy}px) scale(0.32) rotate(-10deg)`;
    clone.style.opacity = '0.15';
  });

  setTimeout(() => {
    clone.remove();
    onImpact();
  }, 420);
}

function completeBossBattle(battle, boss) {
  clearBossTimer();
  playBossVictory();
  const baseXp = battle.choreIds.length * (battle.xpPerTile || BOSS_TILE_XP);
  const activeMode = battle.timerExpired ? 'free' : battle.mode;
  const bonusPct =
    activeMode === 'timed_fast' || activeMode === 'timed_2h'
      ? 0.5
      : activeMode === 'timed_steady' || activeMode === 'timed_3h'
      ? 0.25
      : 0;
  const speedBonusXp = Math.round(baseXp * bonusPct);
  const totalXp = baseXp + speedBonusXp;

  const startLevel = state.level;
  const startXp = state.xp;
  const leveledUp = grantXp(totalXp);
  const endLevel = state.level;
  const endXp = state.xp;

  battle.status = 'completed';
  battle.completedAt = state.currentDate;
  state.bossesDefeatedCount = (state.bossesDefeatedCount || 0) + 1;
  if (state.bossEveDismissedForId === battle.id) {
    state.bossEveDismissedForId = null;
  }

  const lootRecap = Array.isArray(battle.earnedLoot) ? [...battle.earnedLoot] : [];
  lastLootNotice = null;

  saveState();
  render();

  openBossVictoryModal({
    boss,
    battle,
    baseXp,
    speedBonusXp,
    totalXp,
    startLevel,
    startXp,
    endLevel,
    endXp,
    leveledUp,
    lootRecap,
  });
}

function openBossVictoryModal(data) {
  const {
    boss,
    battle,
    baseXp,
    speedBonusXp,
    totalXp,
    startLevel,
    startXp,
    endLevel,
    endXp,
    leveledUp,
    lootRecap,
  } = data;

  dom.bossVictoryIcon.textContent = boss.avatar;
  dom.bossVictoryTitle.textContent = `${boss.name} Defeated!`;
  dom.bossVictorySubtitle.textContent = `${boss.areaEmoji} ${boss.area} Deep Clean Complete · ${battle.choreIds.length}/${battle.choreIds.length} Tasks`;

  dom.bossVictoryBreakdown.innerHTML = '';
  const rows = [
    [`Boss Tasks (${battle.choreIds.length} × ${BOSS_TILE_XP} XP)`, `+${baseXp} XP`],
    [
      'Timed Challenge Bonus',
      speedBonusXp > 0
        ? `+${speedBonusXp} XP`
        : battle.timerExpired
        ? '0 XP (Converted to Free Fight)'
        : '0 XP',
    ],
  ];
  rows.forEach(([lbl, val]) => {
    const r = document.createElement('div');
    r.className = 'flex items-center justify-between gap-2';
    r.innerHTML = `<span>${lbl}</span><span class="font-extrabold">${val}</span>`;
    dom.bossVictoryBreakdown.appendChild(r);
  });
  const tot = document.createElement('div');
  tot.className =
    'border-t-2 border-dashed border-[#c9a97c] pt-2 mt-1 flex items-center justify-between text-sm font-extrabold text-[#4a2e16]';
  tot.innerHTML = `<span>Total XP Earned</span><span class="text-[#3c6e31]">+${totalXp} XP</span>`;
  dom.bossVictoryBreakdown.appendChild(tot);

  const startNeeded = getXpForNextLevel(startLevel);
  const startPct = Math.min(100, Math.round((startXp / startNeeded) * 100));
  dom.bossVictoryLevelLabel.textContent = `Lv. ${startLevel} · ${getTitleForLevel(startLevel)}`;
  dom.bossVictoryXpText.textContent = `${startXp} / ${startNeeded} XP`;
  dom.bossVictoryXpBar.style.transition = 'none';
  dom.bossVictoryXpBar.style.width = `${startPct}%`;

  dom.bossVictoryLoot.innerHTML = '';
  lootRecap.forEach(item => {
    const box = document.createElement('div');
    box.className = 'rounded-2xl border-2 border-[#c9a97c] bg-[#fffaf0] p-2.5 text-center space-y-0.5 flex flex-col items-center';
    const st = item.stickerId ? getStickerById(item.stickerId) : null;
    if (st) {
      box.appendChild(createStickerVisual(st, 'w-9 h-9', 'text-2xl'));
    } else {
      const ic = document.createElement('div');
      ic.className = 'text-2xl leading-none';
      ic.textContent = item.icon;
      box.appendChild(ic);
    }
    const t = document.createElement('div');
    t.className = 'text-xs font-extrabold text-[#4a2e16] leading-tight';
    t.textContent = item.title;
    const s = document.createElement('div');
    s.className = 'text-[10px] font-bold text-[#7f5539] leading-tight';
    s.textContent = item.sub;
    box.appendChild(t);
    box.appendChild(s);
    dom.bossVictoryLoot.appendChild(box);
  });

  dom.bossVictoryModal.classList.remove('hidden');
  triggerAnimation(dom.bossVictoryModal, 'modal-backdrop-in');

  setTimeout(() => {
    dom.bossVictoryXpBar.style.transition = 'width 650ms cubic-bezier(0.22, 1, 0.36, 1)';
    const endNeeded = getXpForNextLevel(endLevel);
    const endPct = Math.min(100, Math.round((endXp / endNeeded) * 100));
    if (leveledUp) {
      dom.bossVictoryXpBar.style.width = '100%';
      setTimeout(() => {
        dom.bossVictoryLevelLabel.textContent = `Lv. ${endLevel} · ${getTitleForLevel(endLevel)}`;
        dom.bossVictoryXpBar.style.transition = 'none';
        dom.bossVictoryXpBar.style.width = '0%';
        void dom.bossVictoryXpBar.offsetWidth;
        dom.bossVictoryXpBar.style.transition = 'width 550ms cubic-bezier(0.22, 1, 0.36, 1)';
        dom.bossVictoryXpBar.style.width = `${endPct}%`;
        dom.bossVictoryXpText.textContent = `${endXp} / ${endNeeded} XP`;
      }, 680);
    } else {
      dom.bossVictoryXpBar.style.width = `${endPct}%`;
      dom.bossVictoryXpText.textContent = `${endXp} / ${endNeeded} XP`;
    }
  }, 350);
}

export function closeBossVictoryModal() {
  dom.bossVictoryModal.classList.add('hidden');
}

function renderActiveBattleView(root, battle, boss) {
  const totalTasks = battle.choreIds.length;
  const doneIds = battle.completedChoreIds || [];
  const remainingTasks = Math.max(0, totalTasks - doneIds.length);
  const maxHp = totalTasks * 100;
  const currentHp = remainingTasks * 100;
  const hpPct = maxHp > 0 ? Math.round((currentHp / maxHp) * 100) : 0;

  if (battle.endsAt && !battle.timerExpired && Date.now() >= battle.endsAt) {
    battle.timerExpired = true;
    battle.mode = 'free';
    saveState();
  }

  const banner = document.createElement('section');
  banner.className = 'scrapbook-card rounded-3xl p-5 space-y-3 relative overflow-hidden';

  const topRow = document.createElement('div');
  topRow.className = 'flex items-center gap-3.5';

  const avatarWrap = document.createElement('div');
  avatarWrap.className = 'relative shrink-0';
  const avatarEl = document.createElement('div');
  avatarEl.className = 'w-24 h-16 rounded-2xl overflow-hidden border-2 border-[#6b4226] bg-[#2b1a0c] shadow-sm boss-float select-none';
  if (boss.image) {
    avatarEl.innerHTML = `<img src="${boss.image}" alt="${boss.name}" class="w-full h-full object-cover pointer-events-none" />`;
  } else {
    avatarEl.className = 'text-5xl leading-none boss-float select-none';
    avatarEl.textContent = boss.avatar;
  }
  avatarWrap.appendChild(avatarEl);

  const info = document.createElement('div');
  info.className = 'min-w-0 flex-1 space-y-1';
  const badge = document.createElement('span');
  badge.className = 'inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#8c2f1b] bg-[#ffe3d3] border border-[#e76f51] px-2 py-0.5 rounded-full';
  badge.textContent = `${boss.areaEmoji} ${boss.area} Boss`;
  const title = document.createElement('h2');
  title.className = 'text-xl font-bold text-[#4a2e16] leading-tight';
  title.textContent = boss.name;

  const timerLine = document.createElement('div');
  timerLine.className = 'text-xs font-extrabold text-[#7f5539]';
  const updateTimerText = () => {
    if (battle.timerExpired) {
      timerLine.textContent = '🆓 Time expired — converted to Free Fight (finish at your own pace!)';
      timerLine.className = 'text-xs font-extrabold text-[#7f5539]';
    } else if (battle.endsAt) {
      const rem = battle.endsAt - Date.now();
      if (rem <= 0) {
        battle.timerExpired = true;
        battle.mode = 'free';
        saveState();
        clearBossTimer();
        timerLine.textContent = '🆓 Time expired — converted to Free Fight (finish at your own pace!)';
      } else {
        const bonusTxt =
          battle.originalMode === 'timed_fast' || battle.originalMode === 'timed_2h' ? '+50% XP' : '+25% XP';
        timerLine.textContent = `⏱️ ${formatDurationMs(rem)} left (${bonusTxt})`;
        timerLine.className = 'text-xs font-extrabold text-[#c1492f]';
      }
    } else {
      timerLine.textContent = '🆓 Free Fight · 25 XP per tile';
    }
  };
  updateTimerText();

  clearBossTimer();
  if (battle.endsAt && !battle.timerExpired) {
    bossTimerInterval = setInterval(updateTimerText, 1000);
  }

  info.appendChild(badge);
  info.appendChild(title);
  info.appendChild(timerLine);
  topRow.appendChild(avatarWrap);
  topRow.appendChild(info);
  banner.appendChild(topRow);

  const hpWrap = document.createElement('div');
  hpWrap.className = 'space-y-1';
  const hpHeader = document.createElement('div');
  hpHeader.className = 'flex items-center justify-between text-xs font-extrabold text-[#5c371c]';
  const hpLabel = document.createElement('span');
  hpLabel.textContent = '❤️ Boss HP';
  const hpText = document.createElement('span');
  hpText.textContent = `${currentHp} / ${maxHp} HP`;
  hpHeader.appendChild(hpLabel);
  hpHeader.appendChild(hpText);

  const hpTrack = document.createElement('div');
  hpTrack.className = 'w-full h-4 bg-[#efe0c4] border-2 border-[#6b4226] rounded-full overflow-hidden p-0.5';
  const hpFill = document.createElement('div');
  hpFill.className = 'h-full rounded-full transition-all duration-500 ease-out bg-[#d65a3c]';
  hpFill.style.width = `${hpPct}%`;
  hpTrack.appendChild(hpFill);

  hpWrap.appendChild(hpHeader);
  hpWrap.appendChild(hpTrack);
  banner.appendChild(hpWrap);

  // Per-task loot milestones strip
  const lootMilestones = ['🔮 Epic+', '🏅 Boss Sticker', '🏆 Relic'];
  for (let i = 3; i < totalTasks; i++) lootMilestones.push('🎁/🔮 Bonus');
  const strip = document.createElement('div');
  strip.className = 'flex flex-wrap gap-1.5 pt-1';
  lootMilestones.forEach((lbl, idx) => {
    const unlocked = idx < doneIds.length;
    const pill = document.createElement('span');
    pill.className = `text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
      unlocked
        ? 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]'
        : 'bg-[#fffaf0] text-[#7f5539] border-[#c9a97c]'
    }`;
    pill.textContent = `${unlocked ? '✓ ' : `${idx + 1}. `}${lbl}`;
    strip.appendChild(pill);
  });
  banner.appendChild(strip);

  if (lastLootNotice) {
    const notice = document.createElement('div');
    notice.className = 'rounded-2xl border-2 border-[#6a994e] bg-[#dff2d8] px-3 py-2 flex items-center gap-2 text-xs font-extrabold text-[#2d4f27]';
    notice.innerHTML = `<span class="text-lg leading-none">${lastLootNotice.icon}</span><span>Unlocked: ${lastLootNotice.title} — ${lastLootNotice.sub}</span>`;
    banner.appendChild(notice);
  }

  root.appendChild(banner);

  const tilesCard = document.createElement('section');
  tilesCard.className = 'scrapbook-card rounded-3xl p-5 space-y-3';
  const tilesHead = document.createElement('div');
  tilesHead.className = 'flex items-center justify-between gap-2';
  tilesHead.innerHTML = `
    <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#5c371c]">Deep-Clean Attack Tiles</h3>
    <span class="text-xs font-extrabold text-[#7f5539]">${doneIds.length} / ${totalTasks} hit</span>
  `;
  tilesCard.appendChild(tilesHead);

  const cols = totalTasks === 4 ? 2 : 3;
  const rows = Math.max(1, Math.ceil(totalTasks / cols));
  const grid = document.createElement('div');
  grid.className = `grid gap-1 rounded-2xl overflow-hidden ${cols === 2 ? 'grid-cols-2' : 'grid-cols-3'}`;

  let animatingHit = false;
  battle.choreIds.forEach((cid, idx) => {
    const ch = boss.chores.find(c => c.id === cid);
    if (!ch) return;
    const isDone = doneIds.includes(cid);

    const tile = document.createElement('button');
    tile.type = 'button';
    tile.disabled = isDone;
    const tileHeightCls = rows === 1 ? 'min-h-[144px] sm:min-h-[176px]' : 'min-h-[126px] sm:min-h-[148px]';
    tile.className = `relative overflow-hidden text-left border-0 p-2.5 sm:p-3 flex flex-col justify-between ${tileHeightCls} transition ${
      isDone
        ? 'cursor-default'
        : 'cursor-pointer hover:brightness-105 active:scale-[0.98]'
    }`;

    if (boss.image) {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const artWrap = document.createElement('div');
      artWrap.className = `absolute inset-0 overflow-hidden pointer-events-none transition ${isDone ? 'grayscale opacity-35' : ''}`;

      const artCanvas = document.createElement('div');
      artCanvas.style.position = 'absolute';
      artCanvas.style.width = `calc(${cols * 100}% + ${(cols - 1) * 4}px)`;
      artCanvas.style.height = `calc(${rows * 100}% + ${(rows - 1) * 4}px)`;
      artCanvas.style.left = `calc(-${col * 100}% - ${col * 4}px)`;
      artCanvas.style.top = `calc(-${row * 100}% - ${row * 4}px)`;

      const artImg = document.createElement('img');
      artImg.src = boss.image;
      artImg.alt = '';
      artImg.className = 'w-full h-full object-cover object-center pointer-events-none select-none';
      artCanvas.appendChild(artImg);
      artWrap.appendChild(artCanvas);
      tile.appendChild(artWrap);

      const scrim = document.createElement('div');
      scrim.className = 'absolute inset-0 pointer-events-none';
      scrim.style.background = isDone
        ? 'linear-gradient(180deg, rgba(233,245,225,0.62) 0%, rgba(215,236,204,0.82) 100%)'
        : 'linear-gradient(180deg, rgba(24,12,4,0) 0%, rgba(24,12,4,0) 60%, rgba(24,12,4,0.68) 82%, rgba(20,10,4,0.88) 100%)';
      tile.appendChild(scrim);
    } else {
      tile.style.backgroundColor = isDone ? '#e9f5e1' : '#fffaf0';
    }

    const topBadgeRow = document.createElement('div');
    topBadgeRow.className = 'relative z-10 flex items-start justify-between gap-2 w-full';
    const ic = createChoreVisual(ch.icon, 'w-7 h-7', 'text-xl', 'drop-shadow-sm');
    const right = document.createElement('span');
    right.className = `shrink-0 text-[10px] font-extrabold px-2 py-0.5 rounded-full border shadow-sm ${
      isDone
        ? 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]'
        : 'bg-[#ffe3d3] text-[#8c2f1b] border-[#e76f51]'
    }`;
    right.innerHTML = isDone ? '✓ Hit!' : `${svgIcon('boss', 'w-3 h-3', 'mr-0.5')}100 DMG`;
    topBadgeRow.appendChild(ic);
    topBadgeRow.appendChild(right);

    const tx = document.createElement('div');
    tx.className = `relative z-10 text-xs font-extrabold leading-snug mt-auto pt-2 ${
      isDone
        ? 'line-through text-[#2d4f27]'
        : boss.image
        ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]'
        : 'text-[#4a2e16]'
    }`;
    tx.textContent = ch.title;

    tile.appendChild(topBadgeRow);
    tile.appendChild(tx);

    if (!isDone) {
      tile.addEventListener('click', () => {
        if (animatingHit) return;
        animatingHit = true;

        flingTileToBoss(tile, avatarEl, hpWrap, () => {
          const hitIdx = battle.completedChoreIds.length;
          if (!battle.completedChoreIds.includes(cid)) {
            battle.completedChoreIds.push(cid);
          }

          lastLootNotice = awardBossTileLoot(battle, boss, hitIdx);

          playBossHit();
          triggerAnimation(avatarEl, 'boss-hit-shake');
          const dmgPop = document.createElement('span');
          dmgPop.className = 'boss-dmg-pop absolute left-1/2 top-0 text-sm font-black text-[#c1492f] pointer-events-none whitespace-nowrap';
          dmgPop.textContent = `-100 DMG! ${lastLootNotice.icon}`;
          avatarWrap.appendChild(dmgPop);
          setTimeout(() => dmgPop.remove(), 680);

          const newRemaining = Math.max(0, totalTasks - battle.completedChoreIds.length);
          const newHp = newRemaining * 100;
          const newPct = maxHp > 0 ? Math.round((newHp / maxHp) * 100) : 0;
          hpFill.style.width = `${newPct}%`;
          hpText.textContent = `${newHp} / ${maxHp} HP`;

          saveState();
          setTimeout(() => {
            animatingHit = false;
            if (battle.completedChoreIds.length >= totalTasks) {
              completeBossBattle(battle, boss);
            } else {
              render();
            }
          }, 360);
        });
      });
    }

    grid.appendChild(tile);
  });

  tilesCard.appendChild(grid);
  root.appendChild(tilesCard);
}

export function renderBoss(animateStep = false) {
  const root = dom.bossPanelRoot;
  if (!root) return;
  clearBossTimer();
  root.innerHTML = '';

  if (state.level < BOSS_UNLOCK_LEVEL) {
    renderLockedBossView(root);
    return;
  }

  const active = getActiveBossBattle();
  if (!active) {
    renderScheduleSetupView(root, animateStep);
    return;
  }

  const boss = getBossById(active.bossId) || BOSS_CATALOG[0];
  if (active.status === 'active') {
    renderActiveBattleView(root, active, boss);
  } else {
    renderScheduledBossView(root, active, boss);
  }
}
