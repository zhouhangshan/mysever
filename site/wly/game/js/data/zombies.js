/* =========================================================================
 * 神农大战绿豆 · 绿豆（僵尸）数据
 * ========================================================================= */
(function (SG) {
  'use strict';

  const Z = {};

  /* ------------------------------------------------------------------ 普通 */
  Z.mung_grunt = {
    id: 'mung_grunt', name: '绿豆兵', en: 'Mung Grunt',
    hp: 180, speed: 24, dmg: 12, eatInterval: 1.0, scale: 1, score: 50, tier: 1,
    tags: ['普通', '炮灰'],
    desc: '最普通的绿豆，长着手脚，走得像在散步。',
    lore: '杰合鸟种出来的第一批绿豆。它们不聪明，但它们很多。福中流传一句话：绿豆兵不会思考，所以绿豆兵不会退缩。',
    tip: '一颗水稻射手单挑无压力。',
  };

  Z.mung_pot = {
    id: 'mung_pot', name: '铁锅绿豆', en: 'Wok Mung',
    hp: 460, speed: 20, dmg: 14, eatInterval: 0.9, scale: 1, score: 100, tier: 2,
    tags: ['普通', '护甲'],
    desc: '把食堂的铁锅扣在头上，硬得像一口锅。',
    lore: '食堂丢了三口锅。后来发现是被绿豆偷去当头盔了——抖勺张说：“难怪最近炒菜不粘锅了。”',
    tip: '皮厚，用加农炮或穿透。',
  };

  Z.mung_ghost = {
    id: 'mung_ghost', name: '绿豆亡灵', en: 'Mung Wraith',
    hp: 110, speed: 46, dmg: 10, eatInterval: 1.2, scale: 0.95, score: 60, tier: 2,
    tags: ['快速', '亡灵'],
    desc: '从后山坟头里爬出来的绿豆，半透明，跑得飞快。',
    lore: '后山埋着历届复读生。他们的执念没有散，被杰合鸟的绿豆一勾，就变成了绿豆亡灵。它们跑得快，是因为不想再复读一年。',
    tip: '血薄但极快，用减速或地雷。',
  };

  Z.mung_runner = {
    id: 'mung_runner', name: '冲刺绿豆', en: 'Sprint Mung',
    hp: 160, speed: 54, dmg: 10, eatInterval: 1.0, scale: 0.95, score: 70, tier: 2,
    tags: ['快速'],
    desc: '穿着从体育器材室顺来的钉鞋，跑得比乌珠还快。',
    lore: '郝严说跑操要跑一千公里，绿豆听懂了，于是它们开始跑。跑着跑着就跑到你脸上了。',
    tip: '跑得比子弹还急，注意补墙。',
  };

  /* ------------------------------------------------------------------ 精英 1 */
  Z.mung_shenwei = {
    id: 'mung_shenwei', name: '神威绿豆', en: 'Shenwei Mung',
    hp: 2000, speed: 17, dmg: 22, eatInterval: 0.8, scale: 1.25, score: 400, tier: 4,
    special: 'shenwei',
    tags: ['精英', '虚化', '红温'],
    desc: '高血量、慢移速，出场自带猪叫。受击会虚化 3 秒免伤。',
    lore: '据说是杰合鸟用一万斤绿豆和一个猪场交换来的。它一开口就是猪叫，一虚化就没人打得中。福中没有人知道它为什么怕野猪，可能因为它也是一头猪。',
    tip: '虚化期间免伤，但野猪推车和技能野猪照样能送走它。',
  };

  /* ------------------------------------------------------------------ 精英 2 */
  Z.mung_giant = {
    id: 'mung_giant',
    name: '雷霆烧刚超级无敌大风车旋转爆蛋咕咕嘎嘎野人大绿豆',
    short: '大风车绿豆', en: 'Thunder Windmill Mung',
    hp: 3800, speed: 12, dmg: 9999, eatInterval: 3.0, scale: 1.9, score: 800, tier: 5,
    special: 'smash',
    tags: ['精英', '巨人', '秒杀'],
    desc: '扛着一整捆试卷走路，砸下来的那一下能直接碾碎水稻。',
    lore: '它的全名太长，连王大点名都念不完，所以大家都叫它“大风车”。它不吃水稻，它砸水稻。传说它砸过的地方，连赔偿单都写不下。',
    tip: '血量极高，会用大风车直接砸死水稻——用城墙骗它出手，再用高输出磨。',
  };

  /* ------------------------------------------------------------------ 胜喵 */
  Z.shengmiao = {
    id: 'shengmiao', name: '胜喵', en: 'Shengmiao',
    hp: 2800, speed: 20, dmg: 16, eatInterval: 1.0, scale: 1.15, score: 500, tier: 4,
    special: 'steam',
    tags: ['精英', '蒸汽', '记不住名字'],
    desc: '记不住人名，但记得每一株水稻的位置。会喷射高温蒸汽烫伤一整排。',
    lore: '226 班同学，coke 信徒。第一次见到他的人会不由自主喊“胜哥牛B！”，然后他会纠正“是胜喵！！！”——然后问你叫什么，问完就忘。',
    tip: '注意蒸汽预警，别把主力堆在一行。',
  };

  /* ------------------------------------------------------------------ Boss */
  Z.jieheniao = {
    id: 'jieheniao', name: '杰合鸟', en: 'Jieheniao',
    hp: 9000, speed: 18, dmg: 20, eatInterval: 1.0, scale: 1.5, score: 2000, tier: 6,
    special: 'boss_bird', boss: true,
    shield: 2500,
    tags: ['Boss', '撒币', '宇宙首富'],
    desc: '宇宙第一绿豆生产大户，身价够买下十个银河系。一边撒绿豆，一边撒钱。',
    lore: '《全宇宙富豪大全》第一页就是他。他种绿豆种出了十个银河系，然后拿着一本账来找福中要债。他说：“你个乐子。”',
    tip: '护盾会吸收大部分伤害，先用高频攻击刮盾。',
  };

  Z.mung_doctor = {
    id: 'mung_doctor', name: '绿豆博士', en: 'Dr. Mung',
    hp: 14000, speed: 14, dmg: 25, eatInterval: 1.0, scale: 1.7, score: 5000, tier: 7,
    special: 'boss_doctor', boss: true,
    tags: ['Boss', '天雷', '学术'],
    desc: '王大基金养出来的终极作品。用历届复读生的执念、绿豆、试卷和一根避雷针长成。',
    lore: '它的第一篇论文标题是《论 226 班为什么不行》。实验对象是历届复读生，对照组是绿豆，结论永远是“你们不行”。现在它带着结论来验收了。',
    tip: '会召唤天雷、召唤绿豆、投掷绿豆粒。注意打雷的预警。',
  };

  /* ------------------------------------------------------------------ 隐藏 / 彩蛋 */
  Z.mung_god = {
    id: 'mung_god',
    name: '究极无敌爆炸毁天灭地不讲武德绿豆神',
    short: '绿豆神',
    en: 'Mung God',
    hp: 999999, speed: 0, dmg: 0, eatInterval: 99, scale: 1.6, score: 0, tier: 9,
    special: 'god', hidden: true,
    tags: ['隐藏', '同归于尽'],
    desc: '放置后直接消灭场上所有水稻和绿豆（包括自己）。',
    lore: '兑换码「我是绿豆666」召唤。它只做一件事：把场上所有东西变成没有。包括它自己。所以它其实是个按钮。',
    tip: '用它的人，最后都会去点“重新开始”。',
  };

  Z.egg_doctor = {
    id: 'egg_doctor', name: '绿豆博士（彩蛋）', en: 'Dr. Mung (Egg)',
    hp: 500, speed: 0, dmg: 0, eatInterval: 99, scale: 1.2, score: 0, tier: 8,
    special: 'egg', boss: false, hidden: true,
    tags: ['彩蛋', '无害'],
    desc: '无害版绿豆博士，站在那儿乱吐无伤绿豆粒。',
    lore: '它其实只是想找个人听它讲完那篇论文。打它一顿，它会给你一堆烤鸡当感谢费。',
    tip: '0.05% 概率出现。击败得巨量烤鸡。',
  };

  Z.egg_dj = {
    id: 'egg_dj', name: 'DJ 豆角', en: 'DJ Bean',
    hp: 500, speed: 0, dmg: 0, eatInterval: 99, scale: 1.2, score: 0, tier: 8,
    special: 'dj', boss: false, hidden: true,
    tags: ['彩蛋', '街舞'],
    desc: '在场上跳街舞的豆角，全屏水稻攻速 -30%。它对你没有恶意，它只是很吵。',
    lore: '据说它是在食堂后厨听着打饭的勺声学会的街舞。神农说这是校园嘉豪，黄车说这是同行。',
    tip: '0.05% 概率出现。击败得巨量烤鸡。',
  };

  SG.ZOMBIES = Z;
  SG.ZOMBIE_ORDER = ['mung_grunt', 'mung_pot', 'mung_ghost', 'mung_runner', 'mung_shenwei',
    'mung_giant', 'shengmiao', 'jieheniao', 'mung_doctor', 'mung_god', 'egg_doctor', 'egg_dj'];
})(window.SG);
