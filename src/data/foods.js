// 完整保留原版 100+ 款内置品牌补剂与全场景健身食物库 + 五大进食节点精准配额

export const BUILTIN_FOODS = [
  // 专属置顶常吃清单
  { id: 'pin_midangka_oat', name: '米当卡（Midangka）燕麦片（生重）', cat: 'grain', pinned: true, tag: '专属置顶', unit: '份', grams: 40, kcal: 150, pro: 5.0, carb: 24.8, fat: 3.0, note: '每份40g（每100g约375kcal/蛋12.5g/碳62g/脂7.5g），早餐或练前慢碳' },
  { id: 'pin_guanghe_duck', name: '光和力量（光合力量）去皮鸭腿（即食）', cat: 'meat', pinned: true, tag: '专属置顶', unit: '只', grams: 100, kcal: 145, pro: 20.5, carb: 1.5, fat: 6.2, note: '每只约100g，口感嫩滑不柴，午晚餐高蛋白主力' },
  { id: 'pin_gnc_men', name: 'GNC 男士复合多维（Mega Men 维生素矿物质）', cat: 'supplement', pinned: true, tag: '专属置顶', unit: '份(2粒)', grams: 2, kcal: 0, pro: 0, carb: 0, fat: 0, note: '早或午餐随餐2粒，补齐B族、锌、镁、维生素D3' },
  { id: 'pin_gnc_fishoil', name: 'GNC 高纯度鱼油（95%/97% Omega-3）', cat: 'supplement', pinned: true, tag: '专属置顶', unit: '粒', grams: 1, kcal: 10, pro: 0, carb: 0, fat: 1.0, note: '随餐服用，高纯度EPA+DHA保护高频训练肩肘关节' },
  { id: 'pin_nyo3_fishoil', name: 'Nyo3 诺威欧高纯度鱼油（挪威深海）', cat: 'supplement', pinned: true, tag: '专属置顶', unit: '粒', grams: 1, kcal: 10, pro: 0, carb: 0, fat: 1.0, note: '每粒计1g健康油脂，随正餐吞服吸收率翻倍' },
  { id: 'pin_vorse_d3k2', name: 'Vorse 维生素 D3+K2 软胶囊', cat: 'supplement', pinned: true, tag: '专属置顶', unit: '粒', grams: 1, kcal: 0, pro: 0, carb: 0, fat: 0, note: '随含油脂正餐服用，促进钙沉积与维持自然睾酮水平' },
  { id: 'pin_zma_mg', name: '甘氨酸镁 / 柠檬酸锌补剂', cat: 'supplement', pinned: true, tag: '专属置顶', unit: '份', grams: 1, kcal: 0, pro: 0, carb: 0, fat: 0, note: '睡前30分钟服用，放松中枢神经、提升深睡眠恢复' },
  { id: 'pin_pumpkin_seed', name: '原味南瓜子仁（炒制/烘烤去壳）', cat: 'produce', pinned: true, tag: '专属置顶', unit: '小把', grams: 15, kcal: 86, pro: 4.5, carb: 1.6, fat: 7.3, note: '每小把15g，天然富含锌、镁与不饱和脂肪' },
  { id: 'pin_on_whey', name: 'ON 金标乳清蛋白粉 (Optimum Nutrition)', cat: 'supplement', pinned: true, tag: '专属置顶', unit: '勺', grams: 31, kcal: 120, pro: 24.0, carb: 3.0, fat: 1.5, note: '练后30分钟内水冲1~1.5勺，快速吸收修复肌肉' },
  { id: 'pin_creatine', name: '一水肌酸（Creatine 纯粉）', cat: 'supplement', pinned: true, tag: '专属置顶', unit: '勺', grams: 5, kcal: 0, pro: 0, carb: 0, fat: 0, note: '每日5g提升磷酸原供能，帮8×8最后两组多推1~2次' },

  // 肉蛋奶 / 水产
  { id: 'mt_pan_chicken', name: '香煎鸡胸肉（少油家常煎制，熟重）', cat: 'meat', tag: '高频家常', unit: '份', grams: 100, kcal: 158, pro: 28.5, carb: 1.2, fat: 3.8, note: '已计入少许煎制薄油，外焦里嫩不柴' },
  { id: 'mt_boiled_chicken', name: '水煮鸡胸肉 / 手撕鸡胸（熟重）', cat: 'meat', tag: '极致减脂', unit: '份', grams: 100, kcal: 133, pro: 29.0, carb: 0, fat: 1.9 },
  { id: 'mt_youxing', name: '优形即食鸡胸肉（原味/黑椒）', cat: 'meat', tag: '开袋即食', unit: '袋', grams: 100, kcal: 115, pro: 23.0, carb: 1.5, fat: 1.8 },
  { id: 'mt_shark', name: '鲨鱼菲特即食鸡胸肉', cat: 'meat', tag: '开袋即食', unit: '袋', grams: 100, kcal: 112, pro: 23.5, carb: 1.2, fat: 1.5 },
  { id: 'mt_chicken_ball', name: '鸡胸肉丸（水煮/空气炸锅熟重）', cat: 'meat', tag: '轻食丸子', unit: '份', grams: 100, kcal: 128, pro: 21.0, carb: 4.5, fat: 2.6 },
  { id: 'mt_chicken_thigh_raw', name: '去皮鸡腿肉（生重）', cat: 'meat', tag: '高蛋白', unit: '份', grams: 150, kcal: 185, pro: 30.0, carb: 0, fat: 6.8 },
  { id: 'mt_chicken_thigh_cooked', name: '去皮鸡腿肉（白灼/煎烤熟重）', cat: 'meat', tag: '高频家常', unit: '份', grams: 100, kcal: 162, pro: 26.5, carb: 0, fat: 5.8 },
  { id: 'mt_braised_drumstick', name: '卤鸡腿 / 酱鸡腿（去皮净肉）', cat: 'meat', tag: '食堂优选', unit: '只', grams: 110, kcal: 176, pro: 27.5, carb: 2.5, fat: 6.0 },
  { id: 'mt_chicken_wing', name: '鸡翅中（烤/卤，2个可食肉约80g）', cat: 'meat', tag: '解馋适度', unit: '对(2个)', grams: 80, kcal: 192, pro: 15.2, carb: 1.5, fat: 13.8 },
  { id: 'mt_duck_breast', name: '去皮鸭胸肉（煎烤/烟熏熟重）', cat: 'meat', tag: '瘦肉替代', unit: '份', grams: 100, kcal: 148, pro: 24.0, carb: 1.0, fat: 5.2 },
  { id: 'mt_braised_beef', name: '卤牛肉 / 酱牛肉（熟重切片）', cat: 'meat', tag: '增力红肉', unit: '份', grams: 100, kcal: 175, pro: 28.0, carb: 2.2, fat: 5.8 },
  { id: 'mt_lean_beef', name: '瘦牛肉片 / 牛里脊（炒/涮生重）', cat: 'meat', tag: '增力红肉', unit: '份', grams: 150, kcal: 185, pro: 32.0, carb: 0, fat: 5.5 },
  { id: 'mt_sirloin_steak', name: '香煎西冷牛排（少油熟重）', cat: 'meat', tag: '增力硬菜', unit: '块', grams: 150, kcal: 255, pro: 32.5, carb: 0, fat: 13.5 },
  { id: 'mt_fat_beef_roll', name: '肥牛卷（涮火锅/肥牛饭生重）', cat: 'meat', tag: '高脂预警', unit: '份', grams: 100, kcal: 285, pro: 16.5, carb: 0, fat: 24.0 },
  { id: 'mt_pork_tenderloin', name: '瘦猪肉 / 猪里脊肉（生重）', cat: 'meat', tag: '性价比瘦肉', unit: '份', grams: 150, kcal: 215, pro: 30.5, carb: 1.5, fat: 9.2 },
  { id: 'mt_pork_shank', name: '卤猪腱子肉（瘦多筋少熟重）', cat: 'meat', tag: '熟食优选', unit: '份', grams: 100, kcal: 165, pro: 26.8, carb: 1.8, fat: 5.4 },
  { id: 'mt_pork_belly', name: '猪蹄 / 红烧五花肉（防超标参考）', cat: 'meat', tag: '高脂预警', unit: '份', grams: 100, kcal: 395, pro: 14.0, carb: 4.5, fat: 35.5 },
  { id: 'mt_basa_fish', name: '清蒸巴沙鱼 / 龙利鱼柳（熟重）', cat: 'meat', tag: '超低脂水产', unit: '份', grams: 150, kcal: 126, pro: 22.5, carb: 0, fat: 3.6 },
  { id: 'mt_salmon', name: '香煎三文鱼（挪威大西洋鲑熟重）', cat: 'meat', tag: 'Omega-3鱼', unit: '份', grams: 100, kcal: 208, pro: 22.0, carb: 0, fat: 13.0 },
  { id: 'mt_cod_seabass', name: '清蒸鲈鱼 / 真鳕鱼（可食净肉）', cat: 'meat', tag: '高蛋白水产', unit: '份', grams: 150, kcal: 145, pro: 28.5, carb: 0, fat: 3.2 },
  { id: 'mt_tuna_water', name: '水浸金枪鱼罐头（沥干净重）', cat: 'meat', tag: '几乎零脂', unit: '罐', grams: 100, kcal: 105, pro: 24.0, carb: 0, fat: 0.8 },
  { id: 'mt_tuna_oil', name: '油浸金枪鱼罐头（沥油净重）', cat: 'meat', tag: '注意沥油', unit: '罐', grams: 100, kcal: 188, pro: 22.5, carb: 0, fat: 10.5 },
  { id: 'mt_shrimp', name: '白灼基围虾 / 鲜虾仁（去壳净重）', cat: 'meat', tag: '减脂神物', unit: '份', grams: 150, kcal: 140, pro: 27.9, carb: 1.2, fat: 2.1 },
  { id: 'mt_squid_clam', name: '白灼鱿鱼须 / 花甲蛤蜊肉（净肉）', cat: 'meat', tag: '低脂海鲜', unit: '份', grams: 150, kcal: 125, pro: 24.5, carb: 3.5, fat: 1.5 },
  { id: 'mt_egg_boiled', name: '水煮全蛋（带蛋黄，1个约60g）', cat: 'meat', tag: '黄金蛋白', unit: '个', grams: 60, kcal: 84, pro: 7.2, carb: 0.7, fat: 5.6 },
  { id: 'mt_egg_fried', name: '煎荷包蛋（平底锅少油）', cat: 'meat', tag: '高频早餐', unit: '个', grams: 60, kcal: 120, pro: 7.0, carb: 0.8, fat: 9.8 },
  { id: 'mt_egg_white', name: '纯蛋白 / 鸡蛋白（不吃蛋黄）', cat: 'meat', tag: '纯蛋白质', unit: '个', grams: 35, kcal: 17, pro: 3.8, carb: 0.2, fat: 0 },
  { id: 'mt_tea_egg', name: '茶叶蛋 / 卤蛋（带蛋黄）', cat: 'meat', tag: '便利店神器', unit: '个', grams: 55, kcal: 82, pro: 6.8, carb: 1.2, fat: 5.4 },
  { id: 'mt_whole_milk', name: '全脂纯牛奶（伊利/蒙牛/三元）', cat: 'meat', tag: '日常乳品', unit: '盒', grams: 250, kcal: 160, pro: 8.0, carb: 12.0, fat: 9.0 },
  { id: 'mt_skim_milk', name: '脱脂纯牛奶（0脂肪）', cat: 'meat', tag: '控脂乳品', unit: '盒', grams: 250, kcal: 85, pro: 8.2, carb: 12.5, fat: 0 },
  { id: 'mt_jianai_yogurt', name: '简爱 0蔗糖酸奶（每100g标准）', cat: 'meat', tag: '无蔗糖', unit: '份', grams: 100, kcal: 80, pro: 4.0, carb: 5.5, fat: 4.6 },
  { id: 'mt_greek_yogurt', name: '无糖希腊酸奶（高蛋白滤乳清）', cat: 'meat', tag: '高蛋白酸奶', unit: '份', grams: 100, kcal: 95, pro: 9.5, carb: 4.2, fat: 4.0 },
  { id: 'mt_soy_milk', name: '无糖纯豆浆（现磨/永和无糖）', cat: 'meat', tag: '中式早餐', unit: '杯', grams: 300, kcal: 93, pro: 9.0, carb: 4.5, fat: 4.2 },
  { id: 'mt_soft_tofu', name: '嫩豆腐 / 内酯豆腐', cat: 'meat', tag: '低卡豆制品', unit: '份', grams: 150, kcal: 78, pro: 7.5, carb: 3.2, fat: 3.8 },
  { id: 'mt_firm_tofu', name: '北豆腐 / 老豆腐（卤水豆腐）', cat: 'meat', tag: '植物蛋白', unit: '份', grams: 100, kcal: 98, pro: 9.2, carb: 2.8, fat: 5.2 },
  { id: 'mt_dried_tofu', name: '卤豆干 / 千张豆腐皮', cat: 'meat', tag: '高蛋白豆干', unit: '份', grams: 50, kcal: 105, pro: 10.5, carb: 3.0, fat: 5.5 },
  { id: 'mt_yuba', name: '腐竹（水发泡发熟重）', cat: 'meat', tag: '豆制品', unit: '份', grams: 100, kcal: 165, pro: 14.5, carb: 7.5, fat: 8.2 },

  // 主食 / 燕麦面点
  { id: 'gr_white_rice', name: '白米饭（熟重，食堂1平碗约200g）', cat: 'grain', tag: '核心碳水', unit: '碗', grams: 200, kcal: 232, pro: 5.2, carb: 51.8, fat: 0.6 },
  { id: 'gr_multigrain_rice', name: '杂粮饭 / 糙米黑米饭（熟重）', cat: 'grain', tag: '低GI慢碳', unit: '碗', grams: 200, kcal: 224, pro: 6.4, carb: 46.5, fat: 1.4 },
  { id: 'gr_oat_rice', name: '燕麦米饭（大米+燕麦米同煮熟重）', cat: 'grain', tag: '饱腹主食', unit: '碗', grams: 200, kcal: 228, pro: 6.8, carb: 47.0, fat: 1.6 },
  { id: 'gr_quaker_oat', name: '桂格即食燕麦片（生重）', cat: 'grain', tag: '品牌燕麦', unit: '份', grams: 40, kcal: 148, pro: 4.6, carb: 24.4, fat: 3.0 },
  { id: 'gr_seamild_oat', name: '西麦纯燕麦片（生重）', cat: 'grain', tag: '品牌燕麦', unit: '份', grams: 40, kcal: 150, pro: 5.0, carb: 24.3, fat: 3.3 },
  { id: 'gr_ozak_oat', name: '欧扎克酥脆麦片（干吃/泡奶）', cat: 'grain', tag: '风味麦片', unit: '份', grams: 40, kcal: 174, pro: 3.4, carb: 26.0, fat: 6.0 },
  { id: 'gr_soba_dry', name: '纯荞麦面（干面生重，1把约70g）', cat: 'grain', tag: '干面计量', unit: '把', grams: 70, kcal: 240, pro: 8.1, carb: 49.0, fat: 1.3 },
  { id: 'gr_soba_cooked', name: '煮熟荞麦面（熟重，1碗约200g）', cat: 'grain', tag: '熟面计量', unit: '碗', grams: 200, kcal: 220, pro: 7.4, carb: 45.0, fat: 1.2 },
  { id: 'gr_noodle_dry', name: '普通挂面 / 阳春面（干面生重75g）', cat: 'grain', tag: '家常面条', unit: '把', grams: 75, kcal: 262, pro: 8.2, carb: 54.5, fat: 1.0 },
  { id: 'gr_whole_toast', name: '全麦吐司面包（1片约35g）', cat: 'grain', tag: '练前快碳', unit: '片', grams: 35, kcal: 85, pro: 3.5, carb: 15.0, fat: 1.2 },
  { id: 'gr_white_toast', name: '白吐司面包（1片约35g）', cat: 'grain', tag: '练后快碳', unit: '片', grams: 35, kcal: 96, pro: 2.8, carb: 17.5, fat: 1.6 },
  { id: 'gr_bagel', name: '欧包 / 全麦贝果（无馅原味1个）', cat: 'grain', tag: '低脂烘焙', unit: '个', grams: 100, kcal: 255, pro: 9.5, carb: 49.0, fat: 2.0 },
  { id: 'gr_mantou', name: '北方大馒头（白面/杂粮馒头）', cat: 'grain', tag: '高碳主食', unit: '个', grams: 100, kcal: 223, pro: 7.0, carb: 47.0, fat: 1.1 },
  { id: 'gr_baozi', name: '鲜肉包 / 香菇青菜包（早餐包子）', cat: 'grain', tag: '中式早点', unit: '个', grams: 80, kcal: 185, pro: 6.5, carb: 26.0, fat: 6.0 },
  { id: 'gr_dumpling', name: '蒸饺 / 水饺（猪肉白菜/三鲜10个）', cat: 'grain', tag: '中式面点', unit: '份(10个)', grams: 180, kcal: 360, pro: 14.5, carb: 46.0, fat: 12.8 },
  { id: 'gr_sweet_potato', name: '蒸红薯 / 烤红薯（去皮熟重）', cat: 'grain', tag: '饱腹慢碳', unit: '块', grams: 150, kcal: 159, pro: 2.3, carb: 36.0, fat: 0.3 },
  { id: 'gr_purple_potato', name: '蒸紫薯（去皮熟重）', cat: 'grain', tag: '花青素慢碳', unit: '块', grams: 150, kcal: 154, pro: 2.6, carb: 34.5, fat: 0.3 },
  { id: 'gr_taro_yam', name: '蒸芋头 / 铁棍山药（去皮熟重）', cat: 'grain', tag: '低卡薯类', unit: '份', grams: 150, kcal: 118, pro: 2.4, carb: 26.2, fat: 0.2 },
  { id: 'gr_potato', name: '蒸土豆 / 无油土豆泥（熟重）', cat: 'grain', tag: '高饱腹碳水', unit: '份', grams: 150, kcal: 122, pro: 3.0, carb: 26.5, fat: 0.2 },
  { id: 'gr_corn', name: '蒸甜玉米 / 糯玉米（1根可食部200g）', cat: 'grain', tag: '优质慢碳', unit: '根', grams: 200, kcal: 224, pro: 8.0, carb: 45.6, fat: 2.4 },
  { id: 'gr_oat_bran', name: '燕麦麸皮（高膳食纤维冲饮）', cat: 'grain', tag: '高纤抗饿', unit: '份', grams: 30, kcal: 102, pro: 5.2, carb: 15.5, fat: 2.1 },
  { id: 'gr_soda_cracker', name: '苏打饼干（3片约25g，练前垫肚子）', cat: 'grain', tag: '便携快碳', unit: '份(3片)', grams: 25, kcal: 108, pro: 2.1, carb: 16.5, fat: 3.6 },
  { id: 'gr_konjac', name: '魔芋丝 / 魔芋结（几乎零卡代餐）', cat: 'grain', tag: '零卡神物', unit: '份', grams: 100, kcal: 12, pro: 0.2, carb: 2.8, fat: 0 },
  { id: 'gr_rice_noodle', name: '米粉 / 河粉（湿重，不含汤油）', cat: 'grain', tag: '南方主食', unit: '碗', grams: 200, kcal: 218, pro: 3.6, carb: 48.5, fat: 0.8 },
  { id: 'gr_pasta_dry', name: '意大利面（干面生重75g，低GI面食）', cat: 'grain', tag: '低GI面食', unit: '份', grams: 75, kcal: 265, pro: 9.4, carb: 53.5, fat: 1.2 },

  // 食堂炒菜 / 轻食外卖
  { id: 'ct_hidden_oil', name: '食堂炒菜隐形用油（1瓷勺约10g）', cat: 'canteen', tag: '必记防超标', unit: '勺', grams: 10, kcal: 90, pro: 0, carb: 0, fat: 10.0, note: '打食堂炒菜或吃外卖时，每顿主动记1~1.5勺油' },
  { id: 'ct_tomato_egg', name: '西红柿炒鸡蛋（食堂家常1份200g）', cat: 'canteen', tag: '国民家常菜', unit: '份', grams: 200, kcal: 245, pro: 11.5, carb: 12.0, fat: 16.8 },
  { id: 'ct_pepper_pork', name: '青椒肉丝（1份200g）', cat: 'canteen', tag: '食堂炒菜', unit: '份', grams: 200, kcal: 310, pro: 18.5, carb: 11.0, fat: 21.5 },
  { id: 'ct_muxu_pork', name: '木须肉（木耳鸡蛋肉片1份200g）', cat: 'canteen', tag: '食堂炒菜', unit: '份', grams: 200, kcal: 295, pro: 17.0, carb: 10.5, fat: 20.5 },
  { id: 'ct_kungpao_chicken', name: '宫保鸡丁（1份200g，含花生勾芡）', cat: 'canteen', tag: '高油高糖菜', unit: '份', grams: 200, kcal: 355, pro: 21.0, carb: 18.5, fat: 22.0 },
  { id: 'ct_yuxiang_pork', name: '鱼香肉丝（1份200g，重油糖勾芡）', cat: 'canteen', tag: '重油预警', unit: '份', grams: 200, kcal: 380, pro: 15.5, carb: 24.0, fat: 24.5 },
  { id: 'ct_mapo_tofu', name: '麻婆豆腐（1份200g）', cat: 'canteen', tag: '下饭家常菜', unit: '份', grams: 200, kcal: 260, pro: 14.5, carb: 12.0, fat: 17.2 },
  { id: 'ct_garlic_broccoli', name: '蒜蓉西兰花（食堂清炒1份150g）', cat: 'canteen', tag: '减脂素菜', unit: '份', grams: 150, kcal: 98, pro: 4.8, carb: 8.5, fat: 5.2 },
  { id: 'ct_stir_lettuce', name: '清炒油麦菜 / 生菜（1份150g）', cat: 'canteen', tag: '减脂绿叶菜', unit: '份', grams: 150, kcal: 82, pro: 2.2, carb: 5.5, fat: 5.8 },
  { id: 'ct_sour_potato', name: '酸辣土豆丝（1份180g，算主食碳水）', cat: 'canteen', tag: '碳水型炒菜', unit: '份', grams: 180, kcal: 215, pro: 3.2, carb: 28.5, fat: 9.8 },
  { id: 'ct_disanxian', name: '地三鲜（过油茄子土豆青椒1份200g）', cat: 'canteen', tag: '吸油炸弹', unit: '份', grams: 200, kcal: 410, pro: 3.8, carb: 32.0, fat: 29.5 },
  { id: 'ct_smashed_cucumber', name: '凉拌黄瓜 / 拍黄瓜（1份150g）', cat: 'canteen', tag: '低卡凉菜', unit: '份', grams: 150, kcal: 56, pro: 1.5, carb: 5.2, fat: 3.4 },
  { id: 'ct_kelp_salad', name: '凉拌海带丝（1份150g）', cat: 'canteen', tag: '低卡凉菜', unit: '份', grams: 150, kcal: 65, pro: 2.0, carb: 6.5, fat: 3.5 },
  { id: 'ct_seaweed_egg_soup', name: '紫菜蛋花汤（食堂免费汤1碗250ml）', cat: 'canteen', tag: '餐前刮油汤', unit: '碗', grams: 250, kcal: 45, pro: 3.2, carb: 2.5, fat: 2.4 },
  { id: 'ct_beef_noodle', name: '兰州牛肉面（1碗带汤面+少量牛肉）', cat: 'canteen', tag: '中式快餐', unit: '碗', grams: 450, kcal: 520, pro: 20.5, carb: 76.0, fat: 14.5 },
  { id: 'ct_malatang', name: '麻辣烫（清汤自选·素多肉少1大碗）', cat: 'canteen', tag: '自选减脂餐', unit: '碗', grams: 500, kcal: 460, pro: 28.0, carb: 48.0, fat: 16.5 },
  { id: 'ct_shaxian_chicken', name: '沙县鸡腿饭（去皮半饭标准版）', cat: 'canteen', tag: '经典增肌餐', unit: '份', grams: 380, kcal: 540, pro: 34.5, carb: 65.0, fat: 15.0 },
  { id: 'ct_subway_turkey', name: '赛百味 6寸火鸡胸三明治（全麦少酱）', cat: 'canteen', tag: '标准轻食', unit: '个', grams: 230, kcal: 310, pro: 21.5, carb: 44.0, fat: 4.8 },
  { id: 'ct_kfc_wings', name: '肯德基新奥尔良烤翅（1对/2块）', cat: 'canteen', tag: '快餐解馋', unit: '对', grams: 85, kcal: 215, pro: 17.5, carb: 4.2, fat: 14.2 },
  { id: 'ct_luckin_americano', name: '瑞幸冰美式（大杯不另加糖）', cat: 'canteen', tag: '练前0卡提神', unit: '杯', grams: 450, kcal: 5, pro: 0.3, carb: 0.8, fat: 0 },
  { id: 'ct_luckin_coconut', name: '瑞幸生椰拿铁（标准冰不另加糖）', cat: 'canteen', tag: '注意椰浆脂', unit: '杯', grams: 450, kcal: 235, pro: 3.5, carb: 24.0, fat: 13.8 },

  // 补剂 / 蛋白粉
  { id: 'sup_mt', name: '肌肉科技白金乳清蛋白粉 (MuscleTech)', cat: 'supplement', tag: '经典品牌', unit: '勺', grams: 33, kcal: 130, pro: 24.0, carb: 4.0, fat: 2.0 },
  { id: 'sup_ntl', name: '诺特兰德乳清蛋白粉', cat: 'supplement', tag: '国产热门', unit: '勺', grams: 30, kcal: 118, pro: 21.0, carb: 4.5, fat: 1.8 },
  { id: 'sup_cpt', name: '康比特乳清蛋白粉', cat: 'supplement', tag: '国产老牌', unit: '勺', grams: 30, kcal: 116, pro: 22.0, carb: 3.5, fat: 1.5 },
  { id: 'sup_mp', name: 'Myprotein 熊猫乳清蛋白粉', cat: 'supplement', tag: '高性价比', unit: '勺', grams: 25, kcal: 103, pro: 21.0, carb: 1.0, fat: 1.9 },
  { id: 'sup_iso100', name: 'Dymatize ISO100 水解分离乳清', cat: 'supplement', tag: '零乳糖快吸', unit: '勺', grams: 30, kcal: 110, pro: 25.0, carb: 1.0, fat: 0.5 },
  { id: 'sup_mass_gainer', name: '增肌粉（高热量碳蛋混合参考）', cat: 'supplement', tag: '增重专用', unit: '勺', grams: 80, kcal: 310, pro: 15.0, carb: 58.0, fat: 2.0 },
  { id: 'sup_preworkout', name: '氮泵 / 无水咖啡因片（练前30分钟）', cat: 'supplement', tag: '力量爆发', unit: '份', grams: 10, kcal: 15, pro: 0, carb: 3.5, fat: 0 },
  { id: 'sup_electrolyte_powder', name: '电解质粉 / 运动饮料（冲500ml水）', cat: 'supplement', tag: '防抽筋补钠钾', unit: '瓶(500ml)', grams: 500, kcal: 85, pro: 0, carb: 21.0, fat: 0 },

  // 果蔬 / 坚果饮品
  { id: 'pr_banana', name: '香蕉（去皮净重，1根约120g）', cat: 'produce', tag: '练前练后神器', unit: '根', grams: 120, kcal: 112, pro: 1.7, carb: 26.4, fat: 0.2 },
  { id: 'pr_apple', name: '苹果（红富士去核中等1个200g）', cat: 'produce', tag: '低GI水果', unit: '个', grams: 200, kcal: 106, pro: 0.6, carb: 27.0, fat: 0.4 },
  { id: 'pr_cherry_tomato', name: '圣女果 / 小番茄（减脂刷嘴零食）', cat: 'produce', tag: '低卡水果', unit: '份', grams: 150, kcal: 38, pro: 1.4, carb: 7.8, fat: 0.3 },
  { id: 'pr_blueberry', name: '新鲜蓝莓（100g高花青素抗氧）', cat: 'produce', tag: '抗氧化水果', unit: '份', grams: 100, kcal: 57, pro: 0.7, carb: 14.5, fat: 0.3 },
  { id: 'pr_strawberry', name: '新鲜草莓（150g低卡维C）', cat: 'produce', tag: '超低卡水果', unit: '份', grams: 150, kcal: 48, pro: 1.1, carb: 10.6, fat: 0.3 },
  { id: 'pr_kiwi', name: '猕猴桃 / 奇异果（去皮1个约80g）', cat: 'produce', tag: '维C促恢复', unit: '个', grams: 80, kcal: 49, pro: 0.8, carb: 11.6, fat: 0.4 },
  { id: 'pr_orange', name: '橙子 / 沃柑（去皮果肉150g）', cat: 'produce', tag: '补钾水果', unit: '个', grams: 150, kcal: 72, pro: 1.2, carb: 17.5, fat: 0.2 },
  { id: 'pr_watermelon', name: '西瓜（去皮红瓤200g）', cat: 'produce', tag: '夏季解渴', unit: '份', grams: 200, kcal: 62, pro: 1.2, carb: 13.6, fat: 0.2 },
  { id: 'pr_avocado', name: '牛油果（半个去核果肉约70g）', cat: 'produce', tag: '优质单不饱和脂', unit: '半个', grams: 70, kcal: 112, pro: 1.4, carb: 6.0, fat: 10.3 },
  { id: 'pr_boiled_broccoli', name: '水煮西兰花（150g，健身标配）', cat: 'produce', tag: '护肌蔬菜', unit: '份', grams: 150, kcal: 51, pro: 5.1, carb: 7.6, fat: 0.6 },
  { id: 'pr_tomato_cucumber', name: '圣女果黄瓜拼盘（200g生吃零负担）', cat: 'produce', tag: '抗饿拼盘', unit: '份', grams: 200, kcal: 38, pro: 1.6, carb: 7.6, fat: 0.4 },
  { id: 'pr_big_tomato', name: '大番茄 / 西红柿（1个150g）', cat: 'produce', tag: '番茄红素', unit: '个', grams: 150, kcal: 27, pro: 1.3, carb: 5.2, fat: 0.3 },
  { id: 'pr_spinach_veg', name: '水煮菠菜 / 小白菜 / 生菜（150g）', cat: 'produce', tag: '高钾绿叶菜', unit: '份', grams: 150, kcal: 30, pro: 2.8, carb: 4.5, fat: 0.4 },
  { id: 'pr_almond', name: '原味巴旦木 / 美国大杏仁（15g）', cat: 'produce', tag: '维E坚果', unit: '小把', grams: 15, kcal: 87, pro: 3.2, carb: 3.2, fat: 7.5 },
  { id: 'pr_walnut', name: '核桃仁（约2个整核桃去壳15g）', cat: 'produce', tag: '补脑健康脂', unit: '份(2个)', grams: 15, kcal: 98, pro: 2.3, carb: 2.0, fat: 9.8 },
  { id: 'pr_cashew', name: '原味腰果（15g约8~10粒）', cat: 'produce', tag: '优质坚果', unit: '小把', grams: 15, kcal: 83, pro: 2.7, carb: 4.5, fat: 6.6 },
  { id: 'pr_peanut_butter', name: '纯花生酱（无糖无氢化油，1平勺15g）', cat: 'produce', tag: '涂面包神器', unit: '勺', grams: 15, kcal: 92, pro: 3.8, carb: 3.0, fat: 7.5 },
  { id: 'pr_olive_oil', name: '特级初榨橄榄油 / 亚麻籽油（1小勺5g）', cat: 'produce', tag: '凉拌优质油', unit: '小勺', grams: 5, kcal: 45, pro: 0, carb: 0, fat: 5.0 },
  { id: 'pr_black_coffee', name: '纯黑咖啡 / 美式咖啡（300ml）', cat: 'produce', tag: '0卡燃脂', unit: '杯', grams: 300, kcal: 3, pro: 0.2, carb: 0.5, fat: 0 },
  { id: 'pr_oolong_tea', name: '无糖乌龙茶 / 东方树叶（500ml）', cat: 'produce', tag: '0卡茶饮', unit: '瓶', grams: 500, kcal: 0, pro: 0, carb: 0, fat: 0 },
  { id: 'pr_zero_cola', name: '零度可乐 / 元气森林（330ml）', cat: 'produce', tag: '0卡快乐水', unit: '罐', grams: 330, kcal: 0, pro: 0, carb: 0, fat: 0 },
  { id: 'pr_pocari', name: '宝矿力水特 / 电解质水（500ml）', cat: 'produce', tag: '练中补水', unit: '瓶', grams: 500, kcal: 125, pro: 0, carb: 31.0, fat: 0 }
];

