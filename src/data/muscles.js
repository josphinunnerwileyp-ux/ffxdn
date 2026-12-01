// 15个核心解剖肌群定义与恢复周期基线（用于热力图与迷你肌群图高亮）

export const MUSCLE_GROUPS = {
  chest: { id: 'chest', name: '胸大肌', region: 'front', recoveryHours: 48, desc: '推胸、夹胸主导发力肌群' },
  delts_front: { id: 'delts_front', name: '三角肌前束', region: 'front', recoveryHours: 48, desc: '推举与卧推协同发力前束' },
  delts_side: { id: 'delts_side', name: '三角肌中束', region: 'front', recoveryHours: 36, desc: '决定肩宽的侧平举核心肌群' },
  delts_rear: { id: 'delts_rear', name: '三角肌后束', region: 'back', recoveryHours: 36, desc: '面拉、反向飞鸟稳定肩袖后束' },
  lats: { id: 'lats', name: '背阔肌/大圆肌', region: 'back', recoveryHours: 48, desc: '下拉与划船构建倒三角宽度' },
  traps: { id: 'traps', name: '斜方肌/菱形肌', region: 'back', recoveryHours: 48, desc: '耸肩与划船挤压中上背厚度' },
  lower_back: { id: 'lower_back', name: '下背竖脊肌', region: 'back', recoveryHours: 72, desc: '深蹲硬拉核心脊柱稳定肌群' },
  biceps: { id: 'biceps', name: '肱二头肌', region: 'front', recoveryHours: 36, desc: '弯举与引体协同屈肘肌群' },
  triceps: { id: 'triceps', name: '肱三头肌', region: 'back', recoveryHours: 48, desc: '窄距卧推与下压决定推举锁定力量' },
  forearms: { id: 'forearms', name: '前臂/握力肌群', region: 'front', recoveryHours: 24, desc: '硬拉、划船与弯举握力基础' },
  abs: { id: 'abs', name: '腹直肌/核心', region: 'front', recoveryHours: 24, desc: '卷腹、举腿与复合动作腹压核心' },
  quads: { id: 'quads', name: '股四头肌', region: 'front', recoveryHours: 72, desc: '深蹲、倒蹬与腿屈伸大腿前侧' },
  hamstrings: { id: 'hamstrings', name: '腘绳肌', region: 'back', recoveryHours: 72, desc: 'RDL与腿弯举大腿后侧链' },
  glutes: { id: 'glutes', name: '臀大肌', region: 'back', recoveryHours: 72, desc: '深蹲、硬拉与臀推髋伸爆发力' },
  calves: { id: 'calves', name: '小腿三头肌', region: 'back', recoveryHours: 24, desc: '站姿与坐姿提踵肌群' }
};

export const MUSCLE_IDS = Object.keys(MUSCLE_GROUPS);

// 简化但人体比例准确的正背面可交互解剖轮廓路径（viewBox="0 0 180 280"）
export const BODY_SILHOUETTE_PATHS = {
  front: {
    head: 'M90 12 C79 12 73 21 73 32 C73 43 80 51 90 51 C100 51 107 43 107 32 C107 21 101 12 90 12 Z',
    neck: 'M82 50 L80 62 L100 62 L98 50 Z',
    torsoOutline: 'M56 66 L124 66 L132 106 L120 142 L124 166 L56 166 L60 142 L48 106 Z',
    leftArmOutline: 'M48 68 L31 114 L24 156 L36 160 L46 118 L55 82 Z',
    rightArmOutline: 'M132 68 L149 114 L156 156 L144 160 L134 118 L125 82 Z',
    leftLegOutline: 'M58 166 L54 218 L58 268 L74 268 L80 218 L87 174 Z',
    rightLegOutline: 'M122 166 L126 218 L122 268 L106 268 L100 218 L93 174 Z'
  },
  back: {
    head: 'M90 12 C79 12 73 21 73 32 C73 43 80 51 90 51 C100 51 107 43 107 32 C107 21 101 12 90 12 Z',
    neck: 'M82 50 L80 62 L100 62 L98 50 Z',
    torsoOutline: 'M56 66 L124 66 L132 106 L120 142 L124 166 L56 166 L60 142 L48 106 Z',
    leftArmOutline: 'M48 68 L31 114 L24 156 L36 160 L46 118 L55 82 Z',
    rightArmOutline: 'M132 68 L149 114 L156 156 L144 160 L134 118 L125 82 Z',
    leftLegOutline: 'M58 166 L54 218 L58 268 L74 268 L80 218 L87 174 Z',
    rightLegOutline: 'M122 166 L126 218 L122 268 L106 268 L100 218 L93 174 Z'
  }
};

