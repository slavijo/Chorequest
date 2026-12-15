import {
  STICKERS,
  RANDOM_STICKERS,
  DAILY_CHALLENGES,
  PAGES_CONFIG,
  XP_REWARDS,
  BOSS_CATALOG,
  STREAK_SAVER_LEVELS,
  EPIC_PULL_LEVELS,
  CALENDAR_MIN_DATE,
  CALENDAR_MAX_DATE,
  MONTH_NAMES,
  PLANNER_LIBRARY,
  DEFAULT_CHORES,
  getStickerById,
  getXpForNextLevel,
  getTitleForLevel,
} from './catalogs.js';
import { loadRawState, saveRawState, clearRawState } from './storage.js';
import { clearTurboTimer, resetTurboUiState } from './turbo.js';

export let state = loadState();
export let lastAnimatedKey = null;
export let vacationChoresExpanded = false;

export function setState(nextState) {
  state = nextState;
}

export function setLastAnimatedKey(val) {
  lastAnimatedKey = val;
}

export function setVacationChoresExpanded(val) {
  vacationChoresExpanded = Boolean(val);
}

export function clearPersistedState() {
  clearRawState();
}

export function getRealTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialState() {
  const todayKey = getRealTodayKey();
  return {
    activeTab: 'chores',
    progressSubtab: 'record', // 'record' | 'levels'
    theme: 'standard',
    darkMode: false,
    calendarSubtab: 'stickers', // 'stickers' | 'chores'
    calendarView: 'weekly', // 'weekly' | 'monthly' | 'daily'
    menuOpen: false,
    day: 1,
    currentDate: todayKey,
    selectedDate: todayKey,
    windDownDoneToday: false,
    pendingMorningRecap: null,
    showDebugMenu: false,
    soundEnabled: true,
    completedChoreDates: [],
    streakSavedDates: [],
    vacationDates: [],
    choreDayHistory: {},
    level: 1,
    xp: 0,
    levelUpMessage: null,
    endOfDayMessage: null,
    streak: 0,
    streakSavers: 0,
    epicPulls: 0,
    completedToday: false,
    lastEarnedStickerId: null,
    challengeDoneToday: false,
    challengeRewardStickerId: null,
    turboDoneToday: false,
    turboRewardStickerId: null,
    turboChoreId: null,
    turboChoreTitle: null,
    turboChoreSeconds: 120,
    turboEndTimestamp: null,
    nextId: 6,
    chores: DEFAULT_CHORES.map(c => ({ ...c })),
    calendarStickers: {},
    pendingStickers: [],
    streakMilestonesAwarded: [],
    turboCompletedCount: 0,
    windDownStreak: 0,
    windDownDays: [],
    dailyChallengeDays: [],
    wdWeekAwarded: [],
    dcWeekAwarded: [],
    collector10Awarded: false,
    stickerCounts: Object.fromEntries(STICKERS.map(st => [st.id, 0])),
    stickerInventory: Object.fromEntries(STICKERS.map(st => [st.id, 0])),
    scrapbookPages: Array.from({ length: PAGES_CONFIG.length }, () => []),
    currentPageIndex: 0,
    bossBattles: [],
    bossesDefeatedCount: 0,
    bossRelics: [],
    bossNoticeSeenDate: null,
    bossEveDismissedForId: null,
    tdBestWave: 0,
    tdTotalKills: 0
  };
}

