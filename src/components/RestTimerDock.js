// 悬浮在底部导航栏上方的组间休息倒计时胶囊条

import { formatMMSS, restTimer } from '../lib/rest-timer.js';

export function mountRestTimerDock(containerEl, onFinishToast) {
  if (!containerEl) return;

  restTimer.subscribe((snap) => {
    if (!snap.active) {
      containerEl.classList.remove('visible');
      containerEl.innerHTML = '';
      return;
    }

    const pct = Math.round(snap.progress * 100);
    containerEl.classList.add('visible');
    containerEl.innerHTML = `
      <div class="rest-dock-progress"><div class="rest-dock-progress-fill" style="width:${pct}%"></div></div>
      <div class="rest-dock-row">
        <div class="rest-dock-left">
          <span class="rest-dock-badge">⏱️ ${snap.label}</span>
          <span class="rest-dock-time">${formatMMSS(snap.remaining)}</span>
        </div>
        <div class="rest-dock-btns">
          <button class="rest-chip" data-act="sub15">-15s</button>
          <button class="rest-chip" data-act="add15">+15s</button>
          <button class="rest-chip" data-act="p180">3m</button>
          <button class="rest-chip rest-chip-skip" data-act="skip">跳过</button>
        </div>
      </div>
    `;

    containerEl.querySelector('[data-act="sub15"]').onclick = () => restTimer.adjust(-15);
    containerEl.querySelector('[data-act="add15"]').onclick = () => restTimer.adjust(15);
    containerEl.querySelector('[data-act="p180"]').onclick = () => restTimer.start(180, '8×8 足时休息', onFinishToast);
    containerEl.querySelector('[data-act="skip"]').onclick = () => restTimer.stop(true);
  });
}
