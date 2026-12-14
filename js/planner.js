import { PLANNER_LIBRARY, getCumulativeXpForLevel } from './catalogs.js';
import { dom } from './dom.js';
import { state, saveState } from './state.js';
import { renderMenu } from './ui/chores.js';
import { render, triggerAnimation } from './ui/render.js';

export let plannerDraft = null;

export function setPlannerMode(mode) {
  if (!plannerDraft) return;
  plannerDraft.mode = mode;
  renderChorePlanner();
}

export function addCustomPlannerItem(title, icon, effort) {
  if (!plannerDraft || !title) return;
  plannerDraft.customItems.push({
    id: null,
    key: `custom_${Date.now()}`,
    title,
    icon: icon || '✨',
    effort: Number(effort) || 1,
    isCustom: true,
    scheduleType: plannerDraft.mode === 'manual' ? 'fixed' : 'flex',
    daysOfWeek: [1, 3, 5],
    isDaily: false,
    freqCount: 2,
    freqUnit: 'week',
  });
  renderChorePlanner();
}

export function createPlannerDraftFromState() {
  const items = PLANNER_LIBRARY.map(lib => {
    const existing = state.chores.find(c => c.title.toLowerCase() === lib.title.toLowerCase());
    if (existing) {
      const isAllDays = !Array.isArray(existing.daysOfWeek) || existing.daysOfWeek.length === 7;
      return {
        id: existing.id,
        key: lib.key,
        title: existing.title,
        icon: existing.icon,
        effort: existing.effort || lib.effort,
        isCustom: false,
        fixedEnabled: !isAllDays && !Array.isArray(existing.weekIndices),
        flexEnabled: isAllDays || Array.isArray(existing.weekIndices),
        daysOfWeek: Array.isArray(existing.daysOfWeek) ? [...existing.daysOfWeek] : [0, 1, 2, 3, 4, 5, 6],
        isDaily: isAllDays && !Array.isArray(existing.weekIndices),
        freqCount: Array.isArray(existing.weekIndices)
          ? existing.weekIndices.length
          : Array.isArray(existing.daysOfWeek)
          ? Math.max(1, Math.min(6, existing.daysOfWeek.length))
          : 2,
        freqUnit: Array.isArray(existing.weekIndices) ? 'month' : 'week'
      };
    }
    const hasDefaultDays = Array.isArray(lib.defaultDays);
    return {
      id: null,
      key: lib.key,
      title: lib.title,
      icon: lib.icon,
      effort: lib.effort,
      isCustom: false,
      fixedEnabled: false,
      flexEnabled: false,
      daysOfWeek: hasDefaultDays ? [...lib.defaultDays] : [1, 3, 5],
      isDaily: Boolean(lib.defaultDaily),
      freqCount: lib.defaultFreq || 2,
      freqUnit: lib.defaultUnit || 'week'
    };
  });

  const customItems = state.chores
    .filter(c => !PLANNER_LIBRARY.some(lib => lib.title.toLowerCase() === c.title.toLowerCase()))
    .map(c => {
      const isAllDays = !Array.isArray(c.daysOfWeek) || c.daysOfWeek.length === 7;
      return {
        id: c.id,
        key: `custom_${c.id}`,
        title: c.title,
        icon: c.icon || '✨',
        effort: c.effort || 1,
        isCustom: true,
        scheduleType: !isAllDays && !Array.isArray(c.weekIndices) ? 'fixed' : 'flex',
        daysOfWeek: Array.isArray(c.daysOfWeek) ? [...c.daysOfWeek] : [1, 3, 5],
        isDaily: isAllDays && !Array.isArray(c.weekIndices),
        freqCount: Array.isArray(c.weekIndices) ? c.weekIndices.length : 2,
        freqUnit: Array.isArray(c.weekIndices) ? 'month' : 'week'
      };
    });

  return {
    mode: 'guided', // 'guided' | 'manual'
    items,
    customItems
  };
}

