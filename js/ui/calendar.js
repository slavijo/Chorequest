import {
  CALENDAR_MIN_DATE,
  CALENDAR_MAX_DATE,
  MONTH_NAMES,
  SHORT_MONTHS,
  WEEKDAY_NAMES,
  getStickerById,
  createStickerVisual,
} from '../catalogs.js';
import { dom } from '../dom.js';
import {
  state,
  saveState,
  lastAnimatedKey,
  getChoreStatsForDate,
  getTotalPlacedStickers,
  parseDateKey,
  formatDateKey,
  formatReadableDate,
  addDaysToKey,
  getWeekRangeForDate,
  getActiveBossBattle,
} from '../state.js';
import { render, triggerAnimation } from './render.js';

const TILE_VISIBLE_STICKERS = 4;
let lastTappedDateKey = null;
let lastTappedTime = 0;
export let vacationPlannerActive = false;

export function toggleVacationPlanner() {
  vacationPlannerActive = !vacationPlannerActive;
  render();
}

export function renderCalendarSubtabs() {
  dom.calSubtabButtons.forEach(btn => {
    const isActive = btn.dataset.calSubtab === state.calendarSubtab;
    if (isActive) {
      btn.style.backgroundColor = 'var(--card-bg)';
      btn.style.borderColor = 'var(--ink)';
      btn.style.color = 'var(--ink)';
      btn.className =
        'cal-subtab-btn relative z-10 -mb-[3px] py-2.5 px-3 rounded-t-2xl text-xs sm:text-sm font-extrabold transition cursor-pointer border-[3px] border-b-0 shadow-[2px_-1px_0_rgba(0,0,0,0.06)]';
    } else {
      btn.style.backgroundColor = 'var(--nav-bg)';
      btn.style.borderColor = 'var(--ink)';
      btn.style.color = 'var(--ink-muted)';
      btn.className =
        'cal-subtab-btn relative z-0 mt-1.5 py-2 px-3 rounded-t-2xl text-xs font-bold transition cursor-pointer border-[2.5px] border-b-0 opacity-85 hover:opacity-100';
    }
  });
}

