import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { BUILTIN_FOODS, MEAL_QUOTAS } from '../src/data/foods.js';
import { BUILTIN_EXERCISES, EXERCISE_UI_CATEGORIES } from '../src/data/exercises.js';
import { getHdVideoUrl, getRepdbUrls } from '../src/components/ExerciseIllustration.js';
import { MUSCLE_GROUPS, MUSCLE_SVG_REGIONS } from '../src/data/muscles.js';
import { BENCH_WEEKS, BUILTIN_ROUTINES } from '../src/data/routines.js';
import { loadInitialStateSync, normalizeState, STORE_KEY_V4, LEGACY_STORE_KEY_V3 } from '../src/storage/store.js';
import {
  compute7DayCalorieSeries,
  computeBodyweightSeries,
  computeDailyEnergyBalance,
  computeEpley1RM,
  computeExerciseProgression,
  computeMuscleStats,
  detectPRSetIds,
  estimateBMR,
  parseAppleHealthPayload
} from '../src/lib/analytics.js';
import { calcRemainingSeconds, formatMMSS } from '../src/lib/rest-timer.js';

test('food library preserves all pinned items and meal modes', () => {
  const pinnedIds = BUILTIN_FOODS.filter((f) => f.pinned).map((f) => f.id);
  assert.ok(pinnedIds.includes('pin_midangka_oat'));
  assert.ok(pinnedIds.includes('pin_guanghe_duck'));
  assert.ok(pinnedIds.includes('pin_on_whey'));
  assert.ok(BUILTIN_FOODS.length >= 100);

  for (const mode of ['afternoon', 'evening', 'rest']) {
    for (const meal of ['breakfast', 'lunch', 'pre', 'post', 'dinner']) {
      const meta = MEAL_QUOTAS[meal].getMeta(mode);
      assert.ok(typeof meta.timeHint === 'string' && meta.timeHint.length > 0);
      assert.ok(Array.isArray(meta.preset) && meta.preset.length > 0);
    }
  }
});