export function computeBalancedPlan(draft) {
  const effortByDay = [0, 0, 0, 0, 0, 0, 0];
  const plannedChores = [];
  let nextChoreId = state.nextId;

  const makeChoreObj = (item, daysOfWeek, weekIndices = null) => {
    const id = item.id || nextChoreId++;
    const existing = state.chores.find(
      c => c.id === item.id || c.title.toLowerCase() === item.title.toLowerCase()
    );
    return {
      id,
      title: item.title,
      icon: item.icon || '✨',
      effort: item.effort,
      done: existing ? Boolean(existing.done) : false,
      daysOfWeek,
      ...(weekIndices ? { weekIndices } : {})
    };
  };

  if (draft.mode === 'manual') {
    const allManual = [
      ...draft.items.filter(it => it.fixedEnabled || it.flexEnabled),
      ...draft.customItems
    ];
    allManual.forEach(item => {
      const days = item.daysOfWeek.length > 0 ? [...item.daysOfWeek].sort() : [1];
      days.forEach(d => {
        effortByDay[d] += item.effort;
      });
      plannedChores.push(makeChoreObj(item, days));
    });
  } else {
    // 1. Lock Step 1 fixed-day chores (library + custom fixed)
    const fixedItems = [
      ...draft.items.filter(it => it.fixedEnabled),
      ...draft.customItems.filter(it => it.scheduleType === 'fixed')
    ];
    fixedItems.forEach(item => {
      const days = item.daysOfWeek.length > 0 ? [...item.daysOfWeek].sort() : [1];
      days.forEach(d => {
        effortByDay[d] += item.effort;
      });
      plannedChores.push(makeChoreObj(item, days));
    });

    // 2. Collect flexible chores (Step 2 + custom flex)
    const flexItems = [
      ...draft.items.filter(it => !it.fixedEnabled && it.flexEnabled),
      ...draft.customItems.filter(it => it.scheduleType !== 'fixed')
    ];

    // 2a. Daily chores go on all 7 days
    flexItems
      .filter(it => it.isDaily)
      .forEach(item => {
        for (let d = 0; d < 7; d++) {
          effortByDay[d] += item.effort;
        }
        plannedChores.push(makeChoreObj(item, [0, 1, 2, 3, 4, 5, 6]));
      });

    // 2b. X per week chores (heaviest effort first, greedy lightest-day + spacing)
    const weeklyFlex = flexItems
      .filter(it => !it.isDaily && it.freqUnit === 'week')
      .sort((a, b) => b.effort - a.effort);

    weeklyFlex.forEach(item => {
      const count = Math.max(1, Math.min(6, item.freqCount || 1));
      const chosen = [];
      for (let k = 0; k < count; k++) {
        let bestDay = 0;
        let bestScore = Infinity;
        for (let d = 0; d < 7; d++) {
          if (chosen.includes(d)) continue;
          // Slight penalty if adjacent to an already-chosen day for spacing
          const adjacentPenalty = chosen.some(c => Math.abs(c - d) === 1 || Math.abs(c - d) === 6) ? 0.6 : 0;
          const score = effortByDay[d] + adjacentPenalty;
          if (score < bestScore) {
            bestScore = score;
            bestDay = d;
          }
        }
        chosen.push(bestDay);
        effortByDay[bestDay] += item.effort;
      }
      chosen.sort((a, b) => a - b);
      plannedChores.push(makeChoreObj(item, chosen));
    });

    // 2c. X per month chores (spread evenly across weeks 1..4 on the lightest weekday)
    const monthlyFlex = flexItems
      .filter(it => !it.isDaily && it.freqUnit === 'month')
      .sort((a, b) => b.effort - a.effort);

    monthlyFlex.forEach(item => {
      const count = Math.max(1, Math.min(4, item.freqCount || 1));
      let bestDay = 0;
      for (let d = 1; d < 7; d++) {
        if (effortByDay[d] < effortByDay[bestDay]) bestDay = d;
      }
      const weekMap = {
        1: [1],
        2: [1, 3],
        3: [1, 2, 4],
        4: [1, 2, 3, 4]
      };
      const weekIndices = weekMap[count] || [1];
      effortByDay[bestDay] += (item.effort * count) / 4.33;
      plannedChores.push(makeChoreObj(item, [bestDay], weekIndices));
    });
  }

  // 3. Dynamic XP calibration: Level 20 XP / 17 per week (~Level 20 XP / 120 per day)
  const level20Xp = getCumulativeXpForLevel(20);
  const targetWeeklyXp = level20Xp / 17;
  const totalWeeklyEffort = effortByDay.reduce((sum, e) => sum + e, 0);
  const rawPerEffort = totalWeeklyEffort > 0 ? targetWeeklyXp / totalWeeklyEffort : 15;
  const xpPerEffort = Math.max(5, Math.round(rawPerEffort));

  plannedChores.forEach(ch => {
    ch.xpValue = Math.max(5, ch.effort * xpPerEffort);
  });

  const estimatedWeeklyXp = Math.round(totalWeeklyEffort * xpPerEffort);
  return {
    plannedChores,
    effortByDay,
    xpPerEffort,
    estimatedWeeklyXp,
    estimatedDailyXp: Math.round(estimatedWeeklyXp / 7),
    nextChoreId
  };
}