export const MEAL_QUOTAS = {
  breakfast: {
    id: 'breakfast',
    name: '1. 早餐',
    emoji: '🌅',
    getMeta(mode) {
      return {
        timeHint: mode === 'rest' ? '08:00 · 温和启动代谢' : '08:00 · 开启全天合成代谢',
        carb: 50,
        pro: 30,
        fat: 15,
        demo: '2个全蛋 + 250ml纯牛奶 + 50g燕麦片（米当卡/桂格）',
        preset: [
          { name: '水煮全蛋（带蛋黄）', amountLabel: '2个 (120g)', kcal: 168, pro: 14.4, carb: 1.4, fat: 11.2 },
          { name: '全脂纯牛奶（伊利/蒙牛）', amountLabel: '1盒 (250g)', kcal: 160, pro: 8.0, carb: 12.0, fat: 9.0 },
          { name: '米当卡（Midangka）燕麦片（生重）', amountLabel: '1.2份 (48g)', kcal: 180, pro: 6.0, carb: 29.8, fat: 3.6 }
        ]
      };
    }
  },
  lunch: {
    id: 'lunch',
    name: '2. 午餐',
    emoji: '☀️',
    getMeta() {
      return {
        timeHint: '12:00 · 稳住全天肌糖原与能量底盘',
        carb: 70,
        pro: 40,
        fat: 20,
        demo: '1平碗米饭（200g）+ 150g鸡胸/光和力量鸭腿 + 炒蔬菜',
        preset: [
          { name: '白米饭（熟重，食堂1平碗）', amountLabel: '1碗 (200g)', kcal: 232, pro: 5.2, carb: 51.8, fat: 0.6 },
          { name: '香煎鸡胸肉（少油家常煎制）', amountLabel: '1.3份 (130g)', kcal: 205, pro: 37.1, carb: 1.6, fat: 4.9 },
          { name: '蒜蓉西兰花（食堂清炒）', amountLabel: '1份 (150g)', kcal: 98, pro: 4.8, carb: 8.5, fat: 5.2 }
        ]
      };
    }
  },
  pre: {
    id: 'pre',
    name: '3. 练前餐',
    emoji: '⚡',
    getMeta(mode) {
      if (mode === 'rest') {
        return {
          timeHint: '休息日无训练 · 砍掉练前碳水专注刷脂',
          carb: 0,
          pro: 10,
          fat: 0,
          demo: '休息日无需加练前碳水；下午略饿可喝半勺乳清或1杯无糖酸奶',
          preset: [
            { name: '简爱 0蔗糖酸奶', amountLabel: '1份 (100g)', kcal: 80, pro: 4.0, carb: 5.5, fat: 4.6 }
          ]
        };
      }
      return {
        timeHint: mode === 'afternoon' ? '15:00（开练前1~1.5h）· 严控脂肪≤5g' : '19:00（开练前1~1.5h）· 严控脂肪≤5g',
        carb: 45,
        pro: 10,
        fat: 5,
        demo: '1根大香蕉（120g）+ 1.5片全麦吐司面包',
        preset: [
          { name: '香蕉（去皮净重，练前神器）', amountLabel: '1根 (120g)', kcal: 112, pro: 1.7, carb: 26.4, fat: 0.2 },
          { name: '全麦吐司面包', amountLabel: '1.5片 (52.5g)', kcal: 128, pro: 5.3, carb: 22.5, fat: 1.8 }
        ]
      };
    }
  },
  post: {
    id: 'post',
    name: '4. 练后餐',
    emoji: '🔥',
    getMeta(mode) {
      if (mode === 'rest') {
        return {
          timeHint: '休息日无训练 · 砍掉练后快碳',
          carb: 0,
          pro: 10,
          fat: 0,
          demo: '休息日保持低胰岛素波动刷脂，睡前蛋白不够可补半勺乳清',
          preset: [
            { name: 'ON 金标乳清蛋白粉', amountLabel: '0.5勺 (15.5g)', kcal: 60, pro: 12.0, carb: 1.5, fat: 0.8 }
          ]
        };
      }
      return {
        timeHint: mode === 'afternoon' ? '17:40（练完30分钟内）· 快碳+快蛋白秒吸收' : '21:40（练完30分钟内）· 无油快碳+快蛋白',
        carb: 40,
        pro: 30,
        fat: 2,
        demo: '1.2勺ON金标乳清蛋白粉 + 1根香蕉',
        preset: [
          { name: 'ON 金标乳清蛋白粉', amountLabel: '1.2勺 (37.2g)', kcal: 144, pro: 28.8, carb: 3.6, fat: 1.8 },
          { name: '香蕉（去皮净重）', amountLabel: '1.3根 (156g)', kcal: 146, pro: 2.2, carb: 34.3, fat: 0.3 }
        ]
      };
    }
  },
  dinner: {
    id: 'dinner',
    name: '5. 晚餐',
    emoji: '🌙',
    getMeta(mode) {
      if (mode === 'evening') {
        return {
          timeHint: '16:30 提前吃正餐 · 为晚上 20:00 训练蓄能',
          carb: 35,
          pro: 40,
          fat: 18,
          demo: '半碗米饭（120g）+ 150g瘦牛肉/去皮鸭腿 + 绿叶菜',
          preset: [
            { name: '白米饭（熟重）', amountLabel: '0.6碗 (120g)', kcal: 139, pro: 3.1, carb: 31.1, fat: 0.4 },
            { name: '瘦牛肉片 / 牛里脊（生重）', amountLabel: '1份 (150g)', kcal: 185, pro: 32.0, carb: 0, fat: 5.5 },
            { name: '清炒油麦菜 / 生菜', amountLabel: '1份 (150g)', kcal: 82, pro: 2.2, carb: 5.5, fat: 5.8 }
          ]
        };
      }
      if (mode === 'rest') {
        return {
          timeHint: '18:30 休息日晚餐 · 低碳高蛋白稳步刷脂',
          carb: 35,
          pro: 50,
          fat: 20,
          demo: '半碗米饭（100g）+ 180g虾仁/鸡胸肉 + 少油绿叶菜',
          preset: [
            { name: '白米饭（熟重）', amountLabel: '0.5碗 (100g)', kcal: 116, pro: 2.6, carb: 25.9, fat: 0.3 },
            { name: '白灼基围虾 / 鲜虾仁', amountLabel: '1.2份 (180g)', kcal: 168, pro: 33.5, carb: 1.4, fat: 2.5 },
            { name: '清炒油麦菜 / 生菜', amountLabel: '1份 (150g)', kcal: 82, pro: 2.2, carb: 5.5, fat: 5.8 }
          ]
        };
      }
      return {
        timeHint: '18:30 · 若练后未吃香蕉，可合并练后40g碳水',
        carb: 35,
        pro: 40,
        fat: 18,
        demo: '半碗米饭（120g）+ 150g瘦牛肉/光和力量鸭腿 + 绿叶菜',
        preset: [
          { name: '白米饭（熟重）', amountLabel: '0.6碗 (120g)', kcal: 139, pro: 3.1, carb: 31.1, fat: 0.4 },
          { name: '瘦牛肉片 / 牛里脊（生重）', amountLabel: '1份 (150g)', kcal: 185, pro: 32.0, carb: 0, fat: 5.5 },
          { name: '清炒油麦菜 / 生菜', amountLabel: '1份 (150g)', kcal: 82, pro: 2.2, carb: 5.5, fat: 5.8 }
        ]
      };
    }
  }
};
