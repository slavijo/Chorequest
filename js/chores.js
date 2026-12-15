import { XP_REWARDS, STREAK_STICKERS, getStickerById, createChoreVisual } from '../catalogs.js';
import { dom } from '../dom.js';
import { svgIcon } from './icons.js';
import {
  state,
  saveState,
  getChoresForDate,
  isVacationToday,
  getTodaysChallenge,
  rollRandomSticker,
  awardSticker,
  calculateTodayBankedXp,
  getWeekRangeForDate,
  formatReadableDate,
  vacationChoresExpanded,
} from '../state.js';
import { getXpForNextLevel, getTitleForLevel } from '../catalogs.js';
import {
  turboStatus,
  turboRemainingSeconds,
  getTodaysTurboChallenge,
  formatTime,
  setTurboStatus,
} from '../turbo.js';
import { render, triggerAnimation } from './render.js';
import { playChorePop } from '../sfx.js';
import { renderBossTelegraphBanner } from './boss.js';

export function renderDailyChallenge() {
  dom.challengeTitle.textContent = getTodaysChallenge();

  if (state.challengeDoneToday) {
    dom.challengeRewardText.textContent =
      'Completed! You earned a Mystery Sticker — visit the Stickers tab to reveal & stick it!';
    dom.challengeBtn.textContent = 'Completed ✓';
    dom.challengeBtn.disabled = true;
    dom.challengeBtn.className =
      'w-full h-10 flex items-center justify-center rounded-xl text-xs font-extrabold bg-[#dff2d8] text-[#2d4f27] border-[2.5px] border-[#6a994e] cursor-default';
  } else {
    dom.challengeRewardText.textContent = isVacationToday()
      ? 'Vacation bonus (+10 XP) + a Mystery Sticker!'
      : 'Complete at your own pace for a bonus sticker roll!';
    dom.challengeBtn.textContent = 'Complete Challenge';
    dom.challengeBtn.disabled = false;
    dom.challengeBtn.className =
      'toon-btn shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer bg-[#f4a261] hover:bg-[#ee9248] text-[#4a2e16]';
  }
}

export function renderTurboChallenge() {
  const turbo = getTodaysTurboChallenge();
  dom.turboTitle.textContent = turbo.title;

  if (state.turboDoneToday) {
    setTurboStatus('done');
    dom.turboBtnLabel.textContent = 'Completed';
    dom.turboTimerBadge.textContent = '✓';
    dom.turboRewardText.textContent =
      'Speed bonus! You earned a Mystery Sticker — visit the Progress tab to reveal & stick it!';
    dom.turboBtn.disabled = true;
    dom.turboBtn.className =
      'shrink-0 w-[116px] h-[100px] flex flex-col items-center justify-center gap-1 rounded-2xl bg-[#dff2d8] text-[#2d4f27] border-[2.5px] border-[#6a994e] cursor-default px-2';
  } else if (turbo.allDone) {
    dom.turboBtnLabel.textContent = 'Done';
    dom.turboTimerBadge.textContent = '✓';
    dom.turboRewardText.textContent = 'All of today\'s chores are already finished!';
    dom.turboBtn.disabled = true;
    dom.turboBtn.className =
      'shrink-0 w-[116px] h-[100px] flex flex-col items-center justify-center gap-1 rounded-2xl bg-[#f3e5c7] text-[#8c6d4e] border-[2.5px] border-[#c9a97c] opacity-75 cursor-default px-2';
  } else if (turboStatus === 'running') {
    dom.turboBtnLabel.textContent = turbo.isMeditation ? 'Cancel' : 'Complete';
    dom.turboTimerBadge.textContent = formatTime(turboRemainingSeconds);
    dom.turboRewardText.textContent = turbo.isMeditation
      ? 'Breathe & relax... completes automatically at 00:00 (+15 XP)!'
      : 'Go, go, go! Finish this chore & click Complete before 00:00!';
    dom.turboBtn.disabled = false;
    dom.turboBtn.className = turbo.isMeditation
      ? 'toon-btn shrink-0 w-[116px] h-[100px] flex flex-col items-center justify-center gap-1 rounded-2xl cursor-pointer bg-[#4a6fa5] hover:bg-[#3a5a8a] text-white px-2'
      : 'toon-btn shrink-0 w-[116px] h-[100px] flex flex-col items-center justify-center gap-1 rounded-2xl cursor-pointer bg-[#6a994e] hover:bg-[#588157] text-white px-2';
  } else if (turboStatus === 'expired') {
    dom.turboBtnLabel.textContent = 'Retry';
    dom.turboTimerBadge.textContent = '00:00';
    dom.turboRewardText.textContent = "Time's up! Hit Retry to start the countdown again.";
    dom.turboBtn.disabled = false;
    dom.turboBtn.className =
      'toon-btn shrink-0 w-[116px] h-[100px] flex flex-col items-center justify-center gap-1 rounded-2xl cursor-pointer bg-[#f4a261] hover:bg-[#ee9248] text-[#4a2e16] px-2';
  } else {
    dom.turboBtnLabel.textContent = 'Start';
    dom.turboTimerBadge.textContent = formatTime(turbo.seconds);
    dom.turboRewardText.textContent = turbo.isMeditation
      ? 'Hit Start and relax until 00:00 for +15 XP & a Mystery Sticker!'
      : 'Beat this scheduled chore before the timer runs out for a bonus sticker!';
    dom.turboBtn.disabled = false;
    dom.turboBtn.className =
      'toon-btn shrink-0 w-[116px] h-[100px] flex flex-col items-center justify-center gap-1 rounded-2xl cursor-pointer bg-[#ff7b54] hover:bg-[#f2643b] text-white px-2';
  }
}

