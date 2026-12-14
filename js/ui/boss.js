import {
  BOSS_UNLOCK_LEVEL,
  BOSS_TILE_XP,
  BOSS_CATALOG,
  getBossById,
  getStickerById,
  getXpForNextLevel,
  getTitleForLevel,
} from '../catalogs.js';
import { dom } from '../dom.js';
import {
  state,
  saveState,
  grantXp,
  awardSticker,
  rollRandomSticker,
  getActiveBossBattle,
  getDaysBetweenDateKeys,
  formatReadableDate,
  addDaysToDateKey,
} from '../state.js';
import { render, triggerAnimation, switchTab } from './render.js';

let setupDraft = {
  bossId: BOSS_CATALOG[0].id,
  choreIds: BOSS_CATALOG[0].chores.slice(0, 4).map(c => c.id),
  mode: 'free',
  scheduledDate: null,
};

let rescheduleOpen = false;
let bossTimerInterval = null;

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

function getDefaultScheduleDate() {
  const tomorrow = addDaysToDateKey(state.currentDate, 1);
  return tomorrow <= '2029-12-31' ? tomorrow : state.currentDate;
}

function getModeLabel(mode) {
  if (mode === 'timed_2h') return '⏱️ Timed 2h (+50% XP)';
  if (mode === 'timed_3h') return '⏳ Timed 3h (+25% XP)';
  return '🆓 Free Fight';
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
  const currentHour = new Date().getHours();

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
        : `${battle.choreIds.length} deep-clean tasks · ${getModeLabel(battle.mode)}`;
    textWrap.appendChild(title);
    textWrap.appendChild(sub);
    left.appendChild(ic);
    left.appendChild(textWrap);

    const goBtn = document.createElement('button');
    goBtn.type = 'button';
    goBtn.className =
      'toon-btn shrink-0 px-3.5 py-2 rounded-xl bg-[#d65a3c] hover:bg-[#c1492f] text-white text-xs font-extrabold cursor-pointer';
    goBtn.textContent = battle.status === 'active' ? '⚔️ Resume Fight' : '⚔️ Enter Boss Battle';
    goBtn.addEventListener('click', () => switchTab('boss'));

    banner.appendChild(left);
    banner.appendChild(goBtn);
    banner.classList.remove('hidden');
    return;
  }

  // Evening before (after 5:00 PM): persistent banner until dismissed
  if (daysUntil === 1 && currentHour >= 17 && state.bossEveDismissedForId !== battle.id) {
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
    sub.textContent = `${boss.area} deep clean (${battle.choreIds.length} tasks) · ${getModeLabel(battle.mode)}`;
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

  // 1-7 days out: gentle notice on first open of the day
  if (daysUntil >= 1 && daysUntil <= 7 && state.bossNoticeSeenDate !== state.currentDate) {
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
  title.textContent = '🏆 Boss Relics & Perks';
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
    ic.textContent = owned ? boss.relic.emoji : '🔒';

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
    <div class="text-4xl leading-none">🔒</div>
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

function renderScheduleSetupView(root) {
  if (!setupDraft.scheduledDate || setupDraft.scheduledDate < state.currentDate) {
    setupDraft.scheduledDate = getDefaultScheduleDate();
  }
  const selectedBoss = getBossById(setupDraft.bossId) || BOSS_CATALOG[0];

  const card = document.createElement('section');
  card.className = 'scrapbook-card rounded-3xl p-5 space-y-5';

  // Header
  const head = document.createElement('div');
  head.innerHTML = `
    <div class="flex items-center justify-between gap-2 flex-wrap">
      <h2 class="text-lg font-bold text-[#4a2e16]">⚔️ Schedule a Boss Battle</h2>
      <span class="text-xs font-extrabold text-[#7f5539] bg-[#f7ecd5] border border-[#c9a97c] px-2.5 py-0.5 rounded-full">
        Defeated: ${state.bossesDefeatedCount || 0}
      </span>
    </div>
    <p class="text-xs font-semibold text-[#7f5539] mt-0.5">
      Pick a deep-clean area, choose 3–6 tasks, set a fight mode, and mark your calendar.
    </p>
  `;
  card.appendChild(head);

  // Step 1: Choose Boss
  const step1 = document.createElement('div');
  step1.className = 'space-y-2';
  const s1Label = document.createElement('div');
  s1Label.className = 'text-xs font-extrabold uppercase tracking-wider text-[#5c371c]';
  s1Label.textContent = '1. Choose Your Boss';
  step1.appendChild(s1Label);

  const bossGrid = document.createElement('div');
  bossGrid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2.5';
  BOSS_CATALOG.forEach(b => {
    const isSel = b.id === selectedBoss.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `text-left rounded-2xl border-2 p-3 transition cursor-pointer flex items-start gap-2.5 ${
      isSel
        ? 'border-[#d65a3c] bg-[#ffe8e0] shadow-[0_3px_0_#d65a3c]'
        : 'border-[#c9a97c] bg-[#fffaf0] hover:bg-[#f7ecd5]'
    }`;
    const av = document.createElement('span');
    av.className = 'text-3xl leading-none shrink-0';
    av.textContent = b.avatar;
    const body = document.createElement('div');
    body.className = 'min-w-0';
    const nm = document.createElement('div');
    nm.className = 'text-sm font-extrabold text-[#4a2e16] leading-tight';
    nm.textContent = b.name;
    const area = document.createElement('div');
    area.className = 'text-[11px] font-extrabold text-[#8c2f1b] mt-0.5';
    area.textContent = `${b.areaEmoji} ${b.area}`;
    const tg = document.createElement('div');
    tg.className = 'text-[11px] font-semibold text-[#7f5539] mt-0.5 leading-snug';
    tg.textContent = b.tagline;
    body.appendChild(nm);
    body.appendChild(area);
    body.appendChild(tg);
    btn.appendChild(av);
    btn.appendChild(body);

    btn.addEventListener('click', () => {
      if (setupDraft.bossId !== b.id) {
        setupDraft.bossId = b.id;
        setupDraft.choreIds = b.chores.slice(0, 4).map(c => c.id);
        renderBoss();
      }
    });
    bossGrid.appendChild(btn);
  });
  step1.appendChild(bossGrid);
  card.appendChild(step1);

  // Step 2: Select 3-6 chores
  const step2 = document.createElement('div');
  step2.className = 'space-y-2';
  const s2Header = document.createElement('div');
  s2Header.className = 'flex items-center justify-between gap-2';
  const s2Label = document.createElement('div');
  s2Label.className = 'text-xs font-extrabold uppercase tracking-wider text-[#5c371c]';
  s2Label.textContent = `2. Pick 3–6 ${selectedBoss.area} Chores`;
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
    const ic = document.createElement('span');
    ic.className = 'text-lg leading-none shrink-0';
    ic.textContent = ch.icon;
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
      renderBoss();
    });
    choreGrid.appendChild(btn);
  });
  step2.appendChild(choreGrid);
  card.appendChild(step2);

  // Step 3: Fight Mode
  const step3 = document.createElement('div');
  step3.className = 'space-y-2';
  const s3Label = document.createElement('div');
  s3Label.className = 'text-xs font-extrabold uppercase tracking-wider text-[#5c371c]';
  s3Label.textContent = '3. Fight Mode';
  step3.appendChild(s3Label);

  const modes = [
    { id: 'free', title: '🆓 Free Fight', desc: 'No timer · 25 XP/tile' },
    { id: 'timed_2h', title: '⏱️ 2 Hours', desc: '+50% XP bonus' },
    { id: 'timed_3h', title: '⏳ 3 Hours', desc: '+25% XP bonus' },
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
      renderBoss();
    });
    modeRow.appendChild(btn);
  });
  step3.appendChild(modeRow);
  card.appendChild(step3);

  // Step 4: Date + Schedule Button
  const step4 = document.createElement('div');
  step4.className = 'space-y-2';
  const s4Label = document.createElement('label');
  s4Label.className = 'block text-xs font-extrabold uppercase tracking-wider text-[#5c371c]';
  s4Label.textContent = '4. Pick Battle Day';
  step4.appendChild(s4Label);

  const dateRow = document.createElement('div');
  dateRow.className = 'flex flex-wrap items-center gap-2.5';
  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.min = state.currentDate;
  dateInput.max = '2029-12-31';
  dateInput.value = setupDraft.scheduledDate;
  dateInput.className =
    'rounded-xl border-2 border-[#8c5a32] bg-[#fffaf0] px-3 py-2 text-xs font-extrabold text-[#4a2e16]';
  dateInput.addEventListener('change', () => {
    if (dateInput.value) setupDraft.scheduledDate = dateInput.value;
  });

  const baseTotal = setupDraft.choreIds.length * BOSS_TILE_XP;
  const mult = setupDraft.mode === 'timed_2h' ? 1.5 : setupDraft.mode === 'timed_3h' ? 1.25 : 1;
  const estXp = Math.round(baseTotal * mult);

  const estBadge = document.createElement('span');
  estBadge.className = 'text-xs font-extrabold text-[#3c6e31] bg-[#dff2d8] border border-[#6a994e] px-2.5 py-1.5 rounded-xl';
  estBadge.textContent = `Reward: +${estXp} XP · +1 Epic+ · +2 Stickers`;

  dateRow.appendChild(dateInput);
  dateRow.appendChild(estBadge);
  step4.appendChild(dateRow);
  card.appendChild(step4);

  const schedBtn = document.createElement('button');
  schedBtn.type = 'button';
  schedBtn.className =
    'toon-btn w-full bg-[#d65a3c] hover:bg-[#c1492f] text-white font-extrabold text-sm py-3 px-4 rounded-xl cursor-pointer';
  schedBtn.textContent = '⚔️ Schedule Boss Battle';
  schedBtn.addEventListener('click', () => {
    if (setupDraft.choreIds.length < 3 || setupDraft.choreIds.length > 6) return;
    const chosenDate = dateInput.value || setupDraft.scheduledDate || getDefaultScheduleDate();
    const newBattle = {
      id: `boss_${Date.now()}`,
      bossId: selectedBoss.id,
      scheduledDate: chosenDate,
      mode: setupDraft.mode,
      originalMode: setupDraft.mode,
      choreIds: [...setupDraft.choreIds],
      completedChoreIds: [],
      status: 'scheduled',
      startedAt: null,
      endsAt: null,
      timerExpired: false,
      xpPerTile: BOSS_TILE_XP,
    };
    state.bossBattles.push(newBattle);
    state.bossNoticeSeenDate = null;
    state.bossEveDismissedForId = null;
    rescheduleOpen = false;
    saveState();
    render();
  });
  card.appendChild(schedBtn);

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
      <div class="text-4xl leading-none boss-float shrink-0">${boss.avatar}</div>
      <div class="min-w-0">
        <span class="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#8c2f1b] bg-[#ffe3d3] border border-[#e76f51] px-2 py-0.5 rounded-full">
          ${boss.areaEmoji} ${boss.area}
        </span>
        <h2 class="text-xl font-bold text-[#4a2e16] mt-0.5">${boss.name}</h2>
        <p class="text-xs font-bold text-[#7f5539]">
          ${isBattleDay ? '⚔️ Ready Today!' : `📅 ${formatReadableDate(battle.scheduledDate)} (in ${daysUntil} day${daysUntil === 1 ? '' : 's'})`} · ${getModeLabel(battle.mode)}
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
    row.innerHTML = `<span>${ch.icon}</span><span>${ch.title}</span>`;
    listWrap.appendChild(row);
  });
  card.appendChild(listWrap);

  if (isBattleDay) {
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className =
      'toon-btn w-full bg-[#d65a3c] hover:bg-[#c1492f] text-white font-extrabold text-sm py-3 px-4 rounded-xl cursor-pointer';
    startBtn.textContent = '⚔️ Begin Boss Battle!';
    startBtn.addEventListener('click', () => {
      battle.status = 'active';
      battle.startedAt = Date.now();
      if (battle.mode === 'timed_2h') {
        battle.endsAt = battle.startedAt + 2 * 60 * 60 * 1000;
      } else if (battle.mode === 'timed_3h') {
        battle.endsAt = battle.startedAt + 3 * 60 * 60 * 1000;
      } else {
        battle.endsAt = null;
      }
      saveState();
      render();
    });
    card.appendChild(startBtn);
  }

  // Reschedule / Cancel controls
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
  const baseXp = battle.choreIds.length * (battle.xpPerTile || BOSS_TILE_XP);
  const activeMode = battle.timerExpired ? 'free' : battle.mode;
  const bonusPct = activeMode === 'timed_2h' ? 0.5 : activeMode === 'timed_3h' ? 0.25 : 0;
  const speedBonusXp = Math.round(baseXp * bonusPct);
  const totalXp = baseXp + speedBonusXp;

  const startLevel = state.level;
  const startXp = state.xp;
  const leveledUp = grantXp(totalXp);
  const endLevel = state.level;
  const endXp = state.xp;

  // Loot: +1 Epic+ pull, +1 Mystery sticker, +1 Boss sticker, +1 Boss Relic (if new)
  state.epicPulls = (state.epicPulls || 0) + 1;
  const mysterySticker = rollRandomSticker(false);
  awardSticker(mysterySticker);
  const bossSticker = getStickerById(boss.stickerId);
  if (bossSticker) awardSticker(bossSticker);

  let unlockedNewRelic = false;
  if (boss.relic && !state.bossRelics.includes(boss.relic.id)) {
    state.bossRelics.push(boss.relic.id);
    unlockedNewRelic = true;
  }

  battle.status = 'completed';
  battle.completedAt = state.currentDate;
  state.bossesDefeatedCount = (state.bossesDefeatedCount || 0) + 1;
  if (state.bossEveDismissedForId === battle.id) {
    state.bossEveDismissedForId = null;
  }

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
    mysterySticker,
    bossSticker,
    unlockedNewRelic,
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
    mysterySticker,
    bossSticker,
    unlockedNewRelic,
  } = data;

  dom.bossVictoryIcon.textContent = boss.avatar;
  dom.bossVictoryTitle.textContent = `${boss.name} Defeated!`;
  dom.bossVictorySubtitle.textContent = `${boss.areaEmoji} ${boss.area} Deep Clean Complete · ${battle.choreIds.length}/${battle.choreIds.length} Tasks`;

  dom.bossVictoryBreakdown.innerHTML = '';
  const rows = [
    [`Boss Tasks (${battle.choreIds.length} × ${BOSS_TILE_XP} XP)`, `+${baseXp} XP`],
    ['Timed Challenge Bonus', speedBonusXp > 0 ? `+${speedBonusXp} XP` : battle.timerExpired ? '0 XP (Converted to Free Fight)' : '0 XP'],
  ];
  rows.forEach(([lbl, val]) => {
    const r = document.createElement('div');
    r.className = 'flex items-center justify-between gap-2';
    r.innerHTML = `<span>${lbl}</span><span class="font-extrabold">${val}</span>`;
    dom.bossVictoryBreakdown.appendChild(r);
  });
  const tot = document.createElement('div');
  tot.className = 'border-t-2 border-dashed border-[#c9a97c] pt-2 mt-1 flex items-center justify-between text-sm font-extrabold text-[#4a2e16]';
  tot.innerHTML = `<span>Total XP Earned</span><span class="text-[#3c6e31]">+${totalXp} XP</span>`;
  dom.bossVictoryBreakdown.appendChild(tot);

  const startNeeded = getXpForNextLevel(startLevel);
  const startPct = Math.min(100, Math.round((startXp / startNeeded) * 100));
  dom.bossVictoryLevelLabel.textContent = `Lv. ${startLevel} · ${getTitleForLevel(startLevel)}`;
  dom.bossVictoryXpText.textContent = `${startXp} / ${startNeeded} XP`;
  dom.bossVictoryXpBar.style.transition = 'none';
  dom.bossVictoryXpBar.style.width = `${startPct}%`;

  dom.bossVictoryLoot.innerHTML = '';
  const lootItems = [
    { icon: '🔮', title: '+1 Epic+ Pull', sub: 'Open in Progress tab' },
    { icon: '🎁', title: '+1 Mystery Sticker', sub: mysterySticker ? mysterySticker.name : 'Added to queue' },
    { icon: bossSticker ? bossSticker.emoji : '🏅', title: bossSticker ? bossSticker.name : 'Boss Sticker', sub: 'Boss Victory Sticker' },
    {
      icon: boss.relic.emoji,
      title: boss.relic.name,
      sub: unlockedNewRelic ? `NEW RELIC! ${boss.relic.perkText}` : `Relic Active: ${boss.relic.perkText}`,
    },
  ];
  lootItems.forEach(item => {
    const box = document.createElement('div');
    box.className = 'rounded-2xl border-2 border-[#c9a97c] bg-[#fffaf0] p-2.5 text-center space-y-0.5';
    box.innerHTML = `
      <div class="text-2xl leading-none">${item.icon}</div>
      <div class="text-xs font-extrabold text-[#4a2e16] leading-tight">${item.title}</div>
      <div class="text-[10px] font-bold text-[#7f5539] leading-tight">${item.sub}</div>
    `;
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

  // Check if timed challenge expired
  if (battle.endsAt && !battle.timerExpired && Date.now() >= battle.endsAt) {
    battle.timerExpired = true;
    battle.mode = 'free';
    saveState();
  }

  // Boss Banner & HP Bar
  const banner = document.createElement('section');
  banner.className = 'scrapbook-card rounded-3xl p-5 space-y-3 relative overflow-hidden';

  const topRow = document.createElement('div');
  topRow.className = 'flex items-center gap-3.5';

  const avatarWrap = document.createElement('div');
  avatarWrap.className = 'relative shrink-0';
  const avatarEl = document.createElement('div');
  avatarEl.className = 'text-5xl leading-none boss-float select-none';
  avatarEl.textContent = boss.avatar;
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
        const bonusTxt = battle.originalMode === 'timed_2h' ? '+50% XP' : '+25% XP';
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

  // Boss HP Bar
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
  root.appendChild(banner);

  // Task Tiles
  const tilesCard = document.createElement('section');
  tilesCard.className = 'scrapbook-card rounded-3xl p-5 space-y-3';
  const tilesHead = document.createElement('div');
  tilesHead.className = 'flex items-center justify-between gap-2';
  tilesHead.innerHTML = `
    <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#5c371c]">Deep-Clean Attack Tiles</h3>
    <span class="text-xs font-extrabold text-[#7f5539]">${doneIds.length} / ${totalTasks} hit</span>
  `;
  tilesCard.appendChild(tilesHead);

  const grid = document.createElement('div');
  grid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2.5';

  let animatingHit = false;
  battle.choreIds.forEach(cid => {
    const ch = boss.chores.find(c => c.id === cid);
    if (!ch) return;
    const isDone = doneIds.includes(cid);

    const tile = document.createElement('button');
    tile.type = 'button';
    tile.disabled = isDone;
    tile.className = `text-left rounded-2xl border-2 p-3.5 flex items-center justify-between gap-3 transition ${
      isDone
        ? 'border-[#6a994e] bg-[#e9f5e1] opacity-70 cursor-default'
        : 'toon-btn border-[#8c5a32] bg-[#fffaf0] hover:bg-[#fff1c9] cursor-pointer'
    }`;

    const left = document.createElement('div');
    left.className = 'flex items-center gap-2.5 min-w-0';
    const ic = document.createElement('span');
    ic.className = 'text-2xl leading-none shrink-0';
    ic.textContent = ch.icon;
    const tx = document.createElement('div');
    tx.className = `text-xs sm:text-sm font-extrabold leading-snug ${
      isDone ? 'line-through text-[#4d6b43]' : 'text-[#4a2e16]'
    }`;
    tx.textContent = ch.title;
    left.appendChild(ic);
    left.appendChild(tx);

    const right = document.createElement('span');
    right.className = `shrink-0 text-[11px] font-extrabold px-2 py-1 rounded-xl border ${
      isDone
        ? 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]'
        : 'bg-[#ffe3d3] text-[#8c2f1b] border-[#e76f51]'
    }`;
    right.textContent = isDone ? '✓ Hit!' : '⚔️ 100 DMG';

    tile.appendChild(left);
    tile.appendChild(right);

    if (!isDone) {
      tile.addEventListener('click', () => {
        if (animatingHit) return;
        animatingHit = true;

        flingTileToBoss(tile, avatarEl, hpWrap, () => {
          if (!battle.completedChoreIds.includes(cid)) {
            battle.completedChoreIds.push(cid);
          }

          // Impact feedback on boss avatar + HP bar
          triggerAnimation(avatarEl, 'boss-hit-shake');
          const dmgPop = document.createElement('span');
          dmgPop.className = 'boss-dmg-pop absolute left-1/2 top-0 text-sm font-black text-[#c1492f] pointer-events-none whitespace-nowrap';
          dmgPop.textContent = '-100 DMG! 💥';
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
              renderBoss();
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

export function renderBoss() {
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
    renderScheduleSetupView(root);
    return;
  }

  const boss = getBossById(active.bossId) || BOSS_CATALOG[0];
  if (active.status === 'active') {
    renderActiveBattleView(root, active, boss);
  } else {
    renderScheduledBossView(root, active, boss);
  }
}
