/* =========================================================================
 * 神农大战绿豆 · V1.2.0 DLC 绿豆数据（幽灵绿豆重做 / 王大 / 5 新精英）
 * 在 js/data/zombies.js 之后加载
 * ========================================================================= */
(function (SG) {
  'use strict';
  const Z = SG.ZOMBIES;

  /* ------------------------------ 幽灵绿豆重做 ------------------------------ */
  Z.mung_doctor.hp = 10000;
  Z.mung_ghost.name = '幽灵绿豆';
  Z.mung_ghost.ghost = true;
  Z.mung_ghost.tags = ['普通', '幽灵', '重生'];
  Z.mung_ghost.desc = '人眼能看到，但水稻「看不见」它：远程水稻不会因它而开火；经过轨迹的远程弹幕会伤害它并穿透；近战水稻（天稻、大稻、稻穗地雷等）可正常攻击它。死亡后原地重生 3 秒，期间可被任意水稻攻击——累计再受伤 500 即终止重生并死亡；否则 3 秒后变为普通绿豆（仅 50% 生命）。';
  Z.mung_ghost.lore = '后山埋着历届复读生。他们的执念被绿豆一勾，就变成了幽灵绿豆。它看得见你，你看得见它，偏偏水稻看不见它。';
  Z.mung_ghost.tip = '远程水稻打不到它？用范围/近战/天稻/大稻，或者让它重生后再集火（500 伤害）。小推车照样能秒它。';

  /* ------------------------------ 新增精英怪 ------------------------------ */
  Z.douzong_qiangzhe = {
    id: 'douzong_qiangzhe', name: '豆宗强者', en: 'Mung Grandmaster', zclass: 'elite',
    hp: 2600, speed: 30, dmg: 22, eatInterval: 1.1, scale: 1.25, score: 450,
    special: 'douzong', air: true,
    tags: ['精英', '浮空', '空投炸弹'],
    desc: '全程浮空：普通地面水稻无法攻击它，也不受水稻阻挡。经过水稻时会丢下炸弹攻击。只有具备对空能力的水稻才能打到它。',
    lore: '“恐怖如斯！”——说完这句，它就从所有普通水稻头顶飘过去了。',
    tip: '用修猫稻、天稻、大稻、电能机枪、稻灌行者、烤鸡投掷塔等对空水稻。',
  };
  Z.xiaohuangche = {
    id: 'xiaohuangche', name: '小黄车豆', en: 'Little Yellow Car', zclass: 'elite',
    hp: 2200, speed: 24, dmg: 20, eatInterval: 1.0, scale: 1.25, score: 450,
    special: 'xiaohuangche',
    tags: ['精英', '闪避', '突进'],
    desc: '受到攻击时有 30% 概率闪避：向上或向下平移一行并向前突进一格，同时发射一道剑气（冷却 6 秒）。',
    lore: '黄车说这不叫逃逸，这叫“战术性换道”。',
    tip: '用持续多段伤害耗尽它的闪避冷却，或控制住再集火。',
  };
  Z.fenghao_douluo = {
    id: 'fenghao_douluo', name: '封号豆罗', en: 'Title-Revoked Douluo', zclass: 'elite',
    hp: 3200, speed: 16, dmg: 24, eatInterval: 0.9, scale: 1.3, score: 500,
    special: 'fenghao', rings: 9,
    tags: ['精英', '魂环', '反伤'],
    desc: '拥有 9 道魂环。被攻击时炸一环，对造成伤害的水稻造成中量伤害（无冷却）；接触水稻时也会主动炸环（冷却 2.5 秒）。',
    lore: '九环全炸完就只是个普通绿豆了。',
    tip: '尽量用远程/范围伤害或高血量水稻承受反伤；它的魂环会越打越少。',
  };
  Z.huangdouyuan = {
    id: 'huangdouyuan', name: '黄豆猿', en: 'Yellow Ape', zclass: 'elite',
    hp: 3000, speed: 40, dmg: 22, eatInterval: 0.85, scale: 1.25, score: 450,
    special: 'huangdouyuan',
    tags: ['精英', '长手', '群攻'],
    desc: '攻击范围为身前 3 格，可同时攻击多个水稻；每 4 次攻击使命中的水稻晕眩 1 秒并受到额外重击。移速较高、攻速较快。',
    lore: '一只被黄豆博士注入猿类基因的绿豆，它学会了伸手。',
    tip: '别把水稻挤在它前方的三格；用控制或高输出速杀。',
  };
  Z.douzhan_shengfo = {
    id: 'douzhan_shengfo', name: '豆战胜佛', en: 'Victorious Mung Buddha', zclass: 'elite',
    hp: 4800, speed: 16, dmg: 30, eatInterval: 0.95, scale: 1.35, score: 600,
    tags: ['精英', '高血', '高攻'],
    desc: '在五行山下压了五百年的绿豆。血厚、攻击高、走得慢。',
    lore: '“俺老豆一个跟头十万八千里，怎么才走到第二格？”',
    tip: '血很厚，建议减速后集火或让食豆稻一口吞掉（非 Boss）。',
  };

  /* ------------------------------ 王大 & 鸡蛋怪 ------------------------------ */
  Z.wangda = {
    id: 'wangda', name: '王大', short: '王大', en: 'Principal Wangda', zclass: 'bigBoss',
    hp: 60000, speed: 0, dmg: 20, eatInterval: 99, scale: 1.95, score: 30000,
    special: 'boss_wangda', boss: true, hidden: true,
    tags: ['隐藏大Boss', '无尽600000分', '三阶段', '课堂'],
    desc: '无尽模式达到 600000 分（高考 600 分）后出现。课堂模式（40s 上课 / 10s 下课循环）、每秒最多承受 5% 生命上限伤害、六节课后“雷打不动”，并分为高一/高二/高三三个阶段。',
    lore: '“你们不行。”——王大',
    tip: '他会让水稻每 3 次伤害就沉睡，用粉笔打 6 次造成“受伤”；多带短周期、高爆发与免控手段。',
  };
  Z.wangda_egg = {
    id: 'wangda_egg', name: 'egg', en: 'Egg', zclass: 'elite',
    hp: 800, speed: 48, dmg: 0, eatInterval: 99, scale: 0.95, score: 250,
    special: 'wangdaEgg', hidden: true,
    tags: ['精英', '鸡蛋怪', '自爆'],
    desc: '移速高、血量高，没有普通攻击。前方 1 格内出现水稻时停下蓄力 3 秒，随后爆炸造成大量伤害，并使以它为中心 3×3 范围内的水稻 10 秒内无法使用冰红茶。',
    lore: '王大的鸡蛋通常不这么危险。',
    tip: '在它蓄力 3 秒内优先击杀；别让水稻挤在它周围 3×3。',
  };

  ['douzong_qiangzhe', 'xiaohuangche', 'fenghao_douluo', 'huangdouyuan', 'douzhan_shengfo', 'wangda_egg', 'wangda'].forEach(id => {
    if (SG.ZOMBIE_ORDER.indexOf(id) < 0) SG.ZOMBIE_ORDER.push(id);
  });
  ['douzong_qiangzhe', 'xiaohuangche', 'fenghao_douluo', 'huangdouyuan', 'douzhan_shengfo'].forEach(id => {
    if (SG.ZOMBIE_ELITE_POOL.indexOf(id) < 0) SG.ZOMBIE_ELITE_POOL.push(id);
  });

  /* ------------------------------ 普通绿豆平衡 ------------------------------ */
  // 所有普通品质绿豆（幽灵绿豆基础属性保持不变）：血量大幅提高、伤害提高。
  // 伤害基准：约 46 基础 DPS -> 一个满血烤鸡祭坛(320) 在约 7 秒内被吃掉。
  const TARGET_DPS = 320 / 7;
  SG.ZOMBIE_ORDER.forEach(id => {
    const z = Z[id];
    if (!z || z.zclass !== 'normal' || id === 'mung_ghost') return;
    z.hp = Math.round(z.hp * 1.85);
    const want = Math.ceil(TARGET_DPS * (z.eatInterval || 1));
    z.dmg = Math.max(Math.ceil((z.dmg || 0) * 1.6), want);
    if (id !== 'mung_spitter' && id !== 'mung_notes') z.v12Balanced = true;
  });
  // 远程普通怪（伤害为弹幕）：适当加强弹幕伤害，但普通近战 DPS 不受影响
  if (Z.mung_notes && Z.mung_notes.ranged) Z.mung_notes.ranged.dmg = 30;
  if (Z.mung_spitter && Z.mung_spitter.ranged) Z.mung_spitter.ranged.dmg = 36;
})(window.SG);
