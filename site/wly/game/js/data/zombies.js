/* =========================================================================
 * 神农大战绿豆 · 绿豆（僵尸）数据 v2.0
 * zclass：normal 普通 / elite 精英 / miniBoss 小 Boss / bigBoss 大 Boss / special 彩蛋
 * special：shenwei / smash / steam / boss_bird / boss_doctor / boss_cheche /
 *          boss_huangdou / boss_yangge / boss_shenweibig / wutiao / egg / dj
 * traits：ranged / jump / explode / stunPlant / auraSpeed / slowPlant / split /
 *         summon / mathDebuff / stunRow / shieldBlock 等
 * ========================================================================= */
(function (SG) {
  'use strict';

  const Z = {};

  /* ======================= 普通 ======================= */
  Z.mung_grunt = {
    id: 'mung_grunt', name: '绿豆兵', en: 'Mung Grunt', zclass: 'normal',
    hp: 180, speed: 24, dmg: 12, eatInterval: 1.0, scale: 1, score: 50,
    tags: ['普通', '炮灰'],
    desc: '最普通的绿豆，长着手脚，走得像在散步。',
    lore: '杰合鸟种出来的第一批绿豆。它们不聪明，但它们很多。',
    tip: '一颗水稻射手单挑无压力。',
  };
  Z.mung_pot = {
    id: 'mung_pot', name: '铁锅绿豆', en: 'Wok Mung', zclass: 'normal',
    hp: 460, speed: 20, dmg: 14, eatInterval: 0.9, scale: 1.05, score: 100,
    tags: ['普通', '护甲'],
    desc: '把食堂的铁锅扣在头上，硬得像一口锅。',
    lore: '食堂丢了三口锅。后来发现是被绿豆偷去当头盔了。',
    tip: '皮厚，用加农炮或穿透。',
  };
  Z.mung_ghost = {
    id: 'mung_ghost', name: '绿豆亡灵', en: 'Mung Wraith', zclass: 'normal',
    hp: 110, speed: 46, dmg: 10, eatInterval: 1.2, scale: 0.95, score: 60,
    tags: ['快速', '亡灵'],
    desc: '从后山坟头里爬出来的绿豆，半透明，跑得飞快。',
    lore: '后山埋着历届复读生。它们的执念被绿豆一勾，就变成了绿亡。',
    tip: '血薄但极快，用减速或地雷。',
  };
  Z.mung_runner = {
    id: 'mung_runner', name: '冲刺绿豆', en: 'Sprint Mung', zclass: 'normal',
    hp: 160, speed: 54, dmg: 10, eatInterval: 1.0, scale: 0.95, score: 70,
    tags: ['快速'],
    desc: '穿着从体育器材室顺来的钉鞋，跑得比乌珠还快。',
    lore: '体育老师说跑操要跑一千公里，绿豆听懂了，于是它们开始跑。',
    tip: '注意补墙。',
  };
  Z.qingdou = {
    id: 'qingdou', name: '青豆', en: 'Green Pea', zclass: 'normal',
    hp: 260, speed: 43, dmg: 12, eatInterval: 1.0, scale: 0.92, score: 80,
    tags: ['普通', '快速', '召唤物'],
    desc: '由黄豆召唤出来的青色绿豆，生命中等、移动较快（约 0.45 格/秒）。',
    lore: '黄豆从下界带回来的小弟，出场自带紫色光效。',
    tip: '注意清理召唤物，别被堆死。',
  };
  Z.douya = {
    id: 'douya', name: '豆牙', en: 'Mung Fang', zclass: 'normal',
    hp: 200, speed: 60, dmg: 22, eatInterval: 0.5, scale: 1.05, score: 90,
    traits: [],
    tags: ['普通', '高速', '高攻', '脆皮'],
    desc: '拥有“鬼背”的绿豆，移速快、攻速快、攻击高，但身板脆。',
    lore: '喜欢看《刃牙》的绿豆博士的科研成果。因为没有脑子，没法创造“鬼脑”。',
    tip: '用控制或高爆发秒掉它。',
  };

  /* ======================= 精英 ======================= */
  Z.mung_shenwei = {
    id: 'mung_shenwei', name: '神威绿豆', en: 'Shenwei Mung', zclass: 'elite',
    hp: 2000, speed: 17, dmg: 22, eatInterval: 0.8, scale: 1.25, score: 400,
    special: 'shenwei',
    tags: ['精英', '虚化', '红温'],
    desc: '高血量、慢移速，出场自带猪叫。受击会虚化 3 秒免伤，并使所在行水稻红温。',
    lore: '据说是杰合鸟用一万斤绿豆和一个猪场交换来的。它一开口就是猪叫，一虚化就没人打得中。',
    tip: '虚化免伤，但野猪推车和技能野猪照样能送走它。红温现在可以被冰红茶解除。',
  };
  Z.mung_giant = {
    id: 'mung_giant',
    name: '雷霆烧刚超级无敌大风车旋转爆蛋咕咕嘎嘎野人大绿豆',
    short: '大风车绿豆', en: 'Thunder Windmill Mung', zclass: 'elite',
    hp: 3800, speed: 12, dmg: 9999, eatInterval: 3.0, scale: 1.9, score: 800,
    special: 'smash',
    tags: ['精英', '巨人', '秒杀'],
    desc: '扛着一整捆试卷走路，砸下来的那一下能直接碾碎水稻。',
    lore: '它的全名太长，连王大点名都念不完，所以大家都叫它“大风车”。',
    tip: '血量极高，用城墙骗它出手，再用高输出磨。',
  };
  Z.shengmiao = {
    id: 'shengmiao', name: '胜喵', en: 'Shengmiao', zclass: 'elite',
    hp: 2800, speed: 20, dmg: 16, eatInterval: 1.0, scale: 1.15, score: 500,
    special: 'steam',
    tags: ['精英', '蒸汽', '记不住名字'],
    desc: '记不住人名，但记得每一株水稻的位置。会喷射高温蒸汽烫伤一整排。',
    lore: '226 班同学，coke 信徒。第一次见到他的人会不由自主喊“胜哥牛B！”，然后他会纠正“是胜喵！！！”',
    tip: '注意蒸汽预警，别把主力堆在一行。',
  };
  Z.wutiaodou = {
    id: 'wutiaodou', name: '五条豆', en: 'Gojo Mung', zclass: 'elite',
    hp: 2600, speed: 16, dmg: 20, eatInterval: 1.0, scale: 1.3, score: 600,
    special: 'wutiao', boss: false,
    tags: ['精英', '咒术', '无下限'],
    desc: '任何远程弹幕都无法攻击到它（空间类除外）；弹幕会停在它周围。血量下降时每秒恢复 2% 生命（消耗咒力）；走到第 4 格会停下蓄力 10 秒，随后施放[虚式·茈]。',
    lore: '偷偷品鉴《咒术回战》的绿豆博士魔怔了，研发出拥有五条悟技能但缺少六眼的绿豆。它早已学会[无量空处]，但水稻没有脑子，无法施展。',
    tip: '用近战、持续高伤或耗尽它的咒力条。蓄力时是全屏威胁。',
  };
  Z.mung_lead = {
    id: 'mung_lead', name: '绿豆班长', en: 'Mung Monitor', zclass: 'elite',
    hp: 1200, speed: 20, dmg: 18, eatInterval: 1.0, scale: 1.15, score: 300,
    traits: ['auraSpeed'], auraRadius: 130, auraMult: 1.2,
    tags: ['精英', '光环'],
    desc: '周围的绿豆移速 +20%。',
    lore: '“安静！都给我安静！”',
    tip: '优先击杀。',
  };
  Z.mung_math = {
    id: 'mung_math', name: '数学课代表', en: 'Math Rep Mung', zclass: 'elite',
    hp: 1200, speed: 18, dmg: 16, eatInterval: 1.0, scale: 1.15, score: 300,
    traits: ['mathDebuff'], debuffMult: 0.8,
    tags: ['精英', '减攻速'],
    desc: '所在行的水稻攻速 -20%。',
    lore: '它出的题水稻永远做不完，就像王大的作业一样。',
    tip: '优先处理或分散火力。',
  };
  Z.mung_pigfarmer = {
    id: 'mung_pigfarmer', name: '猪场特派员', en: 'Pig Farm Envoy', zclass: 'elite',
    hp: 1600, speed: 16, dmg: 20, eatInterval: 1.0, scale: 1.25, score: 350,
    traits: ['summon'], summon: { id: 'mung_grunt', interval: 8, n: 1 },
    tags: ['精英', '召唤'],
    desc: '每 8 秒召唤一只绿豆兵。',
    lore: '和神威绿豆是同事，来自同一个猪场。',
    tip: '速杀。',
  };
  Z.mung_cook = {
    id: 'mung_cook', name: '压力锅绿豆', en: 'Pressure Cooker Mung', zclass: 'elite',
    hp: 1500, speed: 16, dmg: 20, eatInterval: 1.0, scale: 1.25, score: 350,
    traits: ['explode'], explode: { radius: 95, dmg: 900 },
    tags: ['精英', '爆炸'],
    desc: '死亡时爆炸，对周围水稻造成大量伤害。',
    lore: '食堂后厨的高压锅成精了，冒气的时候别靠近。',
    tip: '别让它死在你的主力堆里。',
  };
  Z.mung_coach = {
    id: 'mung_coach', name: '教官绿豆', en: 'Coach Mung', zclass: 'elite',
    hp: 1400, speed: 18, dmg: 18, eatInterval: 1.0, scale: 1.2, score: 350,
    traits: ['stunRow'], stunRow: { interval: 8, dur: 1.5 },
    tags: ['精英', '群体晕眩'],
    desc: '每 8 秒吹哨，晕眩一整行水稻 1.5 秒。',
    lore: '体育老师的得意门绿豆。跑不完就加跑。',
    tip: '用冰红茶净化或优先击杀。',
  };
  Z.mung_armor = {
    id: 'mung_armor', name: '铁甲绿豆', en: 'Armored Mung', zclass: 'elite',
    hp: 2400, speed: 12, dmg: 22, eatInterval: 0.9, scale: 1.3, score: 400,
    tags: ['精英', '高血'],
    desc: '穿着整块铁皮，走得极慢。',
    lore: '把 226 班的防盗门拆下来穿在身上了。',
    tip: '高血，慢慢磨。',
  };
  Z.mung_mech = {
    id: 'mung_mech', name: '绿豆机甲', en: 'Mung Mech', zclass: 'elite',
    hp: 2200, speed: 14, dmg: 30, eatInterval: 1.0, scale: 1.35, score: 450,
    traits: ['ranged', 'shieldBlock'], ranged: { interval: 2.6, dmg: 30, range: 420 }, shield: 1500,
    tags: ['精英', '远程', '护盾'],
    desc: '带护盾的机甲绿豆，会远程射击水稻。',
    lore: '神农的水稻高达看了直摇头。',
    tip: '先破盾。',
  };

  /* ======================= 小 Boss ======================= */
  Z.jieheniao = {
    id: 'jieheniao', name: '杰合鸟', en: 'Jieheniao', zclass: 'miniBoss',
    hp: 9000, speed: 18, dmg: 20, eatInterval: 1.0, scale: 1.5, score: 2000,
    special: 'boss_bird', boss: true, shield: 2500,
    tags: ['Boss', '撒币', '宇宙首富'],
    desc: '宇宙第一绿豆生产大户，身价够买下十个银河系（含包装袋）。在福中坐你后桌，一边撒绿豆，一边撒钱。另一个名号是“绿豆博士”。',
    lore: '《全宇宙富豪大全》第 99,999,999,999 名。他说：“排名不重要，重要的是你们食堂今天有没有绿豆粥。”晚上他还去宇宙反贪局兼职查账。',
    tip: '护盾吸收大部分伤害，先用高频攻击刮盾。',
  };
  Z.mung_doctor = {
    id: 'mung_doctor', name: '绿豆博士', en: 'Dr. Mung', zclass: 'miniBoss',
    hp: 14000, speed: 14, dmg: 25, eatInterval: 1.0, scale: 1.7, score: 5000,
    special: 'boss_doctor', boss: true,
    tags: ['Boss', '天雷', '学术'],
    desc: '杰合鸟的外号与另一重身份：白天是福中后桌和宇宙首富，晚上是宇宙反贪局先遣审计员。用历届复读生的执念、绿豆、六摩尔试卷和一根避雷针长成。',
    lore: '杰合鸟的第一篇论文标题是《论 226 班为什么不行》——他坚持说，那只是兼职。',
    tip: '会召唤天雷、召唤绿豆、投掷绿豆粒。',
  };
  Z.huangdou = {
    id: 'huangdou', name: '黄豆', en: 'Yellow Bean', zclass: 'miniBoss',
    hp: 18000, speed: 14, dmg: 30, eatInterval: 1.0, scale: 1.65, score: 6000,
    special: 'boss_huangdou', boss: true, onlyRow: 2,
    tags: ['Boss', '岩浆', '召唤'],
    desc: '只在第三行登场。受到 5% 最大生命伤害就进入 0.75 秒无敌；每 6 秒随机释放“召唤五只青豆”或“三格岩浆”。',
    lore: '被神农击败后心有不甘，收集十四颗黑曜石重返人间，因水分烤干成了黄色。千万别告诉他其实只用十块……',
    tip: '它每 6 秒出招，注意地上的岩浆格。',
  };
  Z.yangge = {
    id: 'yangge', name: '秧歌S豆', en: 'Yangge S Bean', zclass: 'miniBoss',
    hp: 12000, speed: 15, dmg: 20, eatInterval: 1.0, scale: 1.65, score: 5500,
    special: 'boss_yangge', boss: true,
    tags: ['Boss', '替身', '弹幕转化'],
    desc: '替身[黄金体验]取代普通攻击，范围半径 2 格；来袭弹幕会被转化为随机绿豆。第二阶段会用弹幕治疗友军。',
    lore: '为了致敬乔鲁诺·乔巴纳“秧歌Star”的梦想，绿豆博士研发的唯一具有替身的超级绿豆。',
    tip: '少用弹幕硬怼，或用高爆发速杀。',
  };

  /* ======================= 大 Boss（仅挑战模式） ======================= */
  Z.cheche = {
    id: 'cheche',
    name: '超级无敌疯狂雷霆钢蛋球赛·冰红茶永不过敏大剑仙·魔鬼魔丸魔王小魔仙大金车车菌',
    short: '车车菌', en: 'Cheche Boss', zclass: 'bigBoss',
    hp: 22000, speed: 0, dmg: 30, eatInterval: 1.0, scale: 1.95, score: 12000,
    special: 'boss_cheche', boss: true, challengeOnly: true,
    tags: ['大 Boss', '三阶段', '闪避', '昏睡'],
    desc: '三个阶段：闪避飞剑；让全场水稻昏睡并靠击杀绿豆掉血；最终召唤四个分身，点击分身才会发动超级剑气。',
    lore: '车车菌的名字长到 UI 都要换行。它是挑战模式专属的大 Boss。',
    tip: '第二阶段用冰红茶唤醒水稻；第三阶段用鼠标点分身。',
  };
  Z.shenwei_big = {
    id: 'shenwei_big', name: '神威大绿豆', en: 'Great Shenwei Mung', zclass: 'bigBoss',
    hp: 26000, speed: 0, dmg: 40, eatInterval: 1.0, scale: 2.0, score: 15000,
    special: 'boss_shenweibig', boss: true, challengeOnly: true,
    tags: ['大 Boss', '三阶段', '神威空间', '神威炸弹'],
    desc: '三阶段：全场水稻攻速 -30%、完美虚化后秒杀水稻；召唤绿豆大军与精英；最终随机重排水稻并施加神威炸弹。',
    lore: '它的专属关卡素材由作者提供。触发完美虚化时会冒出气泡：“反应！！！”',
    tip: '第三阶段用百草枯铲除被施加炸弹的水稻。',
  };

  /* ======================= 彩蛋 ======================= */
  Z.egg_doctor = {
    id: 'egg_doctor', name: '绿豆博士（彩蛋）', en: 'Dr. Mung (Egg)', zclass: 'special',
    hp: 500, speed: 0, dmg: 0, eatInterval: 99, scale: 1.2, score: 0,
    special: 'egg', hidden: true,
    tags: ['彩蛋', '无害'],
    desc: '无害版绿豆博士——也就是杰合鸟的彩蛋蛋形，站在那儿乱吐无伤绿豆粒。',
    lore: '它其实只是想找个人听它讲完那篇论文。打它一顿，它会给你一堆烤鸡当感谢费。',
    tip: '0.05% 概率出现。击败得巨量烤鸡。',
  };
  Z.egg_dj = {
    id: 'egg_dj', name: 'DJ 豆角', en: 'DJ Bean', zclass: 'special',
    hp: 500, speed: 0, dmg: 0, eatInterval: 99, scale: 1.2, score: 0,
    special: 'dj', hidden: true,
    tags: ['彩蛋', '街舞'],
    desc: '在场上跳街舞的豆角，全屏水稻攻速 -30%。它对你没有恶意，它只是很吵。',
    lore: '据说它是在食堂后厨听着打饭的勺声学会的街舞。',
    tip: '0.05% 概率出现。击败得巨量烤鸡。',
  };

  /* ======================= 扩充普通怪（19 种） ======================= */
  Z.mung_helmet = {
    id: 'mung_helmet', name: '铁桶绿豆', en: 'Bucket Mung', zclass: 'normal',
    hp: 900, speed: 18, dmg: 14, eatInterval: 1.0, scale: 1.05, score: 150,
    tags: ['普通', '高血'], desc: '把水桶扣在头上，比铁锅更硬。', lore: '桶是体育器材室的，里面还剩半桶水。', tip: '用重炮或穿透。',
  };
  Z.mung_notes = {
    id: 'mung_notes', name: '传单绿豆', en: 'Flyer Mung', zclass: 'normal',
    hp: 220, speed: 26, dmg: 10, eatInterval: 1.0, scale: 1, score: 90,
    traits: ['ranged'], ranged: { interval: 3, dmg: 20, range: 360 },
    tags: ['普通', '远程'], desc: '把没写名字的传单当飞镖扔向水稻。', lore: '“同学，了解一下。”', tip: '优先清理。',
  };
  Z.mung_hopper = {
    id: 'mung_hopper', name: '跳跳绿豆', en: 'Hopper Mung', zclass: 'normal',
    hp: 240, speed: 34, dmg: 12, eatInterval: 1.0, scale: 1, score: 100,
    traits: ['vault'], tags: ['普通', '翻越'], desc: '遇到第一株水稻会直接跳过去。', lore: '“我跳！”', tip: '后面也放点输出。',
  };
  Z.mung_cracker = {
    id: 'mung_cracker', name: '鞭炮绿豆', en: 'Firecracker Mung', zclass: 'normal',
    hp: 180, speed: 30, dmg: 60, eatInterval: 1.0, scale: 0.95, score: 100,
    traits: ['explode'], explode: { radius: 60, dmg: 300 },
    tags: ['普通', '爆炸'], desc: '冲向水稻后自爆。', lore: '过年剩下的鞭炮，被绿豆捡走了。', tip: '别让它靠近主力。',
  };
  Z.mung_driller = {
    id: 'mung_driller', name: '钻头绿豆', en: 'Driller Mung', zclass: 'normal',
    hp: 320, speed: 26, dmg: 16, eatInterval: 0.9, scale: 1.05, score: 120,
    traits: ['pierceShield'], tags: ['普通', '破盾'], desc: '攻击可以无视仁德之盾的护盾。', lore: '它连作业本都能钻穿。', tip: '用高血植物顶住。',
  };
  Z.mung_tutor = {
    id: 'mung_tutor', name: '补课绿豆', en: 'Tutor Mung', zclass: 'normal',
    hp: 340, speed: 22, dmg: 12, eatInterval: 1.0, scale: 1.05, score: 130,
    traits: ['stunPlant'], stun: { interval: 5, dur: 1.2 },
    tags: ['普通', '控制'], desc: '啃食时偶尔把水稻讲晕 1.2 秒。', lore: '“再讲最后一题。”', tip: '带净化或高输出。',
  };
  Z.mung_jock = {
    id: 'mung_jock', name: '体育生绿豆', en: 'Jock Mung', zclass: 'normal',
    hp: 200, speed: 58, dmg: 14, eatInterval: 1.0, scale: 1, score: 110,
    tags: ['普通', '极快'], desc: '跑得飞快，像是在赶早操。', lore: '体育课代表的远房亲戚。', tip: '减速！',
  };
  Z.mung_guard = {
    id: 'mung_guard', name: '盾牌绿豆', en: 'Shield Mung', zclass: 'normal',
    hp: 420, speed: 20, dmg: 12, eatInterval: 1.0, scale: 1.05, score: 140,
    shield: 600, tags: ['普通', '护盾'], desc: '带一块锅盖盾牌，吸收弹幕伤害。', lore: '盾牌是宿舍门板。', tip: '先破盾。',
  };
  Z.mung_spitter = {
    id: 'mung_spitter', name: '绿豆喷吐者', en: 'Spitter Mung', zclass: 'normal',
    hp: 240, speed: 20, dmg: 8, eatInterval: 1.2, scale: 1, score: 110,
    traits: ['ranged'], ranged: { interval: 2.5, dmg: 25, range: 420 },
    tags: ['普通', '远程'], desc: '隔着两格喷出绿豆汤。', lore: '食堂后厨偷学的。', tip: '用加农炮点掉。',
  };
  Z.mung_radio = {
    id: 'mung_radio', name: '广播员绿豆', en: 'Radio Mung', zclass: 'normal',
    hp: 300, speed: 20, dmg: 10, eatInterval: 1.0, scale: 1.05, score: 130,
    traits: ['auraSpeed'], auraRadius: 130, auraMult: 1.25,
    tags: ['普通', '光环'], desc: '周围绿豆移速 +25%。', lore: '“下面播送通知：全体加速。”', tip: '优先击杀。',
  };
  Z.mung_mud = {
    id: 'mung_mud', name: '泥浆绿豆', en: 'Mud Mung', zclass: 'normal',
    hp: 340, speed: 18, dmg: 12, eatInterval: 1.0, scale: 1.05, score: 130,
    traits: ['slowPlant'], slowPlant: { mult: 0.65, dur: 3 },
    tags: ['普通', '减攻速'], desc: '啃过的水稻会被泥浆糊住，攻速降低 3 秒。', lore: '后山的泥，管够。', tip: '注意恢复。',
  };
  Z.mung_vaulter = {
    id: 'mung_vaulter', name: '撑杆绿豆', en: 'Vaulter Mung', zclass: 'normal',
    hp: 300, speed: 32, dmg: 14, eatInterval: 1.0, scale: 1.05, score: 130,
    traits: ['vault'], tags: ['普通', '翻越'], desc: '带一根扫把杆，能跳过第一株水稻。', lore: '扫把是 201 宿舍的。', tip: '前后都放输出。',
  };
  Z.mung_bicep = {
    id: 'mung_bicep', name: '铁臂绿豆', en: 'Iron Arm Mung', zclass: 'normal',
    hp: 600, speed: 16, dmg: 30, eatInterval: 0.8, scale: 1.15, score: 160,
    tags: ['普通', '高攻'], desc: '啃得又快又狠。', lore: '每天做一百个俯卧撑。', tip: '用城墙挡住。',
  };
  Z.mung_twin = {
    id: 'mung_twin', name: '双生绿豆', en: 'Twin Mung', zclass: 'normal',
    hp: 300, speed: 24, dmg: 12, eatInterval: 1.0, scale: 1.05, score: 140,
    traits: ['split'], split: { id: 'mung_grunt', n: 2 },
    tags: ['普通', '分裂'], desc: '死亡后分裂成两只绿豆兵。', lore: '它有两个头，但只有一个想法：吃水稻。', tip: '用穿透或范围攻击。',
  };
  Z.mung_chef = {
    id: 'mung_chef', name: '铁勺绿豆', en: 'Ladle Mung', zclass: 'normal',
    hp: 520, speed: 18, dmg: 16, eatInterval: 1.0, scale: 1.05, score: 140,
    tags: ['普通', '高血'], desc: '手里拿着一把食堂大铁勺。', lore: '“孩子，多吃点。”', tip: '常规处理。',
  };
  Z.mung_dj = {
    id: 'mung_dj', name: '打碟绿豆', en: 'DJ Mung', zclass: 'normal',
    hp: 260, speed: 24, dmg: 10, eatInterval: 1.0, scale: 1, score: 130,
    traits: ['auraSpeed'], auraRadius: 120, auraMult: 1.2,
    tags: ['普通', '光环'], desc: '它打碟的时候，周围绿豆会加速。', lore: '“听我打碟！”', tip: '优先处理。',
  };
  Z.mung_iced = {
    id: 'mung_iced', name: '冰镇绿豆', en: 'Iced Mung', zclass: 'normal',
    hp: 300, speed: 20, dmg: 12, eatInterval: 1.0, scale: 1.05, score: 130,
    traits: ['slowPlant'], slowPlant: { mult: 0.7, dur: 2.5 },
    tags: ['普通', '减速'], desc: '浑身冒着冷气，被打的水稻会变慢。', lore: '冰红茶喝多了的后遗症。', tip: '注意。',
  };
  Z.mung_podium = {
    id: 'mung_podium', name: '讲台绿豆', en: 'Podium Mung', zclass: 'normal',
    hp: 1800, speed: 10, dmg: 20, eatInterval: 1.0, scale: 1.4, score: 250,
    tags: ['普通', '高血', '慢'], desc: '扛着整张讲台走路，极其抗揍。', lore: '“这道题我讲最后一遍。”', tip: '慢慢磨。',
  };
  Z.mung_fly = {
    id: 'mung_fly', name: '飞豆', en: 'Fly Mung', zclass: 'normal',
    hp: 160, speed: 42, dmg: 10, eatInterval: 1.0, scale: 0.95, score: 130,
    traits: ['vault'], tags: ['普通', '翻越', '快速'], desc: '会飞过第一株水稻。', lore: '其实是跳过去的。', tip: '后排要有人。',
  };

  /* ======================= 扩充精英（7 种） ======================= */
  Z.shenwei_mini = {
    id: 'shenwei_mini', name: '神威小绿豆', en: 'Shenwei Mini', zclass: 'elite',
    hp: 1400, speed: 20, dmg: 18, eatInterval: 0.9, scale: 1.1, score: 300,
    special: 'shenweiMini', tags: ['精英', '虚化'],
    desc: '会短暂虚化的神威绿豆，血量更低。', lore: '猪场批发的。', tip: '野猪照推。',
  };
  Z.mung_bomber = {
    id: 'mung_bomber', name: '鞭炮大师', en: 'Firecracker Master', zclass: 'elite',
    hp: 1300, speed: 18, dmg: 20, eatInterval: 1.0, scale: 1.2, score: 320,
    traits: ['explode'], explode: { radius: 110, dmg: 1000 },
    tags: ['精英', '爆炸'], desc: '死亡时爆炸范围更大。', lore: '它扛着一整挂鞭炮。', tip: '别让它死在阵型里。',
  };
  Z.mung_sniper = {
    id: 'mung_sniper', name: '狙击绿豆', en: 'Sniper Mung', zclass: 'elite',
    hp: 900, speed: 18, dmg: 20, eatInterval: 1.0, scale: 1.1, score: 320,
    traits: ['ranged'], ranged: { interval: 4, dmg: 90, range: 700 },
    tags: ['精英', '远程', '高伤'], desc: '每 4 秒狙击一株最前面的水稻。', lore: '体育课上的定点投篮满分。', tip: '用城墙顶住并尽快击杀。',
  };
  Z.mung_painter = {
    id: 'mung_painter', name: '美术生绿豆', en: 'Painter Mung', zclass: 'elite',
    hp: 1100, speed: 20, dmg: 14, eatInterval: 1.0, scale: 1.15, score: 300,
    traits: ['stunRow'], stunRow: { interval: 9, dur: 1.2 },
    tags: ['精英', '晕眩'], desc: '定期朝一行泼颜料，晕眩水稻 1.2 秒。', lore: '“我这叫艺术。”', tip: '别让主力全在一行。',
  };
  Z.mung_repeater = {
    id: 'mung_repeater', name: '复读生绿豆', en: 'Repeater Mung', zclass: 'elite',
    hp: 1600, speed: 16, dmg: 16, eatInterval: 1.0, scale: 1.2, score: 360,
    traits: ['split'], split: { id: 'mung_runner', n: 2 },
    tags: ['精英', '分裂'], desc: '死亡后分裂成两只冲刺绿豆。', lore: '“再读一年。”', tip: '留好后手。',
  };
  Z.mung_bulldozer = {
    id: 'mung_bulldozer', name: '推土机绿豆', en: 'Bulldozer Mung', zclass: 'elite',
    hp: 3200, speed: 11, dmg: 40, eatInterval: 0.8, scale: 1.4, score: 500,
    tags: ['精英', '高血', '高攻'], desc: '又慢又硬，一口能啃掉大半株城墙。', lore: '操场上的推土机成精了。', tip: '冰红茶藤 + 高输出。',
  };

  SG.ZOMBIES = Z;
  SG.ZOMBIE_ORDER = Object.keys(Z);
  SG.ZOMBIE_BOSSES = ['jieheniao', 'mung_doctor', 'huangdou', 'yangge'];
  SG.ZOMBIE_BIGBOSSES = ['cheche', 'shenwei_big'];
  SG.ZOMBIE_CHALLENGE = ['cheche', 'shenwei_big', 'huangdou', 'yangge'];
  // 可被“大稻”感化的普通/精英池
  SG.ZOMBIE_NORMAL_POOL = Object.keys(Z).filter(id => Z[id].zclass === 'normal');
  SG.ZOMBIE_ELITE_POOL = Object.keys(Z).filter(id => Z[id].zclass === 'elite');
})(window.SG);