export function normalizeLoadedState(parsed) {
    if (!parsed || typeof parsed !== 'object') return createInitialState();
    const normalizedCalendar = {};
    if (parsed.calendarStickers && typeof parsed.calendarStickers === 'object') {
      Object.entries(parsed.calendarStickers).forEach(([k, v]) => {
        const key = /^\d+$/.test(k) ? `2026-12-${String(Number(k)).padStart(2, '0')}` : k;
        normalizedCalendar[key] = Array.isArray(v) ? v : [v];
      });
    }
    const fallbackToday = getRealTodayKey();
    const migratedPending = Array.isArray(parsed.pendingStickers)
      ? parsed.pendingStickers.map(p => ({
          ...p,
          day: typeof p.day === 'number' ? `2026-12-${String(p.day).padStart(2, '0')}` : (p.day || fallbackToday)
        }))
      : [];
    const loadedChores = Array.isArray(parsed.chores) ? parsed.chores.map(c => {
      if (c.title === 'Take out the trash' && !Array.isArray(c.daysOfWeek)) {
        return { ...c, daysOfWeek: [0, 1, 2, 4, 5, 6] };
      }
      return c;
    }) : DEFAULT_CHORES.map(c => ({ ...c }));
    if (!loadedChores.some(c => c.title === 'Take trash to curb')) {
      loadedChores.push({
        id: (parsed.nextId || 5),
        title: 'Take trash to curb',
        icon: '🚛',
        effort: 1,
        xpValue: 15,
        done: false,
        daysOfWeek: [1, 5]
      });
      parsed.nextId = (parsed.nextId || 5) + 1;
    }
    return {
      ...createInitialState(),
      ...parsed,
      chores: loadedChores,
      currentDate: parsed.currentDate || fallbackToday,
      selectedDate: parsed.selectedDate || parsed.currentDate || fallbackToday,
      completedChoreDates: Array.isArray(parsed.completedChoreDates) ? parsed.completedChoreDates : [],
      streakSavedDates: Array.isArray(parsed.streakSavedDates) ? parsed.streakSavedDates : [],
      vacationDates: Array.isArray(parsed.vacationDates) ? parsed.vacationDates : [],
      choreDayHistory: parsed.choreDayHistory && typeof parsed.choreDayHistory === 'object' ? parsed.choreDayHistory : {},
      calendarStickers: normalizedCalendar,
      pendingStickers: migratedPending,
      streakMilestonesAwarded: Array.isArray(parsed.streakMilestonesAwarded) ? parsed.streakMilestonesAwarded : [],
      windDownDays: Array.isArray(parsed.windDownDays) ? parsed.windDownDays : [],
      dailyChallengeDays: Array.isArray(parsed.dailyChallengeDays) ? parsed.dailyChallengeDays : [],
      wdWeekAwarded: Array.isArray(parsed.wdWeekAwarded) ? parsed.wdWeekAwarded : [],
      dcWeekAwarded: Array.isArray(parsed.dcWeekAwarded) ? parsed.dcWeekAwarded : [],
      stickerCounts: {
        ...Object.fromEntries(STICKERS.map(st => [st.id, 0])),
        ...(parsed.stickerCounts || {})
      },
      stickerInventory: {
        ...Object.fromEntries(STICKERS.map(st => [st.id, 0])),
        ...(parsed.stickerInventory || parsed.stickerCounts || {})
      },
      scrapbookPages: Array.from({ length: PAGES_CONFIG.length }, (_, i) =>
        Array.isArray(parsed.scrapbookPages) && Array.isArray(parsed.scrapbookPages[i])
          ? parsed.scrapbookPages[i]
          : []
      ),
      currentPageIndex: typeof parsed.currentPageIndex === 'number' ? parsed.currentPageIndex : 0,
      bossBattles: Array.isArray(parsed.bossBattles) ? parsed.bossBattles : [],
      bossesDefeatedCount: Number(parsed.bossesDefeatedCount) || 0,
      bossRelics: Array.isArray(parsed.bossRelics) ? parsed.bossRelics : [],
      bossNoticeSeenDate: parsed.bossNoticeSeenDate || null,
      bossEveDismissedForId: parsed.bossEveDismissedForId || null,
      tdBestWave: Number(parsed.tdBestWave) || 0,
      tdTotalKills: Number(parsed.tdTotalKills) || 0,
      darkMode: Boolean(parsed.darkMode),
      soundEnabled: parsed.soundEnabled !== false,
      menuOpen: false
    };
}

const LEGACY_STICKER_ID_MAP = {
  star: 'lv1_common',
  sprout: 'lv1_uncommon',
  bolt: 'lv1_rare',
  dragon: 'lv1_epic',
  crown: 'lv1_legendary',
  berry: 'lv2_common',
  mushroom: 'lv2_uncommon',
  bee: 'lv2_rare',
  fox: 'lv2_epic',
  rainbow: 'lv2_legendary',
};

