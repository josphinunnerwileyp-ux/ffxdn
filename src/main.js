import './styles/main.css';

import { BUILTIN_FOODS, MEAL_QUOTAS } from './data/foods.js';
import { BUILTIN_EXERCISES, EXERCISE_UI_CATEGORIES, PART_LABELS } from './data/exercises.js';
import { MUSCLE_GROUPS } from './data/muscles.js';
import { BENCH_WEEKS, BUILTIN_ROUTINES } from './data/routines.js';
import {
  MEAL_ORDER,
  deleteExerciseMedia,
  getExerciseMedia,
  getTodayISO,
  hydrateFromIndexedDB,
  loadInitialStateSync,
  persistState,
  saveExerciseMedia
} from './storage/store.js';
import {
  compute7DayCalorieSeries,
  computeBodyweightSeries,
  computeDailyEnergyBalance,
  computeEpley1RM,
  computeExerciseProgression,
  computeMuscleStats,
  detectPRSetIds,
  estimateBMR,
  getPreviousBestForExercise,
  parseAppleHealthPayload
} from './lib/analytics.js';
import { restTimer } from './lib/rest-timer.js';
import { buildBackupPayload, downloadOrShareBackupFile, parseAndRestoreBackup } from './lib/backup.js';
import { mountRestTimerDock } from './components/RestTimerDock.js';
import { renderBodyHeatmap } from './components/BodyHeatmap.js';
import {
  render7DayCalorieSVG,
  renderBodyweightChartSVG,
  renderStrengthChartSVG
} from './components/TrendCharts.js';
import {
  getFreeDbImageUrls,
  getRepdbUrls,
  renderHdVideoPlayerHTML,
  renderMiniMuscleMap,
  renderRepdbPlayerHTML,
  resizeImageFileToDataUrl
} from './components/ExerciseIllustration.js';

let activeMocapViewer = null;
async function disposeMocapIfAny() {
  if (activeMocapViewer) {
    activeMocapViewer.dispose();
    activeMocapViewer = null;
  }
}

let appState = loadInitialStateSync();
restTimer.setConfig(appState.restConfig);

// 界面局部交互状态
let libCat = 'all';
let targetMealForPortion = 'breakfast';
let activePortionFood = null;
let portionUnitMode = 'serving';

let exPartFilter = 'all';
let exSubGroupFilter = 'all';
let selectedExercise = BUILTIN_EXERCISES.find((e) => e.id === 'ex_sh_lat_raise') || BUILTIN_EXERCISES[0];
let selectedSetType = 'normal';
let customExPart = 'chest';

let activeGuideExercise = null;
let activeGuideMode = 'repdb';
let repdbStyle = 'animate';
let photoToggleTimer = null;

const heatmapViewState = {
  mode: 'week',
  selectedMuscle: 'chest'
};