export function buildDayCell(dateKey, cellHeightClass, weekdayShort = '') {
  const dt = parseDateKey(dateKey);
  const dayNum = dt.getDate();
  const isToday = dateKey === state.currentDate;
  const isPast = dateKey < state.currentDate;
  const isFuture = dateKey > state.currentDate;
  const isSelected = dateKey === state.selectedDate;
  const isChoreSubtab = state.calendarSubtab === 'chores';
  const dayStickers = state.calendarStickers[dateKey] || [];
  const stats = getChoreStatsForDate(dateKey);
  const isAllChoresDone = !isFuture && stats.total > 0 && stats.done === stats.total;
  const isStreakSaved = state.streakSavedDates.includes(dateKey) || (isChoreSubtab && state.vacationDates.includes(dateKey));
  const activeBoss = getActiveBossBattle();
  const isBossDay = Boolean(activeBoss && activeBoss.scheduledDate === dateKey);

  let tileStyle = 'border-[#cfb48c] bg-[#fffdf7] hover:border-[#8c5a32]';
  let numColor = 'text-[#7f5539]';

  if (isToday) {
    // Current day highlighted in gold/yellow
    tileStyle = 'border-[#d98a1c] bg-[#fff3b0] shadow-[0_2px_0_#d98a1c] hover:border-[#b56b08]';
    numColor = 'text-[#8c4a08]';
  } else if (isStreakSaved) {
    // Streak-saved day highlighted in blue
    tileStyle = 'border-[#3a86b8] bg-[#d8effc] shadow-[0_2px_0_#4ea8de] hover:border-[#1d4e7a]';
    numColor = 'text-[#1d4e7a]';
  } else if (isChoreSubtab && isAllChoresDone) {
    // 100% completed chore days use the green style
    tileStyle = 'border-[#588157] bg-[#e9f5e1] shadow-[0_2px_0_#6a994e] hover:border-[#3c5e2b]';
    numColor = 'text-[#3c6e31]';
  } else if (isBossDay) {
    tileStyle = 'border-[#c1492f] bg-[#ffe5dc] shadow-[0_2px_0_#c1492f] hover:border-[#8c2f1b]';
    numColor = 'text-[#8c2f1b]';
  } else if (!isChoreSubtab && dayStickers.length > 0) {
    tileStyle = 'border-[#a38158] bg-[#fff5db] shadow-[0_2px_0_#c7a477] hover:border-[#6b4226]';
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `${cellHeightClass} rounded-xl border-2 p-2 flex flex-col items-center justify-between transition cursor-pointer overflow-hidden ${tileStyle} ${
    isSelected && !isToday ? 'ring-2 ring-[#8c5a32]' : ''
  }`;

  const topRow = document.createElement('div');
  topRow.className = 'w-full flex items-center justify-between gap-1';

  const num = document.createElement('span');
  num.textContent = dayNum;
  num.className = `text-xs font-extrabold leading-none ${numColor}`;
  topRow.appendChild(num);

  if (isBossDay) {
    const bossTag = document.createElement('span');
    bossTag.textContent = '⚔️';
    bossTag.title = 'Scheduled Boss Battle';
    bossTag.className = 'text-[11px] leading-none';
    topRow.appendChild(bossTag);
  }

  if (weekdayShort) {
    const wd = document.createElement('span');
    wd.textContent = weekdayShort;
    wd.className = `text-[10px] font-bold uppercase leading-none ${
      isToday ? 'text-[#8c4a08]' : isStreakSaved ? 'text-[#1d4e7a]' : isChoreSubtab && isAllChoresDone ? 'text-[#3c6e31]' : 'text-[#9c7858]'
    }`;
    topRow.appendChild(wd);
  }

  const stackWrap = document.createElement('div');
  if (isChoreSubtab) {
    const isWeeklyTile = state.calendarView === 'weekly';
    if (isWeeklyTile) {
      stackWrap.className = 'w-full space-y-0.5 text-left overflow-hidden mt-1';
      const items = stats.items || [];
      const hasOverflow = items.length > 5;
      const visibleItems = hasOverflow ? items.slice(0, 4) : items.slice(0, 5);

      visibleItems.forEach(item => {
        const row = document.createElement('div');
        row.className = 'flex items-center gap-1 text-[10px] leading-tight min-w-0';

        const mark = document.createElement('span');
        mark.className = `shrink-0 font-extrabold ${
          isFuture ? 'text-[#9c7858]' : item.done ? 'text-[#3c6e31]' : 'text-[#b08968]'
        }`;
        mark.textContent = isFuture ? '•' : item.done ? '✓' : '○';

        const ic = document.createElement('span');
        ic.className = 'shrink-0 text-[10px] leading-none';
        ic.textContent = item.icon || '✨';

        const txt = document.createElement('span');
        txt.className = `truncate font-bold ${
          !isFuture && item.done ? 'line-through text-[#6b7f62]' : 'text-[#4a2e16]'
        }`;
        txt.textContent = item.title;

        row.appendChild(mark);
        row.appendChild(ic);
        row.appendChild(txt);
        stackWrap.appendChild(row);
      });

      if (hasOverflow) {
        const moreRow = document.createElement('div');
        moreRow.className = 'text-[10px] font-extrabold text-[#7f5539] pl-3 leading-tight truncate';
        moreRow.textContent = `+ ${items.length - 4} more`;
        stackWrap.appendChild(moreRow);
      } else if (items.length === 0) {
        const noneRow = document.createElement('div');
        noneRow.className = 'text-[10px] font-semibold text-[#9c7858] text-center';
        noneRow.textContent = 'No chores';
        stackWrap.appendChild(noneRow);
      }
    } else if (!isFuture) {
      stackWrap.className = `text-[10px] font-extrabold px-1.5 py-0.5 rounded-full border leading-tight ${
        isAllChoresDone
          ? 'bg-[#dff2d8] text-[#2d4f27] border-[#6a994e]'
          : 'bg-[#f7ecd5] text-[#6b4226] border-[#c9a97c]'
      }`;
      stackWrap.textContent = `${stats.done}/${stats.total}`;
    } else {
      stackWrap.className = 'text-[10px] font-bold text-[#8c6d4e] bg-[#f3e5c7]/80 px-1.5 py-0.5 rounded-full leading-tight';
      stackWrap.textContent = `${stats.total}`;
    }
  } else {
    if (dayStickers.length > 0) {
      const isWeekly = state.calendarView === 'weekly';
      stackWrap.className = isWeekly
        ? 'flex flex-wrap items-center justify-center content-center w-full max-w-full py-0.5'
        : 'flex flex-wrap items-center justify-center content-center w-full max-w-full';
      const maxVisible = isWeekly ? 10 : TILE_VISIBLE_STICKERS;
      const visible = dayStickers.slice(0, maxVisible);
      const extraCount = dayStickers.length - visible.length;

      let imgSizeClass;
      let emojiSizeClass;
      if (isWeekly) {
        imgSizeClass =
          visible.length === 1
            ? 'w-14 h-14'
            : visible.length <= 3
            ? 'w-11 h-11'
            : visible.length <= 6
            ? 'w-9 h-9'
            : 'w-7 h-7';
        emojiSizeClass =
          visible.length === 1
            ? 'text-5xl'
            : visible.length <= 3
            ? 'text-4xl'
            : visible.length <= 6
            ? 'text-3xl'
            : 'text-2xl';
      } else {
        imgSizeClass =
          visible.length === 1
            ? 'w-9 h-9'
            : visible.length === 2
            ? 'w-7 h-7'
            : 'w-6 h-6';
        emojiSizeClass =
          visible.length === 1
            ? 'text-3xl'
            : visible.length === 2
            ? 'text-2xl'
            : 'text-xl';
      }

      const daySeed = parseInt(dateKey.slice(-2), 10) || 1;
      const rotations = [-8, 6, -5, 8, -6, 5];
      const yOffsets = isWeekly ? [-4, 4, -2, 3, -3, 2] : [-2, 2, -1, 2, -2, 1];
      const overlapClass = isWeekly ? '-mx-1.5 -my-1' : '-mx-1 -my-1';

      visible.forEach((sId, idx) => {
        const sticker = getStickerById(sId);
        if (!sticker) return;
        const isNewStamp = lastAnimatedKey === `${dateKey}-${idx}`;
        const patIdx = (idx + daySeed) % rotations.length;
        const icon = createStickerVisual(
          sticker,
          imgSizeClass,
          emojiSizeClass,
          `${overlapClass} relative ${isNewStamp ? 'animate-sticker-stamp' : ''}`
        );
        icon.title = `${sticker.name} (${sticker.rarity})`;
        icon.style.zIndex = String((idx % 3) + 1);
        icon.style.filter = 'drop-shadow(0 1.5px 1px rgba(74, 46, 22, 0.25))';
        if (visible.length > 1) {
          icon.style.transform = `translateY(${yOffsets[patIdx]}px) rotate(${rotations[patIdx]}deg)`;
        } else {
          icon.style.transform = `rotate(${rotations[daySeed % rotations.length] / 2}deg)`;
        }
        stackWrap.appendChild(icon);
      });
      if (extraCount > 0) {
        const more = document.createElement('span');
        more.textContent = `+${extraCount}`;
        more.className =
          'relative z-10 ml-1 text-[10px] font-extrabold text-[#4a2e16] bg-[#ffd166] border border-[#4a2e16] rounded-full px-1 leading-tight shadow-sm';
        stackWrap.appendChild(more);
      }
    } else if (isPast) {
      stackWrap.className = 'text-sm text-[#c7a477] leading-none';
      stackWrap.textContent = '·';
    }
  }

  btn.appendChild(topRow);
  btn.appendChild(stackWrap);
  btn.addEventListener('click', () => {
    if (vacationPlannerActive && isChoreSubtab) {
      if (state.vacationDates.includes(dateKey)) {
        state.vacationDates = state.vacationDates.filter(d => d !== dateKey);
      } else {
        state.vacationDates.push(dateKey);
      }
      saveState();
      render();
      return;
    }

    const now = Date.now();
    const isDoubleTap = lastTappedDateKey === dateKey && now - lastTappedTime < 360;
    lastTappedDateKey = dateKey;
    lastTappedTime = now;

    state.selectedDate = dateKey;
    if (isDoubleTap && state.calendarView !== 'daily') {
      state.calendarView = 'daily';
      lastTappedDateKey = null;
    }
    saveState();
    renderCalendar();
  });
  return btn;
}

export function renderCalendar() {
  renderCalendarSubtabs();
  const isChoreSubtab = state.calendarSubtab === 'chores';
  const placedCount = getTotalPlacedStickers();
  if (isChoreSubtab) {
    const doneDays = state.completedChoreDates.length;
    dom.calendarStickerTotal.textContent = `${doneDays} day${doneDays === 1 ? '' : 's'} done`;
  } else {
    dom.calendarStickerTotal.textContent = `${placedCount} sticker${placedCount === 1 ? '' : 's'}`;
  }

  dom.calViewButtons.forEach(btn => {
    const isActive = btn.dataset.view === state.calendarView;
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    if (isActive) {
      btn.className =
        'cal-view-btn w-8 h-8 rounded-lg font-extrabold text-xs transition cursor-pointer flex items-center justify-center bg-[#6a994e] text-white border-2 border-[#3c5e2b] shadow-[0_2px_0_#3c5e2b]';
    } else {
      btn.className =
        'cal-view-btn w-8 h-8 rounded-lg font-extrabold text-xs transition cursor-pointer flex items-center justify-center text-[#5c371c] hover:bg-[#fffaf0]';
    }
  });

  if (isChoreSubtab) {
    dom.choreCalendarActions.classList.remove('hidden');
    if (vacationPlannerActive) {
      dom.vacationPlannerBtn.textContent = 'Done';
      dom.vacationPlannerBtn.className =
        'toon-btn px-4 py-2 rounded-xl bg-[#6a994e] hover:bg-[#588157] text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5';
    } else {
      dom.vacationPlannerBtn.textContent = '✈️ Vacation Planner';
      dom.vacationPlannerBtn.className =
        'toon-btn px-3.5 py-2 rounded-xl bg-[#d8effc] hover:bg-[#c2e4fa] text-[#1d4e7a] text-xs font-extrabold cursor-pointer flex items-center gap-1.5';
    }
  } else {
    vacationPlannerActive = false;
    dom.choreCalendarActions.classList.add('hidden');
  }

  const prefix = isChoreSubtab ? 'Chore' : 'Sticker';
  if (state.calendarView === 'weekly') {
    dom.calendarViewHeading.textContent = `Weekly ${prefix}s`;
    dom.calendarViewSubtitle.textContent =
      isChoreSubtab && vacationPlannerActive
        ? 'Vacation Planner: Tap any days to mark/unmark them blue, then hit Done.'
        : isChoreSubtab
        ? 'Track completed chore days across Jan 2026 – Dec 2029'
        : 'Jan 2026 – Dec 2029 — stack as many stickers as you earn!';
  } else if (state.calendarView === 'monthly') {
    dom.calendarViewHeading.textContent = `Monthly ${prefix}s`;
    dom.calendarViewSubtitle.textContent = 'Jan 2026 – Dec 2029 — full month overview';
  } else {
    dom.calendarViewHeading.textContent = `Daily ${prefix}s`;
    dom.calendarViewSubtitle.textContent = isChoreSubtab
      ? 'Single-day chore summary (more planning tools coming soon!)'
      : 'Single-day sticker spotlight';
  }

  dom.calendarNavBar.classList.remove('hidden');
  dom.calendarGrid.innerHTML = '';

  if (state.calendarView === 'weekly') {
    dom.calendarWeekdays.classList.add('hidden');
    dom.calendarGrid.className = 'flex-1 flex flex-col justify-center space-y-2.5';

    const { days } = getWeekRangeForDate(state.selectedDate);
    const validDays = days.filter(d => d !== null);
    const firstDt = parseDateKey(validDays[0]);
    const lastDt = parseDateKey(validDays[validDays.length - 1]);
    dom.calRangeLabel.textContent =
      validDays[0] === validDays[validDays.length - 1]
        ? formatReadableDate(validDays[0])
        : `${SHORT_MONTHS[firstDt.getMonth()]} ${firstDt.getDate()} – ${SHORT_MONTHS[lastDt.getMonth()]} ${lastDt.getDate()}, ${lastDt.getFullYear()}`;

    const shortNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const row1 = document.createElement('div');
    row1.className = 'grid grid-cols-3 gap-2.5';
    const row2 = document.createElement('div');
    row2.className = 'grid grid-cols-4 gap-2.5';

    days.forEach((dKey, idx) => {
      const targetRow = idx < 3 ? row1 : row2;
      if (dKey === null) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'h-36 rounded-xl bg-[#f3e5c7]/50 border-2 border-dashed border-[#dfd0b3] flex items-start justify-end p-2';
        const wd = document.createElement('span');
        wd.textContent = shortNames[idx];
        wd.className = 'text-[10px] font-bold uppercase text-[#bfa786]';
        emptyCell.appendChild(wd);
        targetRow.appendChild(emptyCell);
      } else {
        targetRow.appendChild(buildDayCell(dKey, 'h-36', shortNames[idx]));
      }
    });

    dom.calendarGrid.appendChild(row1);
    dom.calendarGrid.appendChild(row2);
  } else if (state.calendarView === 'monthly') {
    dom.calendarWeekdays.classList.remove('hidden');
    dom.calendarGrid.className = 'grid grid-cols-7 gap-1.5 flex-1 content-start';

    const selDt = parseDateKey(state.selectedDate);
    const year = selDt.getFullYear();
    const month = selDt.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstOffset = new Date(year, month, 1).getDay();
    dom.calRangeLabel.textContent = `${MONTH_NAMES[month]} ${year}`;

    for (let i = 0; i < firstOffset; i++) {
      const emptyCell = document.createElement('div');
      emptyCell.className = 'h-16 rounded-xl bg-[#f3e5c7]/50';
      dom.calendarGrid.appendChild(emptyCell);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dKey = formatDateKey(new Date(year, month, d));
      dom.calendarGrid.appendChild(buildDayCell(dKey, 'h-16'));
    }
  } else {
    dom.calendarWeekdays.classList.add('hidden');
    dom.calendarGrid.className = 'block';

    const dKey = state.selectedDate;
    const dt = parseDateKey(dKey);
    const weekdayName = WEEKDAY_NAMES[dt.getDay()];
    const isToday = dKey === state.currentDate;
    dom.calRangeLabel.textContent = `${weekdayName}, ${SHORT_MONTHS[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}${isToday ? ' (Today)' : ''}`;

    const isFuture = dKey > state.currentDate;
    const stats = getChoreStatsForDate(dKey);
    const isAllChoresDone = !isFuture && stats.total > 0 && stats.done === stats.total;
    const isStreakSaved = state.streakSavedDates.includes(dKey);

    const card = document.createElement('div');
    card.className = `rounded-2xl border-2 p-5 text-center space-y-3 ${
      isToday
        ? 'border-[#d98a1c] bg-[#fff3b0]'
        : isStreakSaved
        ? 'border-[#3a86b8] bg-[#d8effc]'
        : isChoreSubtab && isAllChoresDone
        ? 'border-[#588157] bg-[#e9f5e1]'
        : 'border-[#b08968] bg-[#fffdf7]'
    }`;

    if (isChoreSubtab) {
      const badge = document.createElement('div');
      badge.className = 'text-xs font-extrabold uppercase tracking-wider text-[#7f5539]';
      badge.textContent = isFuture
        ? `${stats.total} Chore${stats.total === 1 ? '' : 's'} Available`
        : `${stats.done} / ${stats.total} Chores Done${isAllChoresDone ? ' ✅' : ''}`;
      card.appendChild(badge);

      const items = stats.items || [];
      if (items.length === 0) {
        const msg = document.createElement('p');
        msg.className = 'text-sm font-semibold text-[#8c5a32] py-4';
        msg.textContent = 'No chores for this day.';
        card.appendChild(msg);
      } else {
        const list = document.createElement('ul');
        list.className = 'space-y-2 text-left pt-1';
        items.forEach(item => {
          const li = document.createElement('li');
          li.className = `flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border-2 ${
            !isFuture && item.done
              ? 'bg-[#dff2d8]/80 border-[#6a994e]'
              : 'bg-[#fffaf0] border-[#c9a97c]'
          }`;

          const left = document.createElement('div');
          left.className = 'flex items-center gap-2 min-w-0';
          const ic = document.createElement('span');
          ic.className = 'text-lg leading-none shrink-0';
          ic.textContent = item.icon || '✨';
          const title = document.createElement('span');
          title.className = `text-sm font-bold truncate ${
            !isFuture && item.done ? 'line-through text-[#6b7f62]' : 'text-[#4a2e16]'
          }`;
          title.textContent = item.title;
          left.appendChild(ic);
          left.appendChild(title);

          const status = document.createElement('span');
          status.className = `text-xs font-extrabold shrink-0 ${
            isFuture ? 'text-[#8c6d4e]' : item.done ? 'text-[#3c6e31]' : 'text-[#b08968]'
          }`;
          status.textContent = isFuture ? 'Scheduled' : item.done ? '✓ Done' : '○';

          li.appendChild(left);
          li.appendChild(status);
          list.appendChild(li);
        });
        card.appendChild(list);
      }
    } else {
      const dayStickers = state.calendarStickers[dKey] || [];
      const countBadge = document.createElement('div');
      countBadge.className = 'text-xs font-extrabold uppercase tracking-wider text-[#7f5539]';
      countBadge.textContent = `${dayStickers.length} Sticker${dayStickers.length === 1 ? '' : 's'} Placed`;
      card.appendChild(countBadge);

      if (dayStickers.length > 0) {
        const list = document.createElement('div');
        list.className = 'grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1';
        dayStickers.forEach((sId, idx) => {
          const sticker = getStickerById(sId);
          if (!sticker) return;
          const item = document.createElement('div');
          const isNewStamp = lastAnimatedKey === `${dKey}-${idx}`;
          item.className = `rounded-xl border-2 p-3 flex flex-col items-center gap-1 ${sticker.cardClass} ${
            isNewStamp ? 'animate-sticker-stamp' : ''
          }`;

          const em = createStickerVisual(sticker, 'w-12 h-12', 'text-3xl');

          const nm = document.createElement('div');
          nm.className = 'text-xs font-extrabold text-[#4a2e16]';
          nm.textContent = sticker.name;

          const rb = document.createElement('span');
          rb.className = `text-[10px] font-bold px-2 py-0.5 rounded-full border ${sticker.badgeClass}`;
          rb.textContent = sticker.rarity;

          item.appendChild(em);
          item.appendChild(nm);
          item.appendChild(rb);
          list.appendChild(item);
        });
        card.appendChild(list);
      } else {
        const emptyMsg = document.createElement('p');
        emptyMsg.className = 'text-sm font-semibold text-[#8c5a32] py-4';
        emptyMsg.textContent = isToday
          ? 'No stickers stuck yet today! Earn stickers from Chores or Challenges, then stick them from the Progress tab.'
          : 'No stickers placed on this day.';
        card.appendChild(emptyMsg);
      }
    }

    dom.calendarGrid.appendChild(card);
  }
}

export function setCalendarView(viewName) {
  if (!viewName) return;
  state.calendarView = viewName;
  saveState();
  renderCalendar();
  triggerAnimation(dom.calendarGrid, 'panel-enter');
}

export function stepCalendarRange(direction) {
  if (state.calendarView === 'daily') {
    state.selectedDate = addDaysToKey(state.selectedDate, direction);
  } else if (state.calendarView === 'weekly') {
    state.selectedDate = addDaysToKey(state.selectedDate, direction * 7);
  } else {
    const dt = parseDateKey(state.selectedDate);
    const nextMonth = new Date(dt.getFullYear(), dt.getMonth() + direction, 1);
    const key = formatDateKey(nextMonth);
    if (key >= CALENDAR_MIN_DATE && key <= CALENDAR_MAX_DATE) {
      state.selectedDate = key;
    }
  }
  saveState();
  renderCalendar();
}
