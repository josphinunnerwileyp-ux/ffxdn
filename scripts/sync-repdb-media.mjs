// 构建 160+ 款超详尽中文健身房动作库，自动核验并下载缺失的 RepDB 本地离线 WebP 双帧图
import fs from 'node:fs';
import path from 'node:path';

const REPDB_CATALOG_PATH = 'C:/Users/86139/.gemini/antigravity/brain/6b6ae08a-4587-47e7-94ec-3c297bdf4939/scratch/repdb_catalog.json';
const VIDEO_SLUGS_PATH = 'C:/Users/86139/.gemini/antigravity/brain/6b6ae08a-4587-47e7-94ec-3c297bdf4939/scratch/video_slugs.json';

const REPDB_ASSET_BASES = [
  'https://cdn.jsdelivr.net/gh/RepDB/exercise-dataset@main/',
  'https://raw.githubusercontent.com/RepDB/exercise-dataset/main/'
];

// [id, name, part, subPart, subGroup, subLabel, defaultW, defaultR, equipment, primaryMuscles, secondaryMuscles, repdbId, videoSlug, freeDbId, opengym3dId, aliases, cues]
const RAW_EXERCISES = [
  // ==================== 一、胸部 (Chest · 27款) ====================
  ['ex_bp_flat', '平板杠铃卧推（常规握距）', 'chest', 'chest', 'ch_mid', '中胸主项·复合推力', 50, 8, '杠铃', ['chest'], ['delts_front', 'triceps'], 'bench-press', null, 'Barbell_Bench_Press_-_Medium_Grip', null, ['卧推', '平板卧推', '杠铃推胸', 'bench press'], [
    '肩胛骨后缩下沉压实凳面，双脚踩实地面，腰部维持自然生理拱桥',
    '杠铃斜向下方落至乳头连线/下胸线附近，大臂与躯干呈 45°~60° 夹角不耸肩',
    '呼气发力垂直推起至肩关节正上方，顶端保留肘部微屈不超伸锁死'
  ]],
  ['ex_bp_wide', '宽距平板杠铃卧推（外胸拉伸）', 'chest', 'chest', 'ch_mid', '外胸宽度·缩短行程', 50, 8, '杠铃', ['chest'], ['delts_front', 'triceps'], 'wide-grip-bench-press', null, 'Barbell_Bench_Press_-_Wide_Grip', null, ['宽握卧推', '宽距卧推', '外侧胸肌'], [
    '握距比常规卧推左右各宽一掌（小臂在底端仍基本垂直地面）',
    '下放时重点感受胸大肌外侧充分拉开，避免肘部 90° 横向打开伤肩袖',
    '推起时想象双肘向中间挤压胸肌，无需在最高点完全锁死三头肌'
  ]],
  ['ex_bp_paused', '暂停式平板杠铃卧推（底部停顿）', 'chest', 'chest', 'ch_mid', '破粘滞点·力量专项', 45, 6, '杠铃', ['chest'], ['delts_front', 'triceps'], 'paused-bench-press', null, 'Barbell_Bench_Press_-_Medium_Grip', null, ['停顿卧推', '暂停卧推', '力量举卧推'], [
    '控制离心 2 秒将杠铃轻触胸口（不泄力砸胸反弹），保持全身核心与背阔绷紧静止 1 秒',
    '消除弹性势能借力，纯靠胸大肌与前束爆发推离胸口粘滞区',
    '非常适合突破 8×8 到大重量冲击期的底部启动短板'
  ]],
  ['ex_bp_close', '窄距杠铃卧推（往里握·偏三头内胸）', 'chest', 'chest', 'ch_mid', '内胸中缝·三头锁定', 45, 8, '杠铃', ['triceps', 'chest'], ['delts_front'], 'close-grip-bench-press', 'close-grip-bench-press', 'Close-Grip_Barbell_Bench_Press', null, ['窄握卧推', '窄距推胸', '练胸日B'], [
    '握距与肩同宽（切忌双手挨太近导致严重折腕），手腕中立绷直',
    '大臂贴近肋骨两侧下放至下胸剑突位置，感受三头肌与胸肌内侧张力',
    '爆发推起并在顶端主动挤压肱三头肌，强化大重量卧推锁定能力'
  ]],
  ['ex_db_flat', '平板哑铃卧推', 'chest', 'chest', 'ch_mid', '中胸围度·大行程拉伸', 20, 10, '哑铃', ['chest'], ['delts_front', 'triceps'], 'db-bench-press', 'dumbbell-bench-press', 'Dumbbell_Bench_Press', null, ['哑铃推胸', '平板哑铃推胸'], [
    '仰卧沉肩收胛，拳眼微微内旋约 30°~45° 顺应肩关节解剖轨迹下放',
    '底端哑铃下探至胸外侧水平面，享受比杠铃更充分的胸肌拉长',
    '呼气沿微弧线向内上方推拢，顶峰保持大臂内收挤压但不碰撞哑铃泄力'
  ]],
  ['ex_db_single_flat', '单臂平板哑铃卧推（核心抗旋）', 'chest', 'chest', 'ch_mid', '左右平衡·核心稳定', 17.5, 10, '哑铃', ['chest'], ['abs', 'triceps', 'delts_front'], 'single-arm-dumbbell-bench-press', null, 'One-Arm_Dumbbell_Bench_Press', null, ['单手哑铃卧推', '单侧推胸'], [
    '非训练手可握住凳沿或悬空收紧腹斜肌抗旋转，双脚死死踩稳地面',
    '单侧慢速下放感受弱侧胸大肌独立受力，纠正左右胸大小不对称',
    '呼气平稳推起，全程保持骨盆与双肩紧贴卧推凳不翻身'
  ]],
  ['ex_smith_flat', '史密斯机平板卧推', 'chest', 'chest', 'ch_mid', '固定轨迹·安全力竭', 50, 10, '史密斯机', ['chest'], ['delts_front', 'triceps'], 'smith-machine-bench-press', null, 'Smith_Machine_Bench_Press', null, ['史密斯推胸', '固定杠卧推'], [
    '调整平凳前后位置，使横杆下落点精准对准下胸乳头连线',
    '固定轨道省去稳定消耗，适合无保护者时安全冲刺力竭组或递减组',
    '全程保持沉肩挺胸，推至八九成伸直以维持胸肌持续充血张力'
  ]],
  ['ex_mach_chest', '坐姿器械推胸（插片/挂片悍马机）', 'chest', 'chest', 'ch_mid', '中胸固定器械·新手友好', 45, 12, '固定器械', ['chest'], ['delts_front', 'triceps'], 'chest-press-machine', null, 'Machine_Bench_Press', null, ['器械卧推', '悍马机平推', '坐姿推胸'], [
    '调节座椅高度使握把正好位于胸部中下段高度，后脑与肩胛贴紧靠垫',
    '手肘略低于肩水平线，缓慢回放至胸肌充分拉伸但配重片不磕碰',
    '呼气推出并主动做“大臂向内夹拢”意念，安全榨干最后几组剩余力量'
  ]],
  ['ex_cable_press', '龙门架站姿/坐姿绳索推胸', 'chest', 'chest', 'ch_mid', '恒定张力·全幅度内收', 15, 12, '绳索/龙门架', ['chest'], ['delts_front', 'triceps'], 'cable-chest-press', null, 'Cable_Chest_Press', null, ['绳索卧推', '龙门架推胸'], [
    '滑轮调至与胸齐平，前后弓箭步站稳，微收下巴挺起胸廓',
    '双手从胸外侧向前上方推出并在胸前交叉/靠拢，比杠铃多出 15° 内收行程',
    '离心慢放 2 秒抵抗钢线拉力，保持肩胛稳定不前引含胸'
  ]],
  ['ex_floor_press', '杠铃 / 哑铃地板卧推', 'chest', 'chest', 'ch_mid', '护肩半程·三头与上推', 50, 8, '杠铃/哑铃', ['chest', 'triceps'], ['delts_front'], 'floor-press', null, 'Barbell_Guillotine_Bench_Press', null, ['地推', '地板推胸'], [
    '平躺地面屈膝踩稳，下放至大臂后侧轻触地面暂停半秒（天然限制过深伤肩）',
    '双肘约 45° 内收，不借地面反弹，纯靠胸与三头向心推起',
    '肩关节前囊敏感期或强化卧推中后段锁定时极佳'
  ]],
  ['ex_pushup_std', '标准俯卧撑 / 负重俯卧撑', 'chest', 'chest', 'ch_mid', '自重经典·前锯肌协同', 0, 15, '自重/负重片', ['chest'], ['triceps', 'delts_front', 'abs'], 'push-up', null, 'Pushups', null, ['俯卧撑', '自重推胸'], [
    '双手略宽于肩，收腹夹臀使头、背、臀、脚跟呈一条刚性直线不塌腰',
    '大臂呈 45° 箭型下放至胸口距地一拳，吸气感受胸肌拉伸',
    '呼气推地撑起，可在组末充分推开肩胛激活前锯肌'
  ]],

  // 上胸强化
  ['ex_bp_inc', '上斜杠铃卧推', 'chest', 'chest', 'ch_upper', '上胸锁骨束·饱满度核心', 45, 8, '杠铃', ['chest', 'delts_front'], ['triceps'], 'incline-bench-press', 'incline-bench-press', 'Barbell_Incline_Bench_Press_-_Medium_Grip', null, ['上斜卧推', '上胸杠铃'], [
    '斜凳靠背调至 30°~45°（超过 45° 三角肌前束代偿显著增加）',
    '肩胛下沉压紧靠背，杠铃垂直下放至锁骨下方 2~3 指上胸位置',
    '呼气垂直推起，全程挺高胸骨防止下巴前伸耸肩'
  ]],
  ['ex_db_inc', '上斜哑铃卧推（30°黄金倾角）', 'chest', 'chest', 'ch_upper', '上胸王牌·自由内收轨迹', 17.5, 10, '哑铃', ['chest'], ['delts_front', 'triceps'], 'incline-db-press', null, 'Incline_Dumbbell_Press', null, ['上斜哑铃推胸', '30度哑铃卧推', '上胸哑铃'], [
    '靠背调至 30°（通常斜凳第 2~3 格），用大腿顶起哑铃安全躺下',
    '拳眼微内旋 30°，肘部略朝肋骨收拢，下放至上胸外侧深度拉伸',
    '沿向内聚拢的弧线推至锁骨正上方，顶峰挤压上胸内侧沟壑'
  ]],
  ['ex_smith_inc', '史密斯上斜卧推（精雕上胸）', 'chest', 'chest', 'ch_upper', '上胸孤立·大重量做组', 45, 10, '史密斯机', ['chest'], ['delts_front', 'triceps'], 'smith-machine-incline-bench-press', null, 'Smith_Machine_Incline_Bench_Press', null, ['史密斯上胸', '固定上斜卧推'], [
    '斜凳调 30°~35°，微调座椅前后确保横杆落向锁骨下缘而非脖子或下胸',
    '握距略宽于肩，离心慢放 2~3 秒让上胸纤维充分受力',
    '推至接近伸直即可折返下一拍，保持上胸持续高张力泵感'
  ]],
  ['ex_landmine_press', '单臂 / 双手地雷管推胸（站姿/半跪）', 'chest', 'chest', 'ch_upper', '上胸内侧·肩友好斜推', 20, 12, '杠铃地雷管', ['chest', 'delts_front'], ['triceps', 'abs'], 'one-arm-landmine-press', null, 'Landmine_180s', null, ['地雷管推胸', 'T杠斜推上胸', '上胸中缝'], [
    '半跪或分腿站立，握住杠铃套筒一端置于锁骨前侧，手肘自然贴近肋骨',
    '顺着地雷管天然斜上方弧线推出，在最高点主动把大臂往胸中线挤压',
    '对肩峰撞击极其友好，能强烈刺激上胸锁骨束与内侧缘'
  ]],
  ['ex_db_inc_fly', '上斜哑铃飞鸟（30°）', 'chest', 'chest', 'ch_upper', '上胸拉伸·外沿弧线', 10, 12, '哑铃', ['chest'], ['delts_front'], 'incline-dumbbell-fly', null, 'Incline_Dumbbell_Flyes', null, ['上斜飞鸟', '上胸夹胸'], [
    '斜凳 30°，双肘固定微屈约 15°~20°（像环抱一棵大树，切勿变成窄推）',
    '吸气向两侧缓慢打开至大臂与地面平行，感受锁骨下方胸肌强烈牵拉',
    '呼气以胸肌收缩带动大臂内抱合拢至肩正上方即停，保持张力不歇气'
  ]],
  ['ex_pushup_inc', '下斜俯卧撑（垫高双脚·偏上胸）', 'chest', 'chest', 'ch_upper', '自重上胸·随时加练', 0, 12, '自重', ['chest', 'delts_front'], ['triceps', 'abs'], 'decline-push-up', null, 'Decline_Push-Up', null, ['垫脚俯卧撑', '上胸俯卧撑'], [
    '双脚垫在平凳上，双手撑地略宽于肩，收紧核心避免塌腰撅臀',
    '身体前倾下探使锁骨上胸区域贴近地面，充分拉长上胸肌束',
    '呼气发力推起，作为推胸日收尾泵感组效果极佳'
  ]],

  // 下胸与臂屈伸
  ['ex_bp_dec', '下斜杠铃 / 史密斯卧推（偏下胸）', 'chest', 'chest', 'ch_lower', '下胸轮廓·铠甲外沿', 50, 10, '杠铃/史密斯', ['chest'], ['triceps', 'delts_front'], 'decline-bench-press-barbell', null, 'Decline_Barbell_Bench_Press', null, ['下斜卧推', '下胸卧推'], [
    '双腿勾稳下斜凳脚垫，肩胛收紧，杠铃垂直落向下胸剑突上缘',
    '下斜角度减少了前束参与，能使用较大重量集中雕刻下胸边缘折线',
    '注意控制下放轨迹，切勿落向颈部方向'
  ]],
  ['ex_db_dec_fly', '下斜哑铃卧推 / 飞鸟（下胸雕刻）', 'chest', 'chest', 'ch_lower', '自由下斜·下胸外缘拉伸', 15, 12, '哑铃', ['chest'], ['triceps', 'delts_front'], 'decline-db-fly', null, 'Decline_Dumbbell_Flyes', null, ['下斜哑铃飞鸟', '下斜哑铃卧推'], [
    '下斜 15°~25° 即可（无需太陡导致脑充血），充分拉开下胸大肌外下侧线条',
    '手肘微屈固定向斜上方内抱合拢，顶峰停顿 1 秒收缩下胸沟壑'
  ]],
  ['ex_dips_chest', '双杠臂屈伸（含胸前倾·偏下胸）', 'chest', 'chest', 'ch_lower', '下胸王牌·外下沿立体感', 0, 10, '双杠/负重腰带', ['chest'], ['triceps', 'delts_front'], 'dips', 'chest-dip', 'Dips_-_Chest_Version', null, ['双杠下胸', '胸肌臂屈伸', '双杠撑'], [
    '双手握宽距双杠，下巴微收含胸，躯干前倾约 30°（双腿微微后勾或前举配平）',
    '手肘适度向外打开，缓慢下沉至大臂接近水平、下胸外沿强烈拉伸',
    '呼气以胸肌向内挤压的意念撑起至八分直，保留张力不锁死肘关节'
  ]],
  ['ex_dips_assist', '器械辅助双杠臂屈伸', 'chest', 'chest', 'ch_lower', '自重减重·标准下胸轨迹', 20, 12, '辅助引体双杠机', ['chest', 'triceps'], ['delts_front'], 'assisted-dips', null, 'Dip_Machine', null, ['辅助臂屈伸', '跪垫双杠'], [
    '膝盖跪稳配重托垫（注意此器械配重越大越省力），身体前倾 25°~30°',
    '慢速离心下放感受下胸拉长，避免耸肩缩脖子卡压肩峰',
    '非常适合逐步过渡到徒手和负重双杠臂屈伸'
  ]],
  ['ex_cable_fly', '龙门架高位绳索夹胸（向下夹·偏下胸）', 'chest', 'chest', 'ch_lower', '下胸外下沿·中缝收尾', 15, 15, '绳索/龙门架', ['chest'], ['delts_front'], 'cable-fly', null, 'Cable_Crossover', null, ['高位夹胸', '绳索夹胸', '下胸夹胸', '龙门架夹胸'], [
    '滑轮调至最高档，弓箭步前倾躯干，手肘固定微屈',
    '呼气双臂沿圆弧向小腹前下方聚拢（手心相对或手腕轻微交叉），顶峰停顿 1 秒挤压下胸',
    '吸气缓慢还原至大臂与躯干同平面，不要过度后拉扯伤肩前囊'
  ]],

  // 中缝夹胸与孤立雕塑
  ['ex_pec_deck', '蝴蝶机夹胸（Pec Deck）', 'chest', 'chest', 'ch_fly', '中缝孤立·顶峰挤压', 35, 12, '蝴蝶机', ['chest'], ['delts_front'], 'pec-deck', null, 'Butterfly', null, ['坐姿夹胸', '器械飞鸟', '胸中缝'], [
    '调座椅使握把与中胸齐平，沉肩贴背，手肘微屈抬起与地面接近平行',
    '不要用手掌死推，想象用两侧大臂内侧与手肘向胸中线合拢',
    '双手在正前方相遇时静态挤压中缝 1~2 秒，离心有控制地打开'
  ]],
  ['ex_cable_fly_low', '龙门架低位上拉夹胸（偏上胸中缝）', 'chest', 'chest', 'ch_fly', '上胸内侧·锁骨沟壑', 10, 15, '绳索/龙门架', ['chest'], ['delts_front'], 'machine-chest-fly', null, 'Low_Cable_Crossover', null, ['低位夹胸', '上拉夹胸', '上胸绳索夹胸'], [
    '滑轮调至最低位，掌心朝前上方反握把手，挺胸沉肩站稳',
    '双臂微屈由身体两侧向锁骨正前方呈倒 V 字合拢上提，小指侧略微内旋挤压',
    '重量宜轻重感受，避免肱二头肌过度屈肘借力'
  ]],
  ['ex_db_flat_fly', '平板哑铃飞鸟', 'chest', 'chest', 'ch_fly', '胸肌整体宽度·离心拉长', 10, 12, '哑铃', ['chest'], ['delts_front'], 'db-fly', null, 'Dumbbell_Flyes', null, ['哑铃夹胸', '平板飞鸟'], [
    '平躺收紧肩胛，双肘微屈锁死角度，吸气向两侧展臂下放至胸肌紧绷感明显',
    '下放深度以肩前侧舒适为准（大臂与地面平行即可，切勿过深拉伤肱二头肌长头腱）',
    '呼气画弧内抱至肩部内侧上方，保留约一拳距离维持胸肌张力'
  ]],
  ['ex_svend_press', '杠铃片 / 哑铃斯文德挤压推胸（Svend Press）', 'chest', 'chest', 'ch_fly', '内胸持续等长收缩·充血收尾', 10, 15, '杠铃片/哑铃', ['chest'], ['delts_front', 'triceps'], 'svend-press', null, 'Isometric_Chest_Squeezes', null, ['夹片推胸', '斯文德推胸', '内胸挤压'], [
    '站立或仰卧，双手掌根全力向内夹紧一片 5~10kg 杠铃片贴于胸前',
    '保持双掌死死对推挤压的等长收缩力，将杠铃片向正前方水平推出再收回',
    '全程胸大肌内侧酸胀感极强，非常适合练胸最后一组泵感榨干'
  ]],
  ['ex_db_pullover_chest', '仰卧哑铃直臂上拉（胸廓与胸肋拉伸）', 'chest', 'chest', 'ch_fly', '胸大肌下缘·前锯肌肋间', 17.5, 12, '哑铃', ['chest', 'lats'], ['triceps'], 'db-pullover', null, 'Bent-Arm_Dumbbell_Pullover', null, ['仰卧上拉', '哑铃上拉', '胸廓上拉'], [
    '上背横靠或平躺长凳，双手虎口托住单只哑铃内盘置于胸正上方，手肘微屈固定',
    '吸气缓慢向头顶后方下放哑铃直至大臂与耳朵齐平，感受整个胸廓与肋间拉开',
    '呼气收缩胸大肌将哑铃拉回锁骨上方（手肘微内收偏胸，手肘外展压低偏背阔）'
  ]],

  // ==================== 二、肩部 (Shoulder · 35款) ====================
  ['ex_sh_db_press', '坐姿哑铃推肩（坐姿哑铃推举）', 'shoulder', 'shoulder', 'sh_press', '推肩王牌·前中束整体围度', 17.5, 10, '哑铃', ['delts_front', 'delts_side'], ['triceps'], 'seated-db-press', null, 'Dumbbell_Shoulder_Press', null, ['推肩', '哑铃推肩', '坐姿推肩', '哑铃推举', '坐推'], [
    '靠背调至 75°~85°（微倾比纯 90° 更护腰椎且贴合肩胛平面），上背贴实靠垫',
    '双肘不在纯侧面 90° 打开，而是略朝身体前方内收约 30°（肩胛平面推举防撞击）',
    '下放至哑铃接近耳朵高度，呼气平稳向上推起但顶端保留微屈不碰撞哑铃'
  ]],
  ['ex_sh_arnold', '阿诺德哑铃推肩（旋转推举）', 'shoulder', 'shoulder', 'sh_press', '前中束全覆盖·超长做功行程', 12.5, 10, '哑铃', ['delts_front', 'delts_side'], ['triceps'], 'arnold-press', null, 'Arnold_Dumbbell_Press', null, ['阿诺德推举', '阿诺德推肩', '旋转推肩'], [
    '起始位掌心朝向自己置于下巴前侧，充分预拉长三角肌前束',
    '向上推起的同时顺滑外旋手腕与肩臂，推至顶端时掌心朝正前方',
    '离心原路内旋慢放下落，切忌用大重量甩动，中轻重量泵感极佳'
  ]],
  ['ex_sh_bb_press', '站姿杠铃推肩（实力推 OHP）', 'shoulder', 'shoulder', 'sh_press', '上肢垂直绝对推力·核心刚性', 35, 8, '杠铃', ['delts_front', 'delts_side'], ['triceps', 'abs', 'traps'], 'ohp', 'military-press', 'Standing_Military_Press', null, ['实力推', '站姿推肩', '杠铃推肩', '军推', 'ohp'], [
    '握距略宽于肩，小臂垂直地面托杆于锁骨上，夹紧臀大肌与腹肌防止过度挺腰',
    '下巴微收让开直线通道，呼气垂直推过头顶后头部微探回杠铃正下方锁定',
    '有控制落回锁骨上方，不借下肢屈膝弹震（纯上肢实力推）'
  ]],
  ['ex_sh_bb_seated', '坐姿杠铃推肩（坐姿军推）', 'shoulder', 'shoulder', 'sh_press', '剥离下肢借力·大重量推肩', 35, 8, '杠铃', ['delts_front', 'delts_side'], ['triceps'], 'seated-barbell-overhead-press', null, 'Seated_Barbell_Military_Press', null, ['坐姿杠铃推举', '坐姿军推'], [
    '靠背调至约 80°，双脚死踩地面稳定骨盆，出杠后沉肩挺胸',
    '杠铃贴近鼻尖前方垂直下放至下巴与锁骨之间高度',
    '呼气垂直发力推起，避免屁股往前滑导致下腰悬空受压'
  ]],
  ['ex_sh_push_press', '站姿杠铃借力推举（Push Press）', 'shoulder', 'shoulder', 'sh_press', '爆发力传导·超负荷离心', 45, 6, '杠铃', ['delts_front', 'delts_side'], ['triceps', 'quads', 'glutes'], 'push-press', null, 'Push_Press', null, ['借力推', '爆发推肩'], [
    '微屈膝髋蓄力 10cm 后下肢瞬间蹬伸，顺势将大重量杠铃爆发推过头顶',
    '顶端稳稳支撑 1 秒后，依靠三角肌与三头肌慢速离心放回锁骨，突破推举平台期'
  ]],
  ['ex_sh_mach_press', '坐姿固定器械推肩（正握/对握）', 'shoulder', 'shoulder', 'sh_press', '安全冲力竭·对握护肩', 35, 12, '固定器械', ['delts_front', 'delts_side'], ['triceps'], 'machine-shoulder-press', null, 'Leverage_Shoulder_Press', null, ['器械推肩', '器械肩推', '悍马机推肩'], [
    '调节座椅使握把起始高度约与耳朵/下巴齐平；肩不适者优先选竖把对握握法',
    '上背贴紧靠垫不拱腰变成上斜卧推，呼气匀速向上推至肘微屈',
    '组末非常适合做半程泵感或降重递减组榨干前中束'
  ]],
  ['ex_sh_mach_single', '单臂坐姿器械推肩', 'shoulder', 'shoulder', 'sh_press', '单侧专注·纠正高低肩发力', 17.5, 12, '固定器械', ['delts_front', 'delts_side'], ['triceps'], 'single-arm-machine-shoulder-press', null, 'Leverage_Shoulder_Press', null, ['单手器械推肩', '单侧推肩'], [
    '空余手抓稳扶手固定躯干，集中全部注意力感受单侧三角肌收缩发力',
    '彻底消除强侧手在双臂推肩时的代偿，平衡左右肩部围度'
  ]],
  ['ex_sh_smith_press', '史密斯坐姿推肩', 'shoulder', 'shoulder', 'sh_press', '稳定大重量·精确定位', 40, 10, '史密斯机', ['delts_front', 'delts_side'], ['triceps'], 'seated-smith-machine-shoulder-press', null, 'Smith_Machine_Overhead_Shoulder_Press', null, ['史密斯推肩', '史密斯肩推'], [
    '凳面略后移使横杆自然落向鼻尖与下巴前方，小臂全程垂直地面',
    '下放至大臂略低于水平即可发力推起，无需触碰锁骨以保持肩部持续紧绷'
  ]],
  ['ex_sh_db_single', '站姿单臂哑铃推肩', 'shoulder', 'shoulder', 'sh_press', '核心抗侧屈·功能性推肩', 15, 10, '哑铃', ['delts_front', 'delts_side'], ['triceps', 'abs'], 'one-arm-dumbbell-shoulder-press', null, 'Standing_One-Arm_Dumbbell_Press', null, ['单臂推肩', '单手哑铃推举'], [
    '双脚与肩同宽，收紧对侧腹斜肌保持脊柱绝对中立不侧歪借力',
    '沿肩胛平面单侧稳定推起，兼顾肩部围度与核心抗侧屈稳定性'
  ]],
  ['ex_sh_front_raise', '哑铃交替 / 双手前平举（前束）', 'shoulder', 'shoulder', 'sh_press', '三角肌前束孤立刻画', 10, 12, '哑铃', ['delts_front'], ['chest'], 'dumbbell-front-raise', null, 'Front_Dumbbell_Raise', 'front_raise', ['前平举', '哑铃前平举', '练前束'], [
    '自然站立沉肩，大拇指朝上（锤式对握更护肩峰）或掌心朝下握持哑铃',
    '不晃动腰腹，以前束收缩将哑铃抬至与视线齐平停顿半秒，慢速下放'
  ]],
  ['ex_sh_cable_front', '低位绳索前平举（直杆 / 麻花绳）', 'shoulder', 'shoulder', 'sh_press', '前束全程恒定张力', 12.5, 15, '绳索/龙门架', ['delts_front'], ['chest'], 'straight-bar-cable-front-raise', null, 'Front_Cable_Raise', null, ['绳索前平举', '钢线前平举'], [
    '背对低位滑轮，钢线从双腿间穿过（或面对滑轮正握），底部依然保持前束张力',
    '平稳上抬至肩高略上，离心慢控 2 秒充分雕刻前束与上胸分界线'
  ]],

  // 中束侧平举
  ['ex_sh_lat_raise', '站姿哑铃侧平举（中束王牌）', 'shoulder', 'shoulder', 'sh_side', '三角肌中束·视觉显肩宽首选', 10, 15, '哑铃', ['delts_side'], ['traps', 'delts_front'], 'lateral-raise', 'dumbbell-lateral-raise', 'Side_Lateral_Raise', null, ['侧平举', '飞鸟中束', '南瓜肩', '中束'], [
    '微俯身 10° 并死死下沉肩胛骨（绝不耸肩！），手肘固定微屈 15°',
    '在肩胛平面（双臂往前偏移约 20°~30°）向斜远方“泼水/推肘”而非向上提手腕',
    '抬至手肘与肩齐平即可，离心慢放至身体斜侧留有微距不彻底泄力'
  ]],
  ['ex_sh_seated_lat', '坐姿哑铃侧平举（零晃动严格中束）', 'shoulder', 'shoulder', 'sh_side', '杜绝惯性借力·纯粹中束灼烧', 7.5, 15, '哑铃', ['delts_side'], ['traps'], 'seated-dumbbell-lateral-raise', null, 'Seated_Side_Lateral_Raise', null, ['坐姿侧平举', '严格侧平举'], [
    '坐在平凳末端，上身微前倾，哑铃从大腿下方起始，彻底切断下肢蹬地惯性',
    '意念集中在双肘向房间两侧墙壁远处延伸，用比站姿轻 2kg 的重量打出极致灼烧感'
  ]],
  ['ex_sh_leaning_lat', '上斜凳侧卧单臂哑铃侧平举', 'shoulder', 'shoulder', 'sh_side', '拉长位峰值张力·中束下缘饱满', 7.5, 15, '哑铃', ['delts_side'], [], 'side-lying-lateral-raise', null, 'One-Arm_Incline_Lateral_Raise', null, ['侧卧侧平举', '斜板侧平举', '单臂侧平举'], [
    '侧身斜靠在 60°~70° 上斜凳或扶住龙门架身体外倾，使动作最底端就具备高阻力矩',
    '单臂抬至约水平位即可，底部到中段的三角肌中束拉伸刺激远超普通站姿侧平举'
  ]],
  ['ex_sh_cable_lat', '龙门架绳索单臂侧平举（身前/身后过线）', 'shoulder', 'shoulder', 'sh_side', '全行程无死角恒定张力', 7.5, 15, '绳索/龙门架', ['delts_side'], ['traps'], 'cable-lateral-raise', null, 'Cable_Seated_Lateral_Raise', null, ['绳索侧平举', '钢线侧平举', '身后侧平举'], [
    '滑轮调至手腕或小腿高度，一手扶稳立柱身体微外倾，钢线从身后或身前穿过',
    '从对侧髋部开始拉起，消除哑铃底端 30° 无阻力盲区，全程丝滑拉满中束'
  ]],
  ['ex_sh_mach_lat', '坐姿固定器械侧平举（双臂托肘机）', 'shoulder', 'shoulder', 'sh_side', '手肘直接发力·告别小臂酸胀', 25, 15, '固定器械', ['delts_side'], ['traps'], 'plate-loaded-lateral-raise', null, 'Machine_Lateral_Raise', null, ['器械侧平举', '飞鸟机侧平举', '托肘侧平举'], [
    '座椅调至肩关节转轴与器械转轴对齐，用大臂下端托垫发力而非手指死抓把手',
    '完全解放握力与手腕折腕问题，非常适合大组数递减直接把中束练透'
  ]],
  ['ex_sh_mach_lat_single', '单臂挂片器械侧平举', 'shoulder', 'shoulder', 'sh_side', '单侧大行程·中束深度雕刻', 12.5, 15, '挂片器械', ['delts_side'], [], 'single-arm-plate-loaded-lateral-raise', null, 'Machine_Lateral_Raise', null, ['单手器械侧平举', '悍马侧平举'], [
    '侧坐或正坐扶稳靠垫，单侧手肘顶动垫板做超过 90° 的纯净外展收缩',
    '顶峰停顿半秒，离心 3 秒慢放感受中束肌纤维逐根撕裂感'
  ]],
  ['ex_sh_upright_bb', '宽握杠铃 / 曲杆提拉（直立划船偏中束）', 'shoulder', 'shoulder', 'sh_side', '复合拉宽肩部·中束与斜方协同', 25, 12, '杠铃/曲杆', ['delts_side', 'traps'], ['biceps'], 'ez-bar-upright-row', 'barbell-upright-row', 'Upright_Barbell_Row', null, ['直立划船', '杠铃提拉', '宽握提拉'], [
    '采用与肩同宽或略宽握距（切忌超窄握拉太高导致肩峰撞击），贴近身体上提',
    '以手肘引导向两侧上方抬起，杠铃提到胸口下沿/乳头高度（大臂接近水平）即停'
  ]],
  ['ex_sh_upright_cable', '龙门架绳索直立提拉（麻花绳 / 直杆）', 'shoulder', 'shoulder', 'sh_side', '手腕舒适·中束与上背连贯刺激', 20, 15, '绳索/龙门架', ['delts_side', 'traps'], ['delts_rear', 'biceps'], 'cable-upright-row', null, 'Upright_Cable_Row', null, ['绳索提拉', '麻花绳直立划船'], [
    '低位滑轮挂麻花绳，身体微后仰抵抗拉力，提拉时双手顺势向两侧分拉',
    '比直杆杠铃对腕关节和肩关节更加自由友好，中束充血极快'
  ]],

  // 后束、面拉与反向飞鸟
  ['ex_sh_face_pull', '绳索面拉（Face Pull·后束与肩袖外旋）', 'shoulder', 'shoulder', 'sh_rear', '体态救星·后束立体与卧推护肩必练', 20, 15, '绳索/麻花绳', ['delts_rear', 'traps'], ['biceps'], 'face-pull', null, 'Face_Pull', null, ['面拉', '绳索面拉', '脸拉', 'face pull', '后束面拉'], [
    '滑轮调至上胸或额头高度，双手大拇指朝后（对握/反握绳头）抓握麻花绳后退站稳',
    '不要拉向胸口变划船！手肘高抬向两侧打开，同时将绳结向额头/眉心方向分拉并做肩外旋（顶峰亮出双拳像展示二头肌）',
    '顶峰停顿 1 秒强烈挤压三角肌后束与冈下肌/小圆肌，彻底改善圆肩并守护卧推肩关节'
  ]],
  ['ex_sh_db_face_pull', '上斜 / 俯身哑铃面拉（后束外旋）', 'shoulder', 'shoulder', 'sh_rear', '无龙门架替代·后束与外旋肌群', 6, 15, '哑铃', ['delts_rear', 'traps'], [], 'dumbbell-face-pull', null, 'Reverse_Flyes_With_External_Rotation', null, ['哑铃面拉', '俯身外旋提拉'], [
    '胸贴 30°~45° 上斜凳或俯身 60°，双手持轻哑铃自然下垂',
    '屈肘外展上提的同时转动手腕做肩外旋（顶峰呈 W 字型），精准轰炸后束与肩袖'
  ]],
  ['ex_sh_rev_fly', '蝴蝶机反向飞鸟（Reverse Pec Deck）', 'shoulder', 'shoulder', 'sh_rear', '后束孤立之王·零腰背负担', 25, 15, '蝴蝶机', ['delts_rear'], ['traps'], 'machine-reverse-fly', null, 'Reverse_Machine_Flyes', null, ['蝴蝶机反向飞鸟', '反向飞鸟', '反飞', '器械后束', '蝴蝶机后束'], [
    '反坐胸贴靠垫，调座椅使握把与肩同高；手心朝下横握或对握（横握内旋更孤立后束）',
    '关键秘诀：先轻微“打开肩胛”不死死夹紧斜方肌，想象用手肘向身体侧后方画大圆弧推开空气',
    '拉至大臂与躯干呈一条直线即可（向后过度死夹就变成中斜方借力了），慢速还原保张力'
  ]],
  ['ex_sh_cable_rev_fly', '龙门架绳索交叉反向飞鸟（站姿后束）', 'shoulder', 'shoulder', 'sh_rear', '钢线顺应肌纤维走向·后束雕刻', 7.5, 15, '绳索/龙门架', ['delts_rear'], ['traps'], 'cable-reverse-fly', null, 'Cable_Rear_Delt_Fly', null, ['绳索反向飞鸟', '龙门架后束', '交叉拉后束', '绳索反飞'], [
    '两侧滑轮调至略高于肩，左手直接抓右侧钢线球头、右手抓左侧球头（免把手更顺手）',
    '沉肩微屈肘，沿斜向后下方约 30° 轨迹双臂展开（完美契合三角肌后束肌纤维斜向走向）',
    '全程不耸肩不后仰，享受顶峰后束如小球般鼓起的立体收缩感'
  ]],
  ['ex_sh_low_cable_rear', '俯身低位单臂 / 双臂绳索后束飞鸟', 'shoulder', 'shoulder', 'sh_rear', '高清视频同款·底端强拉伸后束', 5, 15, '绳索/龙门架', ['delts_rear'], ['traps'], 'rear-delt-fly', 'bent-over-low-pulley-rear-delt-fly', 'Cable_Rear_Delt_Fly', null, ['俯身绳索飞鸟', '单臂绳索后束'], [
    '低位滑轮，屈髋俯身接近与地面平行，非训练手扶膝或立柱稳定躯干',
    '手肘微屈向侧上方画弧拉起钢线，从身前过线位一直维持后束张力'
  ]],
  ['ex_sh_bent_fly', '俯身哑铃反向飞鸟（站姿 / 坐姿俯身）', 'shoulder', 'shoulder', 'sh_rear', '自由重量经典后束孤立', 7.5, 15, '哑铃', ['delts_rear'], ['traps'], 'dumbbell-reverse-fly', null, 'Seated_Bent-Over_Rear_Delt_Raise', null, ['俯身飞鸟', '哑铃后束', '坐姿俯身飞鸟'], [
    '屈髋俯身胸口贴近大腿（坐姿胸贴大腿可彻底防摇晃），小拇指略朝外微内旋握铃',
    '手肘微屈向两侧斜前方约 15° 展开而非往腰后夹，专注三角肌后束孤立发力'
  ]],
  ['ex_sh_bb_rear_row', '宽握杠铃 / 哑铃后束划船（肘外展拉向锁骨）', 'shoulder', 'shoulder', 'sh_rear', '大重量打造 3D 后束厚度', 25, 12, '杠铃/哑铃', ['delts_rear', 'traps'], ['biceps'], 'barbell-rear-delt-row', null, 'Barbell_Rear_Delt_Row', null, ['后束划船', '宽握后束划船', '哑铃后束提拉'], [
    '俯身约 60°~75°，与练背划船不同：大臂向外打开与躯干呈 60°~80° 夹角',
    '将杠铃或哑铃朝上胸/锁骨位置提拉，能用远大于飞鸟的负荷增厚三角肌后束与中上背'
  ]],

  // Y举、肩袖稳定与斜方耸肩
  ['ex_sh_inc_y_raise', '上斜凳哑铃 Y 字举（Y举·下斜方与前锯肌）', 'shoulder', 'shoulder', 'sh_y_trap', 'Y举经典·激活下斜方稳固肩胛防弹肩', 4, 15, '哑铃', ['traps', 'delts_side'], ['delts_front', 'delts_rear'], 'trx-y-fly', null, 'Front_Incline_Dumbbell_Raise', null, ['y举', 'Y举', 'y字举', 'Y字举', '上斜y举', '哑铃y举', '下斜方肌', 'y raise'], [
    '斜凳调至 30°~45°，俯卧胸贴靠垫，双手大拇指朝上握持轻量哑铃（2~5kg 即可，切忌贪重！）',
    '先主动做“肩胛下沉后缩”避免上斜方耸肩，双臂向头顶斜前方呈 45° 夹角（标准英文字母 Y 型）直臂抬起',
    '在最高点与耳朵齐平处停顿 1~2 秒感受肩胛下角（中下斜方肌）强烈酸缩，改善翼状肩胛与推肩卡顿神技'
  ]],
  ['ex_sh_cable_y_raise', '龙门架绳索交叉 Y 字举（站姿 Y 举）', 'shoulder', 'shoulder', 'sh_y_trap', '恒定钢线阻力·中束上沿与下斜方', 5, 15, '绳索/龙门架', ['traps', 'delts_side'], ['delts_rear'], 'cable-front-raise', null, 'Cable_Rear_Delt_Fly', null, ['绳索y举', '龙门架y举', '站姿y举', '交叉y字举'], [
    '双侧滑轮调至膝盖高度，左右手交叉抓握对侧钢线球头，沉肩收肋骨站稳',
    '双臂沿斜上方 45° 轨迹向外上方展开成“Y”字型，在顶峰主动下压肩胛骨停顿 1 秒',
    '相比哑铃在动作起始段就有柔和持续张力，同时打磨中束与下斜方衔接度'
  ]],
  ['ex_sh_trx_y_fly', 'TRX 悬挂带 / 俯身自重 Y 字飞鸟', 'shoulder', 'shoulder', 'sh_y_trap', '自重功能性 Y 举·上背姿态雕刻', 0, 15, 'TRX悬挂带/自重', ['traps', 'delts_rear'], ['delts_side', 'abs'], 'trx-y-fly', null, 'Straight_Raises_on_Incline_Bench', null, ['自重y举', 'trx y举', '俯卧ytw', 'ytwl'], [
    '双手握住 TRX 把手身体后倾绷直核心（或俯卧垫上做徒手 YTWL），大拇指朝后上方',
    '保持双臂伸直向上张开成 Y 字将身体拉起，全程脖颈放松不耸肩'
  ]],
  ['ex_sh_band_pull_apart', '弹力带胸前水平拉断（T/W 字激活后束与中斜方）', 'shoulder', 'shoulder', 'sh_y_trap', '随时热身神技·纠正圆肩驼背', 0, 20, '弹力带', ['delts_rear', 'traps'], ['delts_side'], 'band-pull-apart', null, 'Band_Pull_Apart', null, ['弹力带后束', '水平拉断', 'T字举'], [
    '双手与肩同宽正握或反握弹力带前平举，沉肩后靠后束与中斜方夹紧将弹力带水平拉向胸口'
  ]],
  ['ex_sh_ext_rot', '龙门架绳索 / 弹力带肩袖外旋（L字外旋）', 'shoulder', 'shoulder', 'sh_y_trap', '卧推推肩前必做热身·冈下肌小圆肌', 5, 15, '绳索/弹力带', ['delts_rear'], ['traps'], 'cable-external-rotation', null, 'External_Rotation_with_Cable', null, ['肩外旋', '肩袖热身', '招财猫', 'L字外旋'], [
    '侧对滑轮（与手肘同高），大臂夹紧肋骨（可在腋下夹毛巾防离开），屈肘 90°',
    '以大臂为纯转轴，缓慢向外旋转小臂至极限停顿 1 秒，严禁大重量拉拽，推胸推肩前做 2 组防伤极佳'
  ]],
  ['ex_bk_shrug', '站姿哑铃耸肩（上斜方肌）', 'shoulder', 'shoulder', 'sh_y_trap', '上斜方饱满度·颈肩力量感', 25, 15, '哑铃', ['traps'], ['forearms'], 'db-shrug', 'dumbbell-shrug', 'Dumbbell_Shrug', null, ['哑铃耸肩', '斜方肌耸肩', '耸肩'], [
    '双手持大重量哑铃自然垂于体侧，上身略微前倾约 10° 更顺应上斜方肌纤维方向',
    '双肩笔直朝耳垂后上方耸起（不要画圈转肩以免磨损锁骨关节），顶峰停顿 1~2 秒再慢放拉伸'
  ]],
  ['ex_sh_bb_shrug', '杠铃 / 史密斯耸肩（含身前与背后变式）', 'shoulder', 'shoulder', 'sh_y_trap', '大负重强化斜方肌群', 60, 12, '杠铃/史密斯', ['traps'], ['forearms'], 'shrug', 'barbell-shrug', 'Barbell_Shrug', null, ['杠铃耸肩', '史密斯耸肩', '背后耸肩'], [
    '双手与肩同宽正握（可戴助力带解放小臂），收紧核心，用斜方肌直接向上提拉肩带',
    '每次在最高点静力挤压 1 秒，离心充分下沉肩胛体会斜方肌拉长'
  ]],
  ['ex_sh_inc_shrug', '上斜凳胸支撑哑铃耸肩（中上斜方厚度）', 'shoulder', 'shoulder', 'sh_y_trap', '斜向后缩·立体中上背与斜方', 20, 15, '哑铃', ['traps'], ['delts_rear'], 'chest-supported-dumbbell-shrug', null, 'Dumbbell_Incline_Shoulder_Raise', null, ['上斜耸肩', '胸支撑耸肩', '中斜方'], [
    '胸贴 45° 上斜凳，双臂自然垂直地面握铃，沿斜后上方将肩胛骨向脊柱深深聚拢耸起',
    '兼顾上斜方与中斜方菱形肌，塑造从侧面看极显厚实的立体上背'
  ]],
  ['ex_sh_plate_shrug', '挂片固定器械站姿 / 坐姿耸肩', 'shoulder', 'shoulder', 'sh_y_trap', '手柄位于体侧·完美力学轨迹', 40, 15, '挂片耸肩机', ['traps'], ['forearms'], 'plate-loaded-shrug', null, 'Leverage_Shrug', null, ['器械耸肩', '斜方肌机'], [
    '双手对握体侧把手释放下肢与裆部阻碍，全力向上缩颈挤压斜方肌顶峰停顿'
  ]],

  // ==================== 三、背部 (Back · 28款) ====================
  ['ex_bk_lat_wide', '正手宽握高位下拉（背阔宽度主项）', 'back', 'back', 'bk_vertical', '倒三角宽度·大圆肌与上背阔', 45, 10, '高位下拉机', ['lats'], ['biceps', 'traps', 'delts_rear'], 'lat-pulldown', 'lat-pull-down', 'Wide-Grip_Lat_Pulldown', null, ['高位下拉', '宽握下拉', '拉背'], [
    '大腿卡紧海绵轴，握距约为肩宽 1.5 倍（半握大拇指同侧能减少小臂代偿）',
    '启动前先做“沉肩挺胸”，上身微后仰 15°，想象用手肘往裤兜方向压，把横杆拉至锁骨上胸',
    '离心放回时让背阔肌被动拉长展开，但保持肩关节受控不脱臼耸死'
  ]],
  ['ex_bk_lat_close', '对握 / V把窄距高位下拉（下背阔拉伸）', 'back', 'back', 'bk_vertical', '背阔肌下缘延伸·大行程收缩', 45, 10, '高位下拉机', ['lats'], ['biceps', 'traps'], 'v-bar-lat-pulldown', null, 'Close-Grip_Front_Lat_Pulldown', null, ['窄握下拉', 'V把下拉', '对握下拉'], [
    '换装 V 型对握把或平行对握杆，挺高胸骨微后仰',
    '双肘紧贴身体两侧向下后方拉至下胸骨，底端充分挤压背阔肌下缘腰际连接处'
  ]],
  ['ex_bk_lat_rev', '反手与肩同宽高位下拉', 'back', 'back', 'bk_vertical', '下背阔肌纤维高募集·二头协同', 45, 10, '高位下拉机', ['lats'], ['biceps'], 'reverse-grip-lat-pulldown', null, 'Underhand_Cable_Pulldowns', null, ['反手下拉', '反握高位下拉'], [
    '掌心朝向自己握住直杆（与肩同宽），大臂自然贴紧躯干前侧平面下压手肘',
    '反手位使大臂天然处于外旋内收黄金轨迹，对背阔肌下部纵向拉伸与顶峰收缩极佳'
  ]],
  ['ex_bk_lat_single', '单臂绳索 / 悍马机高位下拉', 'back', 'back', 'bk_vertical', '单侧极致挤压·改善大小背', 20, 12, '单把下拉/悍马机', ['lats'], ['biceps'], 'one-arm-lat-pulldown', null, 'One_Arm_Lat_Pulldown', null, ['单臂下拉', '单手高位下拉', '悍马下拉'], [
    '单膝跪地或侧坐下拉机，躯干向训练侧微侧屈配合手肘深深顶向同侧髂骨（腰窝）',
    '能拉出双臂动作无法企及的背阔肌最底部极致缩短感'
  ]],
  ['ex_bk_pullup', '正手标准引体向上（自重 / 负重）', 'back', 'back', 'bk_vertical', '上肢垂直拉力黄金标准', 0, 8, '单杠/负重腰带', ['lats'], ['biceps', 'traps', 'forearms', 'abs'], 'pull-up', 'wide-grip-pull-up', 'Pullups', null, ['引体向上', '正手引体', '拉单杠'], [
    '双手约 1.3~1.5 倍肩宽握杠，核心微收防身体前后摆荡',
    '先下沉肩胛骨启动，挺胸迎向单杠拉至下巴过杠，慢速下放至手臂接近伸直'
  ]],
  ['ex_bk_chinup', '反手 / 对握窄距引体向上', 'back', 'back', 'bk_vertical', '背阔与肱二头双重强化', 0, 8, '单杠', ['lats', 'biceps'], ['traps', 'forearms', 'abs'], 'chin-ups', null, 'Chin-Up', null, ['反手引体', '对握引体'], [
    '掌心朝己或平行对握，肩关节压力更小且屈肘力臂更有利，更容易拉满全程高次数'
  ]],
  ['ex_bk_pullup_assist', '器械辅助引体向上（配重跪垫）', 'back', 'back', 'bk_vertical', '标准动作定型·背肌容量轰炸', 25, 10, '辅助引体机', ['lats'], ['biceps', 'traps'], 'assisted-pull-ups', null, 'Band_Assisted_Pull-Up', null, ['辅助引体', '器械引体', '弹力带引体'], [
    '借助配重抵消部分体重，专注用“沉肩压肘”而非小臂硬拽完成每一次高质量全程引体'
  ]],
  ['ex_bk_scap_pull', '单杠肩胛引体 / 悬垂激活（练背热身必做）', 'back', 'back', 'bk_vertical', '唤醒下斜方与肩胛下沉发力感', 0, 12, '单杠', ['traps', 'lats'], ['forearms'], 'scapular-pull-ups', null, 'Scapular_Pull-Ups', null, ['肩胛引体', '沉肩激活'], [
    '全程手肘完全伸直不屈肘，仅靠向下压沉肩胛骨将身体垂直拔高 5~8cm，停顿 1 秒还原，练背前 2 组立竿见影找到背发力'
  ]],

  // 划船
  ['ex_bk_bb_row', '传统杠铃俯身划船（正握）', 'back', 'back', 'bk_row', '全背厚度基石·核心后链协同', 50, 8, '杠铃', ['lats', 'traps'], ['lower_back', 'biceps', 'delts_rear'], 'barbell-row', 'bent-over-row', 'Bent_Over_Barbell_Row', null, ['杠铃划船', '俯身划船'], [
    '屈髋俯身约 45°~60°，背部挺直绝不弓腰，膝盖微屈稳定重心',
    '杠铃贴着大腿前侧向肚脐/下腹方向拉起（偏背阔）或向胸下沿拉起（偏中上背斜方）'
  ]],
  ['ex_bk_bb_rev_row', '反手杠铃俯身划船（多里安·耶茨式）', 'back', 'back', 'bk_row', '大臂贴肋·下背阔肌厚度王牌', 50, 10, '杠铃', ['lats'], ['biceps', 'traps', 'lower_back'], 'reverse-grip-bent-over-row', null, 'Reverse_Grip_Bent-Over_Rows', null, ['反手划船', '反握杠铃划船', '耶茨划船'], [
    '躯干约 60°~70° 俯身，双手反握与肩同宽，手肘紧擦腰侧向小腹拉紧挤压背阔下部'
  ]],
  ['ex_bk_pendlay', '潘德雷爆发杠铃划船（Pendlay Row）', 'back', 'back', 'bk_row', '每拍落地归零·背部纯粹爆发力', 50, 6, '杠铃', ['lats', 'traps'], ['lower_back', 'delts_rear', 'biceps'], 'pendlay-row', null, 'Pendlay_Rown', null, ['潘德雷划船', '落地划船'], [
    '躯干近乎与地面完全平行，每一下都从地面静止状态爆发拉触下胸，再放回地面停顿归零'
  ]],
  ['ex_bk_tbar', 'T 杆俯身划船 / 悍马机 T 杆划船', 'back', 'back', 'bk_row', '中背沟壑雕刻·对握大重量', 40, 10, 'T杆/地雷管器械', ['lats', 'traps'], ['biceps', 'lower_back', 'delts_rear'], 't-bar-row', 'machine-t-bar-row', 'Lying_T-Bar_Row', null, ['t杆划船', 'T杠划船', '地雷管划船'], [
    '利用 V 把或宽把拉动 T 杆，小直径杠铃片或专用机能获得比杠铃更大的胸前收缩行程',
    '顶峰主动夹紧两侧肩胛骨，把中背菱形肌与中下斜方练出立体凹凸感'
  ]],
  ['ex_bk_db_row', '单臂哑铃划船（扶凳锯木式）', 'back', 'back', 'bk_row', '单侧背阔全长拉开与向后划弧', 22.5, 10, '哑铃', ['lats'], ['traps', 'biceps', 'delts_rear'], 'single-arm-db-row', null, 'One-Arm_Dumbbell_Row', null, ['单臂划船', '哑铃划船'], [
    '一手一膝撑稳平凳保持脊柱水平，下放时允许单侧背阔向前下方适度拉伸',
    '不要垂直往上提手腕变弯举！想象用手肘呈圆弧状往髋骨后上方“锯”过去'
  ]],
  ['ex_bk_chest_db_row', '上斜凳俯卧双哑铃划船（海豹划船）', 'back', 'back', 'bk_row', '零腰背代偿·双侧中背与背阔平衡轰炸', 15, 12, '哑铃+上斜凳', ['traps', 'lats'], ['delts_rear', 'biceps'], 'chest-supported-db-row', null, 'Dumbbell_Incline_Row', null, ['海豹划船', '上斜哑铃划船', '趴凳划船'], [
    '胸腹紧贴 30°~45° 上斜凳，双臂悬垂后直接往髋部方向拉起双哑铃，腰椎零负担'
  ]],
  ['ex_bk_chest_row', '胸支撑固定器械划船（坐姿悍马划船）', 'back', 'back', 'bk_row', '零腰椎压力·纯粹背部挤压', 45, 12, '胸支撑划船机', ['traps', 'lats'], ['delts_rear', 'biceps'], 'chest-supported-machine-row', null, 'Leverage_Iso_Row', null, ['胸支撑划船', '器械划船', '坐姿器械划船', '悍马划船'], [
    '胸口严密贴住软垫完全卸除下背部支撑负担，窄对握偏背阔下缘，宽横握偏中上背与后束',
    '深蹲硬拉次日下背疲劳时，此动作是安全冲击背部大容量的首选'
  ]],
  ['ex_bk_cable_row', '坐姿窄握绳索划船（V把）', 'back', 'back', 'bk_row', '背阔与中背经典·持续水平张力', 45, 10, '坐姿划船机', ['lats', 'traps'], ['biceps', 'lower_back'], 'seated-cable-row', 'seated-cable-row', 'Seated_Cable_Rows', null, ['坐姿划船', '绳索划船', '低位划船'], [
    '双膝微屈踩稳踏板，腰背挺直固定（不要像划赛艇一样大幅度前后甩腰借力）',
    '前送时感受肩胛适度前引拉伸背肌，后拉至下腹部时挺胸夹背停顿 1 秒'
  ]],
  ['ex_bk_cable_wide_row', '坐姿宽握绳索划船（直杆 / 宽对握把）', 'back', 'back', 'bk_row', '专攻中上背厚度·菱形肌与后束', 40, 12, '坐姿划船机', ['traps', 'delts_rear'], ['lats', 'biceps'], 'wide-grip-seated-cable-row', null, 'Seated_Cable_Rows', null, ['宽握坐姿划船', '上背划船', '大飞鸟把划船'], [
    '选用带两端弯角的宽握杆，手肘向外打开约 45°~60°，朝胸骨下沿拉起并强力挤压上背'
  ]],
  ['ex_bk_cable_single_row', '单臂半跪 / 坐姿绳索划船', 'back', 'back', 'bk_row', '超长拉伸与旋体收缩背阔', 20, 12, '绳索/龙门架', ['lats'], ['biceps', 'traps'], 'one-arm-seated-cable-row', null, 'Seated_One-arm_Cable_Pulley_Rows', null, ['单臂绳索划船', '半跪单臂划船'], [
    '滑轮调至中低位，起始掌心朝下充分前伸拉长背阔，向后拉时顺势外旋至掌心朝内紧贴腰侧'
  ]],
  ['ex_bk_smith_row', '史密斯机俯身划船', 'back', 'back', 'bk_row', '轨迹固定·专注意念泵感', 45, 10, '史密斯机', ['lats', 'traps'], ['biceps', 'lower_back'], 'smith-machine-bent-over-row', null, 'Smith_Machine_Bent_Over_Row', null, ['史密斯划船'], [
    '固定轨道让你无需分心前后平衡，俯身拉向下腹区域，慢放快拉感受背阔肌整体充血'
  ]],
  ['ex_bk_inv_row', '自重反向划船（史密斯横杆 / 吊环澳式引体）', 'back', 'back', 'bk_row', '自重水平拉力·肩胛控制', 0, 12, '横杆/吊环', ['traps', 'lats'], ['biceps', 'delts_rear', 'abs'], 'inverted-row', null, 'Inverted_Row', null, ['澳式引体', '反向划船', '自重划船'], [
    '仰卧悬垂于齐腰高横杆下方，全身绷成直线，挺胸将胸口拉触横杆'
  ]],

  // 背阔孤立与竖脊肌
  ['ex_bk_straight_arm', '站姿直臂绳索下压（直杆 / 麻花绳）', 'back', 'back', 'bk_iso', '零二头参与·纯粹背阔肌孤立激活', 20, 15, '绳索/龙门架', ['lats'], ['triceps', 'abs'], 'straight-arm-pulldown', 'straight-arm-lat-pull-down', 'Straight-Arm_Pulldown', null, ['直臂下压', '直臂下拉', '孤立背阔'], [
    '屈髋微俯身约 30°，手肘微屈固定死角度（切勿屈伸手肘变成三头下压！）',
    '以肩关节为轴，用腋下背阔肌发力将横杆或麻花绳呈大圆弧压向大腿前侧，练背前激活或收尾必做'
  ]],
  ['ex_bk_pullover_bar', '仰卧曲杆 / 杠铃上拉（Pullover·背阔拉伸）', 'back', 'back', 'bk_iso', '背阔肌上端连接处深度拉长', 20, 12, 'EZ曲杆/杠铃', ['lats'], ['chest', 'triceps'], 'ez-bar-pullover', null, 'Bent-Arm_Barbell_Pullover', null, ['曲杆上拉', '杠铃仰卧上拉'], [
    '平躺长凳持曲杆，保持大臂适度微屈，向头后深放拉开腋下大圆肌与背阔肌，再用背阔压回腹部上方'
  ]],
  ['ex_bk_rack_pull', '架上硬拉（膝盖上方半程硬拉）', 'back', 'back', 'bk_iso', '超负荷强化全背厚度与握力斜方', 90, 6, '深蹲架+杠铃', ['traps', 'lower_back'], ['lats', 'glutes', 'forearms'], 'rack-pull', null, 'Rack_Pulls', null, ['架上拉', '半程硬拉'], [
    '安全销设在膝盖附近高度，收紧背阔贴腿拉起至身体直立并锁定肩胛，免除地面启动下肢消耗'
  ]],
  ['ex_bk_hyperext', '45° 罗马椅山羊挺身（竖脊肌 / 后链）', 'back', 'back', 'bk_iso', '腰背耐力铠甲·预防久坐腰痛', 10, 15, '罗马椅/杠铃片', ['lower_back'], ['glutes', 'hamstrings'], 'good-morning', 'hyperextension', 'Hyperextensions_Back_Extensions', null, ['山羊挺身', '罗马椅挺身', '练腰', '竖脊肌'], [
    '卡垫调至髋骨折痕下方，脊柱保持中立位像折页一样以髋关节屈伸（不要过度反弓甩腰！）',
    '顶峰身体呈一条直线即可，怀抱杠铃片可进阶提升下背与臀腿后链力量'
  ]],

  // ==================== 四、臀腿下肢 (Legs · 35款) ====================
  ['ex_lg_squat', '杠铃颈后深蹲（高杠 / 低杠）', 'legs', 'legs', 'lg_quad', '下肢力量之王·全身合成代谢引擎', 70, 6, '杠铃', ['quads', 'glutes'], ['hamstrings', 'lower_back', 'abs'], 'squat', 'barbell-back-squat', 'Barbell_Squat', 'back_squat', ['深蹲', '杠铃深蹲', '负重深蹲'], [
    '深吸气入腹腔做 360° 瓦氏腹压支撑腰椎，杠铃稳压斜方肌（高杠）或三角肌后束（低杠）',
    '屈髋屈膝同步下蹲，膝盖始终对准第 2~3 脚趾方向不内扣，蹲至大腿平行或略低于水平',
    '全脚掌均衡踩地发力站起，穿过粘滞点后短促呼气'
  ]],
  ['ex_lg_front_squat', '杠铃颈前深蹲（Front Squat）', 'legs', 'legs', 'lg_quad', '躯干直立·股四头与上背核心强刺激', 55, 8, '杠铃', ['quads'], ['glutes', 'abs', 'traps'], 'front-squat', null, 'Front_Barbell_Squat', null, ['前蹲', '颈前深蹲'], [
    '采用高翻握法或双手交叉托杆压在锁骨前束槽内，全程高抬双肘防止杠铃前滚',
    '躯干比颈后蹲更垂直，腰椎剪切力更小，火力全开轰炸大腿前侧股四头肌'
  ]],
  ['ex_lg_smith_squat', '史密斯机深蹲（脚微前移偏臀腿/垂直偏股四）', 'legs', 'legs', 'lg_quad', '轨迹稳定·安全榨干下肢力竭', 60, 10, '史密斯机', ['quads', 'glutes'], ['hamstrings'], 'smith-machine-squat', null, 'Smith_Machine_Squat', null, ['史密斯深蹲', '固定杠深蹲'], [
    '双脚位于杆正下方略前 10cm 侧重股四头；再往前迈一步垂直小腿则更侧重臀大肌',
    '旋转挂钩解锁后保持核心绷紧慢下快起，无需担心力竭平衡问题'
  ]],
  ['ex_lg_goblet', '哑铃 / 壶铃高脚杯深蹲（Goblet Squat）', 'legs', 'legs', 'lg_quad', '改善深蹲深度与髋关节活动度', 24, 12, '哑铃/壶铃', ['quads', 'glutes'], ['abs'], 'goblet-squat', null, 'Goblet_Squat', null, ['高脚杯深蹲', '抱铃深蹲'], [
    '双手托住哑铃一端紧贴胸前配重，天生帮助躯干挺直不前趴，轻松蹲到底部全幅度'
  ]],
  ['ex_lg_heel_squat', '垫跟杠铃 / 哑铃深蹲（股四内侧水滴肌）', 'legs', 'legs', 'lg_quad', '增大膝屈行程·专攻股内侧肌', 50, 10, '杠铃/哑铃+斜板', ['quads'], ['glutes'], 'heel-elevated-squat', null, 'Narrow_Stance_Squats', null, ['垫脚跟深蹲', '斜板深蹲', '水滴肌'], [
    '脚后跟踩在斜板或小杠铃片上，弥补踝背屈受限，让膝盖自然前移实现股四头肌超全幅折叠'
  ]],
  ['ex_lg_sissy_squat', '西斯深蹲 / 罗马椅西斯蹲（Sissy Squat）', 'legs', 'legs', 'lg_quad', '极度拉长股直肌·健美大腿前侧雕琢', 0, 12, '西斯深蹲架/自重', ['quads'], ['abs'], 'sissy-squat', null, 'Sissy_Squat', null, ['西斯深蹲', '股直肌'], [
    '锁定大腿与躯干始终成一条斜直线向后下倒（严禁屈髋翘屁股），纯靠膝关节前移折叠与伸展推起'
  ]],
  ['ex_lg_hack', '器械哈克深蹲（Hack Squat）', 'legs', 'legs', 'lg_quad', '背部靠死零借力·健美大腿围度必练', 60, 10, '哈克深蹲机', ['quads'], ['glutes'], 'hack-squat', 'machine-hack-squat', 'Hack_Squat', null, ['哈克深蹲', '哈克机'], [
    '腰臀和后背死死贴紧靠垫（绝不悬空翘屁股！），双脚放踏板中下部偏股四头，放上部偏臀腿',
    '下放到底部充分折叠膝关节，推起至膝盖微屈保留张力切勿暴力弹直锁死膝盖'
  ]],
  ['ex_lg_press', '45° 倒蹬机（标准站距腿举）', 'legs', 'legs', 'lg_quad', '下肢大吨位容量王牌', 120, 10, '45°倒蹬机', ['quads', 'glutes'], ['hamstrings'], 'leg-press', 'leg-press', 'Leg_Press', null, ['倒蹬', '腿举', '蹬腿机'], [
    '臀部与下腰全程严禁卷起离开坐垫（下放深度以骨盆不翻转卷屁股为红线，保护腰椎间盘！）',
    '双手拉紧座椅两侧握把把自己拉进座位，蹬起时膝盖永远保留 5° 微屈绝不反弓锁死！'
  ]],
  ['ex_lg_press_horiz', '坐姿水平推蹬机（Horizontal Leg Press）', 'legs', 'legs', 'lg_quad', '上下器械安全方便·中等负荷容量泵感', 70, 12, '水平蹬腿机', ['quads', 'glutes'], ['hamstrings'], 'horizontal-leg-press', null, 'Leg_Press', null, ['坐姿蹬腿', '水平腿举'], [
    '无需搬运大量杠铃片，插销即可快速做腿部超级递减组，推直同样留 5° 微屈防伤膝'
  ]],
  ['ex_lg_press_narrow', '窄距低脚位倒蹬（偏股四外侧弧度）', 'legs', 'legs', 'lg_quad', '雕塑大腿外侧股外侧肌外翻曲线', 100, 12, '45°倒蹬机', ['quads'], ['glutes'], 'close-stance-leg-press', null, 'Narrow_Stance_Leg_Press', null, ['窄距倒蹬', '股外侧肌'], [
    '双脚间距收窄至一拳宽、位置偏踏板中下方，最大化膝关节伸展做功，强化大腿外侧线条'
  ]],
  ['ex_lg_press_single', '单腿器械腿举 / 单腿倒蹬', 'legs', 'legs', 'lg_quad', '精准纠正左右腿力量围度差', 50, 12, '倒蹬机/水平蹬腿机', ['quads', 'glutes'], ['hamstrings'], 'single-leg-press', null, 'Single-Leg_Press', null, ['单腿倒蹬', '单腿蹬腿'], [
    '单脚踩在踏板偏中轴位置，膝盖对准脚尖轨迹平稳屈伸，消除双腿蹬时强侧腿偷偷多出力'
  ]],
  ['ex_lg_ext', '坐姿腿屈伸（双腿孤立股四头）', 'legs', 'legs', 'lg_quad', '股直肌与水滴肌分离度雕刻', 45, 15, '腿屈伸机', ['quads'], [], 'leg-extension', null, 'Leg_Extensions', null, ['腿屈伸', '踢腿机', '大腿前侧'], [
    '靠背调至膝关节中心对准器械转轴，双手抓紧扶手把屁股钉在坐垫上',
    '勾起脚尖向上踢直，顶峰用力绷紧大腿前侧停顿 1 秒，慢速回放 2 秒'
  ]],
  ['ex_lg_ext_single', '单腿坐姿腿屈伸', 'legs', 'legs', 'lg_quad', '单侧顶峰强挤压·膝关节康复强化', 20, 15, '腿屈伸机', ['quads'], [], 'single-leg-extension', null, 'Single-Leg_Leg_Extension', null, ['单腿屈伸'], [
    '单腿独立完成全程踢伸，神经募集度更高，组间左右交替几乎无需额外休息'
  ]],

  // 腘绳与硬拉后链
  ['ex_lg_deadlift', '传统杠铃硬拉', 'legs', 'legs', 'lg_ham', '全身后链绝对力量王牌', 90, 5, '杠铃', ['hamstrings', 'glutes', 'lower_back'], ['quads', 'traps', 'forearms', 'lats'], 'deadlift', null, 'Barbell_Deadlift', null, ['硬拉', '传统硬拉'], [
    '杠铃杆对准足弓正上方（距胫骨约 2~3cm），握杠沉肩压背阔“拔除杠铃余量”听到咔哒声再发力',
    '前半程像蹬地把地板推走，杠铃过膝后臀部果断前顶锁定（顶端夹臀站直即可，不要向后过度仰腰！）'
  ]],
  ['ex_lg_sumo_dl', '杠铃相扑硬拉（宽站距）', 'legs', 'legs', 'lg_ham', '缩短躯干力臂·臀腿与内收肌齐发力', 90, 5, '杠铃', ['glutes', 'quads', 'hamstrings'], ['lower_back', 'traps', 'forearms'], 'sumo-deadlift', null, 'Sumo_Deadlift', null, ['相扑硬拉', '宽距硬拉'], [
    '超宽站距脚尖外展约 45°，双手在双腿内侧垂直握杠，开髋外推双膝保持脊柱更挺拔拉起'
  ]],
  ['ex_lg_hex_dl', '六角杠（陷阱杠）硬拉', 'legs', 'legs', 'lg_ham', '重心居中腰椎超友好·爆发力首选', 90, 6, '六角杠', ['quads', 'glutes', 'hamstrings'], ['traps', 'lower_back', 'forearms'], 'hex-bar-deadlift', null, 'Trap_Bar_Deadlift', null, ['六角杠硬拉', '环形杠硬拉'], [
    '人站在六角框正中心对握高把或平把，阻力中心与人体重心重合，兼具深蹲与硬拉双重收益且极护腰'
  ]],
  ['ex_lg_rdl', '杠铃罗马尼亚硬拉（RDL·后链核心）', 'legs', 'legs', 'lg_ham', '腘绳肌与臀大肌离心拉长黄金动作', 65, 8, '杠铃', ['hamstrings', 'glutes'], ['lower_back', 'lats', 'forearms'], 'romanian-deadlift', 'stiff-leg-deadlift', 'Romanian_Deadlift', null, ['罗马尼亚硬拉', 'rdl', '直腿硬拉'], [
    '膝盖微屈 15° 后锁死角度不再继续下蹲！主动把屁股直直往身后墙壁顶出去（纯髋铰链 Hip Hinge）',
    '杠铃紧贴大腿与小腿前侧滑落至胫骨中段（感受到大腿后侧腘绳肌拉到极限即停，绝不靠弓腰往下够！）',
    '呼气用臀部与大腿后侧发力把髋往前推直还原'
  ]],
  ['ex_lg_db_rdl', '哑铃罗马尼亚硬拉（双腿 / 单腿扶墙）', 'legs', 'legs', 'lg_ham', '自由握距·臀腿交界微笑线雕刻', 22.5, 10, '哑铃', ['hamstrings', 'glutes'], ['lower_back'], 'dumbbell-romanian-deadlift', null, 'Romanians_With_Dumbbells', null, ['哑铃硬拉', '哑铃rdl', '单腿硬拉'], [
    '双手持哑铃贴大腿外侧偏前滑下，下背部全程挺直锁紧，专注感受臀腿连接处的深度拉伸与收缩'
  ]],
  ['ex_lg_good_morning', '杠铃早安式体前屈（Good Morning）', 'legs', 'legs', 'lg_ham', '强化深蹲抗前趴后链与竖脊肌', 40, 10, '杠铃/史密斯', ['hamstrings', 'lower_back'], ['glutes'], 'good-morning', 'good-mornings', 'Good_Morning', null, ['早安式', '体前屈'], [
    '杠铃背在低杠位，微屈膝向后顶髋俯身至躯干约 30°~45°，全程核心铁板一块强化整个后侧链'
  ]],
  ['ex_lg_curl_lying', '俯卧器械腿弯举（腘绳肌）', 'legs', 'legs', 'lg_ham', '膝屈孤立腘绳肌短头与整体饱满度', 35, 12, '俯卧腿弯举机', ['hamstrings'], ['calves'], 'leg-curl', null, 'Lying_Leg_Curls', null, ['俯卧腿弯举', '趴姿腿弯举', '大腿后侧'], [
    '俯卧使膝盖刚好露在垫子边缘转轴处，关键细节：把耻骨/髋部死死往下压住垫子不撅屁股代偿！',
    '呼气将滚垫弯举向臀部挤压 1 秒，3 秒慢速离心回放'
  ]],
  ['ex_lg_curl_seated', '坐姿器械腿弯举（腘绳长头预拉伸神作）', 'legs', 'legs', 'lg_ham', '屈髋位更长肌长·增肌效率高于俯卧', 40, 12, '坐姿腿弯举机', ['hamstrings'], [], 'seated-leg-curl', 'seated-leg-curl', 'Seated_Leg_Curl', null, ['坐姿腿弯举'], [
    '大腿上方压垫一定要调紧锁死大腿，屈髋坐姿天然预拉长了跨越髋膝双关节的腘绳肌，增肌刺激极强'
  ]],
  ['ex_lg_nordic', '北欧挺（Nordic Curl·腘绳防拉伤神技）', 'legs', 'legs', 'lg_ham', '自重超强离心·冲刺与护膝必备', 0, 6, '压脚架/同伴固定', ['hamstrings'], ['glutes'], 'nordic-hamstring-curl', 'nordic-hamstring-curl', 'Natural_Glute_Ham_Raise', null, ['北欧弯举', '北欧挺'], [
    '跪姿固定脚踝，髋部挺直不折腰，竭尽全力用大腿后侧拉住身体慢速向前倾倒，撑不住时双手推地辅助弹回'
  ]],

  // 分腿蹲与臀部
  ['ex_lg_bulgarian', '保加利亚分腿蹲（哑铃 / 史密斯）', 'legs', 'legs', 'lg_glute', '单腿魔鬼动作·臀腿围度与膝稳定双修', 15, 10, '哑铃/史密斯', ['quads', 'glutes'], ['hamstrings'], 'bulgarian-split-squat', null, 'Single_Leg_Squat', 'lunge_video', ['保加利亚蹲', '后脚抬高分腿蹲'], [
    '后脚脚背轻搭平凳（只借平衡不猛蹬），躯干挺直侧重股四头，躯干微前倾 20° 且步距稍远则爆练臀大肌',
    '重心完全压在前脚全掌平稳下蹲，推起时前膝稳定不内晃'
  ]],
  ['ex_lg_lunge', '哑铃 / 杠铃箭步蹲（行走或原地后撤）', 'legs', 'legs', 'lg_glute', '动态单侧下肢塑形与心肺代谢', 15, 12, '哑铃/杠铃', ['quads', 'glutes'], ['hamstrings'], 'walking-lunge', null, 'Dumbbell_Lunges', null, ['箭步蹲', '弓步蹲', '后撤步蹲'], [
    '膝盖不舒服者优先选“原地向后撤步箭步蹲”（前腿胫骨更垂直，髌腱压力小且臀部发力感更清晰）'
  ]],
  ['ex_lg_hip_thrust', '器械 / 杠铃臀推（Hip Thrust·臀大肌王牌）', 'legs', 'legs', 'lg_glute', '顶峰水平最大力矩·挺拔翘臀与髋爆发', 70, 10, '杠铃/臀推机', ['glutes'], ['hamstrings', 'abs'], 'hip-thrust', 'barbell-hip-thrust', 'Barbell_Hip_Thrust', null, ['臀推', '杠铃臀推', '练臀'], [
    '肩胛骨下角靠住矮凳沿，顶峰时小腿必须刚好垂直地面（太远腘绳酸、太近股四酸）',
    '收下巴盯前方不仰头拱腰，靠骨盆微后倾与臀大肌死死夹紧顶平髋部停顿 1~2 秒'
  ]],
  ['ex_lg_pull_through', '龙门架绳索胯下拉（Cable Pull-Through·练臀铰链）', 'legs', 'legs', 'lg_glute', '腰椎零压力学习髋铰链与顶峰夹臀', 25, 15, '绳索+麻花绳', ['glutes', 'hamstrings'], ['lower_back'], 'cable-pull-through', null, 'Pull_Through', null, ['绳索拉胯', '胯下拉', '绳索硬拉'], [
    '背对低位滑轮跨立，麻花绳从胯下穿过，屈髋向后坐直到绳把拉至双腿后方，再用力夹臀站直顶髋'
  ]],
  ['ex_lg_cable_kick', '龙门架绳索后踢腿（脚踝扣环）', 'legs', 'legs', 'lg_glute', '单侧臀大肌与上臀孤立精雕', 12.5, 15, '绳索+脚踝扣', ['glutes'], ['hamstrings'], 'cable-kickback', null, 'Glute_Kickback', null, ['绳索后踢', '龙门架踢臀'], [
    '扶稳龙门架微俯身，核心收紧绝不塌腰甩腿，向正后方偏外 15° 踢出挤压上臀停顿 1 秒'
  ]],
  ['ex_lg_abduct', '坐姿器械髋外展（臀中肌 / 上臀外侧饱满）', 'legs', 'legs', 'lg_glute', '改善假胯宽与臀两侧凹陷·稳定膝关节', 40, 15, '髋外展机', ['glutes'], [], 'hip-abduction', 'cable-hip-abduction', 'Thigh_Abductor', null, ['髋外展', '坐姿外展', '臀中肌', '外展机'], [
    '背靠垫或微前倾扶稳把手，用双膝外侧顶开挡板并在最宽处停顿 1 秒，强化臀中肌保护深蹲膝不内扣'
  ]],

  // 内收与小腿胫骨
  ['ex_lg_adduct', '坐姿器械髋内收（大腿内收肌群）', 'legs', 'legs', 'lg_calf', '填补大腿内侧缝隙·强化深蹲底部启动', 40, 15, '髋内收机', ['quads', 'hamstrings'], ['glutes'], 'hip-adduction', 'hip-adduction-machine', 'Thigh_Adductor', null, ['髋内收', '夹腿机', '大腿内侧', '内收肌'], [
    '在舒适柔韧范围内缓慢打开感受大腿内侧拉伸，切忌突然松劲拉伤腹股沟，呼气平稳向内夹拢挤压'
  ]],
  ['ex_lg_calf_stand', '站姿器械 / 史密斯提踵（小腿腓肠肌）', 'legs', 'legs', 'lg_calf', '直膝拉长腓肠肌内外侧头钻石轮廓', 50, 15, '站姿提踵机/史密斯', ['calves'], [], 'standing-calf-raise', 'standing-machine-calf-raise', 'Standing_Calf_Raises', null, ['站姿提踵', '练小腿', '腓肠肌'], [
    '前脚掌踩稳踏板边缘，膝盖伸直不屈膝借力，底端充分下沉脚跟拉伸跟腱 1 秒，再全力踮到最高点停 1 秒'
  ]],
  ['ex_lg_calf_seat', '坐姿器械提踵（小腿比目鱼肌）', 'legs', 'legs', 'lg_calf', '屈膝屏蔽腓肠肌·增厚深层比目鱼肌与跟腱', 35, 15, '坐姿提踵机', ['calves'], [], 'seated-calf-raise', 'seated-calf-raise', 'Seated_Calf_Raise', null, ['坐姿提踵', '比目鱼肌'], [
    '屈膝 90° 坐姿专攻小腿深层慢肌为主的比目鱼肌，推荐 15~20 次高次数节奏慢控，视觉拉长跟腱比例'
  ]],
  ['ex_lg_calf_press', '45° 倒蹬机脚尖提踵', 'legs', 'legs', 'lg_calf', '无需专用提踵机·大负荷轰炸小腿', 80, 15, '45°倒蹬机', ['calves'], [], 'hack-squat-calf-raise', '45-degree-leg-press-calf-raise', 'Calf_Press_On_The_Leg_Press_Machine', null, ['倒蹬提踵', '蹬腿机提踵'], [
    '前脚掌稳踩倒蹬踏板下沿（确保防滑不踩空！），挂上安全卡销，仅靠踝关节大范围屈伸推拉踏板'
  ]],
  ['ex_lg_donkey_calf', '骑驴提踵机（俯身屈髋大行程提踵）', 'legs', 'legs', 'lg_calf', '经典黄金健美小腿雕刻动作', 50, 15, '骑驴提踵机', ['calves'], [], 'donkey-calf-raise', null, 'Donkey_Calf_Raises', null, ['骑驴提踵', '俯身提踵'], [
    '俯身屈髋 90° 让腓肠肌在膝伸直状态获得极高机械张力，底端充分拉长跟腱，顶端停顿挤压'
  ]],
  ['ex_lg_tibialis', '靠墙 / 壶铃胫骨前肌勾脚举（防迎面骨与膝痛）', 'legs', 'legs', 'lg_calf', '平衡小腿前后肌力·跑跳蹲护膝隐藏神技', 0, 20, '自重靠墙/壶铃', ['calves'], [], 'kettlebell-tibialis-raise', null, 'Seated_Calf_Raise', null, ['胫骨前肌', '靠墙勾脚', 'ATG勾脚'], [
    '背臀靠墙双脚前移约一步半，膝盖伸直，全力将脚尖向上勾起使小腿前侧强烈酸胀，慢放不砸地'
  ]],

  // ==================== 五、手臂：二头 / 三头 / 前臂 (Arms · 27款) ====================
  ['ex_arm_bb_curl', '站姿直杆杠铃弯举（二头整体围度）', 'arms_core', 'arms', 'arm_biceps', '二头肌经典大重量基础动作', 25, 10, '直杆杠铃', ['biceps'], ['forearms'], 'barbell-curl', 'standing-barbell-curl', 'Barbell_Curl', 'bicep_curl', ['杠铃弯举', '直杆弯举', '二头弯举'], [
    '大臂夹贴肋骨两侧（手肘可微向前移 10° 挤压顶峰，但绝不大幅甩腰后仰）',
    '呼气弯举至下巴下方顶峰强挤 1 秒，吸气 2~3 秒慢控离心下放'
  ]],
  ['ex_arm_ez_curl', '站姿 EZ 曲杆弯举（护手腕舒适握角）', 'arms_core', 'arms', 'arm_biceps', '宽握偏短头内侧·窄握偏长头肌峰', 25, 10, 'EZ曲杆', ['biceps'], ['forearms'], 'ez-bar-curl', null, 'EZ-Bar_Curl', null, ['曲杆弯举', 'w杆弯举'], [
    '曲杆半旋后角度大幅减轻直杆对手腕尺侧与肘内侧的扭转压力，握外弯偏短头厚度，握内弯偏长头高度'
  ]],
  ['ex_arm_db_curl', '站姿 / 坐姿哑铃交替弯举（带旋外）', 'arms_core', 'arms', 'arm_biceps', '旋外功能拉满·兼顾屈肘与小指侧外翻', 12.5, 10, '哑铃', ['biceps'], ['forearms'], 'bicep-curl', null, 'Dumbbell_Alternate_Bicep_Curl', 'bicep_curl', ['哑铃弯举', '交替弯举', '坐姿哑铃弯举'], [
    '体侧对握起始，弯举过半程时主动将小拇指一侧向上向内拧转（前臂旋外正是肱二头肌核心解剖功能！）'
  ]],
  ['ex_arm_inc_curl', '上斜凳哑铃弯举（二头长头超伸拉长）', 'arms_core', 'arms', 'arm_biceps', '打造高耸肌峰·拉长位增肌首选', 10, 12, '哑铃+上斜凳', ['biceps'], ['forearms'], 'incline-db-curl', 'incline-dumbbell-curl', 'Incline_Dumbbell_Curl', null, ['上斜弯举', '二头长头', '二头肌峰'], [
    '躺靠在 45°~60° 斜凳上，双臂自然垂于身体后侧充分拉长跨越肩关节的二头肌长头',
    '全程锁定大臂垂直地面不往前抬肘，纯屈肘弯举感受强烈拉伸撕裂感'
  ]],
  ['ex_arm_spider', '俯卧上斜凳蜘蛛弯举（Spider Curl·短头顶峰）', 'arms_core', 'arms', 'arm_biceps', '大臂前置零借力·顶峰峰值阻力', 15, 12, 'EZ曲杆/哑铃', ['biceps'], ['forearms'], 'spider-curl', null, 'Spider_Curl', null, ['蜘蛛弯举', '趴板弯举', '二头短头'], [
    '胸口趴靠在 45° 上斜凳背侧，双臂悬空垂直地面，在最顶端二头缩短位阻力最大，泵感爆炸'
  ]],
  ['ex_arm_preacher', '牧师凳（斯科特凳）曲杆 / 器械弯举', 'arms_core', 'arms', 'arm_biceps', '锁死大臂·强化二头下端连接饱满度', 20, 12, '牧师凳+曲杆/器械', ['biceps'], ['forearms'], 'preacher-curl', null, 'Preacher_Curl', null, ['牧师凳弯举', '斯科特弯举', '托臂弯举'], [
    '腋窝严密卡紧斜垫顶端消除一切晃动，注意下放至八九成直即可（切忌大重量在底端猛然完全绷直防肌腱拉伤）'
  ]],
  ['ex_arm_db_preacher', '单臂哑铃牧师凳弯举', 'arms_core', 'arms', 'arm_biceps', '单侧孤立精雕·平衡左右臂围', 10, 12, '哑铃+牧师凳/斜板', ['biceps'], ['forearms'], 'db-preacher-curl', null, 'One_Arm_Dumbbell_Preacher_Curl', null, ['单手牧师凳弯举', '单臂托板弯举'], [
    '利用斜凳靠背充当单侧牧师垫，全神贯注慢放快拉雕刻单侧二头下部轮廓'
  ]],
  ['ex_arm_conc_curl', '坐姿哑铃集中弯举（Concentration Curl）', 'arms_core', 'arms', 'arm_biceps', '施瓦辛格经典肌峰顶峰挤压', 10, 12, '哑铃', ['biceps'], [], 'concentration-curl', null, 'Concentration_Curls', null, ['集中弯举', '孤立弯举'], [
    '坐姿大臂后侧顶住同侧大腿内侧作为支点，弯举到最高点努力外旋小指挤压二头肌球体 1 秒'
  ]],
  ['ex_arm_cable_curl', '龙门架低位绳索弯举（直杆 / 贝叶斯背向拉伸）', 'arms_core', 'arms', 'arm_biceps', '全程无死角钢线持续张力', 20, 12, '绳索/龙门架', ['biceps'], ['forearms'], 'cable-curl', null, 'Cable_Hammer_Curls_-_Rope_Attachment', null, ['绳索弯举', '贝叶斯弯举', '钢线弯举'], [
    '面对滑轮双手弯举泵感持续；也可背对低位滑轮单手后伸做“贝叶斯绳索弯举”极致拉长长头'
  ]],
  ['ex_arm_mach_curl', '坐姿固定器械二头弯举机', 'arms_core', 'arms', 'arm_biceps', '稳定轨迹·适合最后两组降重递减', 30, 12, '二头弯举机', ['biceps'], ['forearms'], 'machine-bicep-curl', null, 'Machine_Bicep_Curl', null, ['器械弯举', '坐姿弯举机'], [
    '大臂后侧贴实护垫，保持肩关节不耸起前探，插销递减榨干二头肌最后糖原'
  ]],

  // 肱肌与前臂
  ['ex_arm_hammer', '站姿哑铃锤式弯举（撑大正面臂围）', 'arms_core', 'arms', 'arm_brach_forearm', '专攻深层肱肌与前臂肱桡肌·把二头往上顶', 12.5, 12, '哑铃', ['biceps', 'forearms'], [], 'hammer-curl', 'dumbbell-hammer-preacher-curl', 'Hammer_Curls', 'bicep_curl', ['锤式弯举', '对握弯举', '肱肌', '肱桡肌'], [
    '全程掌心相对（像握锤子一样不旋转手腕），体侧垂直弯举或向对侧胸前做“过体交叉锤式弯举”',
    '深层肱肌变厚能把表层二头肌垫得更高，正面看手臂视觉粗一圈'
  ]],
  ['ex_arm_rope_hammer', '低位麻花绳锤式弯举', 'arms_core', 'arms', 'arm_brach_forearm', '顶峰外拧持续挤压肱肌与小臂', 20, 15, '绳索+麻花绳', ['biceps', 'forearms'], [], 'cable-hammer-curl', null, 'Cable_Hammer_Curls_-_Rope_Attachment', null, ['麻花绳弯举', '绳索锤式弯举'], [
    '对握麻花绳从低位拉起，保持手肘固定体侧，在顶峰把绳头微微向两侧拉开停顿半秒'
  ]],
  ['ex_arm_rev_curl', '正握杠铃 / 曲杆反弯举（前臂伸肌与肱桡肌）', 'arms_core', 'arms', 'arm_brach_forearm', '粗壮小臂上侧线条·预防网球肘', 17.5, 12, '杠铃/EZ曲杆', ['forearms', 'biceps'], [], 'ez-bar-reverse-curl', 'reverse-grip-barbell-curl', 'Standing_Barbell_Reverse_Curl', null, ['反弯举', '正手弯举', '练小臂'], [
    '手背朝上正握横杆，手腕保持刚性不塌腕，上提至小臂略高于水平强力塑造前臂外侧饱满度'
  ]],
  ['ex_arm_zottman', '哑铃佐特曼弯举（向心二头 + 离心小臂）', 'arms_core', 'arms', 'arm_brach_forearm', '一石二鸟同时练透二头与小臂', 10, 12, '哑铃', ['biceps', 'forearms'], [], 'zottman-curl', null, 'Zottman_Curl', null, ['佐特曼弯举'], [
    '掌心朝上正常弯举到顶峰后，翻转手腕成掌心朝下，用 3 秒慢速正手离心下放'
  ]],
  ['ex_arm_wrist_curl', '坐姿杠铃 / 哑铃腕弯举（前臂屈肌与握力）', 'arms_core', 'arms', 'arm_brach_forearm', '提升硬拉划船握力与手腕稳定性', 20, 15, '杠铃/哑铃', ['forearms'], [], 'barbell-wrist-curl', 'seated-barbell-wrist-curl', 'Palms-Up_Barbell_Wrist_Curl_Over_A_Bench', null, ['腕弯举', '卷腕', '握力'], [
    '小臂平搁在大腿或长凳边缘露出手腕，缓慢下放至指尖微张拉伸，再全力向上卷腕挤压前臂内侧'
  ]],
  ['ex_arm_farmer', '大重量哑铃 / 壶铃农夫行走（按米或秒计次）', 'arms_core', 'arms', 'arm_brach_forearm', '全身核心刚性·铁钳握力与斜方稳定', 25, 30, '哑铃/壶铃', ['forearms', 'traps'], ['abs', 'glutes', 'calves'], 'dumbbell-farmers-walk', 'plate-pinch-carry', 'Farmers_Walk', null, ['农夫行走', '负重行走'], [
    '双手紧握重铃挺胸沉肩收紧核心，迈小碎步稳健前行（次数填秒数如 30 秒或步数），握力与核心双丰收'
  ]],

  // 肱三头肌
  ['ex_arm_pushdown', '龙门架直杆 / V杆绳索下压（三头外侧头）', 'arms_core', 'arms', 'arm_triceps', '打造马蹄形三头外侧头大重量首选', 25, 12, '绳索+直杆/V杆', ['triceps'], [], 'v-bar-tricep-pushdown', null, 'Triceps_Pushdown_-_V-Bar_Attachment', null, ['绳索下压', '直杆下压', 'v把下压', '三头下压'], [
    '微俯身挺胸沉肩，大臂像钉子一样夹在身体两侧不动，纯靠肘关节伸直将杆压到底端锁定三头肌'
  ]],
  ['ex_arm_rope_down', '麻花绳分拉下压（三头外侧与内侧头挤压）', 'arms_core', 'arms', 'arm_triceps', '底端外旋分绳·极致马蹄顶峰收缩', 20, 15, '绳索+麻花绳', ['triceps'], [], 'tricep-pushdown', null, 'Triceps_Pushdown_-_Rope_Attachment', null, ['麻花绳下压', '绳索臂屈伸', '三头肌'], [
    '下压接近大腿时主动将两侧绳结向外后方掰开，充分缩短并挤压肱三头肌外侧头停顿 1 秒'
  ]],
  ['ex_arm_single_down', '单臂绳索正手 / 反手下压', 'arms_core', 'arms', 'arm_triceps', '精细雕刻单侧三头细节与肘锁定', 10, 15, '绳索单把', ['triceps'], [], 'single-arm-tricep-pushdown', null, 'Cable_One_Arm_Tricep_Extension', null, ['单臂下压', '单手三头下压', '反手下压'], [
    '可抓握单把或直接抓钢线橡胶球头，手肘微往身后收一点点能获得更彻底的三头顶峰缩紧感'
  ]],
  ['ex_arm_skull', '仰卧 EZ 曲杆臂屈伸（碎颅者 Skull Crusher）', 'arms_core', 'arms', 'arm_triceps', '决定上臂围度上限（占臂围2/3）的三头主项', 25, 10, 'EZ曲杆/杠铃', ['triceps'], [], 'ez-bar-lying-tricep-extension', 'ez-bar-skullcrusher', 'EZ-Bar_Skullcrusher', null, ['仰卧臂屈伸', '碎颅者', '曲杆臂屈伸'], [
    '平躺或微上斜，进阶技巧：大臂不要纯 90° 垂直地面，而是往头顶方向微倾 15°（保持顶峰长头依然有张力！）',
    '屈肘将曲杆慢放至额头后上方/头顶外侧，保持双肘内收不外撇，呼气伸肘推回原角度'
  ]],
  ['ex_arm_db_skull', '仰卧双哑铃对握臂屈伸', 'arms_core', 'arms', 'arm_triceps', '肘腕零别扭·左右三头均衡发力', 10, 12, '哑铃', ['triceps'], [], 'db-skull-crusher', null, 'Decline_Dumbbell_Triceps_Extension', null, ['仰卧哑铃臂屈伸'], [
    '双手对握哑铃下放至双耳两侧，彻底解除曲杆对肘关节内侧的固定扭力，手肘不适者的福音'
  ]],
  ['ex_arm_oh_ext', '坐姿双手哑铃颈后臂屈伸（三头长头拉伸）', 'arms_core', 'arms', 'arm_triceps', '举臂过顶最大化拉长三头肌长头', 20, 12, '哑铃', ['triceps'], [], 'overhead-tricep-extension', null, 'Seated_Triceps_Press', null, ['颈后臂屈伸', '双手哑铃臂屈伸', '三头长头'], [
    '双手虎口托住一只大哑铃内盘举过头顶，收紧肋骨不挺腰，缓慢屈肘将哑铃深放至脑后充分拉长长头再推直'
  ]],
  ['ex_arm_oh_cable', '龙门架过顶绳索臂屈伸（站姿俯身麻花绳）', 'arms_core', 'arms', 'arm_triceps', '护肘神作·三头长头全程丝滑张力', 20, 15, '绳索+麻花绳', ['triceps'], ['abs'], 'cable-overhead-tricep-extension', null, 'Cable_Rope_Overhead_Triceps_Extension', null, ['过顶绳索臂屈伸', '龙门架颈后臂屈伸'], [
    '背对中低位滑轮弓箭步前倾躯干，大臂贴在耳朵两侧固定，向前上方伸直前臂，比自由重量对肘肌腱柔和得多'
  ]],
  ['ex_arm_kickback', '俯身单臂绳索 / 哑铃臂屈伸（Kickback）', 'arms_core', 'arms', 'arm_triceps', '三头长头极度缩短位收缩雕塑', 7.5, 15, '绳索/哑铃', ['triceps'], [], 'cable-tricep-kickback', null, 'Tricep_Dumbbell_Kickback', null, ['俯身臂屈伸', '单臂后踢臂屈伸'], [
    '俯身将大臂抬高至略高于躯干水平线锁死不动，向后完全伸直小臂停顿 1 秒，刻画三头肌条纹'
  ]],
  ['ex_arm_dip_mach', '坐姿器械三头下压 / 窄距双杠臂屈伸（偏三头）', 'arms_core', 'arms', 'arm_triceps', '垂直躯干窄握·大重量轰炸整体三头', 45, 10, '坐姿压臂机/双杠', ['triceps'], ['chest', 'delts_front'], 'seated-dip-machine', 'weighted-tricep-dips', 'Dip_Machine', null, ['器械双杠', '三头双杠', '坐姿三头下压'], [
    '与练胸双杠不同：保持躯干尽可能垂直地面、双肘紧贴肋骨向后折，将全部复合推力集中在肱三头肌'
  ]],
  ['ex_arm_mach_ext', '坐姿固定器械三头肌臂屈伸机', 'arms_core', 'arms', 'arm_triceps', '肘垫支撑稳定孤立·安全力竭', 30, 12, '三头弯举/伸展机', ['triceps'], [], 'machine-triceps-extension', null, 'Leverage_Triceps_Extension', null, ['器械三头屈伸', '坐姿臂屈伸机'], [
    '大臂紧贴护垫，只做小臂伸直下压运动，组末轻松降重冲刺力竭'
  ]],

  // ==================== 六、核心与腹肌 (Core · 16款) ====================
  ['ex_core_leg_raise', '单杠悬垂举腿（直腿 / 屈膝卷骨盆）', 'arms_core', 'core', 'core_lower', '下腹王牌·关键在于卷起尾骨而非纯抬大腿', 0, 15, '单杠/助力带', ['abs'], ['forearms'], 'hanging-leg-raise', null, 'Hanging_Leg_Raise', null, ['悬垂举腿', '吊杠举腿', '练下腹'], [
    '双手悬垂沉肩不前后荡秋千；若只抬腿到 90° 主要是髂腰肌发力——必须继续把骨盆向上后卷（膝盖找胸口）才能彻底练透下腹！'
  ]],
  ['ex_core_toes_bar', '单杠悬垂脚触杠（Toes to Bar·高阶全腹）', 'arms_core', 'core', 'core_lower', '交叉健身王者·强力压缩整个腹直肌前链', 0, 10, '单杠', ['abs'], ['lats', 'forearms'], 'toes-to-bar', null, 'Hanging_Leg_Raise', null, ['悬垂脚触杠', '脚碰杠'], [
    '控制核心蓄力把双脚顺滑拉起轻触单杠后慢速控制下放，切勿大幅度钟摆晃动'
  ]],
  ['ex_core_captain', '罗马椅 / 将军椅支撑抬腿', 'arms_core', 'core', 'core_lower', '卸除握力限制·专注下腹骨盆卷动', 0, 15, '罗马支撑椅', ['abs'], [], 'captains-chair-leg-raise', null, 'Captains_Chair_Leg_Raise', null, ['罗马椅抬腿', '支撑举腿'], [
    '小臂撑稳护垫、后背紧贴靠垫，一定要用肩膀往下压撑起脖子不耸肩，呼气向上卷动骨盆挤压下腹'
  ]],
  ['ex_core_lying_raise', '仰卧地面抬腿 / 反向卷腹', 'arms_core', 'core', 'core_lower', '居家与健身垫随时加练下腹', 0, 15, '训练垫', ['abs'], [], 'reverse-crunches', 'lying-floor-leg-raise', 'Reverse_Crunch', null, ['反向卷腹', '仰卧举腿', '垫上抬腿'], [
    '双手抓住头后方固定物或撑地，下腰死死压实垫面不留空隙，将臀部微微卷离地面再慢速控制下放'
  ]],

  ['ex_core_cable_crunch', '跪姿龙门架绳索卷腹（负重渐进雕刻腹肌块）', 'arms_core', 'core', 'core_upper', '让腹直肌像大肌群一样渐进增厚的首选', 30, 15, '绳索+麻花绳', ['abs'], [], 'cable-crunch', null, 'Cable_Crunch', 'crunch', ['绳索卷腹', '跪姿卷腹', '负重腹肌'], [
    '跪在软垫双手抓绳固定于耳侧，髋关节锁死不动（切勿一屁股坐到脚后跟用体重往下拽！）',
    '像虾米一样一节节向下卷曲胸椎，让手肘去靠近膝盖上方，顶峰吐尽肺里空气强烈挤压六块腹肌'
  ]],
  ['ex_core_mach_crunch', '坐姿器械卷腹 / 下斜板负重卷腹', 'arms_core', 'core', 'core_upper', '简单直接的腹直肌负重收缩', 25, 15, '卷腹机/下斜板', ['abs'], [], 'machine-seated-crunch', 'weighted-crunch', 'Ab_Crunch_Machine', null, ['器械卷腹', '下斜卷腹', '仰卧起坐'], [
    '动作秘诀都是“含胸卷背”而非直挺挺折髋，慢放快卷，每组 12~20 次塑造清晰腹肌沟壑'
  ]],
  ['ex_core_ab_wheel', '健腹轮推出（跪姿 / 站姿抗伸展核心）', 'arms_core', 'core', 'core_upper', '腹直肌深层离心刚性·强化深蹲卧推核心传导', 0, 12, '健腹轮', ['abs'], ['lats', 'delts_front'], 'ab-wheel-rollout', null, 'Ab_Roller', null, ['健腹轮', '腹肌轮'], [
    '全程保持微含胸拱背与夹臀骨盆后倾（一旦塌腰肚子下垂立刻伤腰椎！宁可推短一半距离也要守住骨盆后倾！）'
  ]],
  ['ex_core_dragon_flag', '仰卧长凳龙旗（Dragon Flag·高阶核心）', 'arms_core', 'core', 'core_upper', '李小龙标志性高阶全身前链抗伸展', 0, 6, '平凳', ['abs'], ['lats', 'glutes'], 'dragon-flag', null, 'Flat_Bench_Lying_Leg_Raise', null, ['龙旗'], [
    '双手抓牢头顶凳沿，仅以上背肩胛为支点，夹紧臀腹保持肩髋踝呈笔直刚性长杆缓慢离心下落（可先单腿屈膝进阶）'
  ]],
  ['ex_core_vup', '仰卧 V 字两头起（V-Ups）', 'arms_core', 'core', 'core_upper', '上下腹同步发力折叠', 0, 15, '训练垫', ['abs'], [], 'v-ups', null, 'Jackknife_Sit-Up', null, ['两头起', 'v字起身'], [
    '双手与双腿同时向上折叠去碰触脚尖，放回时下腰贴稳垫面保持腹肌张力不彻底泄力'
  ]],

  ['ex_core_plank', '标准平板支撑（按秒计次，如 60 秒）', 'arms_core', 'core', 'core_anti', 'RKC 高张力腹横肌激活·天然护腰带', 0, 60, '训练垫', ['abs'], ['glutes'], 'plank', null, 'Plank', 'plank', ['平板支撑', 'plank'], [
    '手肘与脚尖同时用力向中间“对拉”地面制造全身极高张力，夹臀收肋骨，高质量绷紧 45~60 秒胜过松垮趴 5 分钟'
  ]],
  ['ex_core_side_plank', '侧桥支撑 / 哑铃体侧屈（腹内外斜肌人鱼线）', 'arms_core', 'core', 'core_anti', '侧向核心稳定·保护腰方肌', 0, 45, '训练垫', ['abs'], ['glutes'], 'side-plank', null, 'Side_Bridge', null, ['侧平板', '侧桥', '腹斜肌', '人鱼线'], [
    '单肘位于肩正下方撑起髋部使身体侧面成一直线，锻炼侧向脊柱稳定肌群而不把腰练粗'
  ]],
  ['ex_core_pallof', '龙门架帕洛夫抗旋推（Pallof Press·护腰核心）', 'arms_core', 'core', 'core_anti', '物理治疗师首推深层核心抗旋转稳定', 12.5, 12, '绳索/弹力带', ['abs'], ['glutes'], 'cable-pallof-press', null, 'Pallof_Press', null, ['帕洛夫推', '抗旋推', '深层核心'], [
    '侧对胸高滑轮双脚站稳，双手握单把贴胸口，呼气向胸正前方缓慢推直手臂抵抗钢线把你拉转过去的扭力，停顿 2 秒收回'
  ]],
  ['ex_core_woodchop', '龙门架高低位绳索伐木（旋转核心爆发）', 'arms_core', 'core', 'core_anti', '腹内外斜肌对角线动力链传导', 15, 12, '绳索/龙门架', ['abs'], ['delts_front'], 'torso-twists', 'tall-kneeling-cable-chop', 'Standing_Cable_Wood_Chop', null, ['绳索伐木', '砍木头', '旋转核心'], [
    '半跪或宽站距，保持骨盆稳定，依靠胸椎与腹斜肌旋转将钢线沿对角线拉动，控制回放不猛甩腰椎'
  ]],
  ['ex_core_bicycle', '仰卧空中自行车卷腹（上腹 + 腹斜肌）', 'arms_core', 'core', 'core_anti', '高肌电募集全腹收尾动作', 0, 20, '训练垫', ['abs'], [], 'bicycle-crunch', null, 'Air_Bike', 'bicycle_crunch', ['空中自行车', '交叉卷腹'], [
    '不要用手猛扳后脑勺伤颈椎！慢速有控制地用一侧肩膀找对侧膝盖，另一条腿充分伸直贴近地面停顿半秒'
  ]],
  ['ex_core_russian', '负重俄罗斯转体（药球 / 杠铃片）', 'arms_core', 'core', 'core_anti', '旋转耐力与侧腹线条雕刻', 10, 20, '杠铃片/药球', ['abs'], [], 'russian-twist', null, 'Russian_Twist', 'bicycle_crunch', ['俄罗斯转体', '转体腹肌'], [
    '坐姿躯干后倾约 45° 挺胸不驼背，转动整个双肩和胸廓而非只拿手左右拍地板'
  ]],
  ['ex_core_deadbug', '仰卧死虫式（Dead Bug·深蹲硬拉前腹压唤醒）', 'arms_core', 'core', 'core_anti', '建立腹内压与骨盆稳定·腰突人群友好', 0, 16, '训练垫', ['abs'], [], 'dead-bug', null, 'Dead_Bug', null, ['死虫式', '腹压激活'], [
    '后腰全程死死压扁在地面不能塞进一根手指！呼气收肋骨的同时缓慢伸展对侧手脚，练腿练背前绝佳核心激活'
  ]]
];

