// 59 款健身动作库：含主/协同肌群、本地 RepDB 精绘双帧图、CC0 720p循环视频、OpenGym3D 动捕及 FreeExerciseDB 实拍图

export const PART_LABELS = {
  "chest": "胸部",
  "shoulder": "肩部",
  "back": "背部",
  "legs": "腿部",
  "arms_core": "手臂/核心"
};

export const BUILTIN_EXERCISES = [
  {
    "id": "ex_bp_flat",
    "name": "平板杠铃卧推（常规握距）",
    "part": "chest",
    "defaultW": 50,
    "defaultR": 8,
    "equipment": "杠铃",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "delts_front",
      "triceps"
    ],
    "freeDbId": "Barbell_Bench_Press_-_Medium_Grip",
    "cues": [
      "肩胛骨后缩下沉踩实地面，腰部保持自然生理拱桥",
      "杠铃斜向下方落至下胸线附近，肘部呈约45°~60°夹角不外展耸肩",
      "呼气垂直向上推起至肩关节正上方，保留微屈不锁死过伸"
    ],
    "repdbFrames": {
      "start": "bench-press-start.webp",
      "peak": "bench-press-peak.webp"
    }
  },
  {
    "id": "ex_bp_close",
    "name": "窄距杠铃卧推（往里握·偏三头）",
    "part": "chest",
    "defaultW": 45,
    "defaultR": 8,
    "equipment": "杠铃",
    "primaryMuscles": [
      "triceps",
      "chest"
    ],
    "secondaryMuscles": [
      "delts_front"
    ],
    "freeDbId": "Close-Grip_Barbell_Bench_Press",
    "cues": [
      "握距比常规卧推左右各往里收3~5cm（约与肩同宽），手腕保持中立不折腕",
      "大臂紧贴躯干两侧下放，重点感受肱三头肌与内胸拉伸",
      "发力推起至顶端时主动挤压锁死三头肌"
    ],
    "repdbFrames": {
      "start": "close-grip-bench-press-start.webp",
      "peak": "close-grip-bench-press-peak.webp"
    },
    "videoSlug": "close-grip-bench-press"
  },
  {
    "id": "ex_bp_inc",
    "name": "上斜杠铃卧推",
    "part": "chest",
    "defaultW": 45,
    "defaultR": 8,
    "equipment": "杠铃",
    "primaryMuscles": [
      "chest",
      "delts_front"
    ],
    "secondaryMuscles": [
      "triceps"
    ],
    "freeDbId": "Barbell_Incline_Bench_Press_-_Medium_Grip",
    "cues": [
      "靠背调至30°~45°（角度过高会偏重前束），肩胛骨压实凳面",
      "杠铃垂直落向锁骨下方约2指处上胸肌群",
      "推起时保持胸部挺起，避免三角肌前束代偿耸肩"
    ],
    "repdbFrames": {
      "start": "incline-bench-press-start.webp",
      "peak": "incline-bench-press-peak.webp"
    },
    "videoSlug": "incline-bench-press"
  },
  {
    "id": "ex_db_flat",
    "name": "平板哑铃卧推",
    "part": "chest",
    "defaultW": 20,
    "defaultR": 10,
    "equipment": "哑铃",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "delts_front",
      "triceps"
    ],
    "freeDbId": "Dumbbell_Bench_Press",
    "cues": [
      "双脚稳踩地面，哑铃拳眼微微内旋呈约45°落向胸两侧",
      "底端感受胸大肌充分拉伸，小臂垂直地面不内扣",
      "向上呈轻微弧线向内推拢，顶峰不碰撞哑铃"
    ],
    "repdbFrames": {
      "start": "db-bench-press-start.webp",
      "peak": "db-bench-press-peak.webp"
    },
    "videoSlug": "dumbbell-bench-press"
  },
  {
    "id": "ex_db_inc",
    "name": "上斜哑铃卧推（30°）",
    "part": "chest",
    "defaultW": 17.5,
    "defaultR": 10,
    "equipment": "哑铃",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "delts_front",
      "triceps"
    ],
    "freeDbId": "Incline_Dumbbell_Press",
    "cues": [
      "调至30°黄金上胸倾角，先用大腿协助踢起哑铃就位",
      "肘部微朝身体内侧收，下放至哑铃接近上胸外缘",
      "呼气沿略微内收的轨迹向上推起，顶峰挤压锁骨下方"
    ],
    "repdbFrames": {
      "start": "incline-db-press-start.webp",
      "peak": "incline-db-press-peak.webp"
    }
  },
  {
    "id": "ex_mach_chest",
    "name": "坐姿器械推胸",
    "part": "chest",
    "defaultW": 40,
    "defaultR": 12,
    "equipment": "固定器械",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "delts_front",
      "triceps"
    ],
    "freeDbId": "Machine_Bench_Press",
    "cues": [
      "调整座椅高度使握把正对中下胸线，背部紧贴靠垫",
      "推起前先沉肩夹背，全程只动肩肘关节不探头借力",
      "控制回放速度2秒，保持肌肉持续张力不卸力"
    ],
    "repdbFrames": {
      "start": "chest-press-machine-start.webp",
      "peak": "chest-press-machine-peak.webp"
    }
  },
  {
    "id": "ex_smith_inc",
    "name": "史密斯上斜卧推",
    "part": "chest",
    "defaultW": 40,
    "defaultR": 10,
    "equipment": "史密斯机",
    "primaryMuscles": [
      "chest",
      "delts_front"
    ],
    "secondaryMuscles": [
      "triceps"
    ],
    "freeDbId": "Smith_Machine_Incline_Bench_Press",
    "cues": [
      "将30°斜凳对准史密斯轨道，保证杠铃杆下落正对上胸",
      "轨道固定适合做大重量递减组或力竭冲刺",
      "推至顶端保留肘微曲，防止关节承受垂直冲击"
    ],
    "repdbFrames": {
      "start": "smith-machine-incline-bench-press-start.webp",
      "peak": "smith-machine-incline-bench-press-peak.webp"
    }
  },
  {
    "id": "ex_pec_deck",
    "name": "蝴蝶机夹胸",
    "part": "chest",
    "defaultW": 35,
    "defaultR": 12,
    "equipment": "固定器械",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "delts_front"
    ],
    "freeDbId": "Butterfly",
    "cues": [
      "座椅调至把手与胸中部齐平，手肘微屈固定角度不变",
      "想象去抱一棵大树，用大臂内收夹紧中缝而非用手推",
      "展开时控制肩胛骨微贴靠背，避免过度后拉伤及肩前囊"
    ],
    "repdbFrames": {
      "start": "pec-deck-start.webp",
      "peak": "pec-deck-peak.webp"
    }
  },
  {
    "id": "ex_cable_fly",
    "name": "龙门架绳索夹胸",
    "part": "chest",
    "defaultW": 15,
    "defaultR": 12,
    "equipment": "绳索",
    "primaryMuscles": [
      "chest"
    ],
    "secondaryMuscles": [
      "delts_front"
    ],
    "freeDbId": "Cable_Crossover",
    "cues": [
      "前后分腿站稳、躯干微前倾15°保持核心锁紧",
      "肘角固定约15°微屈，沿弧线向腹前下方交叉聚拢",
      "顶峰停顿1秒挤出中缝泵感，慢放感受胸外沿拉伸"
    ],
    "repdbFrames": {
      "start": "cable-fly-start.webp",
      "peak": "cable-fly-peak.webp"
    }
  },
  {
    "id": "ex_dips_chest",
    "name": "双杠臂屈伸（含胸倾角）",
    "part": "chest",
    "defaultW": 0,
    "defaultR": 10,
    "equipment": "自重/负重",
    "primaryMuscles": [
      "chest",
      "triceps"
    ],
    "secondaryMuscles": [
      "delts_front"
    ],
    "freeDbId": "Dips_-_Chest_Version",
    "cues": [
      "身体前倾约20°~30°、微含胸、双腿向后屈膝交叉",
      "控制下放至大臂平行或略低于地面（肩部无痛范围）",
      "推起时集中下胸发力，避免耸肩借力"
    ],
    "repdbFrames": {
      "start": "dips-start.webp",
      "peak": "dips-peak.webp"
    },
    "videoSlug": "chest-dip"
  },
  {
    "id": "ex_sh_db_press",
    "name": "坐姿哑铃推举",
    "part": "shoulder",
    "defaultW": 15,
    "defaultR": 10,
    "equipment": "哑铃",
    "primaryMuscles": [
      "delts_front",
      "delts_side"
    ],
    "secondaryMuscles": [
      "triceps",
      "traps"
    ],
    "freeDbId": "Dumbbell_Shoulder_Press",
    "cues": [
      "靠背调至约80°（略微倾斜更护肩），核心收紧腰背贴稳",
      "手肘微朝前内收呈肩胛面约30°，不要完全摊平呈一条直线",
      "下放至哑铃齐耳垂高度，垂直向上推举并保留微屈"
    ],
    "repdbFrames": {
      "start": "dumbbell-shoulder-press-start.webp",
      "peak": "dumbbell-shoulder-press-peak.webp"
    }
  },
  {
    "id": "ex_sh_bb_press",
    "name": "站姿杠铃推举（实力推）",
    "part": "shoulder",
    "defaultW": 35,
    "defaultR": 8,
    "equipment": "杠铃",
    "primaryMuscles": [
      "delts_front"
    ],
    "secondaryMuscles": [
      "delts_side",
      "triceps",
      "abs"
    ],
    "freeDbId": "Standing_Military_Press",
    "cues": [
      "握距略宽于肩，小臂垂直地面，臀腿与核心全程绷紧防反弓腰",
      "推起经过面部后头微前探，使杠铃锁定在耳侧重心正上方",
      "下放控速落回上胸锁骨前侧"
    ],
    "repdbFrames": {
      "start": "ohp-start.webp",
      "peak": "ohp-peak.webp"
    },
    "videoSlug": "military-press"
  },
  {
    "id": "ex_sh_mach_press",
    "name": "坐姿器械肩推",
    "part": "shoulder",
    "defaultW": 30,
    "defaultR": 10,
    "equipment": "固定器械",
    "primaryMuscles": [
      "delts_front",
      "delts_side"
    ],
    "secondaryMuscles": [
      "triceps"
    ],
    "freeDbId": "Machine_Shoulder_Military_Press",
    "cues": [
      "手柄起始位置对齐耳朵高度，沉肩后靠稳靠背",
      "顺着固定轨道向上发力推起，避免斜方肌上提代偿",
      "适合在肩部训练末段冲刺高次数泵感"
    ],
    "repdbFrames": {
      "start": "machine-shoulder-press-start.webp",
      "peak": "machine-shoulder-press-peak.webp"
    }
  },
  {
    "id": "ex_sh_smith_press",
    "name": "史密斯坐姿肩推",
    "part": "shoulder",
    "defaultW": 35,
    "defaultR": 10,
    "equipment": "史密斯机",
    "primaryMuscles": [
      "delts_front",
      "delts_side"
    ],
    "secondaryMuscles": [
      "triceps"
    ],
    "freeDbId": "Smith_Machine_Overhead_Shoulder_Press",
    "cues": [
      "将高靠背凳置于横杆略前方，下落刚好贴近鼻尖/下巴前侧",
      "保持小臂全程与地面垂直，手腕中立承重",
      "稳步上推，不借用腰部挺伸晃动"
    ],
    "repdbFrames": {
      "start": "smith-machine-shoulder-press-start.webp",
      "peak": "smith-machine-shoulder-press-peak.webp"
    }
  },
  {
    "id": "ex_sh_lat_raise",
    "name": "哑铃侧平举",
    "part": "shoulder",
    "defaultW": 10,
    "defaultR": 15,
    "equipment": "哑铃",
    "primaryMuscles": [
      "delts_side"
    ],
    "secondaryMuscles": [
      "traps"
    ],
    "freeDbId": "Side_Lateral_Raise",
    "cues": [
      "身体微前倾10°、双臂在身体斜前方约20°（肩胛面）发力外展",
      "沉肩启动，想象手肘向左右墙壁最远处甩出而非向上耸肩",
      "抬至大臂略低于或平齐肩膀即停顿下放，切忌大重量借力"
    ],
    "repdbFrames": {
      "start": "lateral-raise-start.webp",
      "peak": "lateral-raise-peak.webp"
    },
    "videoSlug": "dumbbell-lateral-raise"
  },
  {
    "id": "ex_sh_cable_lat",
    "name": "绳索单臂侧平举",
    "part": "shoulder",
    "defaultW": 7.5,
    "defaultR": 15,
    "equipment": "绳索",
    "primaryMuscles": [
      "delts_side"
    ],
    "secondaryMuscles": [
      "traps"
    ],
    "freeDbId": "Cable_Seated_Lateral_Raise",
    "cues": [
      "滑轮调至腕部高度，异侧手扶稳龙门架立柱微倾身体",
      "拉绳绕过身前或身后均可，全程在底部仍能保持中束张力",
      "用肘部带动匀速外展至肩平，控制2秒慢落"
    ],
    "repdbFrames": {
      "start": "cable-lateral-raise-start.webp",
      "peak": "cable-lateral-raise-peak.webp"
    }
  },
  {
    "id": "ex_sh_mach_lat",
    "name": "坐姿器械侧平举",
    "part": "shoulder",
    "defaultW": 20,
    "defaultR": 15,
    "equipment": "固定器械",
    "primaryMuscles": [
      "delts_side"
    ],
    "secondaryMuscles": [
      "traps"
    ],
    "freeDbId": "Side_Lateral_Raise",
    "cues": [
      "调节座椅使肩关节旋转轴与器械圆盘中心对齐",
      "上臂贴紧软垫，纯粹用三角肌中束向外推开阻力垫",
      "顶端保持1秒顶峰收缩，手掌放松不死抓把手"
    ],
    "repdbFrames": {
      "start": "plate-loaded-lateral-raise-start.webp",
      "peak": "plate-loaded-lateral-raise-peak.webp"
    }
  },
  {
    "id": "ex_sh_rev_fly",
    "name": "蝴蝶机反向飞鸟（后束）",
    "part": "shoulder",
    "defaultW": 25,
    "defaultR": 15,
    "equipment": "固定器械",
    "primaryMuscles": [
      "delts_rear"
    ],
    "secondaryMuscles": [
      "traps"
    ],
    "freeDbId": "Reverse_Machine_Flyes",
    "cues": [
      "胸口紧贴靠垫，手臂微屈对握或正握把手与肩同高",
      "发力时先保持肩胛骨适度稳定，不要猛夹背让斜方肌抢走张力",
      "向后外侧画弧展开至大臂与躯干齐平即可"
    ],
    "repdbFrames": {
      "start": "machine-reverse-fly-start.webp",
      "peak": "machine-reverse-fly-peak.webp"
    }
  },
  {
    "id": "ex_sh_bent_fly",
    "name": "哑铃俯身飞鸟（后束）",
    "part": "shoulder",
    "defaultW": 7.5,
    "defaultR": 15,
    "equipment": "哑铃",
    "primaryMuscles": [
      "delts_rear"
    ],
    "secondaryMuscles": [
      "traps",
      "lower_back"
    ],
    "freeDbId": "Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench",
    "cues": [
      "屈髋俯身至躯干接近平行地面，背部保持挺直不弓腰",
      "哑铃在体下微垂，大臂略微外旋朝斜后上方打开",
      "动作末段不强行夹紧肩胛骨，集中灼烧感于三角肌后束"
    ],
    "repdbFrames": {
      "start": "rear-delt-fly-start.webp",
      "peak": "rear-delt-fly-peak.webp"
    },
    "videoSlug": "bent-over-low-pulley-rear-delt-fly"
  },
  {
    "id": "ex_sh_face_pull",
    "name": "绳索面拉（Face Pull）",
    "part": "shoulder",
    "defaultW": 20,
    "defaultR": 15,
    "equipment": "绳索",
    "primaryMuscles": [
      "delts_rear",
      "traps"
    ],
    "secondaryMuscles": [
      "biceps"
    ],
    "freeDbId": "Face_Pull",
    "cues": [
      "绳索调至略高于额头高度，双手正握或对握绳头末端",
      "向额头/眉心方向拉动同时外旋前臂，形成“双二头展示”姿势",
      "每次练胸/卧推日后做3组面拉可有效保护肩袖关节"
    ],
    "repdbFrames": {
      "start": "face-pull-start.webp",
      "peak": "face-pull-peak.webp"
    }
  },
  {
    "id": "ex_sh_front_raise",
    "name": "杠铃 / 哑铃前平举",
    "part": "shoulder",
    "defaultW": 10,
    "defaultR": 12,
    "equipment": "哑铃/杠铃",
    "primaryMuscles": [
      "delts_front"
    ],
    "secondaryMuscles": [
      "chest",
      "traps"
    ],
    "opengym3dId": "front_raise",
    "freeDbId": "Front_Dumbbell_Raise",
    "cues": [
      "站姿核心微绷，防止身体前后摆动惯性甩起",
      "手肘微屈锁定，向前举起至视线平齐高度",
      "卧推量较大时前束通常足够刺激，前平举可轻量补充"
    ],
    "repdbFrames": {
      "start": "dumbbell-front-raise-start.webp",
      "peak": "dumbbell-front-raise-peak.webp"
    }
  },
  {
    "id": "ex_bk_lat_wide",
    "name": "宽握高位下拉",
    "part": "back",
    "defaultW": 45,
    "defaultR": 10,
    "equipment": "绳索器械",
    "primaryMuscles": [
      "lats"
    ],
    "secondaryMuscles": [
      "biceps",
      "traps",
      "delts_rear"
    ],
    "freeDbId": "Wide-Grip_Lat_Pulldown",
    "cues": [
      "大腿顶稳海绵垫，握距略宽于肩，启动前先做“沉肩”动作",
      "躯干微后倾约10°~15°，用肘部垂直向下引导横杆拉向上胸锁骨",
      "还原时允许背阔肌充分向上拉伸展开，不借腰部后仰猛拉"
    ],
    "repdbFrames": {
      "start": "lat-pulldown-start.webp",
      "peak": "lat-pulldown-peak.webp"
    },
    "videoSlug": "lat-pull-down"
  },
  {
    "id": "ex_bk_lat_close",
    "name": "对握 / 窄握高位下拉",
    "part": "back",
    "defaultW": 50,
    "defaultR": 10,
    "equipment": "绳索器械",
    "primaryMuscles": [
      "lats"
    ],
    "secondaryMuscles": [
      "biceps",
      "traps"
    ],
    "freeDbId": "Close-Grip_Front_Lat_Pulldown",
    "cues": [
      "使用V形窄握把或对握杆，肘部贴紧身体前侧向下拉动",
      "拉至下巴或上胸处停顿1秒，挤压背阔肌下沿",
      "适合增加下背阔肌厚度与提升垂直拉力表现"
    ],
    "repdbFrames": {
      "start": "close-grip-lat-pulldown-start.webp",
      "peak": "close-grip-lat-pulldown-peak.webp"
    }
  },
  {
    "id": "ex_bk_pullup",
    "name": "引体向上（自重/负重）",
    "part": "back",
    "defaultW": 0,
    "defaultR": 8,
    "equipment": "单杠",
    "primaryMuscles": [
      "lats"
    ],
    "secondaryMuscles": [
      "biceps",
      "traps",
      "forearms",
      "abs"
    ],
    "freeDbId": "Pullups",
    "cues": [
      "吊杠起始先下沉肩胛骨激活中下斜方肌，身体稳定不荡秋千",
      "想象把单杠掰弯并把胸口向上贴近横杠",
      "下放至手臂接近伸直时保持肩膀张力不要完全挂死"
    ],
    "repdbFrames": {
      "start": "pull-up-start.webp",
      "peak": "pull-up-peak.webp"
    },
    "videoSlug": "wide-grip-pull-up"
  },
  {
    "id": "ex_bk_bb_row",
    "name": "杠铃俯身划船",
    "part": "back",
    "defaultW": 50,
    "defaultR": 8,
    "equipment": "杠铃",
    "primaryMuscles": [
      "lats",
      "traps"
    ],
    "secondaryMuscles": [
      "lower_back",
      "delts_rear",
      "biceps"
    ],
    "freeDbId": "Bent_Over_Barbell_Row",
    "cues": [
      "屈髋俯身约45°，保持腰背平直与腹压稳固",
      "沿大腿前侧将杠铃向肚脐/下腹方向划拉，顶峰夹紧肩胛骨",
      "避免频繁抬头或用腰部大幅度借力掀动"
    ],
    "repdbFrames": {
      "start": "barbell-row-start.webp",
      "peak": "barbell-row-peak.webp"
    },
    "videoSlug": "bent-over-row"
  },
  {
    "id": "ex_bk_db_row",
    "name": "单臂哑铃划船",
    "part": "back",
    "defaultW": 22.5,
    "defaultR": 10,
    "equipment": "哑铃",
    "primaryMuscles": [
      "lats"
    ],
    "secondaryMuscles": [
      "traps",
      "biceps",
      "delts_rear"
    ],
    "freeDbId": "One-Arm_Dumbbell_Row",
    "cues": [
      "单手扶稳凳面支撑脊柱，骨盆保持中立不向一侧过度扭转",
      "想象用小臂当钩子，沿弧线把哑铃往裤兜/臀部侧面拉回",
      "底端充分下探拉长单侧背阔肌，注意别耸肩"
    ],
    "repdbFrames": {
      "start": "single-arm-chest-supported-dumbbell-row-start.webp",
      "peak": "single-arm-chest-supported-dumbbell-row-peak.webp"
    }
  },
  {
    "id": "ex_bk_cable_row",
    "name": "坐姿绳索划船",
    "part": "back",
    "defaultW": 45,
    "defaultR": 10,
    "equipment": "绳索器械",
    "primaryMuscles": [
      "lats",
      "traps"
    ],
    "secondaryMuscles": [
      "delts_rear",
      "biceps",
      "lower_back"
    ],
    "freeDbId": "Seated_Cable_Rows",
    "cues": [
      "双脚踏稳踏板、膝盖微屈，全程挺胸锁紧下背不圆腰",
      "手柄平直拉向肚脐处，同时让肩胛骨向脊柱中心挤压",
      "回放时肩胛骨适度前伸拉满中背肌群"
    ],
    "repdbFrames": {
      "start": "seated-cable-row-start.webp",
      "peak": "seated-cable-row-peak.webp"
    },
    "videoSlug": "seated-cable-row"
  },
  {
    "id": "ex_bk_chest_row",
    "name": "胸支撑器械划船（固定/T杆）",
    "part": "back",
    "defaultW": 40,
    "defaultR": 10,
    "equipment": "固定器械",
    "primaryMuscles": [
      "traps",
      "lats"
    ],
    "secondaryMuscles": [
      "delts_rear",
      "biceps"
    ],
    "freeDbId": "T-Bar_Row_with_Handle",
    "cues": [
      "胸口牢牢贴紧胸垫以消除下背疲劳，专注纯上背发力",
      "对握偏重背阔外沿，宽正握偏重上背菱形肌与后束",
      "每组末尾可做半程脉冲强化顶峰挤压"
    ],
    "repdbFrames": {
      "start": "t-bar-row-start.webp",
      "peak": "t-bar-row-peak.webp"
    },
    "videoSlug": "machine-t-bar-row"
  },
  {
    "id": "ex_bk_straight_arm",
    "name": "直臂绳索下压",
    "part": "back",
    "defaultW": 20,
    "defaultR": 12,
    "equipment": "绳索",
    "primaryMuscles": [
      "lats"
    ],
    "secondaryMuscles": [
      "triceps",
      "abs"
    ],
    "freeDbId": "Straight-Arm_Pulldown",
    "cues": [
      "站立微屈髋俯身25°，手臂微屈锁定肘角全程不变",
      "用背阔肌孤立发力将直杆沿大圆弧按向大腿根部",
      "上放至手臂与躯干呈直线即可，切勿用三头肌弯伸代偿"
    ],
    "repdbFrames": {
      "start": "straight-arm-pulldown-start.webp",
      "peak": "straight-arm-pulldown-peak.webp"
    },
    "videoSlug": "straight-arm-lat-pull-down"
  },
  {
    "id": "ex_bk_rack_pull",
    "name": "架上硬拉（上半程背部强化）",
    "part": "back",
    "defaultW": 80,
    "defaultR": 6,
    "equipment": "杠铃",
    "primaryMuscles": [
      "traps",
      "lower_back"
    ],
    "secondaryMuscles": [
      "glutes",
      "forearms",
      "lats"
    ],
    "freeDbId": "Rack_Pulls",
    "cues": [
      "将安全销设在膝盖上下位置，握杆后沉肩挺胸收紧背阔肌",
      "蹬腿夹臀顺势站直锁定，避免顶部过度后仰挤压腰椎",
      "推荐使用助力带解放握力，专注打厚整条竖脊与斜方肌"
    ],
    "repdbFrames": {
      "start": "rack-pull-start.webp",
      "peak": "rack-pull-peak.webp"
    }
  },
  {
    "id": "ex_bk_shrug",
    "name": "哑铃 / 杠铃耸肩（斜方肌）",
    "part": "back",
    "defaultW": 25,
    "defaultR": 12,
    "equipment": "哑铃/杠铃",
    "primaryMuscles": [
      "traps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "freeDbId": "Dumbbell_Shrug",
    "cues": [
      "双手垂于体侧或大腿前，切勿转圈绕肩以免损伤肩峰",
      "垂直向上发力将双肩耸向耳垂，顶端停顿1.5秒挤压斜方肌上束",
      "慢速下放至充分拉伸，保持核心稳定不晃动"
    ],
    "repdbFrames": {
      "start": "chest-supported-dumbbell-shrug-start.webp",
      "peak": "chest-supported-dumbbell-shrug-peak.webp"
    },
    "videoSlug": "dumbbell-shrug"
  },
  {
    "id": "ex_bk_hyperext",
    "name": "山羊挺身（下背竖脊肌）",
    "part": "back",
    "defaultW": 10,
    "defaultR": 15,
    "equipment": "罗马椅",
    "primaryMuscles": [
      "lower_back",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings"
    ],
    "freeDbId": "Hyperextensions_Back_Extensions",
    "cues": [
      "软垫调整在髋部折痕下方，确保骨盆可以自由前屈",
      "下放时保持脊柱中立，起至身体呈一条直线即止不要反弓过伸",
      "想更偏下背可微微含胸控制节段起身，抱片可渐进负重"
    ],
    "repdbFrames": {
      "start": "back-extension-start.webp",
      "peak": "back-extension-peak.webp"
    },
    "videoSlug": "hyperextension"
  },
  {
    "id": "ex_lg_squat",
    "name": "杠铃深蹲",
    "part": "legs",
    "defaultW": 70,
    "defaultR": 6,
    "equipment": "杠铃",
    "primaryMuscles": [
      "quads",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings",
      "lower_back",
      "abs"
    ],
    "opengym3dId": "back_squat",
    "freeDbId": "Barbell_Full_Squat",
    "cues": [
      "吸气鼓腹屏息建立核心腹压，双脚与肩同宽或略宽、脚尖微外展",
      "屈髋屈膝同步下蹲至大腿平行或略低于地面，膝盖朝向脚尖方向",
      "脚掌全脚掌抓地发力蹬起，全程维持杠铃落点在足中正上方"
    ],
    "repdbFrames": {
      "start": "barbell-box-squat-start.webp",
      "peak": "barbell-box-squat-peak.webp"
    },
    "videoSlug": "barbell-back-squat"
  },
  {
    "id": "ex_lg_hack",
    "name": "哈克深蹲（Hack Squat）",
    "part": "legs",
    "defaultW": 60,
    "defaultR": 10,
    "equipment": "固定器械",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [
      "glutes",
      "calves"
    ],
    "freeDbId": "Hack_Squat",
    "cues": [
      "后背与臀部全程紧贴靠垫不离开（防屁股眨眼伤腰）",
      "双脚放踏板偏下侧更偏股四头外侧扫把头，控制慢下快起",
      "起身顶端保留膝关节微屈，持续维持大腿前侧张力"
    ],
    "repdbFrames": {
      "start": "hack-squat-start.webp",
      "peak": "hack-squat-peak.webp"
    },
    "videoSlug": "machine-hack-squat"
  },
  {
    "id": "ex_lg_press",
    "name": "倒蹬机（Leg Press）",
    "part": "legs",
    "defaultW": 100,
    "defaultR": 10,
    "equipment": "固定器械",
    "primaryMuscles": [
      "quads",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings",
      "calves"
    ],
    "freeDbId": "Leg_Press",
    "cues": [
      "下背和骶骨牢牢压在座椅垫上，下放深度以屁股不翘离垫面为准",
      "切忌蹬直锁死膝关节，顶端留5°缓冲余量",
      "双脚全脚掌用力推蹬踏板，双手抓紧侧边扶手固定骨盆"
    ],
    "repdbFrames": {
      "start": "leg-press-start.webp",
      "peak": "leg-press-peak.webp"
    },
    "videoSlug": "leg-press"
  },
  {
    "id": "ex_lg_rdl",
    "name": "罗马尼亚硬拉（RDL）",
    "part": "legs",
    "defaultW": 60,
    "defaultR": 8,
    "equipment": "杠铃",
    "primaryMuscles": [
      "hamstrings",
      "glutes"
    ],
    "secondaryMuscles": [
      "lower_back",
      "forearms"
    ],
    "freeDbId": "Romanian_Deadlift",
    "cues": [
      "膝盖微屈固定角度（约15°），专注髋关节铰链式向后顶出臀部",
      "杠铃紧贴大腿前侧滑动下放至小腿上段，感受大腿后侧强力牵拉",
      "臀部向前顶出带回直立，切勿过度蹲膝变成常规硬拉"
    ],
    "repdbFrames": {
      "start": "romanian-deadlift-start.webp",
      "peak": "romanian-deadlift-peak.webp"
    },
    "videoSlug": "stiff-leg-deadlift"
  },
  {
    "id": "ex_lg_deadlift",
    "name": "传统杠铃硬拉",
    "part": "legs",
    "defaultW": 80,
    "defaultR": 5,
    "equipment": "杠铃",
    "primaryMuscles": [
      "lower_back",
      "glutes",
      "hamstrings"
    ],
    "secondaryMuscles": [
      "quads",
      "traps",
      "forearms"
    ],
    "freeDbId": "Barbell_Deadlift",
    "cues": [
      "杠铃贴近胫骨正中上方，拉前先预拉杠铃听“咔哒”声绷紧背阔肌",
      "蹬腿与伸髋协调发力，贴身竖直拉起杠铃",
      "锁定站直后有控制地顺势下放，切勿圆背硬拽"
    ],
    "repdbFrames": {
      "start": "deadlift-start.webp",
      "peak": "deadlift-peak.webp"
    }
  },
  {
    "id": "ex_lg_ext",
    "name": "坐姿腿屈伸（股四头）",
    "part": "legs",
    "defaultW": 40,
    "defaultR": 12,
    "equipment": "固定器械",
    "primaryMuscles": [
      "quads"
    ],
    "secondaryMuscles": [],
    "freeDbId": "Leg_Extensions",
    "cues": [
      "膝关节旋转中心对准器械轴心，海绵滚筒垫在脚踝上方",
      "向上踢至双腿完全伸直并停顿1秒挤出股四头水滴头线条",
      "缓慢下放3秒抵抗重力，背部贴稳不抬屁股借力"
    ],
    "repdbFrames": {
      "start": "leg-extension-start.webp",
      "peak": "leg-extension-peak.webp"
    }
  },
  {
    "id": "ex_lg_curl_lying",
    "name": "俯卧腿弯举（腘绳肌）",
    "part": "legs",
    "defaultW": 30,
    "defaultR": 12,
    "equipment": "固定器械",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "freeDbId": "Lying_Leg_Curls",
    "cues": [
      "膝盖略突出凳边缘并对齐轴心，骨盆始终主动向下压实凳面",
      "发力勾腿向臀部靠近，切忌臀部向上拱起代偿腰部",
      "控制2秒下放至快伸直时停住继续下一程"
    ],
    "repdbFrames": {
      "start": "leg-curl-start.webp",
      "peak": "leg-curl-peak.webp"
    }
  },
  {
    "id": "ex_lg_curl_seated",
    "name": "坐姿腿弯举",
    "part": "legs",
    "defaultW": 35,
    "defaultR": 12,
    "equipment": "固定器械",
    "primaryMuscles": [
      "hamstrings"
    ],
    "secondaryMuscles": [
      "calves"
    ],
    "freeDbId": "Seated_Leg_Curl",
    "cues": [
      "压紧大腿固定垫防止起身借力，上身可微微前倾增强腘绳肌拉长感",
      "全力向下向后勾拉滚筒至极限位置并保持1秒顶峰收缩",
      "还原至双腿近直时仍保留控制感"
    ],
    "repdbFrames": {
      "start": "seated-leg-curl-start.webp",
      "peak": "seated-leg-curl-peak.webp"
    },
    "videoSlug": "seated-leg-curl"
  },
  {
    "id": "ex_lg_bulgarian",
    "name": "保加利亚分腿蹲",
    "part": "legs",
    "defaultW": 15,
    "defaultR": 10,
    "equipment": "哑铃",
    "primaryMuscles": [
      "quads",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings",
      "abs"
    ],
    "opengym3dId": "lunge_video",
    "freeDbId": "Single-Leg_Squat",
    "cues": [
      "后脚脚背轻搭在平凳上（约10%承重），前脚踩实地面支撑90%重量",
      "躯干微前倾（更偏臀）或直立（更偏股四头），垂直向下蹲至后膝近地",
      "前脚脚掌全掌发力蹬起，有效纠正左右腿力量不平衡"
    ],
    "repdbFrames": {
      "start": "bulgarian-split-squat-start.webp",
      "peak": "bulgarian-split-squat-peak.webp"
    }
  },
  {
    "id": "ex_lg_hip_thrust",
    "name": "器械 / 杠铃臀推",
    "part": "legs",
    "defaultW": 60,
    "defaultR": 10,
    "equipment": "杠铃/器械",
    "primaryMuscles": [
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings",
      "quads"
    ],
    "freeDbId": "Barbell_Hip_Thrust",
    "cues": [
      "肩胛骨下沿卡在平凳边缘，下巴微收看向正前方防腰椎过伸",
      "顶端小腿垂直地面，骨盆略微后倾夹紧臀大肌停顿1~2秒",
      "使用厚海绵垫保护髋骨，由臀部发力而非下背反弓顶起"
    ],
    "repdbFrames": {
      "start": "hip-thrust-start.webp",
      "peak": "hip-thrust-peak.webp"
    },
    "videoSlug": "barbell-hip-thrust"
  },
  {
    "id": "ex_lg_calf_stand",
    "name": "站姿提踵（小腿）",
    "part": "legs",
    "defaultW": 40,
    "defaultR": 15,
    "equipment": "器械/史密斯",
    "primaryMuscles": [
      "calves"
    ],
    "secondaryMuscles": [],
    "freeDbId": "Standing_Calf_Raises",
    "cues": [
      "前脚掌1/3踩在踏板边缘，膝关节微屈解锁状态保持稳定",
      "底端脚跟充分下沉停顿1~2秒消除跟腱弹性反射",
      "用力踮起至最高点挤压腓肠肌1秒，切忌快速弹跳"
    ],
    "repdbFrames": {
      "start": "standing-calf-raise-start.webp",
      "peak": "standing-calf-raise-peak.webp"
    },
    "videoSlug": "standing-machine-calf-raise"
  },
  {
    "id": "ex_lg_calf_seat",
    "name": "坐姿提踵",
    "part": "legs",
    "defaultW": 30,
    "defaultR": 15,
    "equipment": "固定器械",
    "primaryMuscles": [
      "calves"
    ],
    "secondaryMuscles": [],
    "freeDbId": "Seated_Calf_Raise",
    "cues": [
      "屈膝坐姿重点刺激深层比目鱼肌，让小腿侧面更饱满",
      "全程全幅度慢下慢起，底端拉满后再发力顶起",
      "高次数（15~20次）每组配合最后短程烧灼效果最佳"
    ],
    "repdbFrames": {
      "start": "seated-calf-raise-start.webp",
      "peak": "seated-calf-raise-peak.webp"
    },
    "videoSlug": "seated-calf-raise"
  },
  {
    "id": "ex_arm_bb_curl",
    "name": "站姿杠铃弯举（曲杆/直杆）",
    "part": "arms_core",
    "defaultW": 25,
    "defaultR": 10,
    "equipment": "杠铃/EZ曲杆",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "opengym3dId": "bicep_curl",
    "freeDbId": "Barbell_Curl",
    "cues": [
      "大臂夹紧躯干两侧，手肘作为支点全程固定不前后甩动",
      "下放接近伸直但不松肩，呼气弯举至前臂紧贴二头峰",
      "使用W曲杆可减轻手腕外旋压力"
    ],
    "repdbFrames": {
      "start": "barbell-curl-start.webp",
      "peak": "barbell-curl-peak.webp"
    },
    "videoSlug": "standing-barbell-curl"
  },
  {
    "id": "ex_arm_db_curl",
    "name": "哑铃交替弯举",
    "part": "arms_core",
    "defaultW": 12.5,
    "defaultR": 10,
    "equipment": "哑铃",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "opengym3dId": "bicep_curl",
    "freeDbId": "Dumbbell_Alternate_Bicep_Curl",
    "cues": [
      "上举过程中主动外旋前臂（小拇指朝内上方拧转）充分收缩二头长短头",
      "肘关节始终保持在身体侧面不前移过高借用前束",
      "一侧下放控制好再启动另一侧"
    ],
    "repdbFrames": {
      "start": "bicep-curl-start.webp",
      "peak": "bicep-curl-peak.webp"
    }
  },
  {
    "id": "ex_arm_inc_curl",
    "name": "上斜凳哑铃弯举",
    "part": "arms_core",
    "defaultW": 10,
    "defaultR": 12,
    "equipment": "哑铃",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "freeDbId": "Incline_Dumbbell_Curl",
    "cues": [
      "靠背调至45°~60°，后背头贴稳让大臂自然垂向体后拉伸二头长头",
      "大臂保持垂直地面不动，只靠屈肘将哑铃向上弯举",
      "拉伸位负荷极大，重量应比站姿略轻以保证标准行程"
    ],
    "repdbFrames": {
      "start": "incline-db-curl-start.webp",
      "peak": "incline-db-curl-peak.webp"
    },
    "videoSlug": "incline-dumbbell-curl"
  },
  {
    "id": "ex_arm_preacher",
    "name": "牧师凳器械/杠铃弯举",
    "part": "arms_core",
    "defaultW": 20,
    "defaultR": 12,
    "equipment": "固定器械/曲杆",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "freeDbId": "Preacher_Curl",
    "cues": [
      "腋窝紧抵托板顶端，大臂后侧全程压实防止晃腰借力",
      "下放到接近伸直即可（避免最底部过度反张拉伤肌腱）",
      "集中精力孤立挤压二头肌中下段"
    ],
    "repdbFrames": {
      "start": "db-preacher-curl-start.webp",
      "peak": "db-preacher-curl-peak.webp"
    },
    "videoSlug": "dumbbell-hammer-preacher-curl"
  },
  {
    "id": "ex_arm_hammer",
    "name": "哑铃锤式弯举",
    "part": "arms_core",
    "defaultW": 12.5,
    "defaultR": 12,
    "equipment": "哑铃",
    "primaryMuscles": [
      "biceps",
      "forearms"
    ],
    "secondaryMuscles": [],
    "opengym3dId": "bicep_curl",
    "freeDbId": "Hammer_Curls",
    "cues": [
      "拳眼朝前保持对握姿势，重点轰炸肱肌（把二头顶起来）与肱桡肌",
      "大臂贴体侧不外撇，顶峰停顿1秒感受前臂上端发胀",
      "可有效增粗正面视觉上的手臂围度"
    ],
    "repdbFrames": {
      "start": "hammer-curl-start.webp",
      "peak": "hammer-curl-peak.webp"
    }
  },
  {
    "id": "ex_arm_cable_curl",
    "name": "低位绳索弯举",
    "part": "arms_core",
    "defaultW": 20,
    "defaultR": 12,
    "equipment": "绳索",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "freeDbId": "Cable_Hammer_Curls_-_Rope_Attachment",
    "cues": [
      "滑轮置底端，向后退一小步使绳索保持斜向拉力张力",
      "绳索的好处在于动作顶端和底端都持续有阻力",
      "控制回放2秒对抗绳索回拉"
    ],
    "repdbFrames": {
      "start": "cable-curl-start.webp",
      "peak": "cable-curl-peak.webp"
    }
  },
  {
    "id": "ex_arm_pushdown",
    "name": "绳索下压（直杆/V杆）",
    "part": "arms_core",
    "defaultW": 25,
    "defaultR": 12,
    "equipment": "绳索",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [],
    "freeDbId": "Triceps_Pushdown",
    "cues": [
      "大臂夹死贴紧肋骨侧面，上身微前倾10°不压肩借力",
      "向上还原至前臂刚好略超水平（不把肘提起来），全力向下伸直臂锁死",
      "下压重点强化三头外侧头与内侧头锁定推力"
    ],
    "repdbFrames": {
      "start": "tricep-pushdown-start.webp",
      "peak": "tricep-pushdown-peak.webp"
    }
  },
  {
    "id": "ex_arm_rope_down",
    "name": "麻花绳下压（三头外侧头）",
    "part": "arms_core",
    "defaultW": 20,
    "defaultR": 12,
    "equipment": "绳索",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [],
    "freeDbId": "Triceps_Pushdown_-_Rope_Attachment",
    "cues": [
      "肘部固定在身体两侧，下拉至底部时主动向两边拧开绳头",
      "手腕保持中立发力，避免塌腕挤压腕关节",
      "底端顶峰停顿1秒挤出马蹄形轮廓"
    ],
    "repdbFrames": {
      "start": "v-bar-tricep-pushdown-start.webp",
      "peak": "v-bar-tricep-pushdown-peak.webp"
    }
  },
  {
    "id": "ex_arm_skull",
    "name": "仰卧杠铃臂屈伸（碎颅者）",
    "part": "arms_core",
    "defaultW": 25,
    "defaultR": 10,
    "equipment": "EZ曲杆",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "freeDbId": "EZ-Bar_Skullcrusher",
    "cues": [
      "仰卧平凳，大臂略向头顶后倾斜约15°锁定不动（持续张力不卸）",
      "仅屈肘将曲杆慢放至额头上方或头顶后方位置",
      "肘关节不要向外摊开太大，伸直推起呼气发力"
    ],
    "repdbFrames": {
      "start": "skull-crusher-start.webp",
      "peak": "skull-crusher-peak.webp"
    },
    "videoSlug": "ez-bar-skullcrusher"
  },
  {
    "id": "ex_arm_oh_ext",
    "name": "哑铃 / 绳索颈后臂屈伸",
    "part": "arms_core",
    "defaultW": 17.5,
    "defaultR": 12,
    "equipment": "哑铃/绳索",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [],
    "freeDbId": "Standing_Dumbbell_Triceps_Extension",
    "cues": [
      "高举过头充分拉长占比最大的三头肌长头（手臂围度核心）",
      "手肘朝前微内收指向天花板，避免向外过度张开",
      "慢放至脑后深处拉伸感拉满，再由三头发力推至头顶上方"
    ],
    "repdbFrames": {
      "start": "overhead-tricep-extension-start.webp",
      "peak": "overhead-tricep-extension-peak.webp"
    }
  },
  {
    "id": "ex_core_leg_raise",
    "name": "悬垂举腿 / 罗马椅抬腿",
    "part": "arms_core",
    "defaultW": 0,
    "defaultR": 15,
    "equipment": "单杠/罗马椅",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "freeDbId": "Hanging_Leg_Raise",
    "cues": [
      "不是单纯用大腿往前踢，关键在于抬腿后“向上卷起骨盆”靠近胸口",
      "下放时控制不晃动身体，全程不借惯性甩腿",
      "初期可采用曲膝举腿更容易找到下腹发力感"
    ],
    "repdbFrames": {
      "start": "hanging-leg-raise-start.webp",
      "peak": "hanging-leg-raise-peak.webp"
    },
    "videoSlug": "lying-floor-leg-raise"
  },
  {
    "id": "ex_core_cable_crunch",
    "name": "跪姿绳索卷腹",
    "part": "arms_core",
    "defaultW": 30,
    "defaultR": 15,
    "equipment": "绳索",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [],
    "opengym3dId": "crunch",
    "freeDbId": "Cable_Crunch",
    "cues": [
      "绳头握在耳侧或颈前固定不动，臀部固定在脚后跟上方不坐下去",
      "想象把肋骨下缘向肚脐和耻骨方向“卷曲折叠”",
      "全程保持脊柱屈曲发力，不要变成屈髋鞠躬"
    ],
    "repdbFrames": {
      "start": "cable-crunch-start.webp",
      "peak": "cable-crunch-peak.webp"
    },
    "videoSlug": "weighted-crunch"
  },
  {
    "id": "ex_core_ab_wheel",
    "name": "健腹轮（跪姿/站姿）",
    "part": "arms_core",
    "defaultW": 0,
    "defaultR": 12,
    "equipment": "健腹轮",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [
      "lats",
      "delts_front"
    ],
    "freeDbId": "Ab_Roller",
    "cues": [
      "起始微微含胸拱背夹紧臀部（骨盆后倾），绝对禁止塌腰！",
      "向前推至核心仍能稳住的最远距离即回拉，拉回靠卷腹收紧",
      "非常高效的全身抗伸展核心训练"
    ],
    "repdbFrames": {
      "start": "ab-wheel-rollout-start.webp",
      "peak": "ab-wheel-rollout-peak.webp"
    }
  },
  {
    "id": "ex_core_plank",
    "name": "平板支撑（按秒计次）",
    "part": "arms_core",
    "defaultW": 0,
    "defaultR": 60,
    "equipment": "自重",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [
      "delts_front",
      "glutes"
    ],
    "opengym3dId": "plank",
    "freeDbId": "Plank",
    "cues": [
      "小臂垂直地面撑地，夹紧臀部并微微收腹避免塌腰或屁股撅高",
      "头颈脊柱保持一条直线，保持规律均匀呼吸不憋气",
      "重量记0，次数栏填坚持的秒数即可"
    ],
    "repdbFrames": {
      "start": "plank-main.webp",
      "peak": "plank-main.webp"
    }
  },
  {
    "id": "ex_core_russian",
    "name": "俄罗斯转体（负重药球/哑铃片）",
    "part": "arms_core",
    "defaultW": 10,
    "defaultR": 20,
    "equipment": "哑铃片/自重",
    "primaryMuscles": [
      "abs"
    ],
    "secondaryMuscles": [],
    "opengym3dId": "bicycle_crunch",
    "freeDbId": "Russian_Twist",
    "cues": [
      "躯干后倾约45°保持挺胸不弓背，双脚轻触地或悬空稳定骨盆",
      "靠胸腔和腹斜肌带动整个上身左右旋转，而非只甩手臂",
      "双侧各转一次算1个完整循环或按总次数记"
    ],
    "repdbFrames": {
      "start": "russian-twist-start.webp",
      "peak": "russian-twist-peak.webp"
    }
  }
];