test('exercise library maps valid muscles, archetypes, and routines', () => {
  assert.ok(BUILTIN_EXERCISES.length >= 160, `Expected >=160 exercises, got ${BUILTIN_EXERCISES.length}`);
  assert.equal(EXERCISE_UI_CATEGORIES.length, 7);

  const legacy59Ids = [
    'ex_bp_flat', 'ex_bp_close', 'ex_bp_inc', 'ex_db_flat', 'ex_db_inc',
    'ex_mach_chest', 'ex_smith_inc', 'ex_pec_deck', 'ex_cable_fly', 'ex_dips_chest',
    'ex_sh_db_press', 'ex_sh_bb_press', 'ex_sh_mach_press', 'ex_sh_smith_press',
    'ex_sh_lat_raise', 'ex_sh_cable_lat', 'ex_sh_mach_lat', 'ex_sh_rev_fly',
    'ex_sh_bent_fly', 'ex_sh_face_pull', 'ex_sh_front_raise',
    'ex_bk_lat_wide', 'ex_bk_lat_close', 'ex_bk_pullup', 'ex_bk_bb_row',
    'ex_bk_db_row', 'ex_bk_cable_row', 'ex_bk_chest_row', 'ex_bk_straight_arm',
    'ex_bk_rack_pull', 'ex_bk_shrug', 'ex_bk_hyperext',
    'ex_lg_squat', 'ex_lg_hack', 'ex_lg_press', 'ex_lg_rdl', 'ex_lg_deadlift',
    'ex_lg_ext', 'ex_lg_curl_lying', 'ex_lg_curl_seated', 'ex_lg_bulgarian',
    'ex_lg_hip_thrust', 'ex_lg_calf_stand', 'ex_lg_calf_seat',
    'ex_arm_bb_curl', 'ex_arm_db_curl', 'ex_arm_inc_curl', 'ex_arm_preacher',
    'ex_arm_hammer', 'ex_arm_cable_curl', 'ex_arm_pushdown', 'ex_arm_rope_down',
    'ex_arm_skull', 'ex_arm_oh_ext',
    'ex_core_leg_raise', 'ex_core_cable_crunch', 'ex_core_ab_wheel', 'ex_core_plank', 'ex_core_russian'
  ];

  const exIds = new Set();
  for (const ex of BUILTIN_EXERCISES) {
    assert.ok(!exIds.has(ex.id), `Duplicate exercise id: ${ex.id}`);
    exIds.add(ex.id);
    assert.ok(Array.isArray(ex.primaryMuscles) && ex.primaryMuscles.length >= 1, `Missing primaryMuscles on ${ex.id}`);
    for (const m of [...ex.primaryMuscles, ...(ex.secondaryMuscles || [])]) {
      assert.ok(MUSCLE_GROUPS[m], `Unknown muscle ${m} on ${ex.id}`);
      assert.ok(MUSCLE_SVG_REGIONS[m], `Missing SVG region for ${m}`);
    }
    assert.ok(ex.repdbFrames && ex.repdbFrames.start, `Missing repdbFrames on ${ex.id}`);
    const startFile = path.resolve(process.cwd(), 'public', 'repdb', ex.repdbFrames.start);
    const peakFile = path.resolve(process.cwd(), 'public', 'repdb', ex.repdbFrames.peak || ex.repdbFrames.start);
    assert.ok(fs.existsSync(startFile), `Missing local RepDB file: ${startFile}`);
    assert.ok(fs.existsSync(peakFile), `Missing local RepDB file: ${peakFile}`);
    assert.ok(getRepdbUrls(ex).start.endsWith(ex.repdbFrames.start));
    if (ex.videoSlug) {
      assert.ok(getHdVideoUrl(ex.videoSlug).endsWith(`${ex.videoSlug}.mp4`));
    }
  }

  for (const oldId of legacy59Ids) {
    assert.ok(exIds.has(oldId), `Missing backward-compatible exercise id: ${oldId}`);
  }

  // 验证用户点名的高频动作与俗称搜索可精确命中
  const matchKeywords = (kw) =>
    BUILTIN_EXERCISES.filter((ex) =>
      [ex.name, ex.subLabel || '', ex.equipment || '', ...(ex.aliases || [])].join(' ').toLowerCase().includes(kw)
    );
  assert.ok(matchKeywords('y举').length >= 3, 'Missing Y-raise variations');
  assert.ok(matchKeywords('坐姿哑铃推肩').length >= 1, 'Missing seated dumbbell shoulder press');
  assert.ok(matchKeywords('绳索面拉').length >= 1, 'Missing cable face pull');
  assert.ok(matchKeywords('蝴蝶机反向飞鸟').length >= 1, 'Missing reverse pec deck');

  assert.equal(BUILTIN_ROUTINES.length, 8);
  for (const rt of BUILTIN_ROUTINES) {
    for (const it of rt.items) {
      assert.ok(exIds.has(it.exId), `Routine ${rt.id} references missing exercise ${it.exId}`);
    }
  }
  assert.equal(BENCH_WEEKS.length, 12);
  assert.equal(BENCH_WEEKS[11].weightA, 80);
});

test('v3 legacy state migrates cleanly to v4 schema', () => {
  const v3Sample = {
    date: '2026-11-30',
    mode: 'evening',
    logs: { '2026-11-30': { breakfast: [{ name: '鸡蛋', kcal: 84, pro: 7.2, carb: 0.7, fat: 5.6 }], lunch: [], pre: [], post: [], dinner: [] } },
    workoutLogs: {
      '2026-11-30': [{ id: 's1', exId: 'ex_bp_flat', exName: '平板杠铃卧推（常规握距）', part: 'chest', weight: 50, reps: 8 }]
    },
    bench: { currentWeek: 3, dayType: 'A', completedSets: [1, 2], note: '推满' }
  };

  const map = new Map([[LEGACY_STORE_KEY_V3, JSON.stringify(v3Sample)]]);
  const mockStorage = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v)
  };

  const migrated = loadInitialStateSync(mockStorage);
  assert.equal(migrated.version, 4);
  assert.equal(migrated.mode, 'evening');
  assert.equal(migrated.bench.currentWeek, 3);
  assert.equal(migrated.workoutLogs['2026-11-30'][0].setType, 'normal');
  assert.ok(map.has(STORE_KEY_V4));
});