export const MUSCLE_SVG_REGIONS = {
  // 正面（Anterior）
  chest: {
    view: 'front',
    paths: [
      'M62 72 Q76 68 88 73 L88 97 Q72 100 60 92 Z',
      'M118 72 Q104 68 92 73 L92 97 Q108 100 120 92 Z'
    ]
  },
  delts_front: {
    view: 'front',
    paths: [
      'M47 68 Q56 64 62 72 L58 88 Q46 86 44 76 Z',
      'M133 68 Q124 64 118 72 L122 88 Q134 86 136 76 Z'
    ]
  },
  delts_side: {
    view: 'front',
    paths: [
      'M44 69 Q37 74 37 87 L45 89 Q46 78 48 72 Z',
      'M136 69 Q143 74 143 87 L135 89 Q134 78 132 72 Z'
    ]
  },
  biceps: {
    view: 'front',
    paths: [
      'M37 90 L47 92 L43 118 L32 114 Z',
      'M143 90 L133 92 L137 118 L148 114 Z'
    ]
  },
  forearms: {
    view: 'front',
    paths: [
      'M31 119 L42 122 L35 154 L25 150 Z',
      'M149 119 L138 122 L145 154 L155 150 Z'
    ]
  },
  abs: {
    view: 'front',
    paths: [
      'M76 101 L88 101 L88 114 L76 114 Z',
      'M92 101 L104 101 L104 114 L92 114 Z',
      'M76 117 L88 117 L88 131 L76 131 Z',
      'M92 117 L104 117 L104 131 L92 131 Z',
      'M78 134 L88 134 L88 153 L80 150 Z',
      'M102 134 L92 134 L92 153 L100 150 Z'
    ]
  },
  quads: {
    view: 'front',
    paths: [
      'M59 164 L85 170 L81 218 L60 218 Z',
      'M121 164 L95 170 L99 218 L120 218 Z'
    ]
  },

  // 背面（Posterior）
  traps: {
    view: 'back',
    paths: [
      'M80 60 L90 56 L100 60 L114 73 L90 98 L66 73 Z'
    ]
  },
  delts_rear: {
    view: 'back',
    paths: [
      'M43 69 Q54 65 62 74 L56 88 Q43 87 40 77 Z',
      'M137 69 Q126 65 118 74 L124 88 Q137 87 140 77 Z'
    ]
  },
  lats: {
    view: 'back',
    paths: [
      'M62 84 L85 99 L84 134 L63 125 Z',
      'M118 84 L95 99 L96 134 L117 125 Z'
    ]
  },
  lower_back: {
    view: 'back',
    paths: [
      'M76 128 L90 124 L104 128 L100 156 L80 156 Z'
    ]
  },
  triceps: {
    view: 'back',
    paths: [
      'M37 89 L48 91 L43 119 L32 115 Z',
      'M143 89 L132 91 L137 119 L148 115 Z'
    ]
  },
  glutes: {
    view: 'back',
    paths: [
      'M60 154 L88 156 L86 184 L58 178 Z',
      'M120 154 L92 156 L94 184 L122 178 Z'
    ]
  },
  hamstrings: {
    view: 'back',
    paths: [
      'M60 184 L84 187 L80 220 L58 219 Z',
      'M120 184 L96 187 L100 220 L122 219 Z'
    ]
  },
  calves: {
    view: 'back',
    paths: [
      'M58 226 L77 226 L73 257 L60 257 Z',
      'M122 226 L103 226 L107 257 L120 257 Z'
    ]
  }
};