export function renderMenu() {
  dom.choreMenuBtn.setAttribute('aria-expanded', state.menuOpen ? 'true' : 'false');
  if (state.menuOpen) {
    dom.choreMenuDropdown.classList.remove('hidden');
    triggerAnimation(dom.choreMenuDropdown, 'menu-pop-in-tr');
  } else {
    dom.choreMenuDropdown.classList.add('hidden');
  }
  dom.choresSubtitle.textContent = 'Tap a tile to mark it complete';
}

export function renderHeaderAndChores() {
  renderBossTelegraphBanner();
  dom.dayLabel.textContent = `${formatReadableDate(state.currentDate)} (Day ${state.day})`;
  dom.levelTitleBadge.innerHTML = `${svgIcon('star', 'w-3.5 h-3.5', 'mr-1')}<span>Lv. ${state.level} · ${getTitleForLevel(state.level)}</span>`;
  const vacToday = isVacationToday();
  if (vacToday) {
    dom.streakCounterBox.className =
      'w-full flex items-center justify-center gap-2 bg-[#d8effc] border-[2.5px] border-[#3a86b8] px-2.5 py-1.5 rounded-2xl shadow-[0_3px_0_#4ea8de]';
    dom.streakCount.className = 'text-lg font-bold text-[#1d4e7a] leading-none font-toon';
  } else {
    dom.streakCounterBox.className =
      'w-full flex items-center justify-center gap-2 bg-[#fff1c9] border-[2.5px] border-[#8c5a32] px-2.5 py-1.5 rounded-2xl shadow-[0_3px_0_#c48f45]';
    dom.streakCount.className = 'text-lg font-bold text-[#9c4221] leading-none font-toon';
  }
  dom.streakCount.textContent = state.streak;

  if (state.windDownDoneToday) {
    dom.windDownBtn.disabled = true;
    dom.windDownBtn.className =
      'w-full bg-[#e8d2ab] text-[#6b4226] border-2 border-[#b08968] font-extrabold px-2 py-1.5 rounded-xl cursor-default flex flex-col items-center justify-center leading-tight opacity-80';
    dom.windDownBtn.innerHTML = `<span class="text-[11px] flex items-center gap-1">${svgIcon('moon', 'w-3.5 h-3.5')}<span>Wound Down ✓</span></span><span class="text-[10px] font-bold">See you tomorrow!</span>`;
  } else {
    dom.windDownBtn.disabled = false;
    dom.windDownBtn.className =
      'toon-btn w-full bg-[#5e548e] hover:bg-[#4c4378] text-white font-extrabold px-2 py-1.5 rounded-xl cursor-pointer flex flex-col items-center justify-center leading-tight';
    dom.windDownBtn.innerHTML = `<span class="text-[11px] flex items-center gap-1">${svgIcon('moon', 'w-3.5 h-3.5')}<span>Wind Down</span></span><span class="text-[10px] font-bold text-[#e6dff5]">(+10 XP)</span>`;
  }
  if ((state.streakSavers || 0) > 0) {
    dom.streakSaverBadge.innerHTML = `${svgIcon('shield', 'w-3 h-3', 'mr-0.5')}${state.streakSavers}`;
    dom.streakSaverBadge.classList.remove('hidden');
  } else {
    dom.streakSaverBadge.classList.add('hidden');
  }

  const visibleChores = getChoresForDate(state.currentDate);
  const todayChores = getChoresForDate(state.currentDate);
  const total = todayChores.length;
  const doneCount = todayChores.filter(c => c.done).length;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  dom.progressText.textContent = `${doneCount} / ${total} done`;
  dom.progressBar.style.width = `${percent}%`;

  const neededXp = getXpForNextLevel(state.level);
  const xpPercent = Math.min(100, Math.round((state.xp / neededXp) * 100));
  dom.xpLabel.textContent = `Level ${state.level} XP`;
  dom.xpText.textContent = `${state.xp} / ${neededXp} XP`;
  dom.xpBar.style.width = `${xpPercent}%`;

  const bankedXp = calculateTodayBankedXp();
  if (bankedXp > 0) {
    dom.bankedXpBadge.textContent = `(+${bankedXp} XP banked)`;
    dom.bankedXpBadge.classList.remove('hidden');
  } else {
    dom.bankedXpBadge.classList.add('hidden');
  }

  if (state.levelUpMessage) {
    dom.levelUpText.textContent = state.levelUpMessage;
    dom.levelUpBanner.classList.remove('hidden');
  } else if (state.endOfDayMessage) {
    dom.levelUpText.textContent = state.endOfDayMessage;
    dom.levelUpBanner.classList.remove('hidden');
  } else {
    dom.levelUpBanner.classList.add('hidden');
  }

  if (state.completedToday && total > 0 && doneCount === total) {
    dom.celebrationText.textContent =
      'All chores done! Streak +1 and you earned a Mystery Sticker — visit the Stickers tab to reveal & stick it!';
    dom.celebrationBanner.classList.remove('hidden');
  } else {
    dom.celebrationBanner.classList.add('hidden');
  }

  renderDailyChallenge();
  renderTurboChallenge();
  renderMenu();

  if (vacToday) {
    dom.toggleVacationChoresBtn.classList.remove('hidden');
    dom.toggleVacationChoresBtn.textContent = vacationChoresExpanded ? 'Hide Chores' : 'Show Chores';
    dom.choresSubtitle.textContent = vacationChoresExpanded
      ? 'Vacation Day — chores are optional!'
      : 'Vacation Day — tap Show Chores if you want to do any!';
    if (!vacationChoresExpanded) {
      dom.choreList.classList.add('hidden');
      dom.emptyState.classList.add('hidden');
      return;
    }
    dom.choreList.classList.remove('hidden');
  } else {
    dom.toggleVacationChoresBtn.classList.add('hidden');
    dom.choreList.classList.remove('hidden');
  }

  dom.choreList.innerHTML = '';

  if (visibleChores.length === 0) {
    dom.emptyState.classList.remove('hidden');
  } else {
    dom.emptyState.classList.add('hidden');
    visibleChores.forEach((chore, idx) => {
      const tile = document.createElement('div');
      tile.dataset.choreId = chore.id;
      const tiltClass = idx % 2 === 0 ? 'chore-tile-tilt-even' : 'chore-tile-tilt-odd';
      tile.className = `relative rounded-2xl border-[2.5px] p-4 flex flex-col items-center justify-center text-center gap-2 cursor-pointer select-none transition active:translate-y-[2px] ${tiltClass} ${
        chore.done
          ? 'bg-[#dff2d8] border-[#588157] shadow-[0_2px_0_#588157]'
          : 'bg-[#fff6e5] border-[#8c5a32] shadow-[0_3px_0_#b68b5a] hover:bg-[#ffefd1]'
      }`;

      const badge = document.createElement('span');
      badge.className = `absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold transition border-2 ${
        chore.done
          ? 'bg-[#6a994e] border-[#3c5e2b] text-white'
          : 'border-[#b08968] bg-white text-transparent'
      }`;
      badge.textContent = '✓';
      tile.appendChild(badge);
      tile.addEventListener('click', () => toggleChore(chore.id));

      const iconEl = createChoreVisual(chore.icon || '✨', 'w-11 h-11', 'text-3xl', 'mt-1');

      const titleEl = document.createElement('div');
      titleEl.textContent = chore.title;
      titleEl.className = `text-sm font-bold leading-snug break-words w-full ${
        chore.done ? 'line-through text-[#6b7f62]' : 'text-[#4a2e16]'
      }`;

      const xpVal = typeof chore.xpValue === 'number' ? chore.xpValue : XP_REWARDS.chore;
      const xpTag = document.createElement('span');
      xpTag.textContent = `+${xpVal} XP`;
      xpTag.className = `text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
        chore.done
          ? 'bg-[#c7e8b9] text-[#2d4f27] border-[#6a994e]'
          : 'bg-[#ffe89e] text-[#7a3e0e] border-[#c9a97c]'
      }`;

      tile.appendChild(iconEl);
      tile.appendChild(titleEl);
      tile.appendChild(xpTag);
      dom.choreList.appendChild(tile);
    });
  }
}

