/* =========================================================================
 * 神农大战绿豆 · 水稻（植物）数据 v2.0
 * 品质：white 白 / green 绿 / blue 蓝 / purple 紫 / gold 金 / rainbow 彩
 * atk.kind 见 engine v2：shoot / lob / burst / produce / mine / charge / beam /
 *   orbit / summon / homing / devour / energy / flame / chain / melee / bank /
 *   purify / disease / gift / harvest / base / shield
 * ========================================================================= */
(function (SG) {
  'use strict';

  const P = {};

  /* ======================= 一、初始 12 种（含改名与品质） ======================= */
  P.rice_shooter = {
    id: 'rice_shooter', name: '水稻射手', en: 'Rice Shooter', quality: 'white',
    cost: 100, hp: 300, cd: 5, tags: ['攻击', '基础', '直射'],
    atk: { kind: 'shoot', dmg: 20, interval: 1.4, speed: 540, proj: 'grain' },
    desc: '最朴素的水稻。把稻粒当子弹，一颗一颗地打。',
    lore: '神农种下的第一株水稻。它不会说话，只会打。有人说它是福中最老实的东西——毕竟它连赔钱都不会。',
    tip: '前期主力，成排种植效果最好。',
    skill: { name: '稻神连射', desc: '8 秒内攻速 ×4', run(g, p) { g.buffPlant(p, { rate: 4, time: 8, name: '稻神连射' }); } },
  };
  P.rice_altar = {
    id: 'rice_altar', name: '烤鸡祭坛', en: 'Roast-Chicken Altar', quality: 'white',
    cost: 50, hp: 320, cd: 7, tags: ['经济', '生产'],
    atk: { kind: 'produce', value: 25, interval: 10 },
    desc: '把烤鸡供起来，烤鸡就会生出更多烤鸡。',
    lore: '神农的宗教只有一条教义：烤鸡祭祀法可以催生水稻。至于为什么供烤鸡会长烤鸡，他说这叫“光合作用的另一种写法”。',
    tip: '越早种越赚，记得放在后排。',
    skill: { name: '烤鸡盛宴', desc: '立刻 +300 烤鸡', run(g, p) { g.addSun(300, p.cx, p.cy); g.text(p.cx, p.cy - 40, '+300', '#ffd166'); } },
  };
  P.rice_wall = {
    id: 'rice_wall', name: '水稻城墙', en: 'Rice Wall', quality: 'white',
    cost: 50, hp: 4000, cd: 20, tags: ['防御', '高血'], atk: null,
    desc: '一整捆压实的稻草，专门用来给绿豆啃。',
    lore: '226 班的劳动委员泰阁发明的。造价五毛，寿命取决于绿豆的牙口。它最大的优点是：坏了可以赔，赔了可以找封蓝。',
    tip: '放在射手前面，替它们挨打。',
    skill: { name: '城墙不朽', desc: '回满血 + 5 秒无敌 + 反弹伤害', run(g, p) { p.hp = p.maxHp; p.invuln = Math.max(p.invuln || 0, 5); p.thorns = 5; g.text(p.cx, p.cy - 40, '不朽！', '#ffe08a'); } },
  };
  P.rice_cannon = {
    id: 'rice_cannon', name: '水稻加农炮', en: 'Rice Cannon', quality: 'green',
    cost: 175, hp: 350, cd: 10, tags: ['攻击', '重炮'],
    atk: { kind: 'shoot', dmg: 85, interval: 3.0, speed: 760, proj: 'cannon', splash: 30 },
    desc: '把稻穗塞进炮管，一炮一个铁锅。',
    lore: '据说是神农用食堂的蒸笼改的。口径刚好能塞下一整颗鸭蛋，所以食堂阿姨见了它就发抖。',
    tip: '慢速高伤，适合对付铁锅绿豆。',
    skill: { name: '加农齐射', desc: '每行发射一发 600 伤害的巨炮', run(g, p) { g.rainProjectiles('cannonBig', 600); } },
  };
  P.ice_tea_vine = {
    id: 'ice_tea_vine', name: '冰红茶藤', en: 'Iced-Tea Vine', quality: 'green',
    cost: 150, hp: 380, cd: 12, tags: ['控制', '减速'],
    atk: { kind: 'shoot', dmg: 8, interval: 1.2, speed: 500, proj: 'ice', slow: 0.55, slowDur: 3.2 },
    desc: '三块五的信仰，泼出去能把绿豆冻成绿豆冰沙。',
    lore: '黄车说冰红茶可以配一切。神农说冰红茶也可以冻一切。两个人为此打了一架，最后冰红茶赢了。',
    tip: '减速 55%，所有输出的好朋友。',
    skill: { name: '北冰洋', desc: '全场绿豆冻结 4 秒', run(g, p) { g.freezeAll(4); g.text(640, 300, '北 冰 洋', '#8fe3ff', 42); } },
  };
  P.rice_mine = {
    id: 'rice_mine', name: '稻穗地雷', en: 'Rice Mine', quality: 'green',
    cost: 75, hp: 100, cd: 15, tags: ['爆炸', '一次性'],
    atk: { kind: 'mine', dmg: 1200, radius: 82 },
    desc: '埋在地里的稻穗，踩上去就是一锅爆米花。',
    lore: '神农在后山捡到的历届复读生遗物之一。他研究了三天，得出结论：这玩意儿比水稻好种。',
    tip: '一次性，放在最前面。',
    skill: { name: '连环雷', desc: '在全场随机 6 格布雷', run(g, p) { g.mineRain(6); } },
  };
  P.mung_lobber = {
    id: 'mung_lobber', name: '绿豆投手', en: 'Mung Lobber', quality: 'green',
    cost: 200, hp: 360, cd: 12, tags: ['攻击', '抛射', '范围'],
    atk: { kind: 'lob', dmg: 60, interval: 2.8, splash: 64 },
    desc: '神农偷偷养了一支绿豆部队，专门用来打绿豆。',
    lore: '神农说这不叫叛变，这叫“知己知彼”。杰合鸟说这叫不要脸。神农说：“你的绿豆也是我种的。”',
    tip: '抛物可以越过城墙，打后排。',
    skill: { name: '绿豆龙卷', desc: '全屏 300 伤害 + 减速', run(g, p) { g.globalDamage(300, { slow: true }); g.text(640, 300, '绿豆龙卷！', '#a8e05f', 36); } },
  };
  P.rice_wave = {
    id: 'rice_wave', name: '稻浪冲锋', en: 'Rice Wave', quality: 'green',
    cost: 125, hp: 420, cd: 14, tags: ['攻击', '近战', '击退'],
    atk: { kind: 'burst', dmg: 35, interval: 2.0, range: 2.3, knock: 16 },
    desc: '向前推出一道稻浪，把绿豆推回去一点。',
    lore: '稻浪十三枪的第十四枪：不是枪，是浪。神农说这一招是跟大海学的，泰阁说福中没有海，神农说后山有。',
    tip: '能击退，适合放在前排拖延。',
    skill: { name: '稻浪滔天', desc: '全场击退 + 200 伤害', run(g, p) { g.globalDamage(200, { knock: 60 }); g.shake(10); g.text(640, 300, '稻 浪 滔 天', '#ffe08a', 40); } },
  };
  P.rice_spear = {
    id: 'rice_spear', name: '倒灌十三枪', en: 'Thirteen Spears', quality: 'blue',
    cost: 250, hp: 380, cd: 14, tags: ['攻击', '穿透'],
    atk: { kind: 'shoot', dmg: 25, interval: 2.4, speed: 820, proj: 'spear', pierce: 3 },
    desc: '一枪穿三个。原名“稻港十三枪”，后来大家发现它连水稻城墙都能穿过去，于是改叫“倒灌十三枪”。',
    lore: '原著里神农的招式是“稻浪十三枪”，到了福中降维成“扫地十三式”。游戏版本是折中方案：一根绑着水稻的拖把，但真的能捅穿一排人。',
    tip: '穿透 3 个；已修复“被自家城墙挡住”的问题。',
    skill: { name: '倒灌十三连', desc: '对整行敌人造成 13 次 80 点伤害', run(g, p) { g.rowSpears(p.row, 13, 80); } },
  };
  P.rice_sun = {
    id: 'rice_sun', name: '光合作用塔', en: 'Photosynthesis Tower', quality: 'green',
    cost: 50, hp: 320, cd: 8, tags: ['经济', '辅助'],
    atk: { kind: 'produce', value: 15, interval: 6 },
    aura: { atk: 0.12 },
    desc: '真的会在阳光下长高。体检时比入学高了 0.3 厘米。',
    lore: '神农唯一一门学明白的课就是生物。他能在任何地方光合作用：教室、食堂、操场、坟头。',
    tip: '产烤鸡少但快，还能给相邻水稻 +12% 攻击。',
    skill: { name: '光合爆发', desc: '全场水稻攻速 +80%，持续 8 秒', run(g, p) { g.globalBuff({ rate: 1.8, time: 8, name: '光合爆发' }); g.text(640, 300, '光合作用！', '#c9ff7a', 38); } },
  };
  P.boar_rider = {
    id: 'boar_rider', name: '野猪骑手', en: 'Boar Rider', quality: 'blue',
    cost: 300, hp: 800, cd: 18, tags: ['攻击', '冲锋', '肉盾'],
    atk: { kind: 'charge', dmg: 250, interval: 14 },
    desc: '封蓝四次元口袋里那头野猪，被神农征用了。',
    lore: '那头野猪本来在封蓝口袋里，是晚餐。神农把它牵出来，套上稻绳，说：“晚饭可以等，绿豆不能等。”',
    tip: '血厚，还能定期放野猪横扫一行。',
    skill: { name: '野猪风暴', desc: '立即放出 5 头野猪横扫全场', run(g, p) { g.boarStorm(5); } },
  };
  P.rice_gundam = {
    id: 'rice_gundam', name: '水稻高达', en: 'Rice Gundam', quality: 'purple',
    cost: 400, hp: 700, cd: 22, tags: ['攻击', '激光', '穿透'],
    atk: { kind: 'beam', dmg: 130, interval: 3.2, pierce: 99 },
    desc: '用稻杆和报废投影仪拼出来的机甲，眼睛会发光。',
    lore: '直播班报废的投影仪、电击桌的变压器、体育器材室的铁架，加上一百三十七根稻杆。',
    tip: '激光穿透整行。',
    skill: { name: '稻光炮', desc: '全屏 2000 穿透伤害', run(g, p) { g.globalDamage(2000); g.shake(14); g.flash('#fff'); g.text(640, 300, '稻 光 炮', '#9be7ff', 46); } },
  };

  /* ======================= 隐藏 / 制作者专属 ======================= */
  P.warrior_rice = {
    id: 'warrior_rice', name: '超级战神稻', en: 'Super Warrior Rice', quality: 'rainbow',
    hidden: true, devOnly: true, cost: 0, hp: 1500, cd: 0,
    tags: ['隐藏', '秒杀', '彩', '制作者专属'],
    atk: { kind: 'shoot', dmg: 999999, interval: 2.2, speed: 620, proj: 'boar', pierce: 99, ignoreInvuln: true },
    desc: '吃了烤鸭的究极愤怒神农种下的超级闪耀七彩无敌发光战神稻。发射野猪，秒杀所有绿豆。',
    lore: '传说神农吃了一只烤鸭，愤怒值突破天际，于是种下了这株水稻。它浑身七彩发光，发射的是野猪。全游戏唯一的彩色品质，制作者专属，不参与平衡性调整。',
    tip: '不消耗烤鸡、无冷却。',
    skill: { name: '野猪天降', desc: '全场落下 12 头战神野猪', run(g, p) { g.boarStorm(12); } },
  };

  /* ======================= 二、文档新增的 8 种战术水稻 ======================= */
  P.rice_base = {
    id: 'rice_base', name: '水稻神的倒灌', en: 'Divine Base', quality: 'purple',
    cost: 150, hp: 500, cd: 30, stack: 'base', noTea: true,
    tags: ['底座', '增益', '无冰红茶'],
    desc: '底座水稻：可种在任意地块（包括已有水稻的格子）。为该格水稻提供攻速 +30%、攻击 +100%、血量 +100%，并免疫“红温”。',
    lore: '神农把自己倒灌进了土里。别人种水稻，他把自己当底座垫在下面。',
    tip: '底座贴图位于其他水稻下端，无法被冰红茶强化。',
  };
  P.rice_harvest = {
    id: 'rice_harvest', name: '大丰收水稻', en: 'Great Harvest', quality: 'blue',
    cost: 0, hp: 200, cd: 60, noTea: true,
    tags: ['经济', '爆发', '无冰红茶'],
    atk: { kind: 'harvest', delay: 3, value: 500, tea: 1 },
    desc: '种下后 3 秒无敌，随后化作金色粒子消失：清除所有其他水稻卡片冷却，产生 500 烤鸡和 1 瓶冰红茶。',
    lore: '福中食堂门口贴着的那个“丰收”字是它写的。写完之后它就没了。',
    tip: '0 烤鸡，白嫖的爆发经济；冷却 60 秒。',
  };
  P.rice_sky = {
    id: 'rice_sky', name: '天稻', en: 'Sky Rice', quality: 'purple',
    cost: 200, hp: 3000, cd: 15,
    tags: ['控制', '肉盾', '群体'],
    atk: { kind: 'orbit', dmg: 120, interval: 3.0, rangeCells: 4, pullTo: 1, pushCells: 3, stun: 1.5 },
    desc: '把前方 4 格内的绿豆吸到身前 1 格并僵直，随后释放冲击波把它们击退 3 格；吸引和击退各造成一次伤害。',
    lore: '天稻一抬手，绿豆就自动排队。泰阁说这像食堂阿姨的勺子，天稻说这像黑洞。',
    tip: '控制效果受品质档位影响：普通 100%、精英 50%、小 Boss 25%、大 Boss 0%。',
    skill: { name: '升空', desc: '天稻升至半空，持续对全场绿豆造成多段攻击力伤害', run(g, p) { g.skyRise(p, 6); } },
  };
  P.rice_panda = {
    id: 'rice_panda', name: '刚出生的水稻', en: 'Newborn Rice', quality: 'blue',
    short: '生稻',
    cost: 50, hp: 400, cd: 40,
    tags: ['召唤', '阻挡', '高伤'],
    atk: { kind: 'summon', dmg: 300, interval: 15, rangeCells: 1, pandaTime: 3, pandaHp: 2000 },
    desc: '前方一格出现绿豆时，召唤石头熊猫从天而降，砸中该格所有绿豆；熊猫会在场上驻留 3 秒阻挡前进，随后化作烟雾消失。',
    lore: '刚出生的水稻脾气很大。它的保镖是一只石头熊猫，动物园借的，用完就还。',
    tip: '只在前方一格有绿豆时才会出手。',
    skill: { name: '石熊猫雨', desc: '随机对场上 3 只绿豆各召唤一只石头熊猫下砸', run(g, p) { g.pandaRain(3); } },
  };
  P.rice_cat = {
    id: 'rice_cat', name: '修猫稻', en: 'Cat Rice', quality: 'purple',
    cost: 200, hp: 300, cd: 15,
    tags: ['攻击', '追踪', '全图'],
    atk: { kind: 'homing', dmg: 60, interval: 0.9, shots: 2, speed: 520 },
    desc: '每次攻击连续发射两枚全图追踪的水稻导弹，追踪最左侧的绿豆；目标死亡后自动转追下一个。',
    lore: '据说它原型是胜喵。神农说：“猫会记仇，记不住名字没关系。”',
    tip: '不挑行，全图追最左侧的敌人。',
    skill: { name: '导弹风暴', desc: '快速发射 75～100 颗水稻导弹', run(g, p) { g.missileStorm(75, 100); } },
  };
  P.rice_ergui = {
    id: 'rice_ergui', name: '二桂稻', en: 'Ergui Rice', quality: 'blue',
    cost: 50, hp: 5000, cd: 30, noTea: true,
    tags: ['防御', '高血', '产冰红茶'],
    atk: { kind: 'produce', value: 0, interval: 120, tea: 1 },
    regen: { rate: 0.015, idleAfter: 3 },
    desc: '高血量防御水稻，无法被冰红茶强化。每 120 秒产生一瓶冰红茶；未受攻击时可缓慢恢复自身血量。',
    lore: '二桂说：我不打人，我只负责站着。站着站着，冰红茶就来了。',
    tip: '没有冰红茶技能（原稿标注待定）。',
  };
  P.rice_eater = {
    id: 'rice_eater', name: '食豆稻', en: 'Mung Eater', quality: 'purple',
    cost: 100, hp: 1200, cd: 30,
    tags: ['吞噬', '控制', '高伤'],
    atk: { kind: 'devour', dmg: 300, interval: 0.8, chew: 20 },
    desc: '吞噬所有非 Boss 绿豆（一次一只），随后咀嚼 20 秒；遇到 Boss 改为持续造成攻击力数值的伤害。',
    lore: '“你吃的是水稻，我吃的是绿豆。我们都有光明的未来。”——食豆稻',
    tip: '吞噬无视血量，但咀嚼期间无法再吞。',
    skill: { name: '一口吞行', desc: '一次性吞下自身所在行的所有绿豆', run(g, p) { g.devourRow(p); } },
  };
  P.rice_charm = {
    id: 'rice_charm', name: '魅稻', en: 'Charm Rice', quality: 'purple',
    cost: 75, hp: 300, cd: 45, charmFirst: true,
    tags: ['策反', '一次性', '控制'], atk: null,
    desc: '首次受到绿豆攻击时，策反攻击它的那只绿豆（对水稻无效，转而攻击绿豆），魅稻自身随后消失。',
    lore: '“你看我干什么？”“我看你好看。”——那只绿豆后来成为了福中第一位叛徒。',
    tip: '对普通/精英/Boss 的策反概率按控制等级衰减。',
    skill: { name: '魅惑全场', desc: '发出彩色光芒，场上每只绿豆有 50% × 控制系数的概率被策反', run(g, p) { p.charmSkill = true; g.charmAll(0.5); } },
  };

  /* ======================= 三、礼盒与护盾 ======================= */
  P.gift_surprise = {
    id: 'gift_surprise', name: '惊喜礼盒', en: 'Surprise Box', quality: 'green',
    cost: 150, hp: 150, cd: 15, maxCards: 10, noTea: true,
    tags: ['礼盒', '随机'],
    atk: { kind: 'gift', mode: 'random' },
    desc: '种下后随机变形成一种水稻。每局最多携带 10 个。',
    lore: '这是封蓝从四次元空间中掏出的礼盒，注意，封蓝掏出的不一定是好东西……',
    tip: '随机水稻，可能血赚可能血亏。',
  };
  P.gift_prank = {
    id: 'gift_prank', name: '恶搞礼盒', en: 'Prank Box', quality: 'white',
    cost: 75, hp: 150, cd: 2, maxCards: 10, noTea: true,
    tags: ['礼盒', '随机', '恶搞'],
    atk: { kind: 'gift', mode: 'prank' },
    desc: '开出随机品种并且朝向随机的水稻，还有 1% 的概率什么也开不出来。每局最多携带 10 个。',
    lore: '这是神农从封蓝的四次元空间中掏出的礼盒，注意，别人从封蓝口袋中掏出的绝对不是好东西……',
    tip: '冷却很快，但可能开出朝左的水稻。',
  };
  P.rende_shield = {
    id: 'rende_shield', name: '仁德之盾', en: 'Benevolence Shield', quality: 'blue',
    cost: 175, hp: 1000, cd: 20, stack: 'shield',
    tags: ['护盾', '增益', '可叠加'],
    desc: '可叠种在其他水稻上方，也可单独种植。为下方水稻提供相当于自身最大生命值（1000）的护盾；仁德之盾存在时，被保护的水稻攻速 +25%、伤害 +15%。其他水稻造成伤害时，按 100:1 为仁德之盾回复护盾，每秒每个盾最多回复其护盾值的 5%（50 点）；护盾阵亡时，下方水稻获得 1.5 秒无敌。',
    lore: '泰阁把“仁猿之盾”升级成了“仁德之盾”，并在锅盖背面写满了使用条款。',
    tip: '让被保护的水稻多打伤害来回盾；盾碎会送下方水稻 1.5 秒无敌，必要时可以拿它挡刀。',

  };

  /* ======================= 四、稀有 / 特殊卡牌 ======================= */
  P.rice_energy = {
    id: 'rice_energy', name: '电能机枪水稻', en: 'Electric Rice', quality: 'gold',
    cost: 900, hp: 500, cd: 20,
    tags: ['金卡', '穿透', '弹幕'],
    atk: { kind: 'energy', dmg: 55, interval: 1.4, shots: 4, projectileInterval: 0.12, zapInterval: 0.15, zapRadius: 1.5, speed: 300, zapDmg: 18, selfTeaChance: 0.02 },
    desc: '每 1.4 秒发射 4 颗沿直线飞行、穿透所有绿豆与障碍、永不消失的电能稻谷；每颗稻谷每 0.15 秒对周围九宫格内所有绿豆发动雷电攻击。2% 概率攻击后对自己使用能量冰红茶。',
    lore: '淡绿色的发光水稻，十分适合用来惩罚封蓝。',
    tip: '弹幕本身是浮游炮。',
    skill: { name: '电能风暴', desc: '无敌 3 秒，向本行及上下行共发射 180 颗电能稻谷（每行 60 颗）', run(g, p) { g.energyTea(p); } },
  };
  P.rice_big = {
    id: 'rice_big', name: '大稻', en: 'Grand Rice', quality: 'blue',
    cost: 9000, hp: 9999, cd: 10, noTea: true, cannotTea: true, dynamicCost: { dropPerSec: 100, dropOnPlant: 200, resetOnPlant: 9000 },
    tags: ['蓝卡', '感化', '动态价格'],
    atk: { kind: 'purify' },
    desc: '种下时发出耀眼金光，尝试感化全场绿豆：普通怪 100%、精英怪 30%、小 Boss 10% 被清除并留下少量烤鸡；对 Boss 造成大量伤害。价格每秒降 100，种任何水稻降 200，每次种大稻后恢复到 9000。',
    lore: '9000 块的大稻。没人知道它为什么这么贵，就像没人知道王大凭什么有理。',
    tip: '无法使用冰红茶；越等越便宜。',
  };
  P.mung_pet = {
    id: 'mung_pet', name: '神农的绿豆', en: "Shennong's Mung", quality: 'green',
    cost: 175, hp: 300, cd: 8,
    tags: ['绿卡', '染病', '不攻击'],
    atk: { kind: 'disease', range: 0.55 },
    desc: '我方作物，不会被绿豆攻击，也不会主动攻击。绿豆经过它所在格时染病：每秒受到自身 3% 生命上限的伤害，并有 5% 概率自愈（不可叠加）。',
    lore: '神农偷偷养绿豆，这回是真的“神农的绿豆”。',
    tip: '放在路口，当一棵会传染的绿豆苗。',
    skill: { name: '叛变', desc: '对它使用冰红茶会把它变成一只随机的敌方绿豆', run(g, p) { g.transformPet(p); } },
  };

  /* ======================= 五、扩充水稻（17 种，凑齐 40+） ======================= */
  P.rice_sniper = {
    id: 'rice_sniper', name: '稻穗狙击手', quality: 'blue', cost: 200, hp: 300, cd: 12,
    tags: ['攻击', '远程', '高伤'], atk: { kind: 'shoot', dmg: 180, interval: 2.6, speed: 1000, proj: 'spear' },
    desc: '射程极远的单发狙击稻，一发 180。', lore: '它只打最左边的绿豆，因为“最近的敌人最碍眼”。',
    tip: '攻速慢、单发高。', skill: { name: '三连狙', desc: '立刻对最左侧 3 只绿豆各造成 180 伤害', run(g, p) { g.snipeLeftmost(3, 180); } },
  };
  P.rice_twin = {
    id: 'rice_twin', name: '双穗射手', quality: 'green', cost: 150, hp: 320, cd: 6,
    tags: ['攻击', '连发'], atk: { kind: 'shoot', dmg: 18, interval: 1.4, speed: 540, proj: 'grain', shots: 2, shotGap: 0.12 },
    desc: '一次射两颗稻粒。', lore: '双子水稻，种一株顶两株，泰阁算了半天觉得很值。',
    tip: '单体输出略高于水稻射手。', skill: { name: '连珠', desc: '8 秒内攻速 ×3', run(g, p) { g.buffPlant(p, { rate: 3, time: 8, name: '连珠' }); } },
  };
  P.rice_frost = {
    id: 'rice_frost', name: '寒霜稻', quality: 'blue', cost: 150, hp: 340, cd: 10,
    tags: ['控制', '减速'], atk: { kind: 'shoot', dmg: 15, interval: 1.6, speed: 520, proj: 'ice', slow: 0.6, slowDur: 2.5 },
    desc: '寒霜稻粒，命中后让绿豆冻得更久。', lore: '福中冬天的早读靠它撑过去。',
    tip: '先减速，再输出。', skill: { name: '霜冻', desc: '冻结全场 2.5 秒', run(g, p) { g.freezeAll(2.5); } },
  };
  P.rice_thunder = {
    id: 'rice_thunder', name: '雷击稻', quality: 'purple', cost: 275, hp: 350, cd: 15,
    tags: ['攻击', '连锁'], atk: { kind: 'chain', dmg: 55, interval: 2.2, targets: 3, rangeCells: 3.5 },
    desc: '释放连锁闪电，最多劈中前方 3 只绿豆。', lore: '它和雷公是高中同学。',
    tip: '连锁弹射，适合密集敌人。', skill: { name: '落雷', desc: '对全场绿豆释放 5 道闪电', run(g, p) { g.chainAll(5, 120); } },
  };
  P.rice_flame = {
    id: 'rice_flame', name: '稻壳喷火器', quality: 'blue', cost: 175, hp: 360, cd: 10,
    tags: ['攻击', '范围', '灼烧'], atk: { kind: 'flame', dmg: 12, interval: 0.35, rangeCells: 2.2 },
    desc: '向前方 2 格持续喷火，灼烧范围内所有绿豆。', lore: '神农用稻壳做的燃料，烤鸡味，很香。',
    tip: '近中距离持续输出。', skill: { name: '爆燃', desc: '前方 4 格内所有绿豆受到 150 伤害', run(g, p) { g.flameBurst(p, 4, 150); } },
  };
  P.rice_melee = {
    id: 'rice_melee', name: '稻田螳螂', quality: 'green', cost: 125, hp: 550, cd: 8,
    tags: ['近战', '高血'], atk: { kind: 'melee', dmg: 60, interval: 0.8, rangeCells: 1.15 },
    desc: '用稻叶当镰刀，近战砍翻前方一格。', lore: '后山的螳螂，被神农说服来上班。',
    tip: '放在最前排。', skill: { name: '螳螂连斩', desc: '6 秒内攻速 ×2.5', run(g, p) { g.buffPlant(p, { rate: 2.5, time: 6, name: '连斩' }); } },
  };
  P.rice_mortar = {
    id: 'rice_mortar', name: '稻壳迫击炮', quality: 'purple', cost: 300, hp: 360, cd: 18,
    tags: ['攻击', '抛射', '大范围'], atk: { kind: 'lob', dmg: 90, interval: 3.5, splash: 92 },
    desc: '抛射的大范围迫击炮，一炮一片。', lore: '炮口对着天空，所以它从不管城墙。',
    tip: '大范围抛射，打密集队形。', skill: { name: '三连炮击', desc: '立刻对随机 3 只绿豆位置落炮（每发 180 伤害）', run(g, p) { g.artilleryRain(3, 180); } },
  };
  P.rice_gravity = {
    id: 'rice_gravity', name: '稻穗引力塔', quality: 'purple', cost: 200, hp: 380, cd: 15,
    tags: ['控制', '减速'], atk: null, slowField: { radius: 1.6, mult: 0.7 },
    desc: '周围 1.6 格范围内的绿豆持续减速 30%。', lore: '它不会打人，但绿豆走到它旁边就开始走不动。',
    tip: '不输出，纯减速场。', skill: { name: '引力场', desc: '全场绿豆晕眩 2 秒（受控制等级影响）', run(g, p) { g.stunAll(2); } },
  };
  P.rice_bank = {
    id: 'rice_bank', name: '稻种银行', quality: 'blue', cost: 25, hp: 300, cd: 20,
    tags: ['经济', '一次性'], atk: { kind: 'bank', value: 200, delay: 25 },
    desc: '种下 25 秒后返还 200 烤鸡并消失。', lore: '封蓝开的，存进去的种子按“福中利率”计算。',
    tip: '前期投资，后期收益。', skill: { name: '提前支取', desc: '立刻返还 200 烤鸡并消失', run(g, p) { g.addSun(200, p.cx, p.cy); g.text(p.cx, p.cy - 40, '+200', '#ffd166'); g.killPlant(p, false, true); } },
  };
  P.rice_lighthouse = {
    id: 'rice_lighthouse', name: '光合灯塔', quality: 'purple', cost: 250, hp: 400, cd: 20,
    tags: ['辅助', '全局'], atk: null, auraGlobalRate: 0.15,
    desc: '全场水稻攻速 +15%。', lore: '它站在最后一排，负责光合作用，顺便照亮大家。',
    tip: '越多越强？不，同名光环不叠加。', skill: { name: '灯塔之光', desc: '10 秒内全场攻速再 +50%', run(g, p) { g.globalBuff({ rate: 1.5, time: 10, name: '灯塔之光' }); } },
  };
  P.rice_armor = {
    id: 'rice_armor', name: '稻壳护甲', quality: 'blue', cost: 175, hp: 450, cd: 20,
    tags: ['辅助', '减伤'], atk: null, dmgReduceAura: 0.2,
    desc: '上下左右相邻的水稻受到伤害减少 20%。', lore: '“穿上它，绿豆啃你的时候会崩牙。”',
    tip: '放在输出核心旁边。', skill: { name: '强化护甲', desc: '相邻水稻获得 5 秒无敌', run(g, p) { g.adjacentBuff(p, { invuln: 5 }); } },
  };
  P.rice_spring = {
    id: 'rice_spring', name: '弹稻', quality: 'green', cost: 100, hp: 300, cd: 8,
    tags: ['控制', '击退'], atk: { kind: 'burst', dmg: 20, interval: 2.0, range: 1.3, knock: 40 },
    desc: '近距离弹射，击退前方 1 格多的绿豆。', lore: '“你过来啊！”——弹稻的口头禅。',
    tip: '便宜好用的击退。', skill: { name: '超级弹射', desc: '全场绿豆击退 1 格', run(g, p) { g.globalDamage(40, { knock: 95 }); } },
  };
  P.rice_stun = {
    id: 'rice_stun', name: '麻醉稻', quality: 'blue', cost: 150, hp: 340, cd: 12,
    tags: ['控制', '晕眩'], atk: { kind: 'shoot', dmg: 15, interval: 2.4, speed: 520, proj: 'orb', stun: 1.6 },
    desc: '麻醉弹命中后晕眩绿豆 1.6 秒。', lore: '神农从校医务室借来的配方，借了三年没还。',
    tip: '控制时间受等级影响。', skill: { name: '麻醉风暴', desc: '全场绿豆晕眩 2 秒', run(g, p) { g.stunAll(2); } },
  };
  P.rice_poison = {
    id: 'rice_poison', name: '瘴气稻', quality: 'purple', cost: 225, hp: 360, cd: 15,
    tags: ['攻击', '范围', '中毒'], atk: { kind: 'poison', dmg: 15, interval: 1.6, rangeCells: 3, poisonDps: 22, poisonDur: 4 },
    desc: '向后方 3 格喷出瘴气，让范围内绿豆中毒（每秒 22 点，持续 4 秒）。', lore: '后山坟头的味道，被它学会了。',
    tip: '持续伤害，打血厚的很赚。', skill: { name: '毒雾', desc: '全场绿豆中毒 6 秒', run(g, p) { g.poisonAll(30, 6); } },
  };
  P.rice_root = {
    id: 'rice_root', name: '缠绕稻', quality: 'green', cost: 125, hp: 380, cd: 10,
    tags: ['控制', '定身'], atk: { kind: 'shoot', dmg: 12, interval: 2.8, speed: 480, proj: 'vine', root: 2.2 },
    desc: '稻藤缠住第一只被击中的绿豆，定身 2.2 秒。', lore: '“别动。”',
    tip: '定身期间绿豆不能前进也不能吃水稻。', skill: { name: '藤蔓囚笼', desc: '定身全场绿豆 2.5 秒', run(g, p) { g.stunAll(2.5); } },
  };
  P.rice_barrage = {
    id: 'rice_barrage', name: '稻穗连弩', quality: 'gold', cost: 500, hp: 420, cd: 25,
    tags: ['金卡', '高频', '攻击'], atk: { kind: 'shoot', dmg: 14, interval: 0.35, speed: 640, proj: 'grain' },
    desc: '每 0.35 秒发射一颗稻粒的高频连弩。', lore: '“天下武功，唯快不破。”',
    tip: '极其耗经济，但配红温/冰红茶爆发惊人。', skill: { name: '连弩风暴', desc: '8 秒内攻速 ×3', run(g, p) { g.buffPlant(p, { rate: 3, time: 8, name: '连弩风暴' }); } },
  };
  P.rice_idol = {
    id: 'rice_idol', name: '稻神像', quality: 'gold', cost: 450, hp: 800, cd: 25,
    tags: ['金卡', '辅助', '全局'], atk: null, auraGlobalDmg: 0.25, auraGlobalRate: 0.1,
    desc: '全场水稻攻击 +25%、攻速 +10%。', lore: '神农亲手雕的，雕完说：“这像我。”',
    tip: '后期核心辅助。', skill: { name: '稻神庇护', desc: '全场水稻回复 50% 生命并获得 6 秒无敌', run(g, p) { g.healAllPlants(0.5, 6); } },
  };

  SG.PLANTS = P;
  SG.PLANT_LIST = Object.keys(P);
  SG.PLANT_ORDER = Object.keys(P).filter(id => !P[id].hidden);
  SG.PLANT_STARTER = ['rice_shooter', 'rice_altar', 'rice_wall', 'rice_cannon', 'ice_tea_vine',
    'rice_mine', 'mung_lobber', 'rice_wave', 'rice_spear', 'rice_sun'];
  SG.PLANT_QUALITY_ORDER = ['white', 'green', 'blue', 'purple', 'gold', 'rainbow'];
})(window.SG);