test('Epley 1RM and PR detection ignore warmup sets and detect real PRs', () => {
  assert.equal(computeEpley1RM(80, 1), 80);
  assert.equal(computeEpley1RM(60, 10), 80);

  const logs = {
    '2026-11-28': [
      { id: 'old1', exId: 'ex_bp_flat', exName: '卧推', part: 'chest', weight: 50, reps: 8, setType: 'normal' }
    ],
    '2026-12-01': [
      { id: 'w1', exId: 'ex_bp_flat', exName: '卧推', part: 'chest', weight: 60, reps: 10, setType: 'warmup' },
      { id: 's1', exId: 'ex_bp_flat', exName: '卧推', part: 'chest', weight: 50, reps: 8, setType: 'normal' },
      { id: 's2', exId: 'ex_bp_flat', exName: '卧推', part: 'chest', weight: 52.5, reps: 8, setType: 'normal' }
    ]
  };

  const prs = detectPRSetIds(logs, '2026-12-01');
  assert.equal(prs.has('w1'), false);
  assert.equal(prs.has('s1'), false);
  assert.equal(prs.has('s2'), true);

  const prog = computeExerciseProgression(logs, 'ex_bp_flat');
  assert.equal(prog.length, 2);
  assert.equal(prog[1].maxWeight, 52.5);
});

test('muscle heatmap credits 1.0 primary, 0.5 secondary, skips warmups, and calculates recovery', () => {
  const refDate = '2026-12-01';
  const nowMs = new Date('2026-12-01T20:00:00Z').getTime();
  const twelveHoursAgo = nowMs - 12 * 3600000;
  const logs = {
    '2026-12-01': [
      { id: '1', exId: 'ex_bp_flat', exName: '平板杠铃卧推（常规握距）', part: 'chest', weight: 50, reps: 8, setType: 'warmup', loggedAt: twelveHoursAgo },
      { id: '2', exId: 'ex_bp_flat', exName: '平板杠铃卧推（常规握距）', part: 'chest', weight: 50, reps: 8, setType: 'normal', loggedAt: twelveHoursAgo },
      { id: '3', exId: 'ex_bp_flat', exName: '平板杠铃卧推（常规握距）', part: 'chest', weight: 50, reps: 8, setType: 'normal', loggedAt: twelveHoursAgo }
    ]
  };

  const stats = computeMuscleStats(logs, BUILTIN_EXERCISES, refDate, nowMs);
  assert.equal(stats.chest.todaySets, 2);
  assert.equal(stats.triceps.todaySets, 1); // 2 * 0.5
  assert.equal(stats.delts_front.todaySets, 1); // 2 * 0.5
  assert.equal(stats.chest.recoveryPct, 25); // 12h / 48h = 25%
});

test('bodyweight 7-day moving average, 7-day calories, and wall-clock rest timer work accurately', () => {
  const { series, weeklyRate } = computeBodyweightSeries({
    '2026-11-25': 75.5,
    '2026-11-28': 75.1,
    '2026-12-01': 74.7
  });
  assert.equal(series.length, 3);
  assert.equal(series[2].ma7, 75.1);
  assert.ok(weeklyRate < 0);

  const calSeries = compute7DayCalorieSeries(
    {
      '2026-12-01': { breakfast: [{ kcal: 500, pro: 30 }], lunch: [], pre: [], post: [], dinner: [] }
    },
    '2026-12-01'
  );
  assert.equal(calSeries.length, 7);
  assert.equal(calSeries[6].kcal, 500);

  assert.equal(calcRemainingSeconds(100000, 10500), 90);
  assert.equal(calcRemainingSeconds(100000, 100500), 0);
  assert.equal(formatMMSS(180), '03:00');
  assert.equal(formatMMSS(65), '01:05');

  const norm = normalizeState(null);
  assert.equal(norm.version, 4);
  assert.deepEqual(norm.healthLogs, {});
  assert.equal(norm.bodyProfile.heightCm, 175);
});

