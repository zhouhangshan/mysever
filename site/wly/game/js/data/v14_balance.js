/* =========================================================================
 * 神农大战绿豆 · V1.4.0 全局数值重定标
 * 在 v13_modes.js 之后、shop.js 之前加载。
 *
 * 量纲：
 *   1 格 = 95 px；地面移速以 px/秒 存储，下面按 格/秒 × 95 换算。
 *   普通水稻 HP 100～1000；普通绿豆按 120～1250 分档并略高于同档水稻；
 *   精英 1300～2200；小 Boss 5000～12000；大 Boss 15000～30000。
 *   灰烬 / 不可受击 / 底座 / 虚化 / 秒杀等机制按原文单独说明。
 * ========================================================================= */
(function (SG) {
  'use strict';
  const P = SG.PLANTS, Z = SG.ZOMBIES;
  const num = (v) => Math.round(v * 100) / 100;
  const set = (obj, patch) => { if (obj) Object.assign(obj, patch); };

  /* ======================================================================
   * 一、水稻：HP / 单次攻击 / 特殊机制
   * ====================================================================== */
  // 锚点：烤鸡祭坛 600 血；基础绿豆 60 伤害 × 0.7 秒 × 10 次 = 7 秒。
  P.rice_altar.hp = 600;

  // 普通水稻全部收进 100～1000。
  set(P.rice_shooter, { hp: 300 });
  P.rice_shooter.atk.dmg = 45; // 普通射手的单发伤害进入“一般 45～90”档。
  set(P.rice_wall, { hp: 1000, tip: '高血量重装城墙，基础生命值 1000，位于普通水稻上限。' });
  set(P.ice_tea_vine, { hp: 380 });
  P.ice_tea_vine.atk.dmg = 15;
  set(P.rice_wave, { hp: 420 });
  set(P.rice_spear, { hp: 380 });
  set(P.rice_sun, { hp: 320 });
  P.rice_mine.atk.dmg = 600;
  P.rice_flame.atk.dmg = 15;
  set(P.boar_rider, { hp: 800 });
  set(P.rice_gundam, { hp: 700 });
  P.rice_gundam.skill = {
    name: '稻光炮', desc: '全屏 600 穿透伤害',
    run(g, p) { g.globalDamage(600); g.shake(14); g.flash('#fff'); g.text(640, 300, '稻 光 炮', '#9be7ff', 46); },
  };
  set(P.rice_sky, { hp: 1000 });

  // 生稻：旧 1800 攻击 → 300，出手间隔 13.2 → 10 秒，石头熊猫 2000 → 1000 血。
  P.rice_panda.atk.dmg = 300;
  P.rice_panda.atk.interval = 10.0;
  P.rice_panda.atk.pandaHp = 1000;
  P.rice_panda.desc = '前方一格出现绿豆时，召唤石头熊猫从天而降，砸中该格所有绿豆并造成 300 伤害；熊猫拥有 1000 生命，会在场上驻留 3 秒阻挡前进，随后化作烟雾消失。';
  P.rice_panda.tip = '只在前方一格有绿豆时才会出手；初始出手较慢，但熊猫能挡路。';

  // 修猫稻 / 电能机枪：弹速从 3 格/秒多提高到 4 格/秒以上的普通弹速档。
  P.rice_cat.atk.speed = 480;
  P.rice_energy.atk.speed = 480;
  set(P.rice_ergui, { hp: 1000 });
  set(P.rice_eater, { hp: 1000 });
  set(P.rice_charm, { hp: 300 });
  set(P.rice_big, { hp: 1000 });
  set(P.mung_pet, { hp: 300 });

  // 20 倍旧值的攻/血全部移除；其它 BUFF 后水稻保留在 100～1000。
  set(P.rende_shield, { hp: 1000 });
  set(P.rice_energy, { hp: 500, cost: 600 });
  set(P.rice_reaver, { hp: 1000 });
  set(P.rice_overlord, { hp: 1000 });
  set(P.rice_icy, { hp: 320 });
  set(P.rice_turret, { hp: 400 });
  set(P.rice_spicy, { hp: 1000 });
  set(P.wangda_chicken, { hp: 100, cd: 120 });
  set(P.monster_rice, { hp: 420 });

  // 灰烬爆稻：按机制完全不可受伤，同时也不再使用 99999 的旧展示值。
  P.rice_bomb.hp = 1000;
  P.rice_bomb.atk.dmg = 600;
  P.rice_bomb.atk.smallDmg = 250;
  P.rice_bomb.desc = '灰烬 / 不可受击水稻：不参与普通水稻的生命值上限，无法被任何单位选中、伤害或治疗。种下后膨胀 1.2 秒爆炸消失：以自身为中心 3×3 连续爆炸 3 次（每次 600 伤害），并随机在场上再炸几次（每次 250 伤害）。';
  P.rice_bomb.tip = '机制说明：灰烬 / 不可受击；没有冰红茶技能。';

  // 战神稻：本体 900 血，保留 2400 真伤与 500% 对 Boss 特攻（真伤/机制档）；
  // 从常规图鉴与选卡列表移除，只能由局内兑换在本局临时加入。
  set(P.warrior_rice, { hidden: true, devOnly: true, hp: 900 });
  P.warrior_rice.tip = '不消耗烤鸡、无冷却；仅在获得它的这一局中可用。';
  const pList = SG.PLANT_LIST || [];
  const wi = pList.indexOf('warrior_rice');
  if (wi >= 0) pList.splice(wi, 1);
  const pOrder = SG.PLANT_ORDER || [];
  const wo = pOrder.indexOf('warrior_rice');
  if (wo >= 0) pOrder.splice(wo, 1);

  /* ======================================================================
   * 二、普通绿豆 / 精英
   * ====================================================================== */
  // 普通：HP 120～1250；基础绿豆 360 血（比 300 血水稻射手高 20%）。
  // 所有攻击力均在低档 15～45 或一般档 45～90；秒杀 / 自爆类另保留机制值。
  const NORMAL = {
    mung_grunt:      { hp: 360,  dmg: 60, eatInterval: 0.70, speed: 52 },
    mung_pot:        { hp: 851,  dmg: 60, eatInterval: 0.70, speed: 48 },
    mung_ghost:      { hp: 130,  dmg: 45, eatInterval: 1.20, speed: 81 },
    mung_runner:     { hp: 300,  dmg: 60, eatInterval: 0.70, speed: 95 },
    qingdou:         { hp: 481,  dmg: 60, eatInterval: 0.70, speed: 71 },
    douya:           { hp: 370,  dmg: 60, eatInterval: 0.50, speed: 86 },
    mung_helmet:     { hp: 1250, dmg: 60, eatInterval: 0.70, speed: 48 },
    mung_notes:      { hp: 407,  dmg: 60, eatInterval: 0.70, speed: 52 },
    mung_hopper:     { hp: 444,  dmg: 60, eatInterval: 0.70, speed: 66 },
    mung_cracker:    { hp: 333,  dmg: 90, eatInterval: 0.80, speed: 57 },
    mung_driller:    { hp: 592,  dmg: 60, eatInterval: 0.80, speed: 52 },
    mung_tutor:      { hp: 629,  dmg: 60, eatInterval: 0.70, speed: 48 },
    mung_jock:       { hp: 370,  dmg: 60, eatInterval: 0.70, speed: 95 },
    mung_guard:      { hp: 777,  dmg: 60, eatInterval: 0.70, speed: 48 },
    mung_spitter:    { hp: 444,  dmg: 60, eatInterval: 0.90, speed: 48 },
    mung_radio:      { hp: 555,  dmg: 60, eatInterval: 0.70, speed: 48 },
    mung_mud:        { hp: 629,  dmg: 60, eatInterval: 0.70, speed: 43 },
    mung_vaulter:    { hp: 555,  dmg: 60, eatInterval: 0.70, speed: 71 },
    mung_bicep:      { hp: 1110, dmg: 60, eatInterval: 0.80, speed: 43 },
    mung_twin:       { hp: 555,  dmg: 60, eatInterval: 0.70, speed: 52 },
    mung_chef:       { hp: 962,  dmg: 60, eatInterval: 0.70, speed: 48 },
    mung_dj:         { hp: 481,  dmg: 60, eatInterval: 0.70, speed: 52 },
    mung_iced:       { hp: 555,  dmg: 60, eatInterval: 0.70, speed: 48 },
    mung_podium:     { hp: 1250, dmg: 60, eatInterval: 0.70, speed: 40 },
    mung_fly:        { hp: 300,  dmg: 60, eatInterval: 0.70, speed: 71 },
    protein_mini:    { hp: 140,  dmg: 0,  eatInterval: 1.00, speed: 105 },
    violet_decoy:    { hp: 180,  dmg: 0,  eatInterval: 1.00, speed: 0 },
  };
  Object.keys(NORMAL).forEach(id => set(Z[id], NORMAL[id]));
  // 远程普通绿豆的弹幕伤害也纳入一般档 45～90。
  if (Z.mung_notes && Z.mung_notes.ranged) Z.mung_notes.ranged.dmg = 60;
  if (Z.mung_spitter && Z.mung_spitter.ranged) Z.mung_spitter.ranged.dmg = 60;

  // 精英：HP 1300～2200；移速按 0.3～1.2 格/秒分档，攻击力进入 45～90 一般档。
  const ELITE = {
    mung_shenwei:    { hp: 2000, dmg: 60, eatInterval: 0.90, speed: 52 },
    mung_giant:      { hp: 2200, dmg: 9999, eatInterval: 3.00, speed: 38 }, // 秒杀机制保留 9999
    shengmiao:       { hp: 2200, dmg: 60, eatInterval: 0.90, speed: 52 },
    wutiaodou:       { hp: 2200, dmg: 60, eatInterval: 0.90, speed: 48 },
    mung_lead:       { hp: 1300, dmg: 60, eatInterval: 0.90, speed: 52 },
    mung_math:       { hp: 1300, dmg: 60, eatInterval: 0.90, speed: 52 },
    mung_pigfarmer:  { hp: 1600, dmg: 60, eatInterval: 0.90, speed: 48 },
    mung_cook:       { hp: 1500, dmg: 60, eatInterval: 0.90, speed: 48 },
    mung_coach:      { hp: 1400, dmg: 60, eatInterval: 0.90, speed: 52 },
    mung_armor:      { hp: 2200, dmg: 60, eatInterval: 0.90, speed: 38, shield: 1000 },
    mung_mech:       { hp: 2200, dmg: 60, eatInterval: 0.90, speed: 43, shield: 1000 },
    shenwei_mini:    { hp: 1400, dmg: 60, eatInterval: 0.90, speed: 62 },
    mung_bomber:     { hp: 1300, dmg: 60, eatInterval: 0.90, speed: 52 },
    mung_sniper:     { hp: 1300, dmg: 60, eatInterval: 0.90, speed: 48 },
    mung_painter:    { hp: 1300, dmg: 60, eatInterval: 0.90, speed: 52 },
    mung_repeater:   { hp: 1600, dmg: 60, eatInterval: 0.90, speed: 48 },
    mung_bulldozer:  { hp: 2200, dmg: 60, eatInterval: 0.80, speed: 38 },
    douzong_qiangzhe:{ hp: 2200, dmg: 60, eatInterval: 0.90, speed: 76 },
    xiaohuangche:    { hp: 2200, dmg: 60, eatInterval: 0.90, speed: 71 },
    fenghao_douluo:  { hp: 2200, dmg: 60, eatInterval: 0.90, speed: 48 },
    huangdouyuan:    { hp: 2200, dmg: 60, eatInterval: 0.90, speed: 85 },
    douzhan_shengfo: { hp: 2200, dmg: 60, eatInterval: 0.90, speed: 48 },
    boar_piglet:     { hp: 1400, dmg: 0,  eatInterval: 1.00, speed: 114 },
    crown_guard:     { hp: 1800, dmg: 60, eatInterval: 0.90, speed: 48 },
    rage_cart:       { hp: 1500, dmg: 60, eatInterval: 0.90, speed: 152 },
    wangda_egg:      { hp: 1800, dmg: 0,  eatInterval: 99,  speed: 55 }, // 精英蛋 / 怪 1500～2500
  };
  Object.keys(ELITE).forEach(id => set(Z[id], ELITE[id]));
  if (Z.mung_armor && Z.mung_armor.ranged) Z.mung_armor.ranged.dmg = 60;
  if (Z.mung_mech && Z.mung_mech.ranged) Z.mung_mech.ranged.dmg = 60;

  /* ======================================================================
   * 三、Boss：小 Boss 5000～12000；大 Boss 15000～30000。
   * 原稿对“绿豆博士 10000”和“大 Boss 15000～30000”有冲突；这里按更完整的
   * 大 Boss 区间执行：绿豆博士归为大 Boss，15000 血，三阶段与锁伤机制保留。
   * ====================================================================== */
  const BOSS = {
    jieheniao:    { hp: 12000, dmg: 60, speed: 18, shield: 3000 }, // 小 Boss + 3000 护盾
    mung_doctor:  { hp: 15000, dmg: 60, speed: 14, zclass: 'bigBoss' },
    huangdou:     { hp: 12000, dmg: 60, speed: 14 },
    yangge:       { hp: 11000, dmg: 60, speed: 15 },
    cheche:       { hp: 30000, dmg: 60 },
    shenwei_big:  { hp: 30000, dmg: 60 },
    wangda:       { hp: 30000, dmg: 60 },
    protein_egg:  { hp: 6000,  dmg: 60, speed: 20 },
    violet_egg:   { hp: 5500,  dmg: 60, speed: 28 },
    boar_king:    { hp: 30000, dmg: 60, speed: 10 },
  };
  Object.keys(BOSS).forEach(id => set(Z[id], BOSS[id]));
  if (Z.jieheniao) Z.jieheniao.shield = 3000;

  // 幽灵绿豆重生累计承伤：旧 500 → 最大生命的 150%，并夹到 150～250。
  // 基础 130 血时为 195；高血量倍率下也不会超过 250。
  Z.mung_ghost.desc = '人眼能看到，但水稻「看不见」它：远程水稻不会因它而开火；经过轨迹的远程弹幕会伤害它并穿透；近战水稻（天稻、大稻、稻穗地雷等）可正常攻击它。死亡后原地重生 3 秒，期间可被任意水稻攻击——累计再受 150～250 伤害（按最大生命的 150% 计算）即终止重生并死亡；否则 3 秒后变为普通绿豆（仅 50% 生命）。';
  Z.mung_ghost.tip = '远程水稻打不到它？用范围/近战/天稻/大稻，或者让它重生后再集火（150～250 伤害）。小推车照样能秒它。';

  // 野猪王描述里不再出现隐藏水稻的名字。
  if (Z.boar_king) {
    Z.boar_king.tip = '霸稻 0.00001% 野猪王可对野猪王造成 10% 真实伤害，但若场上烤鸡 >999 会把它直接召唤出来！';
  }

  /* ======================================================================
   * 四、挑战配置同步（覆盖 modes.js / v13_modes.js 中旧的 Boss 血量）
   * ====================================================================== */
  const CH_HP = {
    CH_cheche: 30000,
    CH_shenwei: 30000,
    CH_huangdou: 12000,
    CH_yangge: 11000,
    CH_jieheniao: 12000,
    CH_doctor: 15000,
    CH_boar: 30000,
  };
  (SG.CHALLENGES || []).forEach(c => {
    if (c && c.boss && CH_HP[c.id] != null) c.boss.hp = CH_HP[c.id];
  });

})(window.SG);
