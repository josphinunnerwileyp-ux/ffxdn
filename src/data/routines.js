// 内置 8 套分化训练计划模板（Routines）+ 心平气和的张老师 12周卧推 8x8 爬坡总表

export const BENCH_WEEKS = [
  { w: 1, phase: '8×8 地基期', dayA: '50.0kg × 8×8', dayB: '45.0kg × 5×8', weightA: 50, setsA: 8, weightB: 45, setsB: 5 },
  { w: 2, phase: '8×8 地基期', dayA: '52.5kg × 8×8', dayB: '47.5kg × 5×8', weightA: 52.5, setsA: 8, weightB: 47.5, setsB: 5 },
  { w: 3, phase: '8×8 地基期', dayA: '55.0kg × 8×8', dayB: '50.0kg × 5×8', weightA: 55, setsA: 8, weightB: 50, setsB: 5 },
  { w: 4, phase: '8×8 地基期', dayA: '57.5kg × 8×8', dayB: '52.5kg × 5×8', weightA: 57.5, setsA: 8, weightB: 52.5, setsB: 5 },
  { w: 5, phase: '6×6 转化期', dayA: '62.5kg × 6×6', dayB: '57.5kg × 5×6', weightA: 62.5, setsA: 6, weightB: 57.5, setsB: 5 },
  { w: 6, phase: '6×6 转化期', dayA: '65.0kg × 6×6', dayB: '60.0kg × 5×6', weightA: 65, setsA: 6, weightB: 60, setsB: 5 },
  { w: 7, phase: '6×6 转化期', dayA: '67.5kg × 6×6', dayB: '62.5kg × 5×6', weightA: 67.5, setsA: 6, weightB: 62.5, setsB: 5 },
  { w: 8, phase: '6×6 转化期', dayA: '70.0kg × 6×6', dayB: '65.0kg × 5×6', weightA: 70, setsA: 6, weightB: 65, setsB: 5 },
  { w: 9, phase: '5×5 攻坚期', dayA: '72.5kg × 5×5', dayB: '67.5kg × 4×5', weightA: 72.5, setsA: 5, weightB: 67.5, setsB: 4 },
  { w: 10, phase: '5×5 攻坚期', dayA: '75.0kg × 5×5', dayB: '70.0kg × 4×5', weightA: 75, setsA: 5, weightB: 70, setsB: 4 },
  { w: 11, phase: '4×5 冲刺期', dayA: '77.5kg × 4×5', dayB: '72.5kg × 4×5', weightA: 77.5, setsA: 4, weightB: 72.5, setsB: 4 },
  { w: 12, phase: '🎯 80kg 做组达成', dayA: '80.0kg × 4×6', dayB: '75.0kg × 3×5', weightA: 80, setsA: 4, weightB: 75, setsB: 3 }
];