test('apple health parser and fixed-budget daily energy balance work accurately', () => {
  const fromJson = parseAppleHealthPayload(
    '{"fxdn_health":1,"active":"542.8 千卡","resting":"1,725.4","steps":"9,120"}',
    '2026-12-02'
  );
  assert.equal(fromJson.activeKcal, 543);
  assert.equal(fromJson.restingKcal, 1725);
  assert.equal(fromJson.steps, 9120);
  assert.equal(fromJson.date, '2026-12-02');

  const fromUrl = parseAppleHealthPayload(
    'https://josphinunnerwileyp-ux.github.io/ffxdn/?hk_active=480&hk_resting=1700&hk_steps=6500',
    '2026-12-02'
  );
  assert.equal(fromUrl.activeKcal, 480);
  assert.equal(fromUrl.restingKcal, 1700);
  assert.equal(fromUrl.steps, 6500);

  const fromNum = parseAppleHealthPayload('520', '2026-12-02');
  assert.equal(fromNum.activeKcal, 520);

  assert.equal(estimateBMR(75, { heightCm: 175, age: 26, sex: 'male' }), 1719);

  const baseRestDay = computeDailyEnergyBalance({
    date: '2026-12-02',
    logs: {},
    workoutLogs: {},
    bodyweightLogs: { '2026-12-02': 75 },
    healthLogs: {},
    bodyGoal: { startWeight: 75 },
    bodyProfile: { heightCm: 175, age: 26, sex: 'male', baseNeatKcal: 260 },
    targetIntakeKcal: 2100
  });
  assert.equal(baseRestDay.isSynced, false);

  const withWorkout = computeDailyEnergyBalance({
    date: '2026-12-02',
    logs: { '2026-12-02': { breakfast: [{ kcal: 1900 }], lunch: [], pre: [], post: [], dinner: [] } },
    workoutLogs: {
      '2026-12-02': [
        { exId: 'ex_lg_squat', part: 'legs', weight: 80, reps: 8, setType: 'normal' },
        { exId: 'ex_lg_squat', part: 'legs', weight: 80, reps: 8, setType: 'normal' },
        { exId: 'ex_bp_flat', part: 'chest', weight: 50, reps: 8, setType: 'normal' }
      ]
    },
    bodyweightLogs: { '2026-12-02': 75 },
    healthLogs: {},
    bodyGoal: { startWeight: 75 },
    bodyProfile: { heightCm: 175, age: 26, sex: 'male', baseNeatKcal: 260 },
    targetIntakeKcal: 2100
  });
  assert.ok(withWorkout.workoutEstKcal > 0);
  assert.ok(withWorkout.totalBurnKcal > baseRestDay.totalBurnKcal);

  const synced = computeDailyEnergyBalance({
    date: '2026-12-02',
    logs: { '2026-12-02': { breakfast: [{ kcal: 1900 }], lunch: [], pre: [], post: [], dinner: [] } },
    workoutLogs: {},
    bodyweightLogs: { '2026-12-02': 75 },
    healthLogs: {
      '2026-12-02': { activeKcal: 600, restingKcal: 1720, steps: 9120, source: 'apple_shortcut' }
    },
    bodyGoal: { startWeight: 75 },
    bodyProfile: { heightCm: 175, age: 26, sex: 'male', baseNeatKcal: 260 },
    targetIntakeKcal: 2100
  });
  assert.equal(synced.isSynced, true);
  assert.equal(synced.totalBurnKcal, 2320);
  assert.equal(synced.deficitKcal, 420);
  assert.equal(synced.projectedDeficitAtBudget, 220);

  const enrichedSeries = compute7DayCalorieSeries(
    { '2026-12-02': { breakfast: [{ kcal: 1900, pro: 140 }], lunch: [], pre: [], post: [], dinner: [] } },
    '2026-12-02',
    {
      workoutLogs: {},
      bodyweightLogs: { '2026-12-02': 75 },
      healthLogs: { '2026-12-02': { activeKcal: 600, restingKcal: 1720, steps: 9120, source: 'apple_shortcut' } },
      bodyGoal: { startWeight: 75 },
      bodyProfile: { heightCm: 175, age: 26, sex: 'male', baseNeatKcal: 260 }
    }
  );
  assert.equal(enrichedSeries[6].burnKcal, 2320);
  assert.equal(enrichedSeries[6].deficitKcal, 420);
});