async function downloadBinaryWithFallback(relPath, outPath) {
  for (const base of REPDB_ASSET_BASES) {
    try {
      const res = await fetch(`${base}${relPath}`, { signal: AbortSignal.timeout(12000) });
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
  const repCatalog = JSON.parse(fs.readFileSync(REPDB_CATALOG_PATH, 'utf8'));
  const videoSlugs = new Set(JSON.parse(fs.readFileSync(VIDEO_SLUGS_PATH, 'utf8')));
  const repById = new Map(repCatalog.map((e) => [e.id, e]));

  const outDir = path.resolve(process.cwd(), 'public', 'repdb');
  fs.mkdirSync(outDir, { recursive: true });

  const built = [];
  const toDownload = new Map();
  const seenIds = new Set();

  for (const row of RAW_EXERCISES) {
    const [
      id, name, part, subPart, subGroup, subLabel,
      defaultW, defaultR, equipment, primaryMuscles, secondaryMuscles,
      repdbId, videoSlug, freeDbId, opengym3dId, aliases, cues
    ] = row;

    if (seenIds.has(id)) {
      throw new Error(`Duplicate ID: ${id}`);
    }
    seenIds.add(id);

    const repEntry = repById.get(repdbId);
    if (!repEntry) {
      throw new Error(`Missing RepDB entry "${repdbId}" for exercise ${id} (${name})`);
    }
    if (videoSlug && !videoSlugs.has(videoSlug)) {
      throw new Error(`Invalid videoSlug "${videoSlug}" for exercise ${id}`);
    }

    const startFile = path.basename(repEntry.start);
    const peakFile = path.basename(repEntry.peak);

    toDownload.set(startFile, repEntry.start);
    toDownload.set(peakFile, repEntry.peak);

    const item = {
      id,
      name,
      part,
      subPart,
      subGroup,
      subLabel,
      defaultW,
      defaultR,
      equipment,
      primaryMuscles,
      secondaryMuscles,
      aliases,
      freeDbId,
      cues,
      repdbFrames: {
        start: startFile,
        peak: peakFile
      }
    };
    if (videoSlug) item.videoSlug = videoSlug;
    if (opengym3dId) item.opengym3dId = opengym3dId;
    built.push(item);
  }

  console.log(`Validated ${built.length} exercises referencing ${toDownload.size} unique RepDB WebP files.`);

  const missingFiles = [...toDownload.entries()].filter(([file]) => !fs.existsSync(path.join(outDir, file)));
  console.log(`Need to download ${missingFiles.length} new WebP files (reusing ${toDownload.size - missingFiles.length} existing)...`);

  const CONCURRENCY = 10;
  let idx = 0;
  let failed = 0;
  async function worker() {
    while (idx < missingFiles.length) {
      const cur = idx++;
      const [file, relPath] = missingFiles[cur];
      const ok = await downloadBinaryWithFallback(relPath, path.join(outDir, file));
      if (!ok) {
        console.error('FAILED download:', relPath);
        failed++;
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  if (failed > 0) {
    throw new Error(`Failed to download ${failed} RepDB WebP files`);
  }

  const outJs = `// ${built.length} 款商用健身房全维动作库：支持部位与肌束细分、同义词检索、3点防伤发力要领、RepDB离线双帧与720p高清循环视频

export const PART_LABELS = {
  chest: '胸部',
  shoulder: '肩部',
  back: '背部',
  legs: '臀腿',
  arms_core: '手臂/核心'
};

export const EXERCISE_UI_CATEGORIES = [
  {
    id: 'all',
    label: '全部',
    icon: '⚡',
    subGroups: []
  },
  {
    id: 'chest',
    label: '胸部',
    icon: '🔥',
    desc: '中胸卧推 · 30°上胸 · 下胸双杠 · 中缝夹胸',
    subGroups: [
      { id: 'all', label: '全部胸部' },
      { id: 'ch_mid', label: '中胸主项' },
      { id: 'ch_upper', label: '上胸锁骨束' },
      { id: 'ch_lower', label: '下胸/双杠' },
      { id: 'ch_fly', label: '中缝夹胸/飞鸟' }
    ]
  },
  {
    id: 'shoulder',
    label: '肩部',
    icon: '🥥',
    desc: '推肩前束 · 侧平举中束 · 面拉反飞后束 · Y举斜方',
    subGroups: [
      { id: 'all', label: '全部肩部' },
      { id: 'sh_press', label: '推肩/前束' },
      { id: 'sh_side', label: '侧平举/中束' },
      { id: 'sh_rear', label: '面拉/反飞后束' },
      { id: 'sh_y_trap', label: 'Y举/肩袖/斜方' }
    ]
  },
  {
    id: 'back',
    label: '背部',
    icon: '🦅',
    desc: '下拉引体拉宽 · 多角度划船打厚 · 直臂竖脊肌',
    subGroups: [
      { id: 'all', label: '全部背部' },
      { id: 'bk_vertical', label: '下拉/引体(背宽)' },
      { id: 'bk_row', label: '划船(背厚)' },
      { id: 'bk_iso', label: '直臂/硬拉/下背' }
    ]
  },
  {
    id: 'legs',
    label: '臀腿',
    icon: '🦵',
    desc: '深蹲哈克倒蹬 · RDL腿弯举 · 臀推外展提踵',
    subGroups: [
      { id: 'all', label: '全部臀腿' },
      { id: 'lg_quad', label: '股四/蹲蹬屈伸' },
      { id: 'lg_ham', label: '腘绳/RDL弯举' },
      { id: 'lg_glute', label: '分腿蹲/臀推外展' },
      { id: 'lg_calf', label: '内收/小腿胫骨' }
    ]
  },
  {
    id: 'arms',
    label: '手臂',
    icon: '💪',
    desc: '二头长短头 · 锤式肱肌小臂 · 三头下压臂屈伸',
    subGroups: [
      { id: 'all', label: '全部手臂' },
      { id: 'arm_biceps', label: '二头长短头' },
      { id: 'arm_triceps', label: '三头长外侧头' },
      { id: 'arm_brach_forearm', label: '锤式肱肌/前臂' }
    ]
  },
  {
    id: 'core',
    label: '核心',
    icon: '🛡️',
    desc: '悬垂举腿 · 负重绳索卷腹 · 健腹轮抗旋转',
    subGroups: [
      { id: 'all', label: '全部核心' },
      { id: 'core_lower', label: '下腹举腿' },
      { id: 'core_upper', label: '上腹卷腹/健腹轮' },
      { id: 'core_anti', label: '抗旋/侧腹/腹压' }
    ]
  }
];

export const BUILTIN_EXERCISES = ${JSON.stringify(built, null, 2)};
`;

  fs.writeFileSync(path.resolve(process.cwd(), 'src', 'data', 'exercises.js'), outJs, 'utf8');
  console.log('Successfully generated src/data/exercises.js with', built.length, 'exercises!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