// ==================== 工具与持久化 ====================
function persist() {
  persistState(appState);
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toastTip');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

function openSheet(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeSheet(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
  if (id === 'exerciseGuideSheet') {
    if (photoToggleTimer) {
      clearInterval(photoToggleTimer);
      photoToggleTimer = null;
    }
    void disposeMocapIfAny();
  }
}

function getActiveTargets() {
  if (appState.customTargets) return appState.customTargets;
  if (appState.mode === 'rest') return { kcal: 1750, pro: 140, carb: 155, fat: 55 };
  return { kcal: 2100, pro: 150, carb: 240, fat: 60 };
}

function getDayLog(dateStr) {
  if (!appState.logs[dateStr]) {
    appState.logs[dateStr] = { breakfast: [], lunch: [], pre: [], post: [], dinner: [] };
  }
  MEAL_ORDER.forEach((k) => {
    if (!Array.isArray(appState.logs[dateStr][k])) appState.logs[dateStr][k] = [];
  });
  return appState.logs[dateStr];
}

function getDayWorkouts(dateStr) {
  if (!Array.isArray(appState.workoutLogs[dateStr])) {
    appState.workoutLogs[dateStr] = [];
  }
  return appState.workoutLogs[dateStr];
}

function getCombinedFoods() {
  const overrideMap = {};
  appState.customFoods.forEach((f) => {
    overrideMap[f.id] = f;
  });
  const mergedBuiltins = BUILTIN_FOODS.map((f) => (overrideMap[f.id] ? overrideMap[f.id] : f));
  const pureCustoms = appState.customFoods.filter((f) => !BUILTIN_FOODS.some((b) => b.id === f.id));
  return pureCustoms.concat(mergedBuiltins).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
}

function getCombinedExercises() {
  return appState.customExercises.concat(BUILTIN_EXERCISES);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==================== 顶部日期与主视图导航 ====================
function syncDateUI() {
  const today = getTodayISO();
  const lbl = document.getElementById('headerDateLabel');
  const inp = document.getElementById('headerDateInput');
  const woSub = document.getElementById('woDateSubLabel');
  const displayStr = appState.date === today ? `今天 ${appState.date.slice(5)}` : appState.date;
  if (lbl) lbl.textContent = displayStr;
  if (inp) inp.value = appState.date;
  if (woSub) woSub.textContent = `记录日期：${displayStr}`;

  const bwBadge = document.getElementById('dietBwBadge');
  const curBw = appState.bodyweightLogs?.[appState.date];
  if (bwBadge) {
    if (curBw) {
      bwBadge.textContent = `${Number(curBw).toFixed(1)} kg`;
    } else {
      const sorted = Object.keys(appState.bodyweightLogs || {}).sort().reverse();
      bwBadge.textContent = sorted.length
        ? `未记 (上次 ${Number(appState.bodyweightLogs[sorted[0]]).toFixed(1)}kg)`
        : '未记录 (基线 75.0kg)';
    }
  }
}

function switchMainView(tab) {
  ['diet', 'library', 'bench', 'analytics'].forEach((t) => {
    document.getElementById(`view-${t}`)?.classList.toggle('active', t === tab);
    document.getElementById(`nav-${t}`)?.classList.toggle('active', t === tab);
  });
  if (tab === 'bench') {
    renderWorkoutSplitView();
    renderBenchTab();
    renderRoutinesTab();
  } else if (tab === 'analytics') {
    renderAnalyticsTab();
  }
  const sc = document.getElementById('mainScrollWrap');
  if (sc) sc.scrollTop = 0;
}

function shiftDate(delta) {
  const d = new Date(`${appState.date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  appState.date = d.toISOString().split('T')[0];
  refreshAllViews();
}

function pickDate(val) {
  if (!val) return;
  appState.date = val;
  refreshAllViews();
}

function refreshAllViews() {
  syncDateUI();
  renderDietDashboard();
  renderMealCards();
  renderWorkoutSplitView();
  renderBenchTab();
  renderRoutinesTab();
  if (document.getElementById('view-analytics')?.classList.contains('active')) {
    renderAnalyticsTab();
  }
}

// ==================== 视图 1：今日饮食 ====================
function switchMode(mode, shouldSave = true) {
  appState.mode = mode;
  if (shouldSave) persist();

  ['afternoon', 'evening', 'rest'].forEach((m) => {
    document.getElementById(`modeTab-${m}`)?.classList.toggle('active', m === mode);
  });

  const tip = document.getElementById('modeTipArea');
  if (tip) {
    if (mode === 'afternoon') {
      tip.innerHTML =
        '<strong>☀️ 下午训练日（2,100 kcal）：</strong>早(50C/30P/15F) → 午(70C/40P/20F) → <strong>15:00 练前(45C/10P/5F)</strong> → <strong>17:40 练后(40C/30P/2F)</strong> → 18:30 晚(35C/40P/18F)。';
    } else if (mode === 'evening') {
      tip.innerHTML =
        '<strong>🌙 晚上训练日（2,100 kcal）：</strong>早(50C/30P/15F) → 午(70C/40P/20F) → <strong>16:30 提前吃晚餐(35C/40P/18F)</strong> → <strong>19:00 练前(45C/10P/5F)</strong> → <strong>21:40 练后(40C/30P/2F)</strong>。';
    } else {
      tip.innerHTML =
        '<strong>🛌 休息刷脂日（1,750 kcal）：</strong>砍掉「练前餐」和「练后餐」共 85g 碳水，只保留早、中、晚三顿正餐与足量蛋白质（140~150g），稳步刷脂不掉力量。';
    }
  }

  renderDietDashboard();
  renderMealCards();
}

function renderDietDashboard() {
  const dayLog = getDayLog(appState.date);
  let kcal = 0;
  let pro = 0;
  let carb = 0;
  let fat = 0;

  MEAL_ORDER.forEach((mId) => {
    (dayLog[mId] || []).forEach((item) => {
      kcal += Number(item.kcal) || 0;
      pro += Number(item.pro) || 0;
      carb += Number(item.carb) || 0;
      fat += Number(item.fat) || 0;
    });
  });

  kcal = Math.round(kcal);
  const t = getActiveTargets();
  const remain = t.kcal - kcal;

  const arc = document.getElementById('kcalRingArc');
  const topTxt = document.getElementById('ringTopText');
  const centerVal = document.getElementById('ringCenterVal');
  const subTxt = document.getElementById('ringSubText');

  if (subTxt) subTxt.textContent = `预算 ${t.kcal} kcal`;
  if (topTxt && centerVal && arc) {
    if (remain >= 0) {
      topTxt.textContent = '还可以吃';
      topTxt.style.color = 'var(--text-muted)';
      centerVal.textContent = remain;
      centerVal.style.color = 'var(--text-main)';
      arc.setAttribute('stroke', '#00e676');
    } else {
      topTxt.textContent = '已超出';
      topTxt.style.color = 'var(--danger)';
      centerVal.textContent = Math.abs(remain);
      centerVal.style.color = 'var(--danger)';
      arc.setAttribute('stroke', '#f43f5e');
    }
    const circumference = 282.74;
    const ratio = Math.min(kcal / Math.max(t.kcal, 1), 1);
    arc.style.strokeDashoffset = circumference * (1 - ratio);
  }

  document.getElementById('proVal').textContent = pro.toFixed(1);
  document.getElementById('proMax').textContent = t.pro;
  document.getElementById('proBar').style.width = `${Math.min((pro / Math.max(t.pro, 1)) * 100, 100)}%`;

  document.getElementById('carbVal').textContent = carb.toFixed(1);
  document.getElementById('carbMax').textContent = t.carb;
  document.getElementById('carbBar').style.width = `${Math.min((carb / Math.max(t.carb, 1)) * 100, 100)}%`;

  document.getElementById('fatVal').textContent = fat.toFixed(1);
  document.getElementById('fatMax').textContent = t.fat;
  const fatBar = document.getElementById('fatBar');
  fatBar.style.width = `${Math.min((fat / Math.max(t.fat, 1)) * 100, 100)}%`;
  fatBar.style.background = fat > t.fat ? '#f43f5e' : '#38bdf8';

  const eb = computeDailyEnergyBalance({
    date: appState.date,
    logs: appState.logs,
    workoutLogs: appState.workoutLogs,
    bodyweightLogs: appState.bodyweightLogs,
    healthLogs: appState.healthLogs,
    bodyGoal: appState.bodyGoal,
    bodyProfile: appState.bodyProfile,
    targetIntakeKcal: t.kcal
  });

  const sourceBadge = document.getElementById('ebSourceBadge');
  const stepsBadge = document.getElementById('ebStepsBadge');
  const totalBurnEl = document.getElementById('ebTotalBurn');
  const burnDetailEl = document.getElementById('ebBurnDetail');
  const intakeEl = document.getElementById('ebIntake');
  const budgetHintEl = document.getElementById('ebBudgetHint');
  const deficitValEl = document.getElementById('ebDeficitVal');
  const deficitSubEl = document.getElementById('ebDeficitSub');

  if (sourceBadge) {
    sourceBadge.textContent = eb.isSynced
      ? eb.source === 'manual'
        ? '📝 手动校准'
        : '🍎 苹果健康'
      : '⚡ 智能估算';
    sourceBadge.classList.toggle('synced', eb.isSynced);
  }
  if (stepsBadge) {
    if (eb.steps !== null && eb.steps > 0) {
      stepsBadge.style.display = 'inline-block';
      stepsBadge.textContent = `👣 ${eb.steps} 步`;
    } else {
      stepsBadge.style.display = 'none';
    }
  }
  if (totalBurnEl) totalBurnEl.textContent = eb.totalBurnKcal;
  if (burnDetailEl) burnDetailEl.textContent = `活动 ${eb.activeKcal} + 静息 ${eb.restingKcal}`;
  if (intakeEl) intakeEl.textContent = eb.intakeKcal;
  if (budgetHintEl) budgetHintEl.textContent = `固定预算 ${t.kcal}`;
  if (deficitValEl && deficitSubEl) {
    const projStr = `${eb.projectedDeficitAtBudget >= 0 ? '-' : '+'}${Math.abs(eb.projectedDeficitAtBudget)}`;
    if (eb.intakeKcal === 0) {
      deficitValEl.textContent = projStr;
      deficitValEl.style.color = eb.projectedDeficitAtBudget >= 0 ? 'var(--primary-bright)' : 'var(--danger)';
      deficitSubEl.textContent = `尚未记饮食·按吃满算`;
    } else {
      deficitValEl.textContent = `${eb.deficitKcal >= 0 ? '-' : '+'}${Math.abs(eb.deficitKcal)}`;
      deficitValEl.style.color = eb.deficitKcal >= 0 ? 'var(--primary-bright)' : 'var(--danger)';
      deficitSubEl.textContent = `吃满${t.kcal}预计 ${projStr}`;
    }
  }
}

function renderMealCards() {
  const host = document.getElementById('mealCardsHost');
  if (!host) return;
  const dayLog = getDayLog(appState.date);
  host.innerHTML = '';

  MEAL_ORDER.forEach((mealId) => {
    const mealDef = MEAL_QUOTAS[mealId];
    const meta = mealDef.getMeta(appState.mode);
    const list = dayLog[mealId] || [];

    const mKcal = Math.round(list.reduce((s, i) => s + (Number(i.kcal) || 0), 0));
    const mCarb = list.reduce((s, i) => s + (Number(i.carb) || 0), 0);
    const mPro = list.reduce((s, i) => s + (Number(i.pro) || 0), 0);
    const mFat = list.reduce((s, i) => s + (Number(i.fat) || 0), 0);

    const carbPct = meta.carb > 0 ? Math.min((mCarb / meta.carb) * 100, 100) : mCarb > 0 ? 100 : 0;
    const proPct = meta.pro > 0 ? Math.min((mPro / meta.pro) * 100, 100) : mPro > 0 ? 100 : 0;
    const fatPct = meta.fat > 0 ? Math.min((mFat / meta.fat) * 100, 100) : mFat > 0 ? 100 : 0;

    const bodyHtml =
      list.length === 0
        ? '<div class="log-empty">尚未记录 · 点右上角「填入推荐」或「+ 记入」</div>'
        : `<div class="log-list">${list
            .map(
              (it, idx) => `
          <div class="log-item">
            <div class="log-info">
              <div class="log-name">${escapeHtml(it.name)} <span style="color:var(--primary-bright);font-size:12px;">(${escapeHtml(it.amountLabel)})</span></div>
              <div class="log-macros">碳 ${Number(it.carb).toFixed(1)}g · 蛋 ${Number(it.pro).toFixed(1)}g · 脂 ${Number(it.fat).toFixed(1)}g</div>
            </div>
            <div class="log-right">
              <span class="log-kcal">${Math.round(it.kcal)} kcal</span>
              <button class="btn-del-item" data-del-meal="${mealId}" data-del-idx="${idx}">✕</button>
            </div>
          </div>`
            )
            .join('')}</div>`;

    const card = document.createElement('section');
    card.className = 'meal-card';
    card.innerHTML = `
      <div class="meal-head">
        <div class="meal-left">
          <div class="meal-emoji">${mealDef.emoji}</div>
          <div>
            <div class="meal-title">${mealDef.name} <span style="font-size:11.5px;color:var(--text-muted);font-weight:600;">${list.length ? `(${mKcal} kcal)` : ''}</span></div>
            <div class="meal-time-tag">${meta.timeHint}</div>
          </div>
        </div>
        <div class="meal-actions">
          <button class="btn-fill-meal" data-fill-meal="${mealId}">填入推荐</button>
          <button class="btn-add-food" data-add-meal="${mealId}">+ 记入</button>
        </div>
      </div>
      <div class="meal-quota-grid">
        <div class="quota-pill">
          <div class="quota-pill-top"><span class="quota-lbl">碳水</span><span class="quota-val" style="color:var(--amber);">${mCarb.toFixed(0)} / ${meta.carb}g</span></div>
          <div class="quota-bar"><div class="quota-bar-fill" style="width:${carbPct}%;background:var(--amber);"></div></div>
        </div>
        <div class="quota-pill">
          <div class="quota-pill-top"><span class="quota-lbl">蛋白质</span><span class="quota-val" style="color:var(--primary-bright);">${mPro.toFixed(0)} / ${meta.pro}g</span></div>
          <div class="quota-bar"><div class="quota-bar-fill" style="width:${proPct}%;background:var(--primary);"></div></div>
        </div>
        <div class="quota-pill">
          <div class="quota-pill-top"><span class="quota-lbl">脂肪</span><span class="quota-val" style="color:var(--blue);">${mFat.toFixed(0)} / ${meta.fat}g</span></div>
          <div class="quota-bar"><div class="quota-bar-fill" style="width:${fatPct}%;background:var(--blue);"></div></div>
        </div>
      </div>
      <div class="meal-demo-banner"><strong>推荐组合：</strong>${meta.demo}</div>
      ${bodyHtml}
    `;
    host.appendChild(card);
  });
}

// ==================== 视图 2：品牌食物库 ====================
function renderFoodLibraryTab() {
  const kw = (document.getElementById('libSearchInput')?.value || '').trim().toLowerCase();
  const box = document.getElementById('libListContainer');
  if (!box) return;

  const allFoods = getCombinedFoods();
  const totalEl = document.getElementById('libTotalCount');
  if (totalEl) totalEl.textContent = allFoods.length;

  const items = allFoods.filter((f) => {
    const okCat =
      libCat === 'all' ||
      f.cat === libCat ||
      (libCat === 'custom' && appState.customFoods.some((c) => c.id === f.id));
    const okKw =
      !kw ||
      f.name.toLowerCase().includes(kw) ||
      (f.tag && f.tag.toLowerCase().includes(kw)) ||
      (f.note && f.note.toLowerCase().includes(kw));
    return okCat && okKw;
  });

  if (items.length === 0) {
    box.innerHTML = '<div class="log-empty">未找到该食物，点击右上角 <strong>+ 自定义新食物</strong> 即可添加！</div>';
    return;
  }

  box.innerHTML = items
    .map(
      (f) => `
    <div class="food-card-row ${f.pinned ? 'food-card-pinned' : ''}" data-open-food="${f.id}">
      <div style="min-width:0;flex:1;">
        <div style="font-size:14px;font-weight:800;color:var(--text-main);">
          ${f.pinned ? '📌 ' : ''}${escapeHtml(f.name)}
          <span style="font-size:10px;background:var(--primary-tint);color:var(--primary-bright);padding:2px 6px;border-radius:6px;margin-left:4px;">${escapeHtml(f.tag || '常见')}</span>
        </div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">1${escapeHtml(f.unit)}(${f.grams}g)：蛋 ${f.pro}g · 碳 ${f.carb}g · 脂 ${f.fat}g</div>
        ${f.note ? `<div style="font-size:11px;color:var(--primary-bright);margin-top:3px;opacity:0.9;">💡 ${escapeHtml(f.note)}</div>` : ''}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
        <div style="text-align:right;">
          <div style="font-size:15px;font-weight:900;color:var(--primary-bright);">${f.kcal}</div>
          <div style="font-size:10px;color:var(--text-muted);">kcal/${escapeHtml(f.unit)}</div>
        </div>
        <button class="btn-row-quick-add" data-open-food="${f.id}">+ 记入</button>
      </div>
    </div>`
    )
    .join('');
}

function openPortionDrawer(foodId) {
  const food = getCombinedFoods().find((f) => f.id === foodId);
  if (!food) return;
  activePortionFood = food;

  document.getElementById('pFoodName').textContent = food.name;
  document.getElementById('pFoodBase').textContent = food.note
    ? `${food.kcal} kcal / 1${food.unit} · ${food.note}`
    : `基准：${food.kcal} kcal / 1${food.unit}（约 ${food.grams}g）`;
  selectPortionMeal(targetMealForPortion);
  switchPortionUnit('serving');
  openSheet('portionSheet');
}

function selectPortionMeal(mealId) {
  targetMealForPortion = mealId;
  document.querySelectorAll('#pMealSelector .cat-chip').forEach((b) => {
    b.classList.toggle('active', b.dataset.meal === mealId);
  });
}

function switchPortionUnit(mode) {
  portionUnitMode = mode;
  const food = activePortionFood;
  if (!food) return;

  const btnS = document.getElementById('pModeServing');
  const btnG = document.getElementById('pModeGram');
  const inp = document.getElementById('pAmountInput');
  const lbl = document.getElementById('pUnitLabel');
  const chips = document.getElementById('pQuickChips');

  if (mode === 'serving') {
    btnS.style.background = 'var(--primary)';
    btnS.style.color = '#052e22';
    btnG.style.background = 'transparent';
    btnG.style.color = 'var(--text-sub)';
    inp.value = 1;
    lbl.textContent = food.unit;
    chips.innerHTML = [0.5, 1, 1.5, 2, 3]
      .map((v) => `<button class="cat-chip" data-p-amount="${v}">${v}${escapeHtml(food.unit)}</button>`)
      .join('');
  } else {
    btnG.style.background = 'var(--primary)';
    btnG.style.color = '#052e22';
    btnS.style.background = 'transparent';
    btnS.style.color = 'var(--text-sub)';
    inp.value = food.grams;
    lbl.textContent = 'g';
    chips.innerHTML = [30, 50, 100, 150, 200, 250]
      .map((g) => `<button class="cat-chip" data-p-amount="${g}">${g}g</button>`)
      .join('');
  }
  recalcPortionPreview();
}

function computePortionResult() {
  const f = activePortionFood;
  const val = parseFloat(document.getElementById('pAmountInput')?.value) || 0;
  let ratio = 0;
  let label = '';
  if (portionUnitMode === 'serving') {
    ratio = val;
    label = `${val}${f.unit} (${Math.round(val * f.grams)}g)`;
  } else {
    ratio = val / Math.max(f.grams, 1);
    label = `${val}g`;
  }
  return {
    kcal: f.kcal * ratio,
    pro: f.pro * ratio,
    carb: f.carb * ratio,
    fat: f.fat * ratio,
    amountLabel: label
  };
}

function recalcPortionPreview() {
  if (!activePortionFood) return;
  const res = computePortionResult();
  document.getElementById('pLiveKcal').textContent = Math.round(res.kcal);
  document.getElementById('pLivePro').textContent = res.pro.toFixed(1);
  document.getElementById('pLiveCarb').textContent = res.carb.toFixed(1);
  document.getElementById('pLiveFat').textContent = res.fat.toFixed(1);
}

// ==================== 视图 3：训练日志、8×8、训练模板、动作示意图 ====================
function switchWorkoutSubTab(sub) {
  ['split', '8x8', 'routines'].forEach((s) => {
    document.getElementById(`subTab-${s}`)?.classList.toggle('active', s === sub);
    const view = document.getElementById(`subView-${s}`);
    if (view) view.style.display = s === sub ? 'flex' : 'none';
  });
}

function getExerciseUiCategory(ex) {
  if (ex.subPart) return ex.subPart;
  return ex.part === 'arms_core' ? 'arms' : ex.part;
}

function setExPickerStage(stage) {
  const browseEl = document.getElementById('exBrowseStage');
  const logEl = document.getElementById('exLogStage');
  if (browseEl) browseEl.style.display = stage === 'browse' ? 'flex' : 'none';
  if (logEl) logEl.style.display = stage === 'log' ? 'flex' : 'none';
}

function renderExercisePickerFilters() {
  const allEx = getCombinedExercises();
  const countSub = document.getElementById('exTotalCountSub');
  if (countSub) {
    countSub.textContent = `${allEx.length} 款商用器械与自由重量动作 · 支持俗称检索`;
  }

  const partBar = document.getElementById('exPartBar');
  if (partBar) {
    partBar.innerHTML = EXERCISE_UI_CATEGORIES.map((cat) => {
      const cnt =
        cat.id === 'all'
          ? allEx.length
          : allEx.filter((ex) => getExerciseUiCategory(ex) === cat.id).length;
      const activeCls = exPartFilter === cat.id ? 'active' : '';
      return `<button class="cat-chip ${activeCls}" data-part="${cat.id}">${cat.id === 'all' ? '' : `${cat.icon} `}${cat.label} (${cnt})</button>`;
    }).join('');
  }

  const subBar = document.getElementById('exSubGroupBar');
  if (subBar) {
    const activeCat = EXERCISE_UI_CATEGORIES.find((c) => c.id === exPartFilter);
    if (activeCat && activeCat.subGroups && activeCat.subGroups.length > 0) {
      subBar.style.display = 'flex';
      subBar.innerHTML = activeCat.subGroups
        .map(
          (sg) =>
            `<button class="cat-chip ${exSubGroupFilter === sg.id ? 'active' : ''}" data-subgroup="${sg.id}">${sg.label}</button>`
        )
        .join('');
    } else {
      subBar.style.display = 'none';
      subBar.innerHTML = '';
    }
  }
}

function renderWorkoutSplitView() {
  const sets = getDayWorkouts(appState.date);
  const prSetIds = detectPRSetIds(appState.workoutLogs, appState.date);

  let totalVol = 0;
  let workingSetsCount = 0;
  const partCounts = {};

  sets.forEach((s) => {
    const isWarmup = s.setType === 'warmup';
    if (!isWarmup) {
      workingSetsCount++;
      totalVol += (Number(s.weight) || 0) * (Number(s.reps) || 0);
    }
    const pName = PART_LABELS[s.part] || '其他';
    partCounts[pName] = (partCounts[pName] || 0) + (isWarmup ? 0 : 1);
  });

  const groups = [];
  const groupMap = {};
  sets.forEach((s, rawIdx) => {
    if (!groupMap[s.exId]) {
      groupMap[s.exId] = { exId: s.exId, exName: s.exName, part: s.part, items: [] };
      groups.push(groupMap[s.exId]);
    }
    groupMap[s.exId].items.push({ data: s, rawIdx });
  });

  document.getElementById('woTotalVolume').textContent = Math.round(totalVol);
  document.getElementById('woTotalSets').textContent = workingSetsCount;
  const exCountEl = document.getElementById('woTotalExercises');
  if (exCountEl) exCountEl.textContent = groups.length;

  const distRow = document.getElementById('woPartDistRow');
  const keys = Object.keys(partCounts).filter((k) => partCounts[k] > 0);
  if (distRow) {
    if (keys.length) {
      distRow.style.display = 'flex';
      distRow.innerHTML = keys
        .map((k) => `<span class="wo-part-pill">${k} · ${partCounts[k]} 组</span>`)
        .join('');
    } else if (sets.length > 0) {
      distRow.style.display = 'flex';
      distRow.innerHTML = '<span class="wo-part-pill">仅热身组</span>';
    } else {
      distRow.style.display = 'none';
      distRow.innerHTML = '';
    }
  }

  const clearBtn = document.getElementById('btnClearWorkout');
  if (clearBtn) clearBtn.style.display = sets.length > 0 ? 'inline-flex' : 'none';

  const host = document.getElementById('todayWorkoutHost');
  if (!host) return;

  const allEx = getCombinedExercises();

  if (sets.length === 0) {
    const partCards = EXERCISE_UI_CATEGORIES.filter((c) => c.id !== 'all')
      .map((cat) => {
        const cnt = allEx.filter((ex) => getExerciseUiCategory(ex) === cat.id).length;
        return `
          <button class="wo-quick-card" data-quick-start-part="${cat.id}">
            <div class="wo-quick-top">
              <span class="wo-quick-title"><span>${cat.icon}</span><span>${cat.label}</span></span>
              <span class="wo-quick-count">${cnt}款</span>
            </div>
            <div class="wo-quick-sub">${escapeHtml(cat.desc)}</div>
          </button>
        `;
      })
      .join('');

    host.innerHTML = `
      <section class="card">
        <div class="wo-quickstart-head">
          <div>
            <span class="sec-title">按部位快速开练 (${allEx.length}款)</span>
            <span style="display:block;font-size:11px;color:var(--text-muted);margin-top:2px;">点击任意部位直达全高动作库（含 Y举/推肩/面拉/反飞 等细分动作）</span>
          </div>
        </div>
        <div class="wo-quickstart-grid">${partCards}</div>
        <div class="wo-empty-shortcuts">
          <button class="btn-pill-soft" style="justify-content:center;min-height:42px;border-radius:12px;" data-subtab="8x8">🔥 练胸日 8×8 计划</button>
          <button class="btn-pill-soft" style="justify-content:center;min-height:42px;border-radius:12px;" data-subtab="routines">📋 导入分化模板</button>
        </div>
      </section>
    `;
    return;
  }

  const exLookup = new Map(allEx.map((e) => [e.id, e]));

  host.innerHTML = groups
    .map((g) => {
      const exObj = exLookup.get(g.exId);
      const thumbUrl = getRepdbUrls(exObj)?.start || '';
      const workingItems = g.items.filter((it) => it.data.setType !== 'warmup');
      const gVol = Math.round(
        workingItems.reduce((sum, it) => sum + Number(it.data.weight) * Number(it.data.reps), 0)
      );

      let workNum = 0;
      const rowsHtml = g.items
        .map((it) => {
          const s = it.data;
          const st = s.setType || 'normal';
          const tagClass = st === 'warmup' ? 'warmup' : st === 'failure' ? 'failure' : st === 'drop' ? 'drop' : '';
          let tagText = '';
          if (st === 'warmup') tagText = 'W';
          else {
            workNum++;
            tagText = st === 'failure' ? 'F' : st === 'drop' ? 'D' : String(workNum);
          }

          const isPR = prSetIds.has(s.id);
          const e1rm = st === 'warmup' ? 0 : computeEpley1RM(s.weight, s.reps);
          return `
            <div class="set-row-item">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap;">
                <span class="set-idx-tag ${tagClass}">${tagText}</span>
                <span style="font-weight:800;color:#fff;">${s.weight} kg × ${s.reps} 次</span>
                ${e1rm > 0 ? `<span style="font-size:11px;color:var(--text-muted);">1RM≈${e1rm}kg</span>` : ''}
                ${isPR ? '<span class="pr-crown-badge">🏆 新PR</span>' : ''}
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                <button class="btn-copy-set" data-dup-set="${it.rawIdx}">+1 组</button>
                <button class="btn-del-item" style="width:28px;min-height:28px;" data-del-set="${it.rawIdx}">✕</button>
              </div>
            </div>
          `;
        })
        .join('');

      return `
        <div class="ex-group-card">
          <div class="ex-group-head">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
              ${thumbUrl ? `<img src="${thumbUrl}" alt="" loading="lazy" class="ex-thumb-mini" data-open-guide="${g.exId}" />` : ''}
              <div style="min-width:0;flex:1;">
                <div style="font-size:14.5px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(g.exName)}</div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${exObj?.subLabel ? `${escapeHtml(exObj.subLabel)} · ` : ''}正式 ${workingItems.length} 组 · ${gVol} kg</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
              <button class="btn-guide-badge" data-open-guide="${g.exId}">🎬 演示</button>
              <button class="btn-copy-set" data-quick-log-ex="${g.exId}">+ 加一组</button>
              <span class="part-badge">${PART_LABELS[g.part] || '训练'}</span>
            </div>
          </div>
          ${rowsHtml}
        </div>
      `;
    })
    .join('');
}

function renderExerciseListInSheet() {
  const box = document.getElementById('exSheetList');
  if (!box) return;
  const kwRaw = (document.getElementById('exSearchInput')?.value || '').trim().toLowerCase();
  const clearBtn = document.getElementById('btnClearExSearch');
  if (clearBtn) clearBtn.style.display = kwRaw.length > 0 ? 'flex' : 'none';

  const tokens = kwRaw ? kwRaw.split(/\s+/).filter(Boolean) : [];
  const allEx = getCombinedExercises();

  const filtered = allEx.filter((ex) => {
    const uiCat = getExerciseUiCategory(ex);
    const okPart = exPartFilter === 'all' || uiCat === exPartFilter;
    const okSub = exSubGroupFilter === 'all' || ex.subGroup === exSubGroupFilter;
    if (!okPart || !okSub) return false;
    if (!tokens.length) return true;

    const muscleNames = [...(ex.primaryMuscles || []), ...(ex.secondaryMuscles || [])]
      .map((m) => MUSCLE_GROUPS[m]?.name || '')
      .join(' ');
    const haystack = [
      ex.name,
      ex.equipment || '',
      ex.subLabel || '',
      ...(ex.aliases || []),
      muscleNames
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((t) => haystack.includes(t));
  });

  if (filtered.length === 0) {
    box.innerHTML = '<div class="log-empty">没有找到该动作？试试更换部位标签，或点右上角 <strong>+ 自定义</strong> 添加！</div>';
    return;
  }

  box.innerHTML = filtered
    .map((ex) => {
      const active = selectedExercise && selectedExercise.id === ex.id;
      const thumbUrl = getRepdbUrls(ex)?.start || '';
      const subText = [ex.subLabel || PART_LABELS[ex.part] || '训练', ex.equipment || '器械', ex.videoSlug ? '🎬720p视频' : '']
        .filter(Boolean)
        .join(' · ');
      return `
        <div class="ex-list-card ${active ? 'selected' : ''}" data-select-ex="${ex.id}">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
            ${thumbUrl ? `<img src="${thumbUrl}" alt="" loading="lazy" class="ex-thumb-mini" data-open-guide="${ex.id}" />` : ''}
            <div style="min-width:0;flex:1;">
              <div style="font-size:13.5px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(ex.name)}</div>
              <div class="ex-list-subline">${escapeHtml(subText)}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            <button class="btn-guide-badge" data-open-guide="${ex.id}">演示</button>
            <span class="part-badge">${PART_LABELS[ex.part] || '训练'}</span>
          </div>
        </div>
      `;
    })
    .join('');
}

function selectExerciseForLog(exId) {
  const ex = getCombinedExercises().find((x) => x.id === exId);
  if (!ex) return;
  selectedExercise = ex;
  renderExerciseListInSheet();

  document.getElementById('selExName').textContent = ex.name;
  document.getElementById('selExPartTag').textContent = PART_LABELS[ex.part] || '训练';
  const subMetaEl = document.getElementById('selExSubMeta');
  if (subMetaEl) {
    subMetaEl.textContent = [ex.subLabel || PART_LABELS[ex.part] || '综合', ex.equipment || '自由/固定器械']
      .filter(Boolean)
      .join(' · ');
  }
  const thumbEl = document.getElementById('selExThumb');
  const thumbUrl = getRepdbUrls(ex)?.start || '';
  if (thumbEl) {
    if (thumbUrl) {
      thumbEl.src = thumbUrl;
      thumbEl.style.display = 'block';
    } else {
      thumbEl.removeAttribute('src');
      thumbEl.style.display = 'none';
    }
  }

  const ref = getPreviousBestForExercise(appState.workoutLogs, ex.id);
  const wInp = document.getElementById('inWoWeight');
  const rInp = document.getElementById('inWoReps');
  const histEl = document.getElementById('selExHistoryHint');

  if (ref.lastSet) {
    histEl.textContent = `历史参考：上次 ${ref.lastSet.weight}kg×${ref.lastSet.reps} ｜ 最高PR ${ref.maxWeight}kg (1RM≈${ref.max1RM}kg)`;
    wInp.value = ref.lastSet.weight;
    rInp.value = ref.lastSet.reps;
  } else {
    histEl.textContent = `首次记录（参考起始 ${ex.defaultW}kg × ${ex.defaultR}次）`;
    wInp.value = ex.defaultW;
    rInp.value = ex.defaultR;
  }
  document.getElementById('inWoSets').value = 1;
  updateWoLivePreview();
}

function updateWoLivePreview() {
  const w = parseFloat(document.getElementById('inWoWeight')?.value) || 0;
  const r = parseInt(document.getElementById('inWoReps')?.value, 10) || 0;
  const s = parseInt(document.getElementById('inWoSets')?.value, 10) || 1;
  document.getElementById('woLiveCap').textContent = Math.round(w * r * s);
  const e1 = computeEpley1RM(w, r);
  document.getElementById('woE1rmPreview').textContent = e1 > 0 ? `估算1RM：${e1} kg` : '自重/计时组';
}

// ==================== 动作示意图抽屉 ====================
function renderGuideModeTabs(ex) {
  const tabsHost = document.getElementById('guideModeTabs');
  if (!tabsHost) return;
  const tabs = [];
  if (ex.videoSlug) tabs.push({ id: 'video', label: '🎬 高清视频' });
  tabs.push({ id: 'repdb', label: '✨ 精绘动图' });
  tabs.push({ id: 'photo', label: '📸 真人双帧' });
  if (ex.opengym3dId) tabs.push({ id: 'mocap', label: '🧊 3D动捕' });
  tabs.push({ id: 'custom', label: '📷 我的图' });

  tabsHost.innerHTML = tabs
    .map(
      (t) =>
        `<button class="cat-chip ${activeGuideMode === t.id ? 'active' : ''}" data-guidemode="${t.id}" style="flex:1;min-width:68px;padding:0 6px;font-size:11.5px;">${t.label}</button>`
    )
    .join('');
}

async function openExerciseGuide(exId) {
  const ex = getCombinedExercises().find((x) => x.id === exId);
  if (!ex) return;
  activeGuideExercise = ex;
  repdbStyle = 'animate';

  document.getElementById('guideExTitle').textContent = ex.name;
  document.getElementById('guideExSub').textContent = `${ex.equipment || '自由/固定器械'} · ${PART_LABELS[ex.part] || '综合部位'}`;

  const cuesList = document.getElementById('guideCuesList');
  const cues = Array.isArray(ex.cues) && ex.cues.length
    ? ex.cues
    : ['保持核心稳定与关节中立位，避免惯性甩动借力', '离心下放慢控 2 秒，向心发力呼气集中目标肌群', '如出现关节刺痛立刻减小重量或调整动作轨迹'];
  cuesList.innerHTML = cues.map((c) => `<li>${escapeHtml(c)}</li>`).join('');

  document.getElementById('guideMuscleMapHost').innerHTML = renderMiniMuscleMap(
    ex.primaryMuscles || [],
    ex.secondaryMuscles || []
  );

  const customPhoto = await getExerciseMedia(ex.id);
  const removeBtn = document.getElementById('btnRemoveExPhoto');
  if (removeBtn) removeBtn.style.display = customPhoto ? 'inline-flex' : 'none';

  // 若用户上传过自拍图 -> custom；否则有 720p 视频优先放高清视频，无视频用 0ms 本地 RepDB 精绘动图
  const initialMode = customPhoto ? 'custom' : ex.videoSlug ? 'video' : 'repdb';
  renderGuideModeTabs(ex);
  await switchGuideVisualMode(initialMode);
  openSheet('exerciseGuideSheet');
}

async function switchGuideVisualMode(mode) {
  activeGuideMode = mode;
  if (photoToggleTimer) {
    clearInterval(photoToggleTimer);
    photoToggleTimer = null;
  }
  if (mode !== 'mocap') {
    await disposeMocapIfAny();
  }

  document.querySelectorAll('#guideModeTabs .cat-chip').forEach((b) => {
    b.classList.toggle('active', b.dataset.guidemode === mode);
  });

  const host = document.getElementById('guideVisualHost');
  const ex = activeGuideExercise;
  if (!host || !ex) return;

  if (mode === 'video') {
    host.innerHTML = renderHdVideoPlayerHTML(ex);
    const vid = document.getElementById('hdGuideVideo');
    const playBtn = document.getElementById('btnVideoPlay');
    const slowBtn = document.getElementById('btnVideoSlow');
    if (vid) {
      vid.onerror = () => {
        toast('离线或视频未缓存，已自动切换本地精绘动图');
        void switchGuideVisualMode('repdb');
      };
      if (playBtn) {
        playBtn.onclick = () => {
          if (vid.paused) {
            vid.play().catch(() => {});
            playBtn.textContent = '⏸ 暂停';
          } else {
            vid.pause();
            playBtn.textContent = '▶ 播放';
          }
        };
      }
      if (slowBtn) {
        slowBtn.onclick = () => {
          const isSlow = vid.playbackRate < 0.9;
          vid.playbackRate = isSlow ? 1.0 : 0.5;
          slowBtn.classList.toggle('active', !isSlow);
        };
      }
    }
    return;
  }

  if (mode === 'repdb') {
    host.innerHTML = renderRepdbPlayerHTML(ex, repdbStyle);
    host.querySelectorAll('[data-repdb-style]').forEach((btn) => {
      btn.onclick = () => {
        repdbStyle = btn.dataset.repdbStyle;
        void switchGuideVisualMode('repdb');
      };
    });

    if (repdbStyle === 'animate') {
      const peakLayer = document.getElementById('repdbPeakLayer');
      const badgeEl = document.getElementById('repdbPhaseBadge');
      if (peakLayer && badgeEl) {
        let showPeak = false;
        photoToggleTimer = setInterval(() => {
          showPeak = !showPeak;
          peakLayer.classList.toggle('visible', showPeak);
          badgeEl.textContent = showPeak ? '2/2 顶峰发力位' : '1/2 起始准备位';
        }, 1200);
      }
    }
    return;
  }

  if (mode === 'mocap') {
    host.innerHTML = `
      <div class="stage-3d-shell">
        <div class="stage-3d-canvas-host" id="stage3DHost" style="display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:12.5px;">正在加载真实 3D 动捕模型...</div>
        <div class="stage-3d-hint">👆 单指拖动 360° 旋转 · 双指缩放</div>
        <div class="stage-3d-hud">
          <div class="stage-3d-hud-group">
            <button class="hud-pill-btn" id="btnMocapReset">视角复位</button>
          </div>
          <div class="stage-3d-hud-group">
            <button class="hud-pill-btn" id="btnMocapPlay">⏸ 暂停</button>
            <button class="hud-pill-btn" id="btnMocapSlow">0.5x</button>
          </div>
        </div>
      </div>
      <div style="font-size:11px;color:var(--text-muted);text-align:center;margin-top:4px;">🧊 开源动捕 3D 模型 (OpenGym3D · MIT/CC0)</div>
    `;
    try {
      const { mocap3DViewer } = await import('./components/Mocap3DViewer.js');
      if (activeGuideMode !== 'mocap') return;
      activeMocapViewer = mocap3DViewer;
      await mocap3DViewer.mount(document.getElementById('stage3DHost'), ex.opengym3dId);
      document.getElementById('btnMocapReset').onclick = () => mocap3DViewer.resetCamera();
      const pBtn = document.getElementById('btnMocapPlay');
      pBtn.onclick = () => {
        pBtn.textContent = mocap3DViewer.togglePlay() ? '⏸ 暂停' : '▶ 播放';
      };
      const sBtn = document.getElementById('btnMocapSlow');
      sBtn.onclick = () => {
        sBtn.classList.toggle('active', mocap3DViewer.toggleSlow() < 1);
      };
    } catch {
      host.innerHTML = '<div class="log-empty">3D 动捕模型加载失败（离线或网络受限），请切回「✨ 精绘动图」。</div>';
    }
    return;
  }

  if (mode === 'custom') {
    const dataUrl = await getExerciseMedia(ex.id);
    if (!dataUrl) {
      host.innerHTML = '<div class="log-empty">你尚未给此动作上传参考图 · 点击下方「📷 上传相册参考图」即可绑定本地照片</div>';
      return;
    }
    host.innerHTML = `
      <div class="photo-frame-box">
        <img src="${dataUrl}" alt="${escapeHtml(ex.name)} 参考图" />
        <span class="photo-frame-badge">我的本地参考图</span>
      </div>
    `;
    return;
  }

  // mode === 'photo': 公有领域 free-exercise-db 双帧轮播
  const urls = getFreeDbImageUrls(ex.freeDbId);
  if (!urls) {
    host.innerHTML = '<div class="log-empty">该自定义/专项动作暂无公开真人图库匹配，请使用「✨ 精绘动图」或上传您自己的参考图。</div>';
    return;
  }

  host.innerHTML = `
    <div class="photo-frame-box">
      <img id="freeDbImgEl" src="${urls.start}" alt="${escapeHtml(ex.name)} 动作示范" />
      <span class="photo-frame-badge" id="freeDbPhaseBadge">起始姿态 (1/2)</span>
    </div>
    <div style="font-size:11px;color:var(--text-muted);text-align:center;margin-top:4px;">📸 公开图库双帧动作对比 (首次加载后自动离线缓存)</div>
  `;

  const imgEl = document.getElementById('freeDbImgEl');
  const badgeEl = document.getElementById('freeDbPhaseBadge');
  let frame = 0;

  imgEl.onerror = () => {
    if (photoToggleTimer) clearInterval(photoToggleTimer);
    host.innerHTML = '<div class="log-empty">当前离线且未缓存此动作真人实拍图，请切回「✨ 精绘动图」查看离线插画。</div>';
  };

  photoToggleTimer = setInterval(() => {
    frame = frame === 0 ? 1 : 0;
    if (imgEl && badgeEl) {
      imgEl.src = frame === 0 ? urls.start : urls.peak;
      badgeEl.textContent = frame === 0 ? '起始姿态 (1/2)' : '发力顶峰 (2/2)';
    }
  }, 1150);
}

// ==================== 12 周卧推 8×8 专项 ====================
function renderBenchTab() {
  const wIdx = Math.max(0, Math.min((appState.bench.currentWeek || 1) - 1, BENCH_WEEKS.length - 1));
  const wk = BENCH_WEEKS[wIdx];
  const isA = appState.bench.dayType === 'A';

  document.getElementById('benchDayTitle').textContent = isA
    ? `第 ${wk.w} 周 · 练胸日 A（常规握距）`
    : `第 ${wk.w} 周 · 练胸日 B（往里握·偏三头）`;

  document.getElementById('benchDayDesc').innerHTML = isA
    ? `当前目标：<strong>${wk.dayA}</strong>（组间休足 3 分钟；若推不满 8 次，下一组立刻 -2.5kg 打满）。`
    : `当前目标：<strong>${wk.dayB}</strong>（比常规握距左右各往里收 3～5cm，顶直锁死三头肌）。`;

  const totalSets = isA ? wk.setsA : wk.setsB;
  const weight = isA ? wk.weightA : wk.weightB;
  const grid = document.getElementById('benchSetsGrid');
  grid.innerHTML = '';

  for (let i = 1; i <= totalSets; i++) {
    const done = appState.bench.completedSets.includes(i);
    const btn = document.createElement('button');
    btn.className = `set-btn${done ? ' done' : ''}`;
    btn.innerHTML = `<span>第 ${i} 组</span><span style="font-size:13px;font-weight:900;margin-top:2px;">${done ? '✓ 完成' : `${weight}kg`}</span>`;
    btn.onclick = () => {
      const arr = appState.bench.completedSets;
      const idx = arr.indexOf(i);
      if (idx >= 0) {
        arr.splice(idx, 1);
      } else {
        arr.push(i);
        if (appState.restConfig.autoStart) {
          restTimer.start(appState.restConfig.bench8x8Sec || 180, '8×8 卧推足休', () => toast('⏱️ 3分钟休息完毕，推下一组！'));
        }
      }
      persist();
      renderBenchTab();
    };
    grid.appendChild(btn);
  }

  document.getElementById('benchNoteInput').value = appState.bench.note || '';
  document.getElementById('benchProgressText').textContent = `已完成 ${appState.bench.completedSets.length} / ${totalSets} 组`;

  document.getElementById('twelveWeeksList').innerHTML = BENCH_WEEKS.map((item) => {
    const active = item.w === appState.bench.currentWeek;
    return `
      <div class="week-row ${active ? 'current' : ''}" data-bench-week="${item.w}">
        <div>
          <div style="font-size:13px;font-weight:800;color:var(--text-main);">第 ${item.w} 周 · ${item.phase}</div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">A日：${item.dayA} ｜ B日：${item.dayB}</div>
        </div>
        <span style="font-size:11px;font-weight:800;color:${active ? 'var(--primary-bright)' : 'var(--text-muted)'};">${active ? '进行中 ●' : '切换'}</span>
      </div>
    `;
  }).join('');
}

// ==================== 分化训练计划模板 (Routines) ====================
function renderRoutinesTab() {
  const host = document.getElementById('routinesListHost');
  if (!host) return;
  const exMap = new Map(getCombinedExercises().map((e) => [e.id, e]));
  const allRoutines = (appState.userRoutines || []).concat(BUILTIN_ROUTINES);

  host.innerHTML = allRoutines
    .map((rt) => {
      const isUser = rt.id.startsWith('urt_');
      const totalSets = rt.items.reduce((s, it) => s + (Number(it.sets) || 1), 0);
      const summary = rt.items
        .map((it) => `${exMap.get(it.exId)?.name || it.exName || '动作'}(${it.sets}组)`)
        .join('、');

      return `
        <div class="food-card-row" style="cursor:default;flex-direction:column;align-items:stretch;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div>
              <div style="font-size:14px;font-weight:900;color:#fff;">${isUser ? '⭐ ' : ''}${escapeHtml(rt.name)}</div>
              <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(rt.desc || '')}</div>
            </div>
            <span class="part-badge">${escapeHtml(rt.tag || '自定义')} · ${totalSets}组</span>
          </div>
          <div style="font-size:11.5px;color:var(--text-sub);line-height:1.45;">${escapeHtml(summary)}</div>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            ${isUser ? `<button class="btn-del-item" style="width:auto;padding:0 10px;border-radius:999px;font-size:11.5px;" data-del-routine="${rt.id}">删除模板</button>` : ''}
            <button class="btn-row-quick-add" data-import-routine="${rt.id}">一键导入到今天</button>
          </div>
        </div>
      `;
    })
    .join('');
}

// ==================== 视图 4：趋势与肌肉热力图 ====================
function renderAnalyticsTab() {
  const allEx = getCombinedExercises();
  const muscleStats = computeMuscleStats(appState.workoutLogs, allEx, appState.date);
  renderBodyHeatmap(document.getElementById('bodyHeatmapHost'), muscleStats, heatmapViewState);

  const { series, weeklyRate } = computeBodyweightSeries(appState.bodyweightLogs);
  const bwRateSub = document.getElementById('bwRateSub');
  if (bwRateSub) {
    if (weeklyRate !== null) {
      const sign = weeklyRate > 0 ? '+' : '';
      bwRateSub.textContent = `当前平均变化速度：${sign}${weeklyRate} kg/周 · 目标 ${appState.bodyGoal?.targetWeight || 68} kg`;
    } else {
      bwRateSub.textContent = `目标体重 ${appState.bodyGoal?.targetWeight || 68} kg · 连续记录两天即可显示趋势`;
    }
  }
  document.getElementById('bwChartHost').innerHTML = renderBodyweightChartSVG(
    series,
    Number(appState.bodyGoal?.targetWeight) || 68
  );

  // 动作选择器（优先把有历史记录的动作和常规卧推放前面）
  const sel = document.getElementById('strengthExSelect');
  if (sel) {
    const prevVal = sel.value || 'ex_bp_flat';
    const loggedIds = new Set();
    Object.values(appState.workoutLogs || {}).forEach((arr) =>
      arr.forEach((s) => {
        if (s.setType !== 'warmup') loggedIds.add(s.exId);
      })
    );
    const sortedEx = [...allEx].sort((a, b) => {
      if (a.id === 'ex_bp_flat') return -1;
      if (b.id === 'ex_bp_flat') return 1;
      return (loggedIds.has(b.id) ? 1 : 0) - (loggedIds.has(a.id) ? 1 : 0);
    });
    sel.innerHTML = sortedEx
      .map((ex) => `<option value="${ex.id}">${loggedIds.has(ex.id) ? '★ ' : ''}${escapeHtml(ex.name)}</option>`)
      .join('');
    sel.value = sortedEx.some((e) => e.id === prevVal) ? prevVal : 'ex_bp_flat';
    renderSelectedStrengthChart(sel.value);
  }

  const t = getActiveTargets();
  document.getElementById('calChartTargetHint').textContent = `当前日预算 ${t.kcal} kcal`;
  const calSeries = compute7DayCalorieSeries(appState.logs, appState.date, appState);
  document.getElementById('calChartHost').innerHTML = render7DayCalorieSVG(calSeries, t.kcal);
}

function renderSelectedStrengthChart(exId) {
  const pts = computeExerciseProgression(appState.workoutLogs, exId);
  const isBench = exId === 'ex_bp_flat' || exId === 'ex_bp_close';
  document.getElementById('strengthChartHost').innerHTML = renderStrengthChartSVG(pts, isBench);
}

// ==================== 全局事件委派与初始化 ====================
function bindGlobalEvents() {
  document.addEventListener('click', async (e) => {
    const target = e.target;

    // 遮罩点击关闭抽屉
    if (target.classList?.contains('sheet-mask')) {
      closeSheet(target.id);
      return;
    }

    const btn = target.closest(
      'button, [data-open-food], [data-select-ex], [data-bench-week], [data-open-guide], [data-quick-start-part], [data-quick-log-ex]'
    );
    if (!btn) return;

    // 关闭抽屉按钮
    if (btn.dataset.closeSheet) {
      closeSheet(btn.dataset.closeSheet);
      return;
    }

    // 打开抽屉按钮
    if (btn.dataset.openSheet) {
      if (btn.dataset.openSheet === 'quickWeighinSheet') {
        const cur = appState.bodyweightLogs?.[appState.date];
        const sorted = Object.keys(appState.bodyweightLogs || {}).sort().reverse();
        const fallback = sorted.length ? appState.bodyweightLogs[sorted[0]] : appState.bodyGoal?.startWeight || 75.0;
        document.getElementById('inBwValue').value = Number(cur || fallback).toFixed(1);
        document.getElementById('inBwTarget').value = Number(appState.bodyGoal?.targetWeight || 68.0).toFixed(1);
        document.getElementById('bwSheetDateHint').textContent = `记录日期：${appState.date}`;
      }
      openSheet(btn.dataset.openSheet);
      return;
    }

    // 苹果健康弹窗标签与快捷千卡
    if (btn.dataset.hktab) {
      switchHealthSubTab(btn.dataset.hktab);
      return;
    }

    if (btn.dataset.hkActive) {
      const inp = document.getElementById('inHkActive');
      if (inp) inp.value = btn.dataset.hkActive;
      return;
    }

    // 底部 4 栏导航
    if (btn.dataset.tab) {
      switchMainView(btn.dataset.tab);
      return;
    }

    // 训练子标签
    if (btn.dataset.subtab) {
      switchWorkoutSubTab(btn.dataset.subtab);
      return;
    }

    // 模式切换
    if (btn.dataset.mode) {
      switchMode(btn.dataset.mode);
      return;
    }

    // 食物库分类
    if (btn.dataset.cat && btn.closest('#libCatBar')) {
      libCat = btn.dataset.cat;
      document.querySelectorAll('#libCatBar .cat-chip').forEach((c) => c.classList.toggle('active', c === btn));
      renderFoodLibraryTab();
      return;
    }

    // 动作图解（放于选择动作之前，拦截事件冒泡）
    if (btn.dataset.openGuide) {
      e.stopPropagation();
      await openExerciseGuide(btn.dataset.openGuide);
      return;
    }

    if (btn.dataset.guidemode) {
      await switchGuideVisualMode(btn.dataset.guidemode);
      return;
    }

    // 饮食节点按钮
    if (btn.dataset.fillMeal) {
      const mealId = btn.dataset.fillMeal;
      const meta = MEAL_QUOTAS[mealId].getMeta(appState.mode);
      getDayLog(appState.date)[mealId] = JSON.parse(JSON.stringify(meta.preset));
      persist();
      renderDietDashboard();
      renderMealCards();
      toast(`✓ 已填入「${MEAL_QUOTAS[mealId].name}」推荐组合`);
      return;
    }

    if (btn.dataset.addMeal) {
      targetMealForPortion = btn.dataset.addMeal;
      switchMainView('library');
      return;
    }

    if (btn.dataset.delMeal) {
      getDayLog(appState.date)[btn.dataset.delMeal].splice(Number(btn.dataset.delIdx), 1);
      persist();
      renderDietDashboard();
      renderMealCards();
      toast('已删除记录');
      return;
    }

    // 打开食物份数抽屉
    if (btn.dataset.openFood) {
      openPortionDrawer(btn.dataset.openFood);
      return;
    }

    if (btn.dataset.meal && btn.closest('#pMealSelector')) {
      selectPortionMeal(btn.dataset.meal);
      return;
    }

    if (btn.dataset.portionUnit) {
      switchPortionUnit(btn.dataset.portionUnit);
      return;
    }

    if (btn.dataset.pAmount) {
      document.getElementById('pAmountInput').value = btn.dataset.pAmount;
      recalcPortionPreview();
      return;
    }

    // 快速从空状态卡片选部位打开动作库 / 从已记录动作卡片快捷加一组
    if (btn.dataset.quickStartPart) {
      document.getElementById('exSearchInput').value = '';
      exPartFilter = btn.dataset.quickStartPart;
      exSubGroupFilter = 'all';
      selectedSetType = 'normal';
      document.querySelectorAll('#setTypeSelector .cat-chip').forEach((b) => b.classList.toggle('active', b.dataset.settype === 'normal'));
      renderExercisePickerFilters();
      renderExerciseListInSheet();
      setExPickerStage('browse');
      openSheet('exercisePickerSheet');
      return;
    }

    if (btn.dataset.quickLogEx) {
      selectedSetType = 'normal';
      document.querySelectorAll('#setTypeSelector .cat-chip').forEach((b) => b.classList.toggle('active', b.dataset.settype === 'normal'));
      selectExerciseForLog(btn.dataset.quickLogEx);
      setExPickerStage('log');
      openSheet('exercisePickerSheet');
      return;
    }

    // 动作筛选与记组抽屉
    if (btn.dataset.part && btn.closest('#exPartBar')) {
      exPartFilter = btn.dataset.part;
      exSubGroupFilter = 'all';
      renderExercisePickerFilters();
      renderExerciseListInSheet();
      return;
    }

    if (btn.dataset.subgroup && btn.closest('#exSubGroupBar')) {
      exSubGroupFilter = btn.dataset.subgroup;
      renderExercisePickerFilters();
      renderExerciseListInSheet();
      return;
    }

    if (btn.dataset.part && btn.closest('#cePartSelector')) {
      customExPart = btn.dataset.part;
      document.querySelectorAll('#cePartSelector .cat-chip').forEach((b) => b.classList.toggle('active', b.dataset.part === btn.dataset.part));
      return;
    }

    if (btn.dataset.selectEx) {
      selectExerciseForLog(btn.dataset.selectEx);
      setExPickerStage('log');
      return;
    }

    if (btn.dataset.settype) {
      selectedSetType = btn.dataset.settype;
      document.querySelectorAll('#setTypeSelector .cat-chip').forEach((b) => b.classList.toggle('active', b.dataset.settype === btn.dataset.settype));
      return;
    }

    if (btn.dataset.quickSets) {
      document.getElementById('inWoSets').value = btn.dataset.quickSets;
      updateWoLivePreview();
      return;
    }

    if (btn.dataset.deltaW) {
      const wInp = document.getElementById('inWoWeight');
      const cur = parseFloat(wInp.value) || 0;
      wInp.value = Math.max(0, Math.round((cur + Number(btn.dataset.deltaW)) * 10) / 10);
      updateWoLivePreview();
      return;
    }

    if (btn.dataset.deltaR) {
      const rInp = document.getElementById('inWoReps');
      const cur = parseInt(rInp.value, 10) || 1;
      rInp.value = Math.max(1, cur + Number(btn.dataset.deltaR));
      updateWoLivePreview();
      return;
    }

    // 复制/删除组
    if (btn.dataset.dupSet !== undefined) {
      const sets = getDayWorkouts(appState.date);
      const t = sets[Number(btn.dataset.dupSet)];
      if (!t) return;
      sets.splice(Number(btn.dataset.dupSet) + 1, 0, {
        ...t,
        id: `ws_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        loggedAt: Date.now()
      });
      persist();
      renderWorkoutSplitView();
      renderDietDashboard();
      if (appState.restConfig.autoStart && t.setType !== 'warmup') {
        restTimer.start(appState.restConfig.defaultSec || 90, t.exName, () => toast('⏱️ 组间休息完毕！'));
      }
      toast(`✓ 已复制 +1 组 (${t.weight}kg × ${t.reps}次)`);
      return;
    }

    if (btn.dataset.delSet !== undefined) {
      getDayWorkouts(appState.date).splice(Number(btn.dataset.delSet), 1);
      persist();
      renderWorkoutSplitView();
      renderDietDashboard();
      toast('已删除该组');
      return;
    }

    // 8×8 切换周次
    if (btn.dataset.benchWeek) {
      appState.bench.currentWeek = Number(btn.dataset.benchWeek);
      appState.bench.completedSets = [];
      persist();
      renderBenchTab();
      toast(`已切换到第 ${appState.bench.currentWeek} 周计划`);
      return;
    }

    // 体重加减
    if (btn.dataset.bwDelta) {
      const inp = document.getElementById('inBwValue');
      const v = parseFloat(inp.value) || 75.0;
      inp.value = Math.max(30, Math.round((v + Number(btn.dataset.bwDelta)) * 10) / 10).toFixed(1);
      return;
    }

    // 模板操作
    if (btn.dataset.importRoutine) {
      const allR = (appState.userRoutines || []).concat(BUILTIN_ROUTINES);
      const rt = allR.find((r) => r.id === btn.dataset.importRoutine);
      if (!rt) return;
      const exMap = new Map(getCombinedExercises().map((x) => [x.id, x]));
      const daySets = getDayWorkouts(appState.date);
      let added = 0;
      rt.items.forEach((it, idx) => {
        const ex = exMap.get(it.exId);
        const exName = ex?.name || it.exName || '自定义动作';
        const part = ex?.part || it.part || 'chest';
        const ref = getPreviousBestForExercise(appState.workoutLogs, it.exId);
        const weight = ref.lastSet ? ref.lastSet.weight : it.weight;
        const reps = ref.lastSet ? ref.lastSet.reps : it.reps;
        for (let i = 0; i < (it.sets || 1); i++) {
          daySets.push({
            id: `ws_${Date.now()}_${idx}_${i}`,
            exId: it.exId,
            exName,
            part,
            weight,
            reps,
            setType: 'normal',
            loggedAt: Date.now()
          });
          added++;
        }
      });
      persist();
      switchWorkoutSubTab('split');
      renderWorkoutSplitView();
      renderDietDashboard();
      toast(`✓ 已导入模板「${rt.name}」(${added}组)`);
      return;
    }

    if (btn.dataset.delRoutine) {
      appState.userRoutines = (appState.userRoutines || []).filter((r) => r.id !== btn.dataset.delRoutine);
      persist();
      renderRoutinesTab();
      toast('已删除自定义模板');
      return;
    }

    // 复制上次同部位模板
    if (btn.dataset.copyDate && btn.dataset.copyPart) {
      const srcSets = (appState.workoutLogs[btn.dataset.copyDate] || []).filter((s) => s.part === btn.dataset.copyPart);
      const targetSets = getDayWorkouts(appState.date);
      srcSets.forEach((s, i) => {
        targetSets.push({
          ...s,
          id: `ws_${Date.now()}_${i}`,
          loggedAt: Date.now()
        });
      });
      persist();
      closeSheet('copyPrevWorkoutSheet');
      renderWorkoutSplitView();
      renderDietDashboard();
      toast(`✓ 已复制上次${PART_LABELS[btn.dataset.copyPart]}训练（${srcSets.length}组）`);
      return;
    }

    // 具名动作
    const action = btn.dataset.action;
    if (!action) return;

    switch (action) {
      case 'shift-date':
        shiftDate(Number(btn.dataset.delta));
        break;

      case 'apply-full-day': {
        const dayLog = { breakfast: [], lunch: [], pre: [], post: [], dinner: [] };
        MEAL_ORDER.forEach((mId) => {
          dayLog[mId] = JSON.parse(JSON.stringify(MEAL_QUOTAS[mId].getMeta(appState.mode).preset));
        });
        appState.logs[appState.date] = dayLog;
        persist();
        renderDietDashboard();
        renderMealCards();
        toast('✨ 已套用全天 5 节点推荐食谱');
        break;
      }

      case 'clear-diet':
        appState.logs[appState.date] = { breakfast: [], lunch: [], pre: [], post: [], dinner: [] };
        persist();
        renderDietDashboard();
        renderMealCards();
        toast('已清空今日饮食记录');
        break;

      case 'open-target': {
        const t = getActiveTargets();
        document.getElementById('inTgKcal').value = t.kcal;
        document.getElementById('inTgPro').value = t.pro;
        document.getElementById('inTgCarb').value = t.carb;
        document.getElementById('inTgFat').value = t.fat;
        openSheet('targetSheet');
        break;
      }

      case 'reset-targets': {
        appState.customTargets = null;
        const t = getActiveTargets();
        document.getElementById('inTgKcal').value = t.kcal;
        document.getElementById('inTgPro').value = t.pro;
        document.getElementById('inTgCarb').value = t.carb;
        document.getElementById('inTgFat').value = t.fat;
        persist();
        renderDietDashboard();
        toast('已恢复随训练模式自动切换默认配比');
        break;
      }

      case 'save-targets':
        appState.customTargets = {
          kcal: parseInt(document.getElementById('inTgKcal').value, 10) || 2100,
          pro: parseInt(document.getElementById('inTgPro').value, 10) || 150,
          carb: parseInt(document.getElementById('inTgCarb').value, 10) || 240,
          fat: parseInt(document.getElementById('inTgFat').value, 10) || 60
        };
        persist();
        closeSheet('targetSheet');
        renderDietDashboard();
        toast('✓ 每日总目标已更新');
        break;

      case 'confirm-portion': {
        if (!activePortionFood) return;
        const val = parseFloat(document.getElementById('pAmountInput').value);
        if (!val || val <= 0) {
          toast('请输入有效的数量或克数');
          return;
        }
        const res = computePortionResult();
        getDayLog(appState.date)[targetMealForPortion].push({
          name: activePortionFood.name,
          amountLabel: res.amountLabel,
          kcal: res.kcal,
          pro: res.pro,
          carb: res.carb,
          fat: res.fat
        });
        persist();
        closeSheet('portionSheet');
        renderDietDashboard();
        renderMealCards();
        switchMainView('diet');
        toast(`✓ 已记入：${activePortionFood.name}`);
        break;
      }

      case 'new-custom-food':
        document.getElementById('cfEditId').value = '';
        document.getElementById('cfName').value = '';
        document.getElementById('cfUnit').value = '份';
        document.getElementById('cfGrams').value = '100';
        document.getElementById('cfPro').value = '';
        document.getElementById('cfCarb').value = '';
        document.getElementById('cfFat').value = '';
        document.getElementById('cfKcal').value = '';
        document.getElementById('cfSheetTitle').textContent = '+ 自定义新食物';
        openSheet('customFoodSheet');
        break;

      case 'edit-current-food': {
        if (!activePortionFood) return;
        const f = activePortionFood;
        closeSheet('portionSheet');
        document.getElementById('cfSheetTitle').textContent = '✏️ 校准品牌食物营养表';
        document.getElementById('cfEditId').value = f.id;
        document.getElementById('cfName').value = f.name;
        document.getElementById('cfUnit').value = f.unit;
        document.getElementById('cfGrams').value = f.grams;
        document.getElementById('cfPro').value = f.pro;
        document.getElementById('cfCarb').value = f.carb;
        document.getElementById('cfFat').value = f.fat;
        document.getElementById('cfKcal').value = f.kcal;
        openSheet('customFoodSheet');
        break;
      }

      case 'save-custom-food': {
        const editId = document.getElementById('cfEditId').value.trim();
        const name = document.getElementById('cfName').value.trim();
        if (!name) {
          toast('请填写品牌食物名称');
          return;
        }
        const unit = document.getElementById('cfUnit').value.trim() || '份';
        const grams = parseFloat(document.getElementById('cfGrams').value) || 100;
        const pro = parseFloat(document.getElementById('cfPro').value) || 0;
        const carb = parseFloat(document.getElementById('cfCarb').value) || 0;
        const fat = parseFloat(document.getElementById('cfFat').value) || 0;
        let kcal = parseFloat(document.getElementById('cfKcal').value);
        if (isNaN(kcal)) kcal = Math.round(pro * 4 + carb * 4 + fat * 9);

        const existingBuiltin = BUILTIN_FOODS.find((b) => b.id === editId);
        const item = {
          id: editId || `cust_${Date.now()}`,
          name,
          cat: existingBuiltin ? existingBuiltin.cat : 'custom',
          pinned: existingBuiltin ? !!existingBuiltin.pinned : false,
          tag: existingBuiltin ? `${existingBuiltin.tag}·已校准` : '自定义',
          unit,
          grams,
          kcal,
          pro,
          carb,
          fat,
          note: existingBuiltin ? existingBuiltin.note : ''
        };
        const idx = appState.customFoods.findIndex((c) => c.id === item.id);
        if (idx >= 0) appState.customFoods[idx] = item;
        else appState.customFoods.unshift(item);
        persist();
        closeSheet('customFoodSheet');
        renderFoodLibraryTab();
        toast('✓ 已永久保存到品牌食物库');
        break;
      }

      case 'open-ex-picker':
        document.getElementById('exSearchInput').value = '';
        exPartFilter = 'all';
        exSubGroupFilter = 'all';
        selectedSetType = 'normal';
        document.querySelectorAll('#setTypeSelector .cat-chip').forEach((b) => b.classList.toggle('active', b.dataset.settype === 'normal'));
        renderExercisePickerFilters();
        renderExerciseListInSheet();
        setExPickerStage('browse');
        openSheet('exercisePickerSheet');
        break;

      case 'clear-ex-search': {
        const inp = document.getElementById('exSearchInput');
        if (inp) {
          inp.value = '';
          inp.focus();
        }
        renderExerciseListInSheet();
        break;
      }

      case 'back-to-ex-browse':
        setExPickerStage('browse');
        break;

      case 'open-selected-ex-guide':
        if (selectedExercise) await openExerciseGuide(selectedExercise.id);
        break;

      case 'open-custom-ex':
        document.getElementById('ceName').value = '';
        customExPart = 'chest';
        document.querySelectorAll('#cePartSelector .cat-chip').forEach((b) => b.classList.toggle('active', b.dataset.part === 'chest'));
        openSheet('customExerciseSheet');
        break;

      case 'save-custom-ex': {
        const name = document.getElementById('ceName').value.trim();
        if (!name) {
          toast('请输入自定义动作名称');
          return;
        }
        const defaultMap = {
          chest: { pri: ['chest'], sec: ['triceps'], arch: 'bench_flat', subPart: 'chest' },
          shoulder: { pri: ['delts_side'], sec: ['delts_front'], arch: 'lateral_raise', subPart: 'shoulder' },
          back: { pri: ['lats'], sec: ['biceps'], arch: 'seated_row', subPart: 'back' },
          legs: { pri: ['quads'], sec: ['glutes'], arch: 'squat', subPart: 'legs' },
          arms_core: { pri: ['biceps'], sec: ['abs'], arch: 'bicep_curl', subPart: 'arms' }
        };
        const m = defaultMap[customExPart] || defaultMap.chest;
        const newEx = {
          id: `cex_${Date.now()}`,
          name,
          part: customExPart,
          subPart: m.subPart,
          subGroup: 'custom',
          subLabel: '自定义动作',
          defaultW: 20,
          defaultR: 10,
          equipment: '自定义器械',
          primaryMuscles: m.pri,
          secondaryMuscles: m.sec,
          animArchetype: m.arch
        };
        appState.customExercises.unshift(newEx);
        persist();
        closeSheet('customExerciseSheet');
        renderExercisePickerFilters();
        selectExerciseForLog(newEx.id);
        setExPickerStage('log');
        toast('✓ 自定义动作已添加');
        break;
      }

      case 'commit-workout':
      case 'commit-workout-continue': {
        if (!selectedExercise) return;
        const w = parseFloat(document.getElementById('inWoWeight').value);
        const r = parseInt(document.getElementById('inWoReps').value, 10);
        let s = parseInt(document.getElementById('inWoSets').value, 10) || 1;
        if (isNaN(w) || w < 0 || isNaN(r) || r <= 0) {
          toast('请输入有效的重量和次数');
          return;
        }
        s = Math.min(Math.max(s, 1), 12);
        const daySets = getDayWorkouts(appState.date);
        for (let i = 0; i < s; i++) {
          daySets.push({
            id: `ws_${Date.now()}_${i}`,
            exId: selectedExercise.id,
            exName: selectedExercise.name,
            part: selectedExercise.part,
            weight: w,
            reps: r,
            setType: selectedSetType,
            loggedAt: Date.now()
          });
        }
        persist();
        renderWorkoutSplitView();
        renderDietDashboard();
        if (appState.restConfig.autoStart && selectedSetType !== 'warmup') {
          restTimer.start(appState.restConfig.defaultSec || 90, selectedExercise.name, () =>
            toast('⏱️ 休息完毕，准备下一组！')
          );
        }
        toast(`✓ 已记录 ${selectedExercise.name} (${s}组)`);
        if (action === 'commit-workout-continue') {
          setExPickerStage('browse');
        } else {
          closeSheet('exercisePickerSheet');
        }
        break;
      }

      case 'clear-workout':
        appState.workoutLogs[appState.date] = [];
        persist();
        renderWorkoutSplitView();
        renderDietDashboard();
        toast('已清空当日训练记录');
        break;

      case 'open-copy-prev': {
        const host = document.getElementById('prevTemplatesHost');
        const parts = ['chest', 'shoulder', 'back', 'legs', 'arms_core'];
        const sortedDates = Object.keys(appState.workoutLogs)
          .filter((d) => d !== appState.date)
          .sort()
          .reverse();
        host.innerHTML = parts
          .map((p) => {
            let foundDate = null;
            let foundSets = [];
            for (const d of sortedDates) {
              const matched = (appState.workoutLogs[d] || []).filter((s) => s.part === p);
              if (matched.length > 0) {
                foundDate = d;
                foundSets = matched;
                break;
              }
            }
            if (!foundDate) {
              return `<div class="food-card-row" style="opacity:0.55;cursor:default;">
                <div><strong style="font-size:13.5px;">${PART_LABELS[p]}</strong><div style="font-size:11px;color:var(--text-muted);">暂无历史记录，先手动记一次即可生成模板</div></div>
                <span style="font-size:11px;color:var(--text-muted);">无记录</span>
              </div>`;
            }
            const names = [...new Set(foundSets.map((s) => s.exName))];
            return `<div class="food-card-row" style="cursor:default;">
              <div style="min-width:0;flex:1;">
                <div style="font-size:13.5px;font-weight:800;color:#fff;">${PART_LABELS[p]}模板 <span style="font-size:11px;color:var(--primary-bright);">(${foundDate} · ${foundSets.length}组)</span></div>
                <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(names.join('、'))}</div>
              </div>
              <button class="btn-row-quick-add" data-copy-date="${foundDate}" data-copy-part="${p}">一键导入</button>
            </div>`;
          })
          .join('');
        openSheet('copyPrevWorkoutSheet');
        break;
      }

      case 'save-today-as-routine': {
        const sets = getDayWorkouts(appState.date).filter((s) => s.setType !== 'warmup');
        if (!sets.length) {
          toast('今天还没有正式训练组可保存');
          return;
        }
        const grouped = new Map();
        sets.forEach((s) => {
          if (!grouped.has(s.exId)) {
            grouped.set(s.exId, { exId: s.exId, exName: s.exName, part: s.part, sets: 0, weight: s.weight, reps: s.reps });
          }
          grouped.get(s.exId).sets++;
        });
        const items = Array.from(grouped.values());
        const mainPart = PART_LABELS[items[0].part] || '综合';
        appState.userRoutines = appState.userRoutines || [];
        appState.userRoutines.unshift({
          id: `urt_${Date.now()}`,
          name: `我的${mainPart}分化模板 (${appState.date.slice(5)})`,
          tag: mainPart,
          desc: `由 ${appState.date} 训练自动生成`,
          items
        });
        persist();
        renderRoutinesTab();
        toast('⭐ 已保存今日训练为个人模板！');
        break;
      }

      case 'toggle-bench-day':
        appState.bench.dayType = appState.bench.dayType === 'A' ? 'B' : 'A';
        appState.bench.completedSets = [];
        persist();
        renderBenchTab();
        toast(`已切换到练胸日 ${appState.bench.dayType}`);
        break;

      case 'start-bench-rest':
        restTimer.start(appState.restConfig.bench8x8Sec || 180, '8×8 卧推足休', () =>
          toast('⏱️ 3分钟休息完毕，推下一组！')
        );
        break;

      case 'reset-8x8':
        appState.bench.completedSets = [];
        persist();
        renderBenchTab();
        toast('已重置今日组数');
        break;

      case 'sync-8x8': {
        const count = appState.bench.completedSets.length;
        if (count <= 0) {
          toast('请先点击完成至少 1 组卧推');
          return;
        }
        const wIdx = Math.max(0, Math.min((appState.bench.currentWeek || 1) - 1, BENCH_WEEKS.length - 1));
        const wk = BENCH_WEEKS[wIdx];
        const isA = appState.bench.dayType === 'A';
        const weight = isA ? wk.weightA : wk.weightB;
        const reps = wk.w <= 4 ? 8 : wk.w <= 8 ? 6 : 5;
        const exId = isA ? 'ex_bp_flat' : 'ex_bp_close';
        const exName = isA ? '平板杠铃卧推（常规握距）' : '窄距杠铃卧推（往里握·偏三头）';
        const daySets = getDayWorkouts(appState.date);
        for (let i = 0; i < count; i++) {
          daySets.push({
            id: `ws_${Date.now()}_${i}`,
            exId,
            exName,
            part: 'chest',
            weight,
            reps,
            setType: 'normal',
            loggedAt: Date.now()
          });
        }
        persist();
        renderWorkoutSplitView();
        renderDietDashboard();
        switchWorkoutSubTab('split');
        toast(`✓ 已将 ${count} 组 ${weight}kg 卧推同步写入日志`);
        break;
      }

      case 'open-rest-settings':
        document.getElementById('inRestDefault').value = appState.restConfig.defaultSec || 90;
        document.getElementById('inRestBench').value = appState.restConfig.bench8x8Sec || 180;
        document.getElementById('inRestAuto').checked = appState.restConfig.autoStart !== false;
        document.getElementById('inRestSound').checked = appState.restConfig.sound !== false;
        openSheet('restSettingsSheet');
        break;

      case 'save-rest-cfg':
        appState.restConfig = {
          defaultSec: Math.max(10, parseInt(document.getElementById('inRestDefault').value, 10) || 90),
          bench8x8Sec: Math.max(15, parseInt(document.getElementById('inRestBench').value, 10) || 180),
          autoStart: document.getElementById('inRestAuto').checked,
          sound: document.getElementById('inRestSound').checked,
          vibrate: document.getElementById('inRestSound').checked
        };
        restTimer.setConfig(appState.restConfig);
        persist();
        closeSheet('restSettingsSheet');
        toast('✓ 计时器设置已保存');
        break;

      case 'save-bw': {
        const bw = parseFloat(document.getElementById('inBwValue').value);
        const tg = parseFloat(document.getElementById('inBwTarget').value);
        if (!bw || bw < 25 || bw > 250) {
          toast('请输入有效体重');
          return;
        }
        appState.bodyweightLogs[appState.date] = Math.round(bw * 10) / 10;
        if (tg >= 30 && tg <= 200) {
          appState.bodyGoal.targetWeight = Math.round(tg * 10) / 10;
        }
        persist();
        closeSheet('quickWeighinSheet');
        syncDateUI();
        renderDietDashboard();
        if (document.getElementById('view-analytics')?.classList.contains('active')) {
          renderAnalyticsTab();
        }
        toast(`✓ 已记录体重 ${bw.toFixed(1)} kg`);
        break;
      }

      case 'open-health-sheet':
        openAppleHealthSheet();
        break;

      case 'paste-sync-health': {
        let clipText = '';
        try {
          clipText = await navigator.clipboard.readText();
        } catch {}
        const parsed = parseAppleHealthPayload(clipText, appState.date);
        if (parsed) {
          applyParsedHealthPayload(parsed, 'apple_shortcut');
          closeSheet('appleHealthSheet');
        } else {
          openAppleHealthSheet();
          const pasteBox = document.getElementById('inHkPasteRaw');
          if (pasteBox) pasteBox.focus();
          toast('请长按粘贴快捷指令数据，或直接输入活动千卡');
        }
        break;
      }

      case 'parse-hk-raw': {
        const raw = document.getElementById('inHkPasteRaw')?.value || '';
        const parsed = parseAppleHealthPayload(raw, appState.date);
        if (!parsed) {
          toast('未识别到热量或步数，请检查粘贴内容');
          return;
        }
        applyParsedHealthPayload(parsed, 'apple_shortcut');
        closeSheet('appleHealthSheet');
        break;
      }

      case 'save-health-manual': {
        const activeVal = parseFloat(document.getElementById('inHkActive')?.value);
        const restingVal = parseFloat(document.getElementById('inHkResting')?.value);
        const stepsVal = parseInt(document.getElementById('inHkSteps')?.value, 10);

        const hVal = parseFloat(document.getElementById('inProfHeight')?.value);
        const ageVal = parseInt(document.getElementById('inProfAge')?.value, 10);
        const sexVal = document.getElementById('inProfSex')?.value;

        appState.bodyProfile = {
          ...(appState.bodyProfile || {}),
          heightCm: hVal > 100 && hVal < 230 ? Math.round(hVal) : 175,
          age: ageVal > 10 && ageVal < 100 ? ageVal : 26,
          sex: sexVal === 'female' ? 'female' : 'male'
        };

        if (!isNaN(activeVal) && activeVal >= 0) {
          appState.healthLogs = appState.healthLogs || {};
          appState.healthLogs[appState.date] = {
            activeKcal: Math.round(activeVal),
            restingKcal: !isNaN(restingVal) && restingVal > 500 ? Math.round(restingVal) : null,
            steps: !isNaN(stepsVal) && stepsVal > 0 ? stepsVal : null,
            source: 'manual',
            updatedAt: Date.now()
          };
        }
        persist();
        closeSheet('appleHealthSheet');
        renderDietDashboard();
        if (document.getElementById('view-analytics')?.classList.contains('active')) {
          renderAnalyticsTab();
        }
        toast('✓ 已保存今日消耗与代谢参数');
        break;
      }

      case 'clear-health-day':
        if (appState.healthLogs?.[appState.date]) {
          delete appState.healthLogs[appState.date];
          persist();
        }
        closeSheet('appleHealthSheet');
        renderDietDashboard();
        if (document.getElementById('view-analytics')?.classList.contains('active')) {
          renderAnalyticsTab();
        }
        toast('已恢复今日智能消耗估算');
        break;

      case 'copy-shortcut-template':
        await copyTextWithFallback(
          '{"fxdn_health":1,"active":"[活动能量]","resting":"[静息能量]","steps":"[步数]"}',
          '✓ 已复制剪贴板模板'
        );
        break;

      case 'copy-shortcut-url':
        await copyTextWithFallback(
          'https://josphinunnerwileyp-ux.github.io/ffxdn/?hk_active=[活动]&hk_resting=[静息]&hk_steps=[步数]',
          '✓ 已复制自动导入链接模板'
        );
        break;

      case 'open-backup':
        document.getElementById('backupTextarea').value = '';
        openSheet('backupSheet');
        break;

      case 'export-backup-file':
        await downloadOrShareBackupFile(appState);
        toast('✓ 备份文件已导出');
        break;

      case 'export-backup-text': {
        const str = await buildBackupPayload(appState);
        const ta = document.getElementById('backupTextarea');
        ta.value = str;
        ta.select();
        try {
          await navigator.clipboard.writeText(str);
          toast('✓ 备份文本已生成并复制到剪贴板');
        } catch {
          try {
            document.execCommand('copy');
            toast('✓ 备份文本已复制');
          } catch {
            toast('✓ 备份文本已生成，请全选复制');
          }
        }
        break;
      }

      case 'import-backup-text': {
        const raw = document.getElementById('backupTextarea').value.trim();
        if (!raw) {
          toast('请先粘贴备份数据');
          return;
        }
        try {
          appState = await parseAndRestoreBackup(raw);
          persist();
          closeSheet('backupSheet');
          refreshAllViews();
          renderFoodLibraryTab();
          toast('✓ 数据恢复成功！');
        } catch {
          toast('备份格式解析失败');
        }
        break;
      }
    }
  });

  // 各类实时输入监听
  document.getElementById('headerDateInput')?.addEventListener('change', (e) => pickDate(e.target.value));
  document.getElementById('libSearchInput')?.addEventListener('input', renderFoodLibraryTab);
  document.getElementById('pAmountInput')?.addEventListener('input', recalcPortionPreview);

  ['cfPro', 'cfCarb', 'cfFat'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', () => {
      const pro = parseFloat(document.getElementById('cfPro').value) || 0;
      const carb = parseFloat(document.getElementById('cfCarb').value) || 0;
      const fat = parseFloat(document.getElementById('cfFat').value) || 0;
      if (pro > 0 || carb > 0 || fat > 0) {
        document.getElementById('cfKcal').value = Math.round(pro * 4 + carb * 4 + fat * 9);
      }
    });
  });

  document.getElementById('exSearchInput')?.addEventListener('input', renderExerciseListInSheet);
  ['inWoWeight', 'inWoReps', 'inWoSets'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', updateWoLivePreview);
  });

  document.getElementById('benchNoteInput')?.addEventListener('input', (e) => {
    appState.bench.note = e.target.value;
    persist();
  });

  document.getElementById('strengthExSelect')?.addEventListener('change', (e) => {
    renderSelectedStrengthChart(e.target.value);
  });

  // 相册上传自定义动作照片
  document.getElementById('customExPhotoInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeGuideExercise) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      await saveExerciseMedia(activeGuideExercise.id, dataUrl);
      document.getElementById('btnRemoveExPhoto').style.display = 'inline-flex';
      await switchGuideVisualMode('custom');
      toast('✓ 已保存到本地相册参考图库');
    } catch {
      toast('图片处理失败，请重试');
    } finally {
      e.target.value = '';
    }
  });

  document.getElementById('btnRemoveExPhoto')?.addEventListener('click', async () => {
    if (!activeGuideExercise) return;
    await deleteExerciseMedia(activeGuideExercise.id);
    document.getElementById('btnRemoveExPhoto').style.display = 'none';
    await switchGuideVisualMode(activeGuideExercise.videoSlug ? 'video' : 'repdb');
    toast('已清除自拍参考图');
  });

  // 导入 .json 备份文件
  document.getElementById('backupFileInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      appState = await parseAndRestoreBackup(text);
      persist();
      closeSheet('backupSheet');
      refreshAllViews();
      renderFoodLibraryTab();
      toast('✓ 已从备份文件完整恢复数据！');
    } catch {
      toast('读取备份文件失败，请确认文件格式');
    } finally {
      e.target.value = '';
    }
  });
  const scrollWrap = document.getElementById('mainScrollWrap');
  const appShell = document.getElementById('appShell');
  if (scrollWrap && appShell) {
    scrollWrap.addEventListener('focusin', (e) => {
      if (e.target.matches('input, textarea, select')) {
        appShell.classList.add('keyboard-active');
      }
    });
    scrollWrap.addEventListener('focusout', () => {
      setTimeout(() => {
        const active = document.activeElement;
        if (!active || !scrollWrap.contains(active) || !active.matches('input, textarea, select')) {
          appShell.classList.remove('keyboard-active');
          window.scrollTo(0, 0);
        }
      }, 120);
    });
  }
}