export function renderEffortPills(currentEffort, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'flex items-center gap-1';
  [1, 2, 3].forEach(val => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = `E${val}`;
    b.title = `Effort ${val}`;
    b.className = `px-2 py-0.5 rounded-lg text-[10px] font-extrabold border transition cursor-pointer ${
      currentEffort === val
        ? 'bg-[#6a994e] text-white border-[#3c5e2b]'
        : 'bg-white text-[#7f5539] border-[#c9a97c] hover:bg-[#fff4dc]'
    }`;
    b.addEventListener('click', () => onChange(val));
    wrap.appendChild(b);
  });
  return wrap;
}

export function renderWeekdayPills(selectedDays, onToggle) {
  const wrap = document.createElement('div');
  wrap.className = 'flex flex-wrap gap-1';
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  labels.forEach((lbl, idx) => {
    const active = selectedDays.includes(idx);
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = lbl;
    b.className = `px-2 py-1 rounded-lg text-[10px] font-extrabold border transition cursor-pointer ${
      active
        ? 'bg-[#f4a261] text-[#4a2e16] border-[#8c5a32]'
        : 'bg-white text-[#9c7858] border-[#d8be92] hover:bg-[#fff4dc]'
    }`;
    b.addEventListener('click', () => onToggle(idx));
    wrap.appendChild(b);
  });
  return wrap;
}

