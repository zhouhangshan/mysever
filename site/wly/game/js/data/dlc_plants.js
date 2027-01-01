/* =========================================================================
 * 神农大战绿豆 · V1.2.0 DLC 水稻数据（幽灵绿豆与王大机制）
 * 在 js/data/plants.js 之后加载：新增 9 种水稻 + 对旧水稻的平衡补丁
 * ========================================================================= */
(function (SG) {
  'use strict';
  const P = SG.PLANTS;

  /* ============================ 新水稻 8 种 + 怪稻基德 ============================ */
  P.rice_true = {
    id: 'rice_true', name: '水稻', en: 'True Rice', quality: 'green',
    cost: 0, hp: 120, cd: 6, maxPerCell: 5,
    tags: ['多株', '零费', '小体型'],
    atk: { kind: 'trueRice', dmg: 16, interval: 1.3, speed: 540, proj: 'grain' },
    desc: '神农居然真的种出了真的水稻……吗？小体型，一格最多 5 棵；每棵独立血条，各射各的种子。',
    lore: '每过 20 秒，若有水稻的格子里不满 5 棵，会自己补一棵；也可以在同一格再种。冰红茶会让整格瞬间长满并齐射。',
    tip: '零费水稻。冰红茶：填满 5 棵 + 每棵 30 连发；该格此后吸收岩浆（吸收一格随机一棵掉 25% 生命）。',
    skill: { name: '满田', desc: '填满该格至 5 棵并让每棵速射 30 颗种子；该格水稻获得吸收岩浆能力', run(g, p) { g.trueRiceTea(p); } },
  };
  P.rice_reaver = {
    id: 'rice_reaver', name: '稻灌行者', en: 'Rice Reaver', quality: 'purple',
    cost: 450, hp: 900, cd: 28, air: true,
    tags: ['近战', '斩击', '吸血', '对空'],
    atk: { kind: 'reaver', dmg: 110, interval: 0.95, rows: 3, cols: 2 },
    desc: '灰衣黑袍，手持灰白长刀。对前方 3 竖格 × 2 横格的绿豆斩击；每斩一次消耗 3% 当前生命并在身后留下虚影。',
    lore: '五道虚影叠满时，稻灌行者蓄力 1.5 秒跃起，对前方 3×3 范围多段高伤斩击并消耗全部虚影；每消耗一道虚影回复 4% 最大生命。',
    tip: '冰红茶：提高攻速，并可将任意水稻拖给它吸收（每个攻击 +20%，上限 12 个）。',
    skill: { name: '噬稻', desc: '提高攻速，并允许拖动其他水稻喂给它（每个 +20% 攻击，最多 12 个）', run(g, p) { g.reaverTea(p); } },
  };
  P.rice_overlord = {
    id: 'rice_overlord', name: '霸稻', en: 'Overlord Rice', quality: 'gold',
    cost: 800, hp: 3000, cd: 120, big: 3, teaCost: 2, maxCount: 1,
    tags: ['巨型', '3×3', '可移动', '金卡'],
    atk: { kind: 'overlord', dmg: 55, interval: 2.0 },
    desc: '占 3×3 地格的巨型水稻，必须种在 9 个烤鸡祭坛摆成的九宫格上。种下后可点击它任意移动；向前三层各发射随机子弹（0.00001% 发射秒杀全场的野猪王）。',
    lore: '霸稻可以移动到其他水稻上方并吃掉它：每吃一株，攻击 +3%，血量与上限 +5%。场上最多同时存在一株霸稻。',
    tip: '需要 2 瓶冰红茶：全场绿豆技能禁用、受到伤害 +50%，持续 10 秒。',
    skill: { name: '霸之意志', desc: '消耗 2 瓶冰红茶：全场绿豆技能禁用，受到伤害 +50%，持续 10 秒', run(g, p) { g.overlordWill(p); } },
  };
  P.rice_icy = {
    id: 'rice_icy', name: '稻乐射手', en: 'Icy Rhythm', quality: 'blue',
    cost: 150, hp: 320, cd: 8,
    tags: ['攻击', '寒冰', '冻结'],
    atk: { kind: 'shoot', dmg: 16, interval: 0.65, speed: 560, proj: 'iceGrain', shots: 2, shotsMin: 2, shotsMax: 6, shotGap: 0.06, slow: 0.45, slowDur: 2.2, iceHit: true },
    iceFreeze: { need: 35, dur: 2, breakDmg: 220 },
    desc: '每次向前发射 2~6 颗寒冰稻弹并减速；同一只绿豆被寒冰稻弹命中 35 次会被冻结 2 秒。',
    lore: '冻结状态下绿豆无法移动、无法释放技能；若期间受到其他伤害，会造成一段高额破冰伤害并立即解冻。',
    tip: '冰红茶：散射约 100 颗寒冰稻弹（扇形），此后子弹可穿透 3 个绿豆并伤害递减。',
    skill: { name: '寒冰节拍', desc: '约 100 颗寒冰稻弹扇形散射；此后子弹穿透 3 个绿豆（伤害递减）', run(g, p) { g.icyTea(p); } },
  };
  P.rice_bomb = {
    id: 'rice_bomb', name: '爆稻', en: 'Boom Rice', quality: 'purple',
    cost: 150, hp: 99999, cd: 5, immune: true, untargetable: true,
    tags: ['一次性', '爆炸', '灰烬'], noTea: true,
    atk: { kind: 'boomburst', swell: 1.2, dmg: 350, smallDmg: 140, smallCount: 4 },
    desc: '无法受到任何攻击的灰烬水稻。种下后逐渐膨胀 1.2 秒然后爆炸消失：以自身为中心 3×3 连续爆炸 3 次（高额伤害），并随机在场上再炸几次（中量伤害）。',
    lore: '它只存在 1.2 秒，但足够让周围的绿豆记住它。',
    tip: '没有冰红茶技能。',
  };
  P.rice_turret = {
    id: 'rice_turret', name: '烤鸡投掷塔', en: 'Drumstick Turret', quality: 'blue',
    cost: 275, hp: 400, cd: 15, air: true, stackAltar: 7,
    tags: ['攻击', '对空', '叠种'],
    atk: { kind: 'turret', dmg: 22, interval: 0.75, speed: 520 },
    desc: '投出一只烤鸡攻击绿豆，命中后产生 5 烤鸡。可把烤鸡祭坛叠种在它上面：每叠一个，每次攻击多投一只烤鸡，最多叠 7 个。',
    lore: '烤鸡既是弹药，也是货币，这就是福中的经济学。',
    tip: '冰红茶：给所有在场水稻投治疗烤鸡（回 25% 生命），并给每只绿豆投腐败大烤鸡（每个 +25 烤鸡并造成伤害）。',
    skill: { name: '投喂全场', desc: '治疗所有水稻 25% 生命；每只绿豆受一次伤害并产生 25 烤鸡', run(g, p) { g.turretTea(p); } },
  };
  P.rice_spicy = {
    id: 'rice_spicy', name: '热辣烤鸡', en: 'Spicy Roast', quality: 'purple',
    cost: 175, hp: 1000, cd: 60,
    tags: ['吸引', '死亡火焰', '肉盾'], attract: true,
    atk: { kind: 'shoot', dmg: 75, interval: 1.5, speed: 520, proj: 'drumstick' },
    desc: '散发美味的烤鸡气味，持续吸引附近 3 行的所有绿豆移动到它所在的本行。死亡时向本行释放高伤火焰并持续灼烧。',
    lore: '“我只是想安安静静地当一个烤鸡。”——被绿豆淹没的热辣烤鸡',
    tip: '冰红茶：死亡火焰扩散到三行，且死亡时返还 100 烤鸡。',
    skill: { name: '三行火海', desc: '火焰覆盖三行；死亡时返还 100 烤鸡', run(g, p) { g.spicyTea(p); } },
  };
  P.wangda_chicken = {
    id: 'wangda_chicken', name: '王打的超·级无敌美味绿豆特别喜欢的雷霆神秘大烤鸡', short: '王打的大烤鸡', en: 'Thunder Roast', quality: 'gold',
    cost: 0, hp: 10, cd: 180, noShovel: true,
    tags: ['一次奖励', '诱惑', '爆炸性增益'], atk: null,
    desc: '种下后立即获得 500 烤鸡，但自身无法被百草枯清除，只能被绿豆吃掉。若绿豆发现本行有它：+300% 攻速、+100% 攻击，生命上限 -50%（对 Boss 不生效）；吃掉后永久 +500% 生命、+200% 攻击。',
    lore: '王打亲手做的烤鸡，连敌人都忍不住。名字长到连王打自己念到一半都要换气。',
    tip: '冰红茶：屏幕出现许多“绿豆”字幕来回滚动，持续 20 秒。',
    skill: { name: '绿豆字幕雨', desc: '大量“绿豆”字幕满屏滚动 20 秒', run(g, p) { g.wordRain(20); } },
  };
  P.monster_rice = {
    id: 'monster_rice', name: '怪稻基德', en: 'Kaito Rice', quality: 'gold',
    cost: 300, hp: 420, cd: 18, kaiji: true,
    tags: ['变装', '彩蛋', '特殊'],
    atk: { kind: 'shoot', dmg: 55, interval: 1.15, speed: 560, proj: 'card' },
    desc: '种下时发射卡牌弹幕攻击本行绿豆。当下一棵除怪稻基德以外的水稻种下时，它会变成该水稻。变身后的水稻被吃掉时，它会变回原样并出现在任意未种植的空格。',
    lore: '绿豆博士来帮忙设计水稻了——因为神农创造水稻的效率太慢了，简直拉完了。',
    tip: '变身持续期间冰红茶技能仍是它自己的；解除变身后 8 秒内不会再变身（下一棵若为怪稻基德也不触发）。',
    skill: { name: '基德·声波瓦斯', desc: '在周围空格生成 4 棵变身后的水稻，并使全场绿豆眩晕 10 秒', run(g, p) { g.kaijiTea(p); } },
  };

  /* 新水稻顺序 */
  ['rice_true', 'rice_reaver', 'rice_overlord', 'rice_icy', 'rice_bomb', 'rice_turret', 'rice_spicy', 'wangda_chicken', 'monster_rice'].forEach(id => {
    if (SG.PLANT_LIST.indexOf(id) < 0) SG.PLANT_LIST.push(id);
    if (!SG.PLANTS[id].hidden && SG.PLANT_ORDER.indexOf(id) < 0) SG.PLANT_ORDER.push(id);
  });

  /* ============================ 平衡补丁 ============================ */
  // 超级电能机枪水稻
  P.rice_energy.cost = 600;
  P.rice_energy.atk.bulletScale = 1.5;
  P.rice_energy.air = true;
  // 刚出生的水稻
  P.rice_panda.atk.dmg = 1800; P.rice_panda.atk.interval = 13.2; P.rice_panda.air = true;
  // 修猫稻
  P.rice_cat.atk.speed = 364; P.rice_cat.air = true;
  // 烤鸡祭坛
  P.rice_altar.cd = 5;
  // 神农的绿豆
  P.mung_pet.cost = 0; P.mung_pet.immune = true; P.mung_pet.air = true;
  // 二桂稻
  P.rice_ergui.hp = 2500;
  // 食豆稻
  P.rice_eater.atk.chew = 16;
    if (P.rice_eater.atk.reachCells == null) P.rice_eater.atk.reachCells = 2.05; P.rice_eater.atk.reachCells = 2.05;
  // 天稻：释放延迟在引擎里改为 1.5s；对空
  P.rice_sky.air = true; P.rice_sky.atk.postDelay = 1.5;
  // 大稻对空
  P.rice_big.air = true;
  // 操控 3 次 -> 暂不涉及

  // 加强此前由我们设计的扩充水稻，让其有一战之力
  const BUFF = ['rice_sniper', 'rice_twin', 'rice_frost', 'rice_thunder', 'rice_melee', 'rice_mortar', 'rice_gravity',
    'rice_bank', 'rice_lighthouse', 'rice_armor', 'rice_spring', 'rice_stun', 'rice_poison', 'rice_root', 'rice_barrage', 'rice_idol'];
  BUFF.forEach(id => {
    const p = P[id]; if (!p) return;
    if (p.atk) {
      if (p.atk.dmg != null) p.atk.dmg = Math.ceil(p.atk.dmg * 1.35);
      if (p.atk.interval) p.atk.interval = Math.round(p.atk.interval * 0.9 * 100) / 100;
    }
    if (p.hp) p.hp = Math.round(p.hp * 1.25);
    p.buffedV12 = true;
  });
  // 礼盒模式初始烤鸡 1000
  SG.ENTERTAINMENT_INIT_SUN = 1000;
})(window.SG);