function switchHealthSubTab(tab) {
  ['input', 'guide'].forEach((k) => {
    document.getElementById(`hkTab-${k}`)?.classList.toggle('active', k === tab);
    const panel = document.getElementById(`hkPanel-${k}`);
    if (panel) panel.style.display = k === tab ? 'flex' : 'none';
  });
}

function openAppleHealthSheet() {
  const eb = computeDailyEnergyBalance({
    date: appState.date,
    logs: appState.logs,
    workoutLogs: appState.workoutLogs,
    bodyweightLogs: appState.bodyweightLogs,
    healthLogs: appState.healthLogs,
    bodyGoal: appState.bodyGoal,
    bodyProfile: appState.bodyProfile
  });
  const saved = appState.healthLogs?.[appState.date];
  const pasteBox = document.getElementById('inHkPasteRaw');
  if (pasteBox) pasteBox.value = '';
  document.getElementById('inHkActive').value = saved?.activeKcal ?? '';
  const restingInp = document.getElementById('inHkResting');
  restingInp.value = saved?.restingKcal ?? '';
  restingInp.placeholder = `自动估算约 ${estimateBMR(eb.weightKg, appState.bodyProfile)}`;
  document.getElementById('inHkSteps').value = saved?.steps ?? '';

  const prof = appState.bodyProfile || {};
  document.getElementById('inProfHeight').value = prof.heightCm || 175;
  document.getElementById('inProfAge').value = prof.age || 26;
  document.getElementById('inProfSex').value = prof.sex === 'female' ? 'female' : 'male';

  switchHealthSubTab('input');
  openSheet('appleHealthSheet');
}

