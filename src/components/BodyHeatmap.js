// 正反面交互式人体肌肉热力图（今日刺激 / 近7天容量 / 恢复度）

import { BODY_SILHOUETTE_PATHS, MUSCLE_GROUPS, MUSCLE_SVG_REGIONS } from '../data/muscles.js';

function getHeatColor(mode, stat) {
  if (!stat) return { fill: '#26303f', opacity: 0.45 };

  if (mode === 'recovery') {
    const pct = stat.recoveryPct;
    if (pct >= 95) return { fill: '#00e676', opacity: 0.85 }; // 完全恢复，适合开练
    if (pct >= 65) return { fill: '#fbbf24', opacity: 0.85 }; // 恢复中
    return { fill: '#f43f5e', opacity: 0.9 }; // 处于疲劳期
  }

  const val = mode === 'today' ? stat.todaySets : stat.weekSets;
  if (val <= 0) return { fill: '#26303f', opacity: 0.45 };
  if (mode === 'today') {
    if (val >= 6) return { fill: '#00e676', opacity: 0.96 };
    if (val >= 3) return { fill: '#34d399', opacity: 0.82 };
    return { fill: '#6ee7b7', opacity: 0.65 };
  }
  // 7-day volume
  if (val >= 14) return { fill: '#00e676', opacity: 0.96 };
  if (val >= 8) return { fill: '#34d399', opacity: 0.82 };
  if (val >= 3) return { fill: '#6ee7b7', opacity: 0.65 };
  return { fill: '#a7f3d0', opacity: 0.5 };
}

export function renderBodyHeatmap(hostEl, muscleStats, stateObj, onSelectMuscle) {
  if (!hostEl) return;
  const mode = stateObj.heatmapMode || 'week'; // today | week | recovery
  const selectedId = stateObj.selectedMuscle || 'chest';

  const renderSide = (viewKey, title) => {
    const sil = BODY_SILHOUETTE_PATHS[viewKey];
    const baseSvg = Object.values(sil)
      .map((d) => `<path d="${d}" fill="#141b24" stroke="#2c3747" stroke-width="1.4"/>`)
      .join('');

    const regionSvg = Object.entries(MUSCLE_SVG_REGIONS)
      .filter(([, cfg]) => cfg.view === viewKey)
      .map(([mId, cfg]) => {
        const st = muscleStats[mId];
        const { fill, opacity } = getHeatColor(mode, st);
        const isSel = mId === selectedId;
        const stroke = isSel ? '#ffffff' : '#0d1117';
        const sw = isSel ? '2' : '0.9';
        return cfg.paths
          .map(
            (d) =>
              `<path d="${d}" data-muscle="${mId}" class="hm-muscle-path" fill="${fill}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="${sw}" style="cursor:pointer;"/>`
          )
          .join('');
      })
      .join('');

    return `
      <div class="heatmap-side">
        <svg viewBox="0 0 180 280" class="heatmap-svg" role="img" aria-label="${title}">
          ${baseSvg}
          ${regionSvg}
        </svg>
        <div class="heatmap-side-title">${title}</div>
      </div>
    `;
  };

  const sel = muscleStats[selectedId] || muscleStats.chest || Object.values(MUSCLE_GROUPS)[0];
  const legendHtml =
    mode === 'recovery'
      ? '<span class="hm-leg"><i style="background:#f43f5e"></i>疲劳中(&lt;65%)</span><span class="hm-leg"><i style="background:#fbbf24"></i>恢复中(65-94%)</span><span class="hm-leg"><i style="background:#00e676"></i>已恢复(&ge;95%)</span>'
      : '<span class="hm-leg"><i style="background:#26303f"></i>0组</span><span class="hm-leg"><i style="background:#6ee7b7"></i>轻刺激</span><span class="hm-leg"><i style="background:#34d399"></i>中等容量</span><span class="hm-leg"><i style="background:#00e676"></i>高强度轰炸</span>';

  hostEl.innerHTML = `
    <div class="hm-mode-tabs">
      <button class="cat-chip ${mode === 'today' ? 'active' : ''}" data-hm-mode="today">今日刺激</button>
      <button class="cat-chip ${mode === 'week' ? 'active' : ''}" data-hm-mode="week">近7天热力</button>
      <button class="cat-chip ${mode === 'recovery' ? 'active' : ''}" data-hm-mode="recovery">肌群恢复度</button>
    </div>

    <div class="heatmap-grid">
      ${renderSide('front', '正面 (Anterior)')}
      ${renderSide('back', '背面 (Posterior)')}
    </div>

    <div class="hm-legend-row">${legendHtml}</div>

    <div class="hm-inspector">
      <div class="hm-inspector-head">
        <div>
          <strong style="font-size:14.5px;color:#fff;">${sel.name}</strong>
          <span style="font-size:11px;color:var(--text-muted);margin-left:6px;">${sel.desc}</span>
        </div>
        <span class="part-badge">恢复 ${sel.recoveryPct}%</span>
      </div>
      <div class="hm-inspector-stats">
        <div>今日有效：<strong>${sel.todaySets}</strong> 组</div>
        <div>近7天：<strong>${sel.weekSets}</strong> 组</div>
        <div>上次练：<strong>${sel.lastTrainedDate || '近期未练'}</strong></div>
      </div>
      ${
        sel.recentExercises.length
          ? `<div style="font-size:11px;color:var(--text-sub);margin-top:6px;">近期关联动作：${sel.recentExercises.join('、')}</div>`
          : ''
      }
    </div>
  `;

  hostEl.querySelectorAll('[data-hm-mode]').forEach((btn) => {
    btn.onclick = () => {
      stateObj.heatmapMode = btn.dataset.hmMode;
      renderBodyHeatmap(hostEl, muscleStats, stateObj, onSelectMuscle);
    };
  });

  hostEl.querySelectorAll('.hm-muscle-path').forEach((pathEl) => {
    pathEl.onclick = () => {
      const mId = pathEl.dataset.muscle;
      stateObj.selectedMuscle = mId;
      if (onSelectMuscle) onSelectMuscle(mId);
      renderBodyHeatmap(hostEl, muscleStats, stateObj, onSelectMuscle);
    };
  });
}