function migrateStickerId(id) {
  return LEGACY_STICKER_ID_MAP[id] || id;
}

function migrateStickerCountMap(mapObj) {
  const out = {};
  if (!mapObj || typeof mapObj !== 'object') return out;
  Object.entries(mapObj).forEach(([k, v]) => {
    const mk = migrateStickerId(k);
    out[mk] = (out[mk] || 0) + (Number(v) || 0);
  });
  return out;
}

export function loadState() {
  try {
    const raw = loadRawState();
    if (!raw) return createInitialState();
    return normalizeLoadedState(JSON.parse(raw));
  } catch (err) {
    return createInitialState();
  }
}

export function saveState() {
  saveRawState(state);
}

export function syncToRealDate() {
  const realToday = getRealTodayKey();
  if (state.currentDate >= realToday) return false;

  // If brand-new untouched state from an older build, snap cleanly to realToday
  const hasProgress =
    state.day > 1 ||
    state.streak > 0 ||
    state.completedToday ||
    state.windDownDoneToday ||
    state.xp > 0 ||
    state.level > 1 ||
    Object.keys(state.calendarStickers || {}).length > 0;

  if (!hasProgress) {
    state.currentDate = realToday;
    state.selectedDate = realToday;
    saveState();
    return true;
  }

  let guard = 0;
  while (state.currentDate < realToday && guard < 366) {
    const shouldGrantBanked = !state.windDownDoneToday;
    advanceDayCore(shouldGrantBanked, true);
    guard += 1;
  }
  state.selectedDate = state.currentDate;
  saveState();
  return true;
}

