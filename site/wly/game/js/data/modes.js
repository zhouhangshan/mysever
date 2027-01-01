/* =========================================================================
 * 神农大战绿豆 · 挑战模式 / 娱乐模式 关卡数据
 * ========================================================================= */
(function (SG) {
  'use strict';

  const G = SG.GRID;

  function wave(t, units, big) { return { t, name: big ? '一大波' : '', big: !!big, units }; }
  function U(z, n, row) { return { z, n: n || 1, row: row == null ? 'random' : row }; }

  /* ------------------------------ 挑战模式 ------------------------------ */
  // 车车菌、神威大绿豆为挑战模式专属大 Boss；其余为复刻挑战
  const CHALLENGES = [
    {
      id: 'CH_cheche', bossId: 'cheche', order: 1,
      chapter: '挑战模式 · 大 Boss', title: '车车菌', subtitle: '超级无敌疯狂雷霆钢蛋球赛·冰红茶永不过敏大剑仙',
      scene: 'track', weather: 'clear', bgm: 'boss', difficulty: 6,
      hpScale: 1.0, dmgScale: 1.0, speedScale: 1.0,
      tagline: '“攻击次数会显示在它头上。冰红茶要捡，不然会被它喝掉。”',
      brief: '三阶段：\n① 闪避与飞剑；② 全场昏睡、靠击杀绿豆削血、冰红茶唤醒；③ 五只车车菌，点分身会清空该行，点本体恢复冰红茶机制。',
      enemies: ['cheche', 'mung_grunt', 'mung_pot', 'mung_runner'],
      seeds: null, startSun: 350, sunFirst: 3, sunInterval: 7, sunValue: 25,
      mechanic: { id: 'none' },
      waves: [wave(8, [U('mung_grunt', 1)], false), wave(18, [U('mung_pot', 1), U('mung_runner', 1)], false)],
      boss: { id: 'cheche', name: '车车菌', hp: 52000, at: 22, phases: 3 },
      reward: { sun: 0, score: 3000 }, rareBoss: false,
      dialog: null, challengeOnly: true,
    },
    {
      id: 'CH_shenwei', bossId: 'shenwei_big', order: 2,
      chapter: '挑战模式 · 大 Boss', title: '神威大绿豆', subtitle: '专属关卡 · 完美虚化 · 神威炸弹',
      scene: 'rooftop', weather: 'rain', bgm: 'boss', difficulty: 6,
      hpScale: 1.0, dmgScale: 1.0, speedScale: 1.0,
      tagline: '“反应！！！”——当它说出这句话的时候，你的水稻已经被吞进神威空间了。',
      brief: '三阶段：\n① 全场水稻攻速 -30%，累计受击 10 次后完美虚化并秒杀最后攻击它的水稻；\n② 绿豆大军与每 30 秒的精英空降；\n③ 水稻被随机重排，并不断安放神威炸弹（用百草枯铲除可拆弹）。',
      enemies: ['shenwei_big', 'mung_grunt', 'mung_pot', 'mung_shenwei', 'mung_giant'],
      seeds: null, startSun: 350, sunFirst: 3, sunInterval: 7, sunValue: 25,
      mechanic: { id: 'storm', title: '疯癫之巅', short: '雷雨天：天雷随机劈水稻，打雷有音效', guide: '专属关卡：天雷每 9 秒随机劈一格水稻，劈掉 35% 生命。' },
      waves: [wave(9, [U('mung_grunt', 1)], false), wave(18, [U('mung_pot', 1), U('mung_ghost', 1)], false)],
      boss: { id: 'shenwei_big', name: '神威大绿豆', hp: 60000, at: 24, phases: 3 },
      reward: { sun: 0, score: 4000 }, rareBoss: false,
      dialog: null, challengeOnly: true,
    },
    {
      id: 'CH_huangdou', bossId: 'huangdou', order: 3,
      chapter: '挑战模式 · Boss', title: '黄豆', subtitle: '黑曜石 · 岩浆 · 青豆列阵',
      scene: 'backhill', weather: 'clear', bgm: 'boss', difficulty: 5,
      hpScale: 1.0, dmgScale: 1.0, speedScale: 1.0,
      tagline: '“千万别告诉他其实只用十块黑曜石……”',
      brief: '只在第三行出现。累计受伤 5% 最大生命就进入 0.75 秒无敌。\n每 6 秒随机：一列五只青豆，或三个岩浆格。',
      enemies: ['huangdou', 'qingdou', 'mung_grunt', 'mung_pot'],
      seeds: null, startSun: 350, sunFirst: 3, sunInterval: 7, sunValue: 25,
      mechanic: { id: 'none' },
      waves: [wave(8, [U('mung_grunt', 1)], false), wave(18, [U('mung_pot', 1)], false)],
      boss: { id: 'huangdou', name: '黄豆', hp: 42000, at: 22, phases: 1 },
      reward: { sun: 0, score: 3000 }, rareBoss: false,
      dialog: null, challengeOnly: true,
    },
    {
      id: 'CH_yangge', bossId: 'yangge', order: 4,
      chapter: '挑战模式 · Boss', title: '秧歌S豆', subtitle: '黄金体验 · 弹幕转化',
      scene: 'classroom_gold', weather: 'clear', bgm: 'boss', difficulty: 5,
      hpScale: 1.0, dmgScale: 1.0, speedScale: 1.0,
      tagline: '“黄金体验会用你的弹幕治疗它的同伴。”',
      brief: '范围 2 格攻击。第一阶段会把弹幕转化成随机绿豆；\n血量降到 50% 进入第二阶段：用弹幕治疗友军，并在吸收足够多弹幕后升起树苗。',
      enemies: ['yangge', 'mung_grunt', 'mung_pot', 'mung_ghost'],
      seeds: null, startSun: 350, sunFirst: 3, sunInterval: 7, sunValue: 25,
      mechanic: { id: 'none' },
      waves: [wave(8, [U('mung_grunt', 1)], false), wave(18, [U('mung_runner', 1)], false)],
      boss: { id: 'yangge', name: '秧歌S豆', hp: 34000, at: 22, phases: 2 },
      reward: { sun: 0, score: 2500 }, rareBoss: false,
      dialog: null, challengeOnly: true,
    },
    {
      id: 'CH_jieheniao', bossId: 'jieheniao', order: 5,
      chapter: '挑战模式 · Boss', title: '杰合鸟', subtitle: '十个银河系 · 外号绿豆博士',
      scene: 'canteen', weather: 'clear', bgm: 'boss', difficulty: 4,
      hpScale: 1.0, dmgScale: 1.0, speedScale: 1.0,
      tagline: '“我是宇宙第一绿豆生产大户，你个乐子。”',
      brief: '护盾吸收大量伤害并缓慢恢复，会撒币、召唤绿豆，半血后攻速提升。',
      enemies: ['jieheniao', 'mung_grunt', 'mung_pot'],
      seeds: null, startSun: 350, sunFirst: 3, sunInterval: 7, sunValue: 25,
      mechanic: { id: 'none' },
      waves: [wave(8, [U('mung_grunt', 1)], false)],
      boss: { id: 'jieheniao', name: '杰合鸟', hp: 30000, at: 18, phases: 2 },
      reward: { sun: 0, score: 2000 }, rareBoss: false,
      dialog: null, challengeOnly: true,
    },
    {
      id: 'CH_doctor', bossId: 'mung_doctor', order: 6,
      chapter: '挑战模式 · Boss', title: '绿豆博士（杰合鸟）', subtitle: '兼职审计，专业查账',
      scene: 'rooftop', weather: 'rain', bgm: 'boss', difficulty: 5,
      hpScale: 1.0, dmgScale: 1.0, speedScale: 1.0,
      tagline: '“实验对象：226 班全体。结论永远指向——你们不行。”',
      brief: '投掷绿豆粒、召唤对照组，半血后召唤天雷，三阶段后更狂暴。',
      enemies: ['mung_doctor', 'mung_grunt', 'mung_pot'],
      seeds: null, startSun: 350, sunFirst: 3, sunInterval: 7, sunValue: 25,
      mechanic: { id: 'none' },
      waves: [wave(8, [U('mung_grunt', 1)], false)],
      boss: { id: 'mung_doctor', name: '绿豆博士', hp: 10000, at: 20, phases: 3 },
      reward: { sun: 0, score: 3000 }, rareBoss: false,
      dialog: null, challengeOnly: true,
    },
  ];

  /* ------------------------------ 娱乐模式 ------------------------------ */
  const ENTERTAINMENT = [
    {
      id: 'gift_random', name: '随机礼盒模式', giftMode: 'gift_surprise', card: 'gift_surprise', price: 150,
      desc: '携带 10 个惊喜礼盒进行关卡挑战。种下礼盒会随机变成一种水稻。',
      tip: '每一关都会从剧情关卡的出怪配置中随机抽一关。',
      icon: '🎁',
    },
    {
      id: 'gift_prank', name: '恶搞礼盒模式', giftMode: 'gift_prank', card: 'gift_prank', price: 75,
      desc: '携带 10 个恶搞礼盒进行关卡挑战。开出随机品种且朝向随机的水稻，1% 概率什么也开不出。',
      tip: '冷却只要 2 秒，但朝左的水稻……祝你好运。',
      icon: '📦',
    },
  ];

  SG.CHALLENGES = CHALLENGES;
  SG.ENTERTAINMENT = ENTERTAINMENT;
  SG.getChallenge = function (id) { return CHALLENGES.find(c => c.id === id) || null; };
})(window.SG);
