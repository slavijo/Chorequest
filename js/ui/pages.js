import { PAGES_CONFIG, STICKERS, getStickerById } from '../catalogs.js';
import { dom } from '../dom.js';
import { state, saveState } from '../state.js';

export let selectedInventoryStickerId = null;

export function clearSelectedInventorySticker() {
  selectedInventoryStickerId = null;
}

export function renderPages() {
  const pageIdx = Math.max(0, Math.min(PAGES_CONFIG.length - 1, state.currentPageIndex));
  state.currentPageIndex = pageIdx;
  const pageCfg = PAGES_CONFIG[pageIdx];
  const isPageUnlocked = state.level >= pageCfg.unlockLevel;
  const placedList = state.scrapbookPages[pageIdx] || [];

  dom.pageIndicatorLabel.textContent = isPageUnlocked
    ? `Page ${pageIdx + 1} of ${PAGES_CONFIG.length} · ${pageCfg.name}`
    : `Page ${pageIdx + 1} of ${PAGES_CONFIG.length} · 🔒 Lv. ${pageCfg.unlockLevel}`;

  // Apply page background (custom image, scenic placeholder, or blank dotted paper)
  if (pageCfg.image) {
    dom.scrapbookCanvas.style.backgroundImage = `url('${pageCfg.image}')`;
    dom.scrapbookCanvas.style.backgroundSize = 'cover';
    dom.scrapbookCanvas.style.backgroundPosition = 'center';
  } else if (pageCfg.placeholderBg) {
    dom.scrapbookCanvas.style.backgroundImage = pageCfg.placeholderBg;
    dom.scrapbookCanvas.style.backgroundSize = 'cover';
    dom.scrapbookCanvas.style.backgroundPosition = 'center';
  } else {
    dom.scrapbookCanvas.style.backgroundImage = 'radial-gradient(#d8c39b 1px, transparent 1px)';
    dom.scrapbookCanvas.style.backgroundSize = '18px 18px';
  }

  if (!isPageUnlocked) {
    dom.pageLockTitle.textContent = `Unlocks at Level ${pageCfg.unlockLevel}`;
    dom.pageLockSub.textContent = `${pageCfg.sceneEmoji || '🖼️'} ${pageCfg.name} (Image Slot)`;
    dom.pageLockOverlay.classList.remove('hidden');
  } else {
    dom.pageLockOverlay.classList.add('hidden');
  }

  if (selectedInventoryStickerId && (state.stickerInventory[selectedInventoryStickerId] || 0) <= 0) {
    selectedInventoryStickerId = null;
  }

  // Render landscape page with placed stickers
  Array.from(dom.scrapbookCanvas.querySelectorAll('.placed-sticker-node')).forEach(n => n.remove());
  if (placedList.length === 0 && isPageUnlocked) {
    dom.pageEmptyHint.textContent = selectedInventoryStickerId
      ? 'Tap anywhere on this page to place your selected sticker!'
      : 'Drag or tap a sticker below, then tap this page to place it!';
    dom.pageEmptyHint.classList.remove('hidden');
  } else {
    dom.pageEmptyHint.classList.add('hidden');
    placedList.forEach(item => {
      const sticker = getStickerById(item.stickerId);
      if (!sticker) return;
      const node = document.createElement('div');
      node.className =
        'placed-sticker-node absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing select-none group touch-none';
      node.style.left = `${item.x}%`;
      node.style.top = `${item.y}%`;
      node.draggable = true;

      const em = document.createElement('span');
      em.textContent = sticker.emoji;
      em.title = `${sticker.name} (drag to move, tap × to return to inventory)`;
      em.className = 'text-4xl leading-none drop-shadow-sm block transition-transform group-hover:scale-110';

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.textContent = '×';
      removeBtn.setAttribute('aria-label', `Remove ${sticker.name} from page`);
      removeBtn.className =
        'hidden group-hover:flex group-[.is-selected]:flex absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#ffd6cc] border border-[#8c2f1b] text-[#8c2f1b] text-xs font-bold items-center justify-center leading-none cursor-pointer';
      removeBtn.addEventListener('click', e => {
        e.stopPropagation();
        removeStickerFromPage(pageIdx, item.id);
      });

      node.addEventListener('dragstart', e => {
        if (e.dataTransfer) {
          e.dataTransfer.setData('application/json', JSON.stringify({ type: 'move', placedId: item.id }));
          e.dataTransfer.effectAllowed = 'move';
        }
      });

      // Pointer-based move & tap-to-reveal-remove for touchscreens
      let draggingTouch = false;
      let movedTouch = false;
      node.addEventListener('pointerdown', e => {
        if (e.target === removeBtn || e.pointerType === 'mouse') return;
        draggingTouch = true;
        movedTouch = false;
        node.setPointerCapture(e.pointerId);
      });
      node.addEventListener('pointermove', e => {
        if (!draggingTouch) return;
        movedTouch = true;
        const rect = dom.scrapbookCanvas.getBoundingClientRect();
        item.x = Math.round(Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100)) * 10) / 10;
        item.y = Math.round(Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100)) * 10) / 10;
        node.style.left = `${item.x}%`;
        node.style.top = `${item.y}%`;
      });
      node.addEventListener('pointerup', e => {
        if (!draggingTouch) return;
        draggingTouch = false;
        if (movedTouch) {
          saveState();
        } else {
          Array.from(dom.scrapbookCanvas.querySelectorAll('.placed-sticker-node.is-selected')).forEach(el => {
            if (el !== node) el.classList.remove('is-selected');
          });
          node.classList.toggle('is-selected');
        }
      });

      node.appendChild(em);
      node.appendChild(removeBtn);
      dom.scrapbookCanvas.appendChild(node);
    });
  }

  // Render bottom text-free sticker inventory gallery
  dom.pagesInventoryGrid.innerHTML = '';
  STICKERS.forEach(sticker => {
    const avail = state.stickerInventory[sticker.id] || 0;
    const isSelected = selectedInventoryStickerId === sticker.id && avail > 0;
    const tile = document.createElement('div');
    if (avail > 0) {
      tile.draggable = true;
      tile.className = `h-[44px] w-[44px] rounded-lg border-2 flex items-center justify-center cursor-pointer select-none transition hover:scale-105 ${sticker.cardClass} ${
        isSelected ? 'ring-2 ring-[#6a994e] scale-105' : ''
      }`;
      tile.addEventListener('click', () => {
        selectedInventoryStickerId = selectedInventoryStickerId === sticker.id ? null : sticker.id;
        renderPages();
      });
      tile.addEventListener('dragstart', e => {
        if (e.dataTransfer) {
          e.dataTransfer.setData('application/json', JSON.stringify({ type: 'new', stickerId: sticker.id }));
          e.dataTransfer.effectAllowed = 'copy';
        }
      });
    } else {
      tile.className =
        'h-[44px] w-[44px] rounded-lg border-2 border-dashed border-[#d8be92] bg-[#f3e5c7]/50 flex items-center justify-center opacity-35 grayscale select-none';
    }

    const em = document.createElement('span');
    em.className = 'text-xl leading-none';
    em.textContent = sticker.emoji;
    tile.appendChild(em);
    dom.pagesInventoryGrid.appendChild(tile);
  });
}

export function changePage(delta) {
  state.currentPageIndex = (state.currentPageIndex + delta + PAGES_CONFIG.length) % PAGES_CONFIG.length;
  saveState();
  renderPages();
}

export function removeStickerFromPage(pageIdx, placedId) {
  const list = state.scrapbookPages[pageIdx] || [];
  const idx = list.findIndex(p => p.id === placedId);
  if (idx === -1) return;
  const [removed] = list.splice(idx, 1);
  state.stickerInventory[removed.stickerId] = (state.stickerInventory[removed.stickerId] || 0) + 1;
  saveState();
  renderPages();
}