export function renderChorePlanner() {
  if (!plannerDraft) return;
  const isGuided = plannerDraft.mode === 'guided';

  // Mode buttons
  if (isGuided) {
    dom.plannerModeGuided.className =
      'toon-btn py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer flex items-center justify-center gap-1.5 bg-[#6a994e] text-white';
    dom.plannerModeManual.className =
      'toon-btn py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer flex items-center justify-center gap-1.5 bg-[#fff4dc] text-[#4a2e16]';
    dom.plannerStep1Title.textContent = 'Fixed-Day Chores';
    dom.plannerStep1Sub.textContent = 'Select chores that must happen on specific days (e.g. trash day) and set their effort (1–3).';
    dom.plannerStep2Section.classList.remove('hidden');
  } else {
    dom.plannerModeManual.className =
      'toon-btn py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer flex items-center justify-center gap-1.5 bg-[#6a994e] text-white';
    dom.plannerModeGuided.className =
      'toon-btn py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer flex items-center justify-center gap-1.5 bg-[#fff4dc] text-[#4a2e16]';
    dom.plannerStep1Title.textContent = 'Build Weekly Schedule';
    dom.plannerStep1Sub.textContent = 'Enable chores, set Effort (1–3), and pick the exact days of the week.';
    dom.plannerStep2Section.classList.add('hidden');
  }

  // Live balance & XP preview
  const preview = computeBalancedPlan(plannerDraft);
  dom.plannerXpPreview.textContent = `Est. ~${preview.estimatedDailyXp} XP/day (~${preview.estimatedWeeklyXp} XP/wk)`;
  dom.plannerEffortScale.textContent = `Effort 1/2/3 → ${preview.xpPerEffort}/${preview.xpPerEffort * 2}/${preview.xpPerEffort * 3} XP`;

  const shortDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const maxEff = Math.max(3, ...preview.effortByDay);
  dom.plannerWeekBars.innerHTML = '';
  preview.effortByDay.forEach((eff, idx) => {
    const col = document.createElement('div');
    col.className = 'flex flex-col items-center gap-1';
    const barBg = document.createElement('div');
    barBg.className = 'w-full h-10 bg-[#efe0c4] border border-[#b08968] rounded-lg flex items-end overflow-hidden p-0.5';
    const barFill = document.createElement('div');
    barFill.className = 'w-full bg-[#6a994e] rounded transition-all';
    barFill.style.height = `${Math.round((eff / maxEff) * 100)}%`;
    barBg.appendChild(barFill);

    const lbl = document.createElement('span');
    lbl.className = 'text-[10px] font-extrabold text-[#5c371c]';
    lbl.textContent = `${shortDays[idx]} (${Math.round(eff * 10) / 10})`;
    col.appendChild(barBg);
    col.appendChild(lbl);
    dom.plannerWeekBars.appendChild(col);
  });

  // Step 1 list
  dom.plannerStep1List.innerHTML = '';
  plannerDraft.items.forEach(item => {
    const active = isGuided ? item.fixedEnabled : (item.fixedEnabled || item.flexEnabled);
    const row = document.createElement('div');
    row.className = `rounded-2xl border-2 p-3 space-y-2 transition ${
      active ? 'border-[#6a994e] bg-[#eef9e8]' : 'border-[#d8be92] bg-[#fffaf0]'
    }`;

    const top = document.createElement('div');
    top.className = 'flex flex-wrap items-center justify-between gap-2';

    const left = document.createElement('label');
    left.className = 'flex items-center gap-2 cursor-pointer font-extrabold text-xs sm:text-sm text-[#4a2e16]';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = active;
    cb.className = 'w-4 h-4 accent-[#6a994e] cursor-pointer';
    cb.addEventListener('change', () => {
      if (isGuided) {
        item.fixedEnabled = cb.checked;
        if (cb.checked) item.flexEnabled = false;
      } else {
        item.fixedEnabled = cb.checked;
        item.flexEnabled = false;
      }
      renderChorePlanner();
    });
    const txt = document.createElement('span');
    txt.textContent = `${item.icon} ${item.title}`;
    left.appendChild(cb);
    left.appendChild(txt);

    top.appendChild(left);
    top.appendChild(
      renderEffortPills(item.effort, val => {
        item.effort = val;
        renderChorePlanner();
      })
    );
    row.appendChild(top);

    if (active) {
      row.appendChild(
        renderWeekdayPills(item.daysOfWeek, dayIdx => {
          if (item.daysOfWeek.includes(dayIdx)) {
            if (item.daysOfWeek.length > 1) {
              item.daysOfWeek = item.daysOfWeek.filter(d => d !== dayIdx);
            }
          } else {
            item.daysOfWeek.push(dayIdx);
          }
          renderChorePlanner();
        })
      );
    }
    dom.plannerStep1List.appendChild(row);
  });

  // Step 2 list (Guided Mode only: remaining chores not locked in Step 1)
  if (isGuided) {
    dom.plannerStep2List.innerHTML = '';
    const flexCandidates = plannerDraft.items.filter(it => !it.fixedEnabled);
    flexCandidates.forEach(item => {
      const row = document.createElement('div');
      row.className = `rounded-2xl border-2 p-3 space-y-2 transition ${
        item.flexEnabled ? 'border-[#6a994e] bg-[#eef9e8]' : 'border-[#d8be92] bg-[#fffaf0]'
      }`;

      const top = document.createElement('div');
      top.className = 'flex flex-wrap items-center justify-between gap-2';

      const left = document.createElement('label');
      left.className = 'flex items-center gap-2 cursor-pointer font-extrabold text-xs sm:text-sm text-[#4a2e16]';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = item.flexEnabled;
      cb.className = 'w-4 h-4 accent-[#6a994e] cursor-pointer';
      cb.addEventListener('change', () => {
        item.flexEnabled = cb.checked;
        renderChorePlanner();
      });
      const txt = document.createElement('span');
      txt.textContent = `${item.icon} ${item.title}`;
      left.appendChild(cb);
      left.appendChild(txt);

      top.appendChild(left);
      top.appendChild(
        renderEffortPills(item.effort, val => {
          item.effort = val;
          renderChorePlanner();
        })
      );
      row.appendChild(top);

      if (item.flexEnabled) {
        const controls = document.createElement('div');
        controls.className = 'flex flex-wrap items-center gap-2 pt-1';

        // Daily toggle
        const dailyBtn = document.createElement('button');
        dailyBtn.type = 'button';
        dailyBtn.textContent = item.isDaily ? 'Daily ✓' : 'Daily';
        dailyBtn.className = `px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
          item.isDaily
            ? 'bg-[#6a994e] text-white border-[#3c5e2b]'
            : 'bg-white text-[#5c371c] border-[#c9a97c]'
        }`;
        dailyBtn.addEventListener('click', () => {
          item.isDaily = !item.isDaily;
          renderChorePlanner();
        });
        controls.appendChild(dailyBtn);

        if (!item.isDaily) {
          // Stepper: - [N] + per Week / Month
          const stepper = document.createElement('div');
          stepper.className = 'flex items-center gap-1 bg-white border border-[#c9a97c] rounded-lg px-1.5 py-0.5';

          const minus = document.createElement('button');
          minus.type = 'button';
          minus.textContent = '−';
          minus.className = 'w-5 h-5 font-extrabold text-xs text-[#5c371c] cursor-pointer';
          minus.addEventListener('click', () => {
            item.freqCount = Math.max(1, item.freqCount - 1);
            renderChorePlanner();
          });

          const num = document.createElement('span');
          num.className = 'text-xs font-extrabold text-[#4a2e16] px-1';
          num.textContent = `${item.freqCount}×`;

          const plus = document.createElement('button');
          plus.type = 'button';
          plus.textContent = '+';
          plus.className = 'w-5 h-5 font-extrabold text-xs text-[#5c371c] cursor-pointer';
          plus.addEventListener('click', () => {
            const maxVal = item.freqUnit === 'week' ? 6 : 4;
            item.freqCount = Math.min(maxVal, item.freqCount + 1);
            renderChorePlanner();
          });

          stepper.appendChild(minus);
          stepper.appendChild(num);
          stepper.appendChild(plus);
          controls.appendChild(stepper);

          const unitBtn = document.createElement('button');
          unitBtn.type = 'button';
          unitBtn.textContent = item.freqUnit === 'week' ? 'per Week' : 'per Month';
          unitBtn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#fff4dc] border border-[#8c5a32] text-[#4a2e16] cursor-pointer';
          unitBtn.addEventListener('click', () => {
            item.freqUnit = item.freqUnit === 'week' ? 'month' : 'week';
            item.freqCount = Math.min(item.freqUnit === 'week' ? 6 : 4, item.freqCount);
            renderChorePlanner();
          });
          controls.appendChild(unitBtn);
        }

        row.appendChild(controls);
      }

      dom.plannerStep2List.appendChild(row);
    });
  }

  // Step 3: Custom chores list
  dom.plannerStep3List.innerHTML = '';
  if (plannerDraft.customItems.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'text-xs font-semibold text-[#8c5a32] text-center py-2';
    empty.textContent = 'No custom chores added yet.';
    dom.plannerStep3List.appendChild(empty);
  } else {
    plannerDraft.customItems.forEach((cItem, cIdx) => {
      const card = document.createElement('div');
      card.className = 'rounded-2xl border-2 border-[#6a994e] bg-[#eef9e8] p-3 space-y-2';

      const top = document.createElement('div');
      top.className = 'flex flex-wrap items-center justify-between gap-2';
      const name = document.createElement('span');
      name.className = 'text-xs sm:text-sm font-extrabold text-[#4a2e16]';
      name.textContent = `${cItem.icon} ${cItem.title}`;

      const right = document.createElement('div');
      right.className = 'flex items-center gap-2';
      right.appendChild(
        renderEffortPills(cItem.effort, val => {
          cItem.effort = val;
          renderChorePlanner();
        })
      );
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '×';
      del.className = 'w-6 h-6 rounded-full bg-[#ffd6cc] border border-[#8c2f1b] text-[#8c2f1b] font-bold text-xs cursor-pointer';
      del.addEventListener('click', () => {
        plannerDraft.customItems.splice(cIdx, 1);
        renderChorePlanner();
      });
      right.appendChild(del);

      top.appendChild(name);
      top.appendChild(right);
      card.appendChild(top);

      if (!isGuided || cItem.scheduleType === 'fixed') {
        const sub = document.createElement('div');
        sub.className = 'flex flex-wrap items-center gap-2';
        if (isGuided) {
          const modeToggle = document.createElement('button');
          modeToggle.type = 'button';
          modeToggle.textContent = 'Fixed Days';
          modeToggle.className = 'px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-[#ffe89e] border border-[#8c5a32] cursor-pointer';
          modeToggle.addEventListener('click', () => {
            cItem.scheduleType = 'flex';
            renderChorePlanner();
          });
          sub.appendChild(modeToggle);
        }
        sub.appendChild(
          renderWeekdayPills(cItem.daysOfWeek, dayIdx => {
            if (cItem.daysOfWeek.includes(dayIdx)) {
              if (cItem.daysOfWeek.length > 1) cItem.daysOfWeek = cItem.daysOfWeek.filter(d => d !== dayIdx);
            } else {
              cItem.daysOfWeek.push(dayIdx);
            }
            renderChorePlanner();
          })
        );
        card.appendChild(sub);
      } else {
        const sub = document.createElement('div');
        sub.className = 'flex flex-wrap items-center gap-2';
        const modeToggle = document.createElement('button');
        modeToggle.type = 'button';
        modeToggle.textContent = 'Flexible';
        modeToggle.className = 'px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-[#d8effc] border border-[#4ea8de] cursor-pointer';
        modeToggle.addEventListener('click', () => {
          cItem.scheduleType = 'fixed';
          renderChorePlanner();
        });
        sub.appendChild(modeToggle);

        const dailyBtn = document.createElement('button');
        dailyBtn.type = 'button';
        dailyBtn.textContent = cItem.isDaily ? 'Daily ✓' : 'Daily';
        dailyBtn.className = `px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold border cursor-pointer ${
          cItem.isDaily ? 'bg-[#6a994e] text-white border-[#3c5e2b]' : 'bg-white text-[#5c371c] border-[#c9a97c]'
        }`;
        dailyBtn.addEventListener('click', () => {
          cItem.isDaily = !cItem.isDaily;
          renderChorePlanner();
        });
        sub.appendChild(dailyBtn);

        if (!cItem.isDaily) {
          const freqBtn = document.createElement('button');
          freqBtn.type = 'button';
          freqBtn.textContent = `${cItem.freqCount}× / ${cItem.freqUnit}`;
          freqBtn.className = 'px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold bg-white border border-[#c9a97c] cursor-pointer';
          freqBtn.addEventListener('click', () => {
            const maxV = cItem.freqUnit === 'week' ? 6 : 4;
            cItem.freqCount = cItem.freqCount < maxV ? cItem.freqCount + 1 : 1;
            renderChorePlanner();
          });
          sub.appendChild(freqBtn);

          const uBtn = document.createElement('button');
          uBtn.type = 'button';
          uBtn.textContent = cItem.freqUnit === 'week' ? 'Switch to Month' : 'Switch to Week';
          uBtn.className = 'px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#fff4dc] border border-[#8c5a32] cursor-pointer';
          uBtn.addEventListener('click', () => {
            cItem.freqUnit = cItem.freqUnit === 'week' ? 'month' : 'week';
            cItem.freqCount = Math.min(cItem.freqUnit === 'week' ? 6 : 4, cItem.freqCount);
            renderChorePlanner();
          });
          sub.appendChild(uBtn);
        }
        card.appendChild(sub);
      }

      dom.plannerStep3List.appendChild(card);
    });
  }
}

