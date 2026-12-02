// 高清响应式 SVG 趋势图表组件：
// 1) 晨起体重 + 7日移动均线（减脂 75kg -> 68kg 目标线）
// 2) 动作力量趋势（估算 1RM + 最大负重 + 卧推 80kg 目标线）
// 3) 近 7 天热量达标柱状图

function buildPolyline(points, xFn, yFn) {
  return points.map((p, i) => `${xFn(i, p).toFixed(1)},${yFn(p).toFixed(1)}`).join(' ');
}

export function renderBodyweightChartSVG(series, targetWeight = 68) {
  if (!series || series.length === 0) {
    return '<div class="log-empty">暂无体重记录 · 在上方输入今日晨起体重即可开启 7 日均线追踪</div>';
  }

  const sliced = series.slice(-21); // 展示最近21次记录
  const W = 320;
  const H = 164;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 26;

  const vals = sliced.flatMap((d) => [d.weight, d.ma7]);
  if (targetWeight > 0) vals.push(targetWeight);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const minVal = Math.floor((rawMin - 0.8) * 10) / 10;
  const maxVal = Math.ceil((rawMax + 0.8) * 10) / 10;
  const span = Math.max(1, maxVal - minVal);

  const xFn = (idx) => {
    if (sliced.length === 1) return (padL + W - padR) / 2;
    return padL + (idx / (sliced.length - 1)) * (W - padL - padR);
  };
  const yFn = (v) => padT + ((maxVal - v) / span) * (H - padT - padB);

  const rawPts = buildPolyline(sliced, xFn, (p) => yFn(p.weight));
  const maPts = buildPolyline(sliced, xFn, (p) => yFn(p.ma7));

  const targetLineY = yFn(targetWeight);
  const showTarget = targetWeight >= minVal && targetWeight <= maxVal;

  const dots = sliced
    .map((p, i) => {
      const cx = xFn(i).toFixed(1);
      const cy = yFn(p.weight).toFixed(1);
      return `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#38bdf8" stroke="#0d1117" stroke-width="1.2"/>`;
    })
    .join('');

  const xLabels = [0, Math.floor((sliced.length - 1) / 2), sliced.length - 1]
    .filter((v, idx, arr) => arr.indexOf(v) === idx)
    .map((idx) => `<text x="${xFn(idx).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#64748b" font-size="9">${sliced[idx].date.slice(5)}</text>`)
    .join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" class="trend-svg" role="img" aria-label="体重与7日移动均线图">
      <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 3"/>
      <line x1="${padL}" y1="${(H - padB + padT) / 2}" x2="${W - padR}" y2="${(H - padB + padT) / 2}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 3"/>
      <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="rgba(255,255,255,0.08)"/>
      <text x="${padL - 4}" y="${padT + 3}" text-anchor="end" fill="#64748b" font-size="9">${maxVal.toFixed(1)}</text>
      <text x="${padL - 4}" y="${H - padB}" text-anchor="end" fill="#64748b" font-size="9">${minVal.toFixed(1)}</text>
      ${
        showTarget
          ? `<line x1="${padL}" y1="${targetLineY.toFixed(1)}" x2="${W - padR}" y2="${targetLineY.toFixed(1)}" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="4 3"/>
             <text x="${W - padR}" y="${(targetLineY - 3).toFixed(1)}" text-anchor="end" fill="#fbbf24" font-size="8.5">目标 ${targetWeight}kg</text>`
          : ''
      }
      ${sliced.length > 1 ? `<polyline points="${rawPts}" fill="none" stroke="rgba(56,189,248,0.45)" stroke-width="1.6" stroke-dasharray="3 2"/>` : ''}
      ${sliced.length > 1 ? `<polyline points="${maPts}" fill="none" stroke="#00e676" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      ${dots}
      ${xLabels}
    </svg>
    <div class="chart-legend">
      <span><i style="background:#38bdf8"></i>每日体重</span>
      <span><i style="background:#00e676"></i>7日均线 (过滤水分波动)</span>
    </div>
  `;
}

export function renderStrengthChartSVG(points, isBench = false) {
  if (!points || points.length === 0) {
    return '<div class="log-empty">该动作尚无历史记录 · 完成一次训练后自动生成 1RM 曲线</div>';
  }

  const sliced = points.slice(-16);
  const W = 320;
  const H = 160;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 26;

  const vals = sliced.flatMap((p) => [p.maxWeight, p.est1RM]);
  if (isBench) vals.push(80);
  const minVal = Math.max(0, Math.floor((Math.min(...vals) - 5) / 5) * 5);
  const maxVal = Math.ceil((Math.max(...vals) + 5) / 5) * 5;
  const span = Math.max(10, maxVal - minVal);

  const xFn = (idx) => {
    if (sliced.length === 1) return (padL + W - padR) / 2;
    return padL + (idx / (sliced.length - 1)) * (W - padL - padR);
  };
  const yFn = (v) => padT + ((maxVal - v) / span) * (H - padT - padB);

  const line1RM = buildPolyline(sliced, xFn, (p) => yFn(p.est1RM));
  const lineMax = buildPolyline(sliced, xFn, (p) => yFn(p.maxWeight));
  const benchGoalY = yFn(80);

  const dots = sliced
    .map((p, i) => `<circle cx="${xFn(i).toFixed(1)}" cy="${yFn(p.est1RM).toFixed(1)}" r="3.2" fill="#00e676" stroke="#0d1117" stroke-width="1.2"/>`)
    .join('');

  const xLabels = [0, Math.floor((sliced.length - 1) / 2), sliced.length - 1]
    .filter((v, idx, arr) => arr.indexOf(v) === idx)
    .map((idx) => `<text x="${xFn(idx).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#64748b" font-size="9">${sliced[idx].date.slice(5)}</text>`)
    .join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" class="trend-svg" role="img" aria-label="力量1RM变化曲线">
      <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 3"/>
      <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="rgba(255,255,255,0.08)"/>
      <text x="${padL - 4}" y="${padT + 3}" text-anchor="end" fill="#64748b" font-size="9">${maxVal}</text>
      <text x="${padL - 4}" y="${H - padB}" text-anchor="end" fill="#64748b" font-size="9">${minVal}</text>
      ${
        isBench
          ? `<line x1="${padL}" y1="${benchGoalY.toFixed(1)}" x2="${W - padR}" y2="${benchGoalY.toFixed(1)}" stroke="#fbbf24" stroke-width="1.3" stroke-dasharray="4 3"/>
             <text x="${W - padR}" y="${(benchGoalY - 3).toFixed(1)}" text-anchor="end" fill="#fbbf24" font-size="8.5">80kg 做组目标</text>`
          : ''
      }
      ${sliced.length > 1 ? `<polyline points="${lineMax}" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="3 2"/>` : ''}
      ${sliced.length > 1 ? `<polyline points="${line1RM}" fill="none" stroke="#00e676" stroke-width="2.6" stroke-linecap="round"/>` : ''}
      ${dots}
      ${xLabels}
    </svg>
    <div class="chart-legend">
      <span><i style="background:#00e676"></i>估算 1RM (kg)</span>
      <span><i style="background:#38bdf8"></i>最大做组重量 (kg)</span>
    </div>
  `;
}

export function render7DayCalorieSVG(series, targetKcal = 2100) {
  const W = 320;
  const H = 148;
  const padL = 34;
  const padR = 10;
  const padT = 16;
  const padB = 24;

  const hasBurn = series.some((d) => Number(d.burnKcal) > 0);
  const maxKcal = Math.max(
    targetKcal * 1.15,
    ...series.map((d) => Math.max(Number(d.kcal) || 0, Number(d.burnKcal) || 0)),
    2200
  );
  const plotW = W - padL - padR;
  const barSlot = plotW / series.length;
  const barW = Math.min(22, barSlot * 0.56);
  const yFn = (k) => padT + (1 - Math.min(k / maxKcal, 1)) * (H - padT - padB);

  const targetY = yFn(targetKcal);
  const bars = series
    .map((d, i) => {
      const x = padL + i * barSlot + (barSlot - barW) / 2;
      const y = yFn(d.kcal);
      const h = Math.max(2, H - padB - y);
      const over = d.kcal > targetKcal * 1.05;
      const color = d.kcal === 0 ? '#1f2631' : over ? '#f43f5e' : '#00e676';
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${color}"/>
        ${d.kcal > 0 ? `<text x="${(x + barW / 2).toFixed(1)}" y="${Math.min(H - padB - 6, y + 12).toFixed(1)}" text-anchor="middle" fill="#052e22" font-size="7.5" font-weight="800">${d.kcal}</text>` : ''}
        <text x="${(x + barW / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle" fill="#64748b" font-size="8.5">${d.date.slice(5)}</text>
      `;
    })
    .join('');

  let burnOverlay = '';
  let summaryStrip = '';
  if (hasBurn) {
    const pts = series
      .map((d, i) => {
        const cx = padL + i * barSlot + barSlot / 2;
        const cy = yFn(Number(d.burnKcal) || 0);
        return `${cx.toFixed(1)},${cy.toFixed(1)}`;
      })
      .join(' ');
    const dots = series
      .map((d, i) => {
        const cx = padL + i * barSlot + barSlot / 2;
        const cy = yFn(Number(d.burnKcal) || 0);
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.8" fill="${d.isSynced ? '#38bdf8' : '#7dd3fc'}" stroke="#0d1117" stroke-width="1"/>`;
      })
      .join('');
    burnOverlay = `
      <polyline points="${pts}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 2" stroke-linecap="round"/>
      ${dots}
    `;

    const loggedDays = series.filter((d) => d.kcal > 0);
    const totalDeficit = loggedDays.reduce((sum, d) => sum + (Number(d.deficitKcal) || 0), 0);
    const avgBurn = Math.round(series.reduce((sum, d) => sum + (Number(d.burnKcal) || 0), 0) / series.length);
    const deficitSign = totalDeficit >= 0 ? '累计净缺口' : '累计净盈余';
    summaryStrip = `
      <div class="chart-legend" style="justify-content:space-between;margin-top:6px;">
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <span><i style="background:#00e676"></i>实际摄入</span>
          <span><i style="background:#38bdf8"></i>日均总消耗 ${avgBurn} kcal</span>
        </div>
        <span style="color:${totalDeficit >= 0 ? 'var(--primary-bright)' : 'var(--danger)'};font-weight:800;">
          ${loggedDays.length ? `已记${loggedDays.length}天 ${deficitSign} ${Math.abs(Math.round(totalDeficit))} kcal` : '记录饮食后统计净缺口'}
        </span>
      </div>
    `;
  }

  return `
    <svg viewBox="0 0 ${W} ${H}" class="trend-svg" role="img" aria-label="近7天热量摄入与消耗对比图">
      <line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${W - padR}" y2="${targetY.toFixed(1)}" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="${padL - 4}" y="${(targetY + 3).toFixed(1)}" text-anchor="end" fill="#fbbf24" font-size="8.5">${targetKcal}</text>
      <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="rgba(255,255,255,0.08)"/>
      ${bars}
      ${burnOverlay}
    </svg>
    ${summaryStrip}
  `;
}