function applyParsedHealthPayload(parsed, sourceLabel = 'apple_shortcut', silentToast = false) {
  const targetDate = parsed.date || appState.date;
  appState.healthLogs = appState.healthLogs || {};
  const prev = appState.healthLogs[targetDate] || {};
  appState.healthLogs[targetDate] = {
    activeKcal: parsed.activeKcal !== null ? parsed.activeKcal : (prev.activeKcal ?? null),
    restingKcal: parsed.restingKcal !== null ? parsed.restingKcal : (prev.restingKcal ?? null),
    steps: parsed.steps !== null ? parsed.steps : (prev.steps ?? null),
    source: sourceLabel,
    updatedAt: Date.now()
  };
  if (parsed.weightKg) {
    appState.bodyweightLogs = appState.bodyweightLogs || {};
    appState.bodyweightLogs[targetDate] = parsed.weightKg;
  }
  persist();
  syncDateUI();
  refreshAllViews();
  const eb = computeDailyEnergyBalance({
    date: targetDate,
    logs: appState.logs,
    workoutLogs: appState.workoutLogs,
    bodyweightLogs: appState.bodyweightLogs,
    healthLogs: appState.healthLogs,
    bodyGoal: appState.bodyGoal,
    bodyProfile: appState.bodyProfile,
    targetIntakeKcal: getActiveTargets().kcal
  });
  if (!silentToast) {
    toast(`🍎 已同步苹果健康：总消耗 ${eb.totalBurnKcal} kcal`);
  }
}

