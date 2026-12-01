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

// 近 7 天热量与蛋白质打卡柱状数据
export function compute7DayCalorieSeries(logs, endDate) {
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
    res.push({ date: d, kcal: Math.round(kcal), pro: Math.round(pro) });
  }
  return res;
}