export const BUILTIN_ROUTINES = [
  {
    id: 'rt_chest_triceps_a',
    name: '练胸日 A · 8×8 推力筑基 + 上胸三头',
    tag: '胸部/三头',
    desc: '常规卧推为主，搭配30°上斜哑铃、蝴蝶机夹胸与麻花绳下压',
    items: [
      { exId: 'ex_bp_flat', sets: 4, weight: 50, reps: 8 },
      { exId: 'ex_db_inc', sets: 4, weight: 17.5, reps: 10 },
      { exId: 'ex_pec_deck', sets: 3, weight: 35, reps: 12 },
      { exId: 'ex_arm_rope_down', sets: 4, weight: 20, reps: 12 }
    ]
  },
  {
    id: 'rt_shoulders_arms',
    name: '3D 立体肩部精雕专场（推肩+侧平举+面拉+反飞+Y举）',
    tag: '肩部/护肩',
    desc: '坐姿哑铃推肩打底 + 侧平举拉宽 + 蝴蝶机反飞/面拉/Y举打造圆润后束与稳定肩袖',
    items: [
      { exId: 'ex_sh_db_press', sets: 4, weight: 17.5, reps: 10 },
      { exId: 'ex_sh_lat_raise', sets: 5, weight: 10, reps: 15 },
      { exId: 'ex_sh_rev_fly', sets: 4, weight: 25, reps: 15 },
      { exId: 'ex_sh_face_pull', sets: 4, weight: 20, reps: 15 },
      { exId: 'ex_sh_inc_y_raise', sets: 3, weight: 4, reps: 15 },
      { exId: 'ex_core_leg_raise', sets: 3, weight: 0, reps: 15 }
    ]
  },
  {
    id: 'rt_back_biceps',
    name: '背部厚度宽度 + 二头泵感',
    tag: '背部/二头',
    desc: '直臂下压激活 + 高位下拉拉宽 + 胸支撑/绳索划船打厚，收尾杠铃与锤式弯举',
    items: [
      { exId: 'ex_bk_straight_arm', sets: 2, weight: 20, reps: 15 },
      { exId: 'ex_bk_lat_wide', sets: 4, weight: 45, reps: 10 },
      { exId: 'ex_bk_cable_row', sets: 4, weight: 45, reps: 10 },
      { exId: 'ex_bk_db_row', sets: 3, weight: 22.5, reps: 10 },
      { exId: 'ex_sh_face_pull', sets: 3, weight: 20, reps: 15 },
      { exId: 'ex_arm_bb_curl', sets: 3, weight: 25, reps: 10 },
      { exId: 'ex_arm_hammer', sets: 3, weight: 12.5, reps: 12 }
    ]
  },
  {
    id: 'rt_legs_power',
    name: '下肢力量与臀腿后链强化日',
    tag: '臀腿/小腿',
    desc: '深蹲主项 + RDL 罗马尼亚硬拉 + 腿屈伸/坐姿腿弯举 + 站姿提踵',
    items: [
      { exId: 'ex_lg_squat', sets: 4, weight: 70, reps: 6 },
      { exId: 'ex_lg_rdl', sets: 4, weight: 65, reps: 8 },
      { exId: 'ex_lg_ext', sets: 3, weight: 45, reps: 15 },
      { exId: 'ex_lg_curl_seated', sets: 3, weight: 40, reps: 12 },
      { exId: 'ex_lg_calf_stand', sets: 4, weight: 50, reps: 15 }
    ]
  },
  {
    id: 'rt_chest_b_shoulder',
    name: '练胸日 B · 窄距卧推 + 双杠与单臂中束',
    tag: '胸/三头/肩',
    desc: '窄距往里握强化三头锁定力量，补强双杠下胸与绳索侧平举',
    items: [
      { exId: 'ex_bp_close', sets: 5, weight: 45, reps: 8 },
      { exId: 'ex_dips_chest', sets: 3, weight: 0, reps: 10 },
      { exId: 'ex_sh_cable_lat', sets: 4, weight: 7.5, reps: 15 },
      { exId: 'ex_arm_pushdown', sets: 3, weight: 25, reps: 12 }
    ]
  },
  {
    id: 'rt_arms_pump',
    name: '手臂二三头超级泵感日（围度突破）',
    tag: '手臂/核心',
    desc: '长短头、肱肌、三头长头外侧头全覆盖 + 负重绳索卷腹收尾',
    items: [
      { exId: 'ex_arm_ez_curl', sets: 4, weight: 25, reps: 10 },
      { exId: 'ex_arm_skull', sets: 4, weight: 25, reps: 10 },
      { exId: 'ex_arm_inc_curl', sets: 3, weight: 10, reps: 12 },
      { exId: 'ex_arm_oh_cable', sets: 3, weight: 20, reps: 15 },
      { exId: 'ex_arm_hammer', sets: 3, weight: 12.5, reps: 12 },
      { exId: 'ex_arm_rope_down', sets: 3, weight: 20, reps: 15 },
      { exId: 'ex_core_cable_crunch', sets: 4, weight: 30, reps: 15 }
    ]
  },
  {
    id: 'rt_push_ppl',
    name: 'PPL 推日（胸 + 推肩侧平举 + 三头）',
    tag: '推力日',
    desc: '一周两练高频增肌必备：上斜哑铃 + 器械推胸 + 坐姿推肩 + 绳索侧平举 + 下压',
    items: [
      { exId: 'ex_db_inc', sets: 4, weight: 17.5, reps: 10 },
      { exId: 'ex_mach_chest', sets: 3, weight: 45, reps: 12 },
      { exId: 'ex_sh_db_press', sets: 3, weight: 17.5, reps: 10 },
      { exId: 'ex_sh_cable_lat', sets: 4, weight: 7.5, reps: 15 },
      { exId: 'ex_arm_pushdown', sets: 3, weight: 25, reps: 12 }
    ]
  },
  {
    id: 'rt_pull_ppl',
    name: 'PPL 拉日（背 + 后束反飞/面拉/Y举 + 二头）',
    tag: '拉力日',
    desc: '垂直下拉 + 胸支撑划船 + 蝴蝶机反飞 + 绳索面拉 + 上斜Y举 + 上斜哑铃弯举',
    items: [
      { exId: 'ex_bk_lat_close', sets: 4, weight: 45, reps: 10 },
      { exId: 'ex_bk_chest_row', sets: 4, weight: 45, reps: 12 },
      { exId: 'ex_sh_rev_fly', sets: 3, weight: 25, reps: 15 },
      { exId: 'ex_sh_face_pull', sets: 3, weight: 20, reps: 15 },
      { exId: 'ex_sh_inc_y_raise', sets: 2, weight: 4, reps: 15 },
      { exId: 'ex_arm_inc_curl', sets: 3, weight: 10, reps: 12 }
    ]
  }
];
