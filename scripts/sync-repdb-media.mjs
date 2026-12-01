// 从 RepDB (708款) 自动核验并缓存所有 60 款内置动作的现代精绘 WebP 双帧图到本地 public/repdb/
// 同时输出与 exercises.js 同步的映射校验结果

import fs from 'node:fs';
import path from 'node:path';

const REPDB_JSON_URLS = [
  'https://cdn.jsdelivr.net/gh/RepDB/exercise-dataset@main/exercises.json',
  'https://raw.githubusercontent.com/RepDB/exercise-dataset/main/exercises.json'
];

const REPDB_ASSET_BASES = [
  'https://cdn.jsdelivr.net/gh/RepDB/exercise-dataset@main/',
  'https://raw.githubusercontent.com/RepDB/exercise-dataset/main/'
];

// 每个内置动作在 RepDB 中经过核验的首选 ID 列表（按优先级尝试）
export const EXERCISE_TO_REPDB_CANDIDATES = {
  ex_bp_flat: ['barbell-bench-press', 'bench-press'],
  ex_bp_close: ['close-grip-bench-press', 'close-grip-barbell-bench-press'],
  ex_bp_inc: ['incline-barbell-bench-press', 'incline-bench-press'],
  ex_db_flat: ['db-bench-press', 'dumbbell-bench-press'],
  ex_db_inc: ['incline-db-press', 'incline-dumbbell-bench-press'],
  ex_mach_chest: ['chest-press-machine', 'machine-chest-press', 'seated-chest-press'],
  ex_smith_inc: ['smith-machine-incline-bench-press', 'incline-smith-bench-press'],
  ex_pec_deck: ['pec-deck-fly', 'pec-deck', 'machine-chest-fly'],
  ex_cable_fly: ['cable-fly', 'cable-crossover', 'standing-cable-fly'],
  ex_dips_chest: ['chest-dips', 'dips', 'parallel-bar-dips'],

  ex_sh_db_press: ['seated-dumbbell-shoulder-press', 'dumbbell-shoulder-press', 'db-shoulder-press'],
  ex_sh_bb_press: ['barbell-overhead-press', 'overhead-press', 'military-press'],
  ex_sh_mach_press: ['machine-shoulder-press', 'shoulder-press-machine'],
  ex_sh_smith_press: ['smith-machine-shoulder-press', 'smith-shoulder-press'],
  ex_sh_lat_raise: ['dumbbell-lateral-raise', 'lateral-raise'],
  ex_sh_cable_lat: ['cable-lateral-raise', 'single-arm-cable-lateral-raise'],
  ex_sh_mach_lat: ['plate-loaded-lateral-raise', 'machine-lateral-raise'],
  ex_sh_rev_fly: ['reverse-pec-deck', 'rear-delt-fly-machine', 'machine-reverse-fly'],
  ex_sh_bent_fly: ['bent-over-rear-delt-fly', 'dumbbell-rear-delt-fly', 'rear-delt-fly'],
  ex_sh_face_pull: ['face-pull', 'cable-face-pull'],
  ex_sh_front_raise: ['dumbbell-front-raise', 'front-raise', 'cable-front-raise'],

  ex_bk_lat_wide: ['lat-pulldown', 'wide-grip-lat-pulldown'],
  ex_bk_lat_close: ['close-grip-lat-pulldown', 'v-bar-lat-pulldown', 'neutral-grip-lat-pulldown'],
  ex_bk_pullup: ['pull-ups', 'pull-up', 'wide-grip-pull-up'],
  ex_bk_bb_row: ['barbell-bent-over-row', 'barbell-row', 'bent-over-barbell-row'],
  ex_bk_db_row: ['single-arm-dumbbell-row', 'one-arm-dumbbell-row', 'dumbbell-row'],
  ex_bk_cable_row: ['seated-cable-row', 'cable-row'],
  ex_bk_chest_row: ['chest-supported-row', 't-bar-row', 'machine-row'],
  ex_bk_straight_arm: ['straight-arm-pulldown', 'cable-straight-arm-pulldown'],
  ex_bk_rack_pull: ['rack-pull', 'barbell-rack-pull'],
  ex_bk_shrug: ['dumbbell-shrug', 'barbell-shrug', 'shrugs'],
  ex_bk_hyperext: ['back-extension', 'hyperextension'],

  ex_lg_squat: ['barbell-squat', 'barbell-back-squat', 'back-squat'],
  ex_lg_hack: ['hack-squat', 'machine-hack-squat'],
  ex_lg_press: ['leg-press', '45-degree-leg-press'],
  ex_lg_rdl: ['romanian-deadlift', 'barbell-romanian-deadlift'],
  ex_lg_deadlift: ['barbell-deadlift', 'deadlift', 'conventional-deadlift'],
  ex_lg_ext: ['leg-extension', 'machine-leg-extension'],
  ex_lg_curl_lying: ['lying-leg-curl', 'prone-leg-curl'],
  ex_lg_curl_seated: ['seated-leg-curl', 'machine-seated-leg-curl'],
  ex_lg_bulgarian: ['bulgarian-split-squat', 'dumbbell-bulgarian-split-squat'],
  ex_lg_hip_thrust: ['barbell-hip-thrust', 'hip-thrust'],
  ex_lg_calf_stand: ['standing-calf-raise', 'machine-standing-calf-raise'],
  ex_lg_calf_seat: ['seated-calf-raise', 'machine-seated-calf-raise'],

  ex_arm_bb_curl: ['barbell-curl', 'ez-bar-curl', 'standing-barbell-curl'],
  ex_arm_db_curl: ['dumbbell-curl', 'alternating-dumbbell-curl'],
  ex_arm_inc_curl: ['incline-dumbbell-curl', 'incline-curl'],
  ex_arm_preacher: ['db-preacher-curl', 'ez-bar-preacher-curl', 'preacher-curl'],
  ex_arm_hammer: ['hammer-curl', 'dumbbell-hammer-curl'],
  ex_arm_cable_curl: ['cable-curl', 'standing-cable-curl'],
  ex_arm_pushdown: ['tricep-pushdown', 'cable-tricep-pushdown', 'triceps-pushdown'],
  ex_arm_rope_down: ['v-bar-tricep-pushdown', 'rope-tricep-pushdown', 'tricep-pushdown'],
  ex_arm_skull: ['skull-crusher', 'ez-bar-skullcrusher', 'lying-tricep-extension'],
  ex_arm_oh_ext: ['overhead-tricep-extension', 'dumbbell-overhead-tricep-extension'],
  ex_core_leg_raise: ['hanging-leg-raise', 'captains-chair-leg-raise'],
  ex_core_cable_crunch: ['cable-crunch', 'kneeling-cable-crunch'],
  ex_core_ab_wheel: ['ab-wheel-rollout', 'ab-rollout'],
  ex_core_plank: ['plank', 'forearm-plank'],
  ex_core_russian: ['russian-twist', 'weighted-russian-twist']
};

