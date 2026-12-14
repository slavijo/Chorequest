import { toggleChore } from './ui/chores.js';
import { getTurboSecondsForChore } from './catalogs.js';
import { state, saveState, getChoresForDate, isVacationToday, rollRandomSticker, awardSticker } from './state.js';
import { render, renderTurboOnly } from './ui/render.js';

export let turboStatus = 'idle';
export let turboRemainingSeconds = 0;
export let turboEndTimestamp = null;
let turboIntervalId = null;
let turboWakeLock = null;

export function setTurboStatus(status) {
  turboStatus = status;
}

export function setTurboRemainingSeconds(secs) {
  turboRemainingSeconds = secs;
}

export function setTurboEndTimestamp(ts) {
  turboEndTimestamp = ts;
}

export function resetTurboUiState() {
  turboStatus = 'idle';
  turboRemainingSeconds = 0;
}

export async function requestTurboWakeLock() {
  try {
    if ('wakeLock' in navigator && !turboWakeLock) {
      turboWakeLock = await navigator.wakeLock.request('screen');
      turboWakeLock.addEventListener('release', () => {
        turboWakeLock = null;
      });
    }
  } catch (err) {
    // Ignore if Wake Lock is unsupported or blocked
  }
}

export function releaseTurboWakeLock() {
  try {
    if (turboWakeLock) {
      turboWakeLock.release();
      turboWakeLock = null;
    }
  } catch (err) {
    turboWakeLock = null;
  }
}

export function clearTurboTimer() {
  if (turboIntervalId !== null) {
    clearInterval(turboIntervalId);
    turboIntervalId = null;
  }
  turboEndTimestamp = null;
  if (state) state.turboEndTimestamp = null;
  releaseTurboWakeLock();
}

export function getTodaysTurboChallenge() {
  if (isVacationToday()) {
    return {
      choreId: null,
      title: '3 Minutes of Meditation 🧘',
      seconds: 180,
      allDone: false,
      isMeditation: true
    };
  }
  if (state.turboDoneToday && state.turboChoreTitle) {
    return {
      choreId: state.turboChoreId,
      title: state.turboChoreTitle,
      seconds: state.turboChoreSeconds || 120,
      allDone: false
    };
  }
  const todayChores = getChoresForDate(state.currentDate);
  const unfinished = todayChores.filter(c => !c.done);
  if (unfinished.length === 0) {
    return { choreId: null, title: 'All chores done today!', seconds: 0, allDone: true };
  }

  let target = unfinished.find(c => c.id === state.turboChoreId);
  if (!target) {
    target = unfinished[(state.day - 1) % unfinished.length];
    state.turboChoreId = target.id;
    if (turboStatus === 'running') {
      clearTurboTimer();
      turboStatus = 'idle';
    }
  }
  const secs = getTurboSecondsForChore(target);
  state.turboChoreTitle = target.title;
  state.turboChoreSeconds = secs;
  return {
    choreId: target.id,
    title: `${target.icon || '✨'} ${target.title}`,
    seconds: secs,
    allDone: false
  };
}

export function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function startTurboInterval(turbo) {
  if (turboIntervalId !== null) clearInterval(turboIntervalId);
  const syncTurboTick = () => {
    if (turboStatus !== 'running' || !turboEndTimestamp) return;
    const secsLeft = Math.max(0, Math.ceil((turboEndTimestamp - Date.now()) / 1000));
    if (secsLeft === turboRemainingSeconds && secsLeft > 0) return;
    turboRemainingSeconds = secsLeft;
    if (turboRemainingSeconds <= 0) {
      turboRemainingSeconds = 0;
      clearTurboTimer();
      if (turbo.isMeditation) {
        const bonus = rollRandomSticker(true);
        state.turboDoneToday = true;
        state.turboRewardStickerId = bonus.id;
        turboStatus = 'done';
        awardSticker(bonus);
        saveState();
        render();
        return;
      } else {
        turboStatus = 'expired';
        saveState();
      }
    }
    renderTurboOnly();
  };
  turboIntervalId = setInterval(syncTurboTick, 250);
}

export function restoreTurboTimerIfRunning() {
  if (state.turboDoneToday) {
    turboStatus = 'done';
    return;
  }
  if (!state.turboEndTimestamp) return;
  const turbo = getTodaysTurboChallenge();
  if (turbo.allDone) {
    state.turboEndTimestamp = null;
    return;
  }
  const secsLeft = Math.ceil((state.turboEndTimestamp - Date.now()) / 1000);
  if (secsLeft > 0) {
    turboEndTimestamp = state.turboEndTimestamp;
    turboRemainingSeconds = secsLeft;
    turboStatus = 'running';
    requestTurboWakeLock();
    startTurboInterval(turbo);
  } else {
    state.turboEndTimestamp = null;
    if (turbo.isMeditation) {
      const bonus = rollRandomSticker(true);
      state.turboDoneToday = true;
      state.turboRewardStickerId = bonus.id;
      turboStatus = 'done';
      awardSticker(bonus);
    } else {
      turboStatus = 'expired';
    }
    saveState();
  }
}

export function handleTurboButtonClick() {
  if (state.turboDoneToday) return;
  const turbo = getTodaysTurboChallenge();
  if (turbo.allDone) return;

  if (turboStatus === 'idle' || turboStatus === 'expired') {
    clearTurboTimer();
    turboRemainingSeconds = turbo.seconds;
    turboEndTimestamp = Date.now() + turbo.seconds * 1000;
    state.turboEndTimestamp = turboEndTimestamp;
    turboStatus = 'running';
    saveState();
    requestTurboWakeLock();
    renderTurboOnly();
    startTurboInterval(turbo);
  } else if (turboStatus === 'running') {
    clearTurboTimer();
    if (turbo.isMeditation) {
      // Cancel meditation early
      turboStatus = 'idle';
      turboRemainingSeconds = 0;
      renderTurboOnly();
      return;
    }
    const elapsed = turbo.seconds - turboRemainingSeconds;
    const bonus = rollRandomSticker(true);
    state.turboDoneToday = true;
    state.turboRewardStickerId = bonus.id;
    state.turboCompletedCount += 1;
    turboStatus = 'done';
    awardSticker(bonus);

    if (turbo.choreId) {
      const matchedChore = state.chores.find(c => c.id === turbo.choreId);
      if (matchedChore && !matchedChore.done) {
        /* handled via callback or direct import */ toggleChore(matchedChore.id);
      }
    }

    if (elapsed < turbo.seconds * 0.25) {
      awardSticker(getStickerById('turbo_fast25'));
    } else if (elapsed < turbo.seconds * 0.5) {
      awardSticker(getStickerById('turbo_fast50'));
    }
    if (state.turboCompletedCount % 5 === 0) {
      awardSticker(getStickerById('turbo_5x'));
    }

    saveState();
    render();
  }
}