function consumeHealthUrlParamsIfAny() {
  if (!window.location.search) return false;
  if (!/(hk_active|hk_resting|hk_steps|active|resting|steps)=/i.test(window.location.search)) return false;
  const parsed = parseAppleHealthPayload(window.location.search, appState.date);
  if (!parsed) return false;
  applyParsedHealthPayload(parsed, 'apple_shortcut', true);
  try {
    window.history.replaceState({}, '', window.location.pathname);
  } catch {}
  return true;
}

async function copyTextWithFallback(str, successMsg) {
  try {
    await navigator.clipboard.writeText(str);
    toast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      toast(successMsg);
    } catch {
      toast('请长按代码块手动复制');
    } finally {
      ta.remove();
    }
  }
}

function init() {
  const isStandalone =
    window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  if (isStandalone) {
    document.documentElement.classList.add('ios-standalone');
  }
  const bannerEl = document.getElementById('pwaInstallBanner');
  if (isStandalone && bannerEl) bannerEl.style.display = 'none';

  if ('serviceWorker' in navigator) {
    let swReloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloading) return;
      swReloading = true;
      window.location.reload();
    });
    navigator.serviceWorker.getRegistration?.().then((reg) => reg?.update().catch(() => {})).catch(() => {});
  }

  mountRestTimerDock(document.getElementById('restTimerDock'), () => toast('⏱️ 休息结束，推下一组！'));
  bindGlobalEvents();
  const importedFromUrl = consumeHealthUrlParamsIfAny();
  syncDateUI();
  switchMode(appState.mode, false);
  renderFoodLibraryTab();
  renderExercisePickerFilters();
  renderExerciseListInSheet();
  renderWorkoutSplitView();
  renderBenchTab();
  renderRoutinesTab();
  if (importedFromUrl) {
    toast('🍎 已从快捷指令链接自动同步今日苹果健康！');
  }

  // 异步从 IndexedDB 核对并同步最新状态
  hydrateFromIndexedDB(appState, (newerState) => {
    appState = newerState;
    restTimer.setConfig(appState.restConfig);
    refreshAllViews();
    renderFoodLibraryTab();
  });
}

window.addEventListener('DOMContentLoaded', init);