async function fetchJsonWithFallback(urls) {
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {}
  }
  throw new Error('Failed to fetch JSON from all mirrors');
}

async function downloadBinaryWithFallback(relPath, outPath) {
  for (const base of REPDB_ASSET_BASES) {
    try {
      const res = await fetch(`${base}${relPath}`, { signal: AbortSignal.timeout(10000) });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(outPath, buf);
        return true;
      }
    } catch {}
  }
  return false;
}

async function main() {
  const outDir = path.resolve(process.cwd(), 'public', 'repdb');
  fs.mkdirSync(outDir, { recursive: true });

  const repData = await fetchJsonWithFallback(REPDB_JSON_URLS);
  const byId = new Map(repData.exercises.map((e) => [e.id, e]));

  const resolvedMap = {};
  const missing = [];
  const toDownload = new Set();

  for (const [exId, cands] of Object.entries(EXERCISE_TO_REPDB_CANDIDATES)) {
    let found = null;
    for (const c of cands) {
      if (byId.has(c) && byId.get(c).images?.flat) {
        found = byId.get(c);
        break;
      }
    }
    // 兜底模糊匹配
    if (!found) {
      const tokens = cands[0].split('-');
      found = repData.exercises.find(
        (e) => e.images?.flat && tokens.every((t) => e.id.includes(t) || e.name_en.toLowerCase().includes(t))
      );
    }

    if (!found) {
      missing.push({ exId, cands });
      continue;
    }

    const flat = found.images.flat;
    const startRel = flat.start || flat.main;
    const peakRel = flat.peak || flat.main || flat.start;
    const startFile = path.basename(startRel);
    const peakFile = path.basename(peakRel);

    resolvedMap[exId] = { repdbId: found.id, start: startFile, peak: peakFile };
    toDownload.add({ rel: startRel, file: startFile });
    toDownload.add({ rel: peakRel, file: peakFile });
  }

  console.log('Resolved exercises:', Object.keys(resolvedMap).length, '/ 60');
  if (missing.length) {
    console.log('MISSING:', JSON.stringify(missing));
    // 打印相似ID帮忙定位
    for (const m of missing) {
      const key = m.cands[0].split('-').slice(-1)[0];
      console.log(
        `Suggestions for ${m.exId} (${m.cands[0]}):`,
        repData.exercises
          .filter((e) => e.id.includes(key))
          .map((e) => e.id)
          .slice(0, 12)
      );
    }
    process.exitCode = 1;
    return;
  }

  // 并发下载尚未缓存的 WebP 文件
  const uniqueFiles = new Map();
  for (const item of toDownload) uniqueFiles.set(item.file, item.rel);

  const pending = [];
  for (const [file, rel] of uniqueFiles.entries()) {
    const dest = path.join(outDir, file);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 500) continue;
    pending.push({ file, rel, dest });
  }

  let downloaded = 0;
  const concurrency = 8;
  for (let i = 0; i < pending.length; i += concurrency) {
    const batch = pending.slice(i, i + concurrency);
    await Promise.all(
      batch.map(async ({ rel, dest }) => {
        const ok = await downloadBinaryWithFallback(rel, dest);
        if (!ok) throw new Error(`Failed downloading ${rel}`);
        downloaded++;
      })
    );
  }

  console.log(`WebP assets ready in public/repdb/: ${uniqueFiles.size} total (${downloaded} newly downloaded)`);
  fs.writeFileSync(
    path.resolve(process.cwd(), 'scripts', 'repdb-resolved.json'),
    JSON.stringify(resolvedMap, null, 2)
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