export function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(key) {
  const dt = parseDateKey(key);
  return `${MONTH_NAMES[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
}

export function addDaysToKey(key, delta) {
  const dt = parseDateKey(key);
  dt.setDate(dt.getDate() + delta);
  const nextKey = formatDateKey(dt);
  if (nextKey < CALENDAR_MIN_DATE) return CALENDAR_MIN_DATE;
  if (nextKey > CALENDAR_MAX_DATE) return CALENDAR_MAX_DATE;
  return nextKey;
}

export function getWeekRangeForDate(dateKey) {
  const dt = parseDateKey(dateKey);
  const sunday = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - dt.getDay());
  const days = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + i);
    const k = formatDateKey(cur);
    days.push(k >= CALENDAR_MIN_DATE && k <= CALENDAR_MAX_DATE ? k : null);
  }
  const weekKey = formatDateKey(sunday);
  return { weekRow: weekKey, days };
}

export function getChoresForDate(dateKey) {
  const dt = parseDateKey(dateKey);
  const weekday = dt.getDay();
  const weekOfMonth = Math.min(4, Math.ceil(dt.getDate() / 7));
  return state.chores.filter(c => {
    const dayOk = !Array.isArray(c.daysOfWeek) || c.daysOfWeek.includes(weekday);
    const weekOk = !Array.isArray(c.weekIndices) || c.weekIndices.includes(weekOfMonth);
    return dayOk && weekOk;
  });
}

export function getChoreStatsForDate(dateKey) {
  const scheduled = getChoresForDate(dateKey);
  if (dateKey === state.currentDate) {
    return {
      done: scheduled.filter(c => c.done).length,
      total: scheduled.length,
      items: scheduled.map(c => ({ title: c.title, icon: c.icon, done: c.done }))
    };
  }
  if (dateKey < state.currentDate) {
    const hist = state.choreDayHistory[dateKey];
    if (hist) {
      return {
        done: hist.done,
        total: hist.total,
        items: Array.isArray(hist.items)
          ? hist.items
          : scheduled.map(c => ({ title: c.title, icon: c.icon, done: hist.done === hist.total && hist.total > 0 }))
      };
    }
    const total = scheduled.length;
    const allDone = state.completedChoreDates.includes(dateKey) && total > 0;
    return {
      done: allDone ? total : 0,
      total,
      items: scheduled.map(c => ({ title: c.title, icon: c.icon, done: allDone }))
    };
  }
  return {
    done: 0,
    total: scheduled.length,
    items: scheduled.map(c => ({ title: c.title, icon: c.icon, done: false }))
  };
}

export function getTotalPlacedStickers() {
  return Object.values(state.calendarStickers).reduce((sum, list) => sum + list.length, 0);
}

export function isVacationToday() {
  return state.vacationDates.includes(state.currentDate);
}

export function getTodaysChallenge() {
  if (isVacationToday()) {
    return 'Enjoy your vacation 🏝️';
  }
  return DAILY_CHALLENGES[(state.day - 1) % DAILY_CHALLENGES.length];
}

export function rollRandomSticker(useBonusOdds = false) {
  const pool = RANDOM_STICKERS.filter(st => st.unlockLevel <= state.level);
  const totalWeight = pool.reduce(
    (sum, st) => sum + (useBonusOdds ? st.bonusWeight : st.weight),
    0
  );
  let roll = Math.random() * totalWeight;
  for (const sticker of pool) {
    roll -= useBonusOdds ? sticker.bonusWeight : sticker.weight;
    if (roll <= 0) {
      return sticker;
    }
  }
  return pool[0] || RANDOM_STICKERS[0];
}

export function rollOneEpicPlusSticker() {
  const pool = RANDOM_STICKERS.filter(
    st => st.unlockLevel <= state.level && (st.rarity === 'Epic' || st.rarity === 'Legendary')
  );
  if (pool.length === 0) return null;
  const totalWeight = pool.reduce((sum, st) => sum + st.weight, 0);
  let roll = Math.random() * totalWeight;
  let picked = pool[0];
  for (const st of pool) {
    roll -= st.weight;
    if (roll <= 0) {
      picked = st;
      break;
    }
  }
  return picked;
}

export function awardSticker(sticker) {
  if (!sticker) return;
  state.pendingStickers.push({ stickerId: sticker.id, day: state.currentDate });
}

export function checkCollector10Achievement() {
  if (state.collector10Awarded) return;
  const totalCollected = Object.values(state.stickerCounts).reduce((sum, n) => sum + n, 0);
  if (totalCollected >= 10) {
    state.collector10Awarded = true;
    awardSticker(getStickerById('collector_10'));
  }
}

export function calculateTodayBankedXp() {
  if (state.windDownDoneToday) return 0;
  const todayChores = getChoresForDate(state.currentDate);
  const doneCount = todayChores.filter(c => c.done).length;
  const allDone = todayChores.length > 0 && doneCount === todayChores.length;
  let total = todayChores
    .filter(c => c.done)
    .reduce((sum, c) => sum + (typeof c.xpValue === 'number' ? c.xpValue : XP_REWARDS.chore), 0);
  if (allDone) total += XP_REWARDS.allChoresBonus + getRelicBonusXp('allChoresBonus');
  const vac = isVacationToday();
  if (state.challengeDoneToday) total += (vac ? XP_REWARDS.vacationDailyChallenge : XP_REWARDS.dailyChallenge) + getRelicBonusXp('dailyChallenge');
  if (state.turboDoneToday) total += (vac ? XP_REWARDS.vacationMeditation : XP_REWARDS.turboChallenge) + getRelicBonusXp('turboChallenge');
  return total;
}

export function grantXp(amount) {
  if (amount <= 0) return false;
  state.xp += amount;
  let leveledUp = false;
  while (state.xp >= getXpForNextLevel(state.level)) {
    state.xp -= getXpForNextLevel(state.level);
    state.level += 1;
    leveledUp = true;
    if (STREAK_SAVER_LEVELS.includes(state.level)) {
      state.streakSavers = (state.streakSavers || 0) + 1;
    }
    if (EPIC_PULL_LEVELS[state.level]) {
      state.epicPulls = (state.epicPulls || 0) + EPIC_PULL_LEVELS[state.level];
    }
  }
  if (leveledUp) {
    state.levelUpMessage = `Level Up! You reached Lv. ${state.level} — ${getTitleForLevel(state.level)}!`;
  }
  return leveledUp;
}

export function advanceDayCore(grantBankedXp, skipRender = false) {
  const todayChores = getChoresForDate(state.currentDate);
  state.choreDayHistory[state.currentDate] = {
    done: todayChores.filter(c => c.done).length,
    total: todayChores.length,
    items: todayChores.map(c => ({ title: c.title, icon: c.icon, done: c.done }))
  };
  if (grantBankedXp) {
    // Passive day end without Wind Down breaks the Wind Down streak
    state.windDownStreak = 0;
  }
  const finishedDay = state.day;
  const finishedDate = state.currentDate;
  const startLevel = state.level;
  const startXp = state.xp;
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
  const earnedToday = grantBankedXp ? (choreXp + allBonusXp + dcXp + tcXp) : 0;

  state.levelUpMessage = null;
  state.endOfDayMessage = null;

  if (grantBankedXp && (earnedToday > 0 || state.pendingStickers.length > 0)) {
    const leveledUp = earnedToday > 0 ? grantXp(earnedToday) : false;
    state.pendingMorningRecap = {
      day: finishedDay,
      date: finishedDate,
      doneCount,
      totalChores,
      choreXp,
      allBonusXp,
      dcXp,
      tcXp,
      totalGained: earnedToday,
      startLevel,
      startXp,
      endLevel: state.level,
      endXp: state.xp,
      leveledUp
    };
  }

  clearTurboTimer();
  resetTurboUiState();

  if (!state.completedToday) {
    if (state.vacationDates.includes(state.currentDate)) {
      state.streak += 1;
      state.endOfDayMessage = state.endOfDayMessage
        ? `${state.endOfDayMessage} · 🏝️ Vacation day! Streak +1 (${state.streak}d)`
        : `🏝️ Vacation day! Streak increased to ${state.streak}d!`;
    } else if (state.streak > 0 && (state.streakSavers || 0) > 0) {
      state.streakSavers -= 1;
      if (!state.streakSavedDates.includes(state.currentDate)) {
        state.streakSavedDates.push(state.currentDate);
      }
      state.endOfDayMessage = state.endOfDayMessage
        ? `${state.endOfDayMessage} · 🛡️ Streak Saver kept your ${state.streak}-day streak!`
        : `🛡️ Streak Saver used! Your ${state.streak}-day streak is safe!`;
    } else if (state.streak > 0) {
      state.streak = 0;
    }
  }
  setVacationChoresExpanded(false);
  state.day += 1;
  state.currentDate = addDaysToKey(state.currentDate, 1);
  state.selectedDate = state.currentDate;
  state.completedToday = false;
  state.lastEarnedStickerId = null;
  state.challengeDoneToday = false;
  state.challengeRewardStickerId = null;
  state.turboDoneToday = false;
  state.turboRewardStickerId = null;
  state.turboChoreId = null;
  state.turboChoreTitle = null;
  state.windDownDoneToday = false;
  state.chores.forEach(c => {
    c.done = false;
  });
  if (!skipRender) {
    saveState();
    // Caller renders when skipRender is false
  }
}


export function getActiveBossBattle() {
  if (!Array.isArray(state.bossBattles)) return null;
  return state.bossBattles.find(b => b && (b.status === 'scheduled' || b.status === 'active')) || null;
}

export function getDaysBetweenDateKeys(fromKey, toKey) {
  const fromDt = parseDateKey(fromKey);
  const toDt = parseDateKey(toKey);
  return Math.round((toDt - fromDt) / 86400000);
}

export function getRelicBonusXp(bonusType) {
  if (!Array.isArray(state.bossRelics) || state.bossRelics.length === 0) return 0;
  let bonus = 0;
  for (const boss of BOSS_CATALOG) {
    if (boss.relic && boss.relic.bonusType === bonusType && state.bossRelics.includes(boss.relic.id)) {
      bonus += boss.relic.bonusXp;
    }
  }
  return bonus;
}

export function addDaysToDateKey(dateKey, days) {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + days);
  return formatDateKey(dt);
}
