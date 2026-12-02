// 训练数据分析引擎：Epley 1RM 估算、PR 检测、肌群容量与恢复度计算、体重 7 日移动均线

import { MUSCLE_GROUPS, MUSCLE_IDS } from '../data/muscles.js';
import { MEAL_ORDER } from '../storage/store.js';

export function computeEpley1RM(weight, reps) {
  const w = Number(weight) || 0;
  const r = Number(reps) || 0;
  if (w <= 0 || r <= 0) return 0;
  if (r === 1) return Math.round(w * 10) / 10;
  return Math.round(w * (1 + r / 30) * 10) / 10;
}

export function getPreviousBestForExercise(workoutLogs, exId, beforeOrOnDate) {
  let maxWeight = 0;
  let max1RM = 0;
  let lastSet = null;

  const dates = Object.keys(workoutLogs || {}).sort().reverse();
  for (const d of dates) {
    if (beforeOrOnDate && d > beforeOrOnDate) continue;
    const list = Array.isArray(workoutLogs[d]) ? workoutLogs[d] : [];
    for (const s of list) {
      if (s.exId !== exId) continue;
      if (s.setType === 'warmup') continue;
      if (!lastSet) lastSet = { ...s, date: d };
      const w = Number(s.weight) || 0;
      const e1 = computeEpley1RM(w, s.reps);
      if (w > maxWeight) maxWeight = w;
      if (e1 > max1RM) max1RM = e1;
    }
  }
  return { maxWeight, max1RM, lastSet };
}

// 标记当日哪些组打破了历史（严格早于当日）或当日同动作前面的最大 1RM/重量纪录
export function detectPRSetIds(workoutLogs, targetDate) {
  const prIds = new Set();
  const prevDates = Object.keys(workoutLogs || {})
    .filter((d) => d < targetDate)
    .sort();

  const bestMap = new Map(); // exId -> { maxW, max1RM }
  for (const d of prevDates) {
    for (const s of workoutLogs[d] || []) {
      if (s.setType === 'warmup') continue;
      const w = Number(s.weight) || 0;
      const e1 = computeEpley1RM(w, s.reps);
      const cur = bestMap.get(s.exId) || { maxW: 0, max1RM: 0 };
      if (w > cur.maxW) cur.maxW = w;
      if (e1 > cur.max1RM) cur.max1RM = e1;
      bestMap.set(s.exId, cur);
    }
  }

  const todaySets = workoutLogs?.[targetDate] || [];
  for (const s of todaySets) {
    if (s.setType === 'warmup') continue;
    const w = Number(s.weight) || 0;
    const e1 = computeEpley1RM(w, s.reps);
    if (w <= 0 && e1 <= 0) continue;

    const cur = bestMap.get(s.exId);
    if (!cur) {
      // 首次做这个负重动作，只要重量>0 记为基准，不轻易乱标或标记首个正式组
      bestMap.set(s.exId, { maxW: w, max1RM: e1 });
      continue;
    }
    if (w > cur.maxW || e1 > cur.max1RM) {
      prIds.add(s.id);
      bestMap.set(s.exId, {
        maxW: Math.max(cur.maxW, w),
        max1RM: Math.max(cur.max1RM, e1)
      });
    }
  }
  return prIds;
}