export function spawnChoreParticles(tileEl) {
  if (!tileEl) return;
  const symbols = ['✨', '⭐', '🌟', '💫', '🍃'];
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('span');
    p.className = 'xp-particle';
    p.textContent = symbols[i % symbols.length];
    const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
    const distance = 28 + Math.random() * 28;
    const tx = Math.round(Math.cos(angle) * distance);
    const ty = Math.round(Math.sin(angle) * distance - 8);
    const rot = Math.round((Math.random() - 0.5) * 140);
    p.style.setProperty('--tx', `${tx}px`);
    p.style.setProperty('--ty', `${ty}px`);
    p.style.setProperty('--rot', `${rot}deg`);
    tileEl.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}

export function toggleChore(id) {
  const chore = state.chores.find(c => c.id === id);
  if (!chore) return;
  chore.done = !chore.done;
  const justCompleted = chore.done;

  const todayChores = getChoresForDate(state.currentDate);
  const allDone = todayChores.length > 0 && todayChores.every(c => c.done);
  if (allDone) {
    if (!state.completedChoreDates.includes(state.currentDate)) {
      state.completedChoreDates.push(state.currentDate);
    }
  } else {
    state.completedChoreDates = state.completedChoreDates.filter(d => d !== state.currentDate);
  }
  if (allDone && !state.completedToday) {
    state.streak += 1;
    state.completedToday = true;
    if (!state.completedChoreDates.includes(state.currentDate)) {
      state.completedChoreDates.push(state.currentDate);
    }

    const earned = rollRandomSticker(false);
    state.lastEarnedStickerId = earned.id;
    awardSticker(earned);

    const milestone = STREAK_STICKERS.find(m => m.streakGoal === state.streak);
    if (milestone) {
      awardSticker(milestone);
    }

    if (todayChores.length >= 3) {
      const hour = new Date().getHours();
      if (hour < 12) {
        awardSticker(getStickerById('early_bird'));
      } else if (hour >= 18) {
        awardSticker(getStickerById('night_owl'));
      }
    }
  }
  playChorePop(justCompleted);
  saveState();
  render();
  if (justCompleted) {
    const tileEl = dom.choreList.querySelector(`[data-chore-id="${id}"]`);
    spawnChoreParticles(tileEl);
  }
}

export function completeDailyChallenge() {
  if (state.challengeDoneToday) return;
  const bonus = rollRandomSticker(true);
  state.challengeDoneToday = true;
  state.challengeRewardStickerId = bonus.id;
  awardSticker(bonus);

  if (!state.dailyChallengeDays.includes(state.currentDate)) {
    state.dailyChallengeDays.push(state.currentDate);
  }
  const { weekRow, days } = getWeekRangeForDate(state.currentDate);
  if (
    days.every(d => d !== null && state.dailyChallengeDays.includes(d)) &&
    !state.dcWeekAwarded.includes(weekRow)
  ) {
    state.dcWeekAwarded.push(weekRow);
    awardSticker(getStickerById('dc_7week'));
  }
  playChorePop(true);
  saveState();
  render();
}