export function openChorePlanner() {
  state.menuOpen = false;
  renderMenu();
  plannerDraft = createPlannerDraftFromState();
  renderChorePlanner();
  dom.chorePlannerWorkspace.classList.remove('hidden');
  triggerAnimation(dom.chorePlannerWorkspace, 'modal-backdrop-in');
  document.body.classList.add('overflow-hidden');
}

export function closeChorePlanner() {
  dom.chorePlannerWorkspace.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

export function saveAndBuildChorePlan() {
  const built = computeBalancedPlan(plannerDraft);
  dom.plannerBuildStatus.textContent = 'Balancing effort across days...';
  dom.plannerBuildBar.style.transition = 'none';
  dom.plannerBuildBar.style.width = '0%';
  dom.plannerBuildingOverlay.classList.remove('hidden');
  void dom.plannerBuildBar.offsetWidth;
  dom.plannerBuildBar.style.transition = 'width 900ms cubic-bezier(0.22, 1, 0.36, 1)';
  dom.plannerBuildBar.style.width = '100%';

  setTimeout(() => {
    dom.plannerBuildStatus.textContent = `Calibrating XP (${built.xpPerEffort} XP per effort)...`;
    state.chores = built.plannedChores;
    state.nextId = built.nextChoreId;
    setTimeout(() => {
      dom.plannerBuildingOverlay.classList.add('hidden');
      closeChorePlanner();
      saveState();
      render();
    }, 320);
  }, 880);
}