function addDaysISO(dateISO, deltaDays) {
  const d = new Date(`${dateISO}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().split('T')[0];
}

// 计算肌群热力（todaySets / 7dSets / 恢复百分比 / 涉及动作列表）
export function computeMuscleStats(workoutLogs, allExercises, referenceDate, nowMs = Date.now()) {
  const exMap = new Map(allExercises.map((e) => [e.id, e]));
  const stats = {};
  for (const mId of MUSCLE_IDS) {
    stats[mId] = {
      ...MUSCLE_GROUPS[mId],
      todaySets: 0,
      weekSets: 0,
      lastTrainedMs: 0,
      lastTrainedDate: null,
      recoveryPct: 100,
      recentExercises: new Set()
    };
  }

  const weekStart = addDaysISO(referenceDate, -6);
  const allDates = Object.keys(workoutLogs || {}).sort();

  for (const d of allDates) {
    if (d > referenceDate) continue;
    const sets = Array.isArray(workoutLogs[d]) ? workoutLogs[d] : [];
    for (const s of sets) {
      if (s.setType === 'warmup') continue;
      const ex = exMap.get(s.exId);
      const pri = ex?.primaryMuscles || [];
      const sec = ex?.secondaryMuscles || [];
      const ts = Number(s.loggedAt) || new Date(`${d}T18:00:00`).getTime();

      const applyCredit = (mId, weightCredit) => {
        const st = stats[mId];
        if (!st) return;
        if (d === referenceDate) st.todaySets += weightCredit;
        if (d >= weekStart && d <= referenceDate) {
          st.weekSets += weightCredit;
          st.recentExercises.add(s.exName);
        }
        if (ts > st.lastTrainedMs) {
          st.lastTrainedMs = ts;
          st.lastTrainedDate = d;
        }
      };

      pri.forEach((m) => applyCredit(m, 1.0));
      sec.forEach((m) => applyCredit(m, 0.5));
    }
  }

  for (const mId of MUSCLE_IDS) {
    const st = stats[mId];
    st.todaySets = Math.round(st.todaySets * 10) / 10;
    st.weekSets = Math.round(st.weekSets * 10) / 10;
    if (st.lastTrainedMs > 0) {
      const elapsedHours = Math.max(0, (nowMs - st.lastTrainedMs) / 3600000);
      st.recoveryPct = Math.min(100, Math.round((elapsedHours / st.recoveryHours) * 100));
    } else {
      st.recoveryPct = 100;
    }
    st.recentExercises = Array.from(st.recentExercises);
  }
  return stats;
}

// 计算体重序列与 7 天移动平均
export function computeBodyweightSeries(bodyweightLogs) {
  const entries = Object.entries(bodyweightLogs || {})
    .filter(([date, val]) => /^\d{4}-\d{2}-\d{2}$/.test(date) && Number(val) > 0)
    .map(([date, val]) => ({ date, weight: Number(val) }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const series = entries.map((pt, idx) => {
    const curMs = new Date(`${pt.date}T12:00:00Z`).getTime();
    let sum = 0;
    let cnt = 0;
    for (let j = idx; j >= 0; j--) {
      const prevMs = new Date(`${entries[j].date}T12:00:00Z`).getTime();
      if ((curMs - prevMs) / 86400000 <= 6.5) {
        sum += entries[j].weight;
        cnt++;
      } else {
        break;
      }
    }
    return {
      date: pt.date,
      weight: pt.weight,
      ma7: Math.round((sum / Math.max(cnt, 1)) * 100) / 100
    };
  });

  let weeklyRate = null;
  if (series.length >= 2) {
    const first = series[0];
    const last = series[series.length - 1];
    const days = Math.max(1, (new Date(`${last.date}T12:00:00Z`) - new Date(`${first.date}T12:00:00Z`)) / 86400000);
    weeklyRate = Math.round(((last.ma7 - first.ma7) / days) * 7 * 100) / 100;
  }

  return { series, weeklyRate };
}

// 某动作历史力量趋势（最大重量与估算 1RM）
export function computeExerciseProgression(workoutLogs, exId) {
  const dates = Object.keys(workoutLogs || {}).sort();
  const points = [];
  for (const d of dates) {
    const sets = (workoutLogs[d] || []).filter((s) => s.exId === exId && s.setType !== 'warmup');
    if (!sets.length) continue;
    let maxW = 0;
    let max1RM = 0;
    let vol = 0;
    for (const s of sets) {
      const w = Number(s.weight) || 0;
      const r = Number(s.reps) || 0;
      const e1 = computeEpley1RM(w, r);
      if (w > maxW) maxW = w;
      if (e1 > max1RM) max1RM = e1;
      vol += w * r;
    }
    points.push({ date: d, maxWeight: maxW, est1RM: max1RM, volume: Math.round(vol) });
  }
  return points;
}

// 近 7 天热量与蛋白质打卡柱状数据（传入 fullState 时同步附加每日 TDEE 总消耗与热量缺口）
export function compute7DayCalorieSeries(logs, endDate, fullState = null) {
  const res = [];
  for (let i = -6; i <= 0; i++) {
    const d = addDaysISO(endDate, i);
    const dayLog = logs?.[d];
    let kcal = 0;
    let pro = 0;
    if (dayLog) {
      for (const m of MEAL_ORDER) {
        for (const item of dayLog[m] || []) {
          kcal += Number(item.kcal) || 0;
          pro += Number(item.pro) || 0;
        }
      }
    }
    const row = { date: d, kcal: Math.round(kcal), pro: Math.round(pro) };
    if (fullState) {
      const eb = computeDailyEnergyBalance({
        date: d,
        logs,
        workoutLogs: fullState.workoutLogs,
        bodyweightLogs: fullState.bodyweightLogs,
        healthLogs: fullState.healthLogs,
        bodyGoal: fullState.bodyGoal,
        bodyProfile: fullState.bodyProfile
      });
      row.burnKcal = eb.totalBurnKcal;
      row.deficitKcal = eb.deficitKcal;
      row.isSynced = eb.isSynced;
    }
    res.push(row);
  }
  return res;
}

// ==================== 苹果健康消耗解析与每日真实热量缺口引擎 ====================
function cleanHealthNumber(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  if (typeof val !== 'string') return null;
  const cleaned = val.replace(/,/g, '').trim();
  if (!cleaned) return null;
  const m = cleaned.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const num = Number(m[0]);
  return Number.isFinite(num) ? num : null;
}

// Mifflin-St Jeor 静息代谢估算
export function estimateBMR(weightKg = 75, profile = {}) {
  const w = Number(weightKg) > 20 ? Number(weightKg) : 75;
  const h = Number(profile?.heightCm) > 80 ? Number(profile.heightCm) : 175;
  const age = Number(profile?.age) > 5 ? Number(profile.age) : 26;
  const sexOffset = profile?.sex === 'female' ? -161 : 5;
  return Math.round(10 * w + 6.25 * h - 5 * age + sexOffset);
}

// 根据当日训练日志组数与有效吨位估算力量训练消耗
export function estimateWorkoutBurnFromSets(daySets = [], weightKg = 75) {
  if (!Array.isArray(daySets) || daySets.length === 0) return 0;
  const scale = (Number(weightKg) > 20 ? Number(weightKg) : 75) / 75;
  let total = 0;
  for (const s of daySets) {
    if (s.setType === 'warmup') {
      total += 2.5;
      continue;
    }
    const w = Number(s.weight) || 0;
    const r = Number(s.reps) || 0;
    if (s.part === 'legs' || s.part === 'back') {
      total += 7.5 + w * r * 0.004;
    } else {
      total += 5.5 + w * r * 0.003;
    }
  }
  return Math.max(0, Math.min(900, Math.round(total * scale)));
}

// 解析来自 iOS「快捷指令」的剪贴板 JSON / URL Query / 中文标签文本 / 纯数字
export function parseAppleHealthPayload(rawText, fallbackDate) {
  if (typeof rawText !== 'string') return null;
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  let date = /^\d{4}-\d{2}-\d{2}$/.test(fallbackDate || '') ? fallbackDate : '';
  let activeKcal = null;
  let restingKcal = null;
  let steps = null;
  let weightKg = null;

  // 1) 尝试 JSON 对象（支持快捷指令本地化千分位数字如 "1,724.6 千卡"）
  const jsonStart = trimmed.indexOf('{');
  const jsonEnd = trimmed.lastIndexOf('}');
  if (jsonStart >= 0 && jsonEnd > jsonStart) {
    try {
      const obj = JSON.parse(trimmed.slice(jsonStart, jsonEnd + 1));
      if (obj && typeof obj === 'object') {
        const a = cleanHealthNumber(obj.active ?? obj.activeKcal ?? obj.activeEnergy);
        const r = cleanHealthNumber(obj.resting ?? obj.restingKcal ?? obj.restingEnergy ?? obj.basal);
        const st = cleanHealthNumber(obj.steps ?? obj.stepCount);
        const wt = cleanHealthNumber(obj.weight ?? obj.weightKg);
        if (a !== null && a >= 0) activeKcal = Math.round(a);
        if (r !== null && r >= 500) restingKcal = Math.round(r);
        if (st !== null && st >= 0) steps = Math.round(st);
        if (wt !== null && wt >= 25 && wt <= 250) weightKg = Math.round(wt * 10) / 10;
        if (typeof obj.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.date.trim())) {
          date = obj.date.trim();
        }
      }
    } catch {}
  }

  // 2) 尝试 URL / Query 参数 (?hk_active=...&hk_resting=...&hk_steps=...)
  if (activeKcal === null && restingKcal === null && steps === null && /[?&=](hk_active|hk_resting|hk_steps|active|resting|steps)=/i.test(trimmed)) {
    try {
      const qIdx = trimmed.indexOf('?');
      const qStr = qIdx >= 0 ? trimmed.slice(qIdx + 1) : trimmed;
      const params = new URLSearchParams(qStr);
      const a = cleanHealthNumber(params.get('hk_active') ?? params.get('active'));
      const r = cleanHealthNumber(params.get('hk_resting') ?? params.get('resting'));
      const st = cleanHealthNumber(params.get('hk_steps') ?? params.get('steps'));
      const wt = cleanHealthNumber(params.get('hk_weight') ?? params.get('weight'));
      const dt = params.get('hk_date') ?? params.get('date');
      if (a !== null && a >= 0) activeKcal = Math.round(a);
      if (r !== null && r >= 500) restingKcal = Math.round(r);
      if (st !== null && st >= 0) steps = Math.round(st);
      if (wt !== null && wt >= 25 && wt <= 250) weightKg = Math.round(wt * 10) / 10;
      if (dt && /^\d{4}-\d{2}-\d{2}$/.test(dt.trim())) date = dt.trim();
    } catch {}
  }

  // 3) 尝试中文标签 / 键值对文本（例如 "活动: 530, 静息: 1720, 步数: 8000"）
  if (activeKcal === null && restingKcal === null && steps === null) {
    const aM = trimmed.match(/(?:活动能量|活动热量|动态|活动|active(?:Energy|Kcal)?)\s*[:：=]?\s*([\d,]+(?:\.\d+)?)/i);
    const rM = trimmed.match(/(?:静息能量|静息热量|基础代谢|静息|resting(?:Energy|Kcal)?|basal)\s*[:：=]?\s*([\d,]+(?:\.\d+)?)/i);
    const sM = trimmed.match(/(?:今日步数|步数|steps?)\s*[:：=]?\s*([\d,]+(?:\.\d+)?)/i);
    const wM = trimmed.match(/(?:体重|weight(?:Kg)?)\s*[:：=]?\s*([\d,]+(?:\.\d+)?)/i);
    if (aM) {
      const a = cleanHealthNumber(aM[1]);
      if (a !== null && a >= 0) activeKcal = Math.round(a);
    }
    if (rM) {
      const r = cleanHealthNumber(rM[1]);
      if (r !== null && r >= 500) restingKcal = Math.round(r);
    }
    if (sM) {
      const st = cleanHealthNumber(sM[1]);
      if (st !== null && st >= 0) steps = Math.round(st);
    }
    if (wM) {
      const wt = cleanHealthNumber(wM[1]);
      if (wt !== null && wt >= 25 && wt <= 250) weightKg = Math.round(wt * 10) / 10;
    }
  }

  // 4) 纯正数字（例如直接复制了 "530"）-> 视作活动能量
  if (activeKcal === null && restingKcal === null && steps === null) {
    if (/^[\d,]+(?:\.\d+)?(?:\s*(?:kcal|千卡|大卡))?$/i.test(trimmed)) {
      const num = cleanHealthNumber(trimmed);
      if (num !== null && num > 0 && num < 6000) {
        activeKcal = Math.round(num);
      }
    }
  }

  if (activeKcal === null && restingKcal === null && steps === null) {
    return null;
  }

  return {
    date,
    activeKcal,
    restingKcal,
    steps,
    weightKg
  };
}

// 计算单日总消耗、实际摄入、真实热量缺口与按预算吃满的预计缺口（饮食预算始终固定不膨胀）
export function computeDailyEnergyBalance({
  date,
  logs,
  workoutLogs,
  bodyweightLogs,
  healthLogs,
  bodyGoal,
  bodyProfile,
  targetIntakeKcal = 2100
}) {
  const bwDates = Object.keys(bodyweightLogs || {})
    .filter((d) => (!date || d <= date) && Number(bodyweightLogs[d]) > 0)
    .sort()
    .reverse();
  const weightKg = bwDates.length
    ? Number(bodyweightLogs[bwDates[0]])
    : Number(bodyGoal?.startWeight) || 75;

  let intakeKcal = 0;
  const dayLog = logs?.[date];
  if (dayLog) {
    for (const m of MEAL_ORDER) {
      for (const item of dayLog[m] || []) {
        intakeKcal += Number(item.kcal) || 0;
      }
    }
  }
  intakeKcal = Math.round(intakeKcal);

  const bmrKcal = estimateBMR(weightKg, bodyProfile);
  const workoutEstKcal = estimateWorkoutBurnFromSets(workoutLogs?.[date] || [], weightKg);

  const h = healthLogs?.[date];
  let activeKcal = 0;
  let restingKcal = bmrKcal;
  let steps = null;
  let isSynced = false;
  let source = 'estimate';

  if (h && h.activeKcal !== null && h.activeKcal !== undefined && Number(h.activeKcal) >= 0) {
    activeKcal = Math.round(Number(h.activeKcal));
    restingKcal = Number(h.restingKcal) > 500 ? Math.round(Number(h.restingKcal)) : bmrKcal;
    steps = Number(h.steps) > 0 ? Math.round(Number(h.steps)) : null;
    isSynced = true;
    source = h.source || 'apple_shortcut';
  } else {
    steps = h && Number(h.steps) > 0 ? Math.round(Number(h.steps)) : null;
    const neatKcal =
      steps !== null
        ? Math.round(steps * 0.035 * (weightKg / 75))
        : Number(bodyProfile?.baseNeatKcal) || 260;
    restingKcal = bmrKcal;
    activeKcal = workoutEstKcal + neatKcal;
    isSynced = false;
    source = 'estimate';
  }

  const totalBurnKcal = restingKcal + activeKcal;
  const deficitKcal = totalBurnKcal - intakeKcal;
  const projectedDeficitAtBudget = totalBurnKcal - (Number(targetIntakeKcal) || 2100);

  return {
    weightKg,
    intakeKcal,
    restingKcal,
    activeKcal,
    workoutEstKcal,
    steps,
    totalBurnKcal,
    deficitKcal,
    projectedDeficitAtBudget,
    isSynced,
    source
  };
}
