/* =========================================================================
 * 神农大战绿豆 · V1.3.0 挑战模式增补
 * 在 modes.js 之后加载：白蛋 / 紫黑蛋作为挑战中后段的小Boss，新增野猪王挑战
 * ========================================================================= */
(function (SG) {
  'use strict';
  const CH = SG.CHALLENGES || [];
  function find(id) { return CH.find(c => c.id === id); }
  function addWave(id, t, units, name) {
    const c = find(id); if (!c) return;
    c.waves = c.waves || [];
    c.waves.push({ t, name: name || '', big: false, units });
    c.waves.sort((a, b) => a.t - b.t);
  }
  function addEnemy(id, zid) {
    const c = find(id); if (!c) return;
    c.enemies = c.enemies || [];
    if (!c.enemies.includes(zid)) c.enemies.push(zid);
  }

  // 白蛋：挑战模式中段（黄豆 / 秧歌S豆）
  addWave('CH_huangdou', 14, [{ z: 'protein_egg', n: 1, row: 'random' }], '白蛋乱入');
  addEnemy('CH_huangdou', 'protein_egg');
  addWave('CH_yangge', 14, [{ z: 'protein_egg', n: 1, row: 'random' }], '白蛋乱入');
  addEnemy('CH_yangge', 'protein_egg');
  // 紫黑蛋：挑战模式高难（车车菌 / 神威大绿豆），神威关与白蛋成对
  addWave('CH_cheche', 13, [{ z: 'violet_egg', n: 1, row: 'random' }], '紫黑蛋乱入');
  addEnemy('CH_cheche', 'violet_egg');
  addWave('CH_shenwei', 12, [{ z: 'protein_egg', n: 1, row: 'random' }], '双蛋乱入');
  addWave('CH_shenwei', 13, [{ z: 'violet_egg', n: 1, row: 'random' }], '双蛋乱入');
  addEnemy('CH_shenwei', 'protein_egg'); addEnemy('CH_shenwei', 'violet_egg');

  // 新增挑战：野猪王（挑战模式高难关卡）
  CH.push({
    id: 'CH_boar', bossId: 'boar_king', order: 7,
    chapter: '挑战模式 · 大 Boss', title: '野猪王', subtitle: '肌肉金冠 · 万猪奔腾 · 红宝石王冠',
    scene: 'track', weather: 'clear', bgm: 'boss', difficulty: 8,
    hpScale: 1.0, dmgScale: 1.0, speedScale: 1.0,
    tagline: '“绿豆方用 999 只烤鸡贿赂了它。现在它戴着金冠，来吃你的水稻了。”',
    brief: '三阶段：\n① 蓄力重踏：四秒换行 + 三只野猪崽；六秒獠牙顶撞 3×2；每损失 20% 血量召来两辆狂暴小推车。\n② 粉颊狂暴：翻滚肉弹横冲直撞并反弹；吞噬烤鸡祭坛回血长大；场上烤鸡数量影响它的减伤与移速。\n③ 真·野猪王：每秒减伤上限失效；四秒换行并砸王冠碎片；八秒三行獠牙冲击波；十五秒万猪奔腾；优先吞食霸稻。\n金冠三颗红宝石对应 75% / 50% / 25% 血量，可用高贯穿野猪王弹体强行撞碎宝石。',
    enemies: ['boar_king', 'protein_egg', 'violet_egg', 'boar_piglet', 'crown_guard', 'rage_cart', 'mung_grunt'],
    seeds: null, startSun: 450, sunFirst: 3, sunInterval: 7, sunValue: 25,
    mechanic: { id: 'none' },
    waves: [
      { t: 8, name: '小猪崽冲撞', big: false, units: [{ z: 'boar_piglet', n: 1, row: 'random' }] },
      { t: 12, name: '双蛋乱入', big: false, units: [{ z: 'protein_egg', n: 1, row: 'random' }, { z: 'violet_egg', n: 1, row: 'random' }] },
      { t: 17, name: '金冠守卫', big: false, units: [{ z: 'crown_guard', n: 1, row: 'random' }] },
    ],
    boss: { id: 'boar_king', name: '野猪王', hp: 90000, at: 24, phases: 3 },
    reward: { sun: 0, score: 6000 }, rareBoss: false,
    dialog: null, challengeOnly: true,
  });
})(window.SG);
