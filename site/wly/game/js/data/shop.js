/* =========================================================================
 * 神农大战绿豆 · V1.5.0 水稻商店（兑换 / 诱导 / 复苏）数据
 * 说明：V1.5 的可运行默认分配：
 *   - 4 种非金新水稻放在「水稻兑换」
 *   - 7 种金色水稻各自放在「水稻诱导」的独立卡池，另有 2 个非金旧卡池，共 9 池
 *   - 旧版可选水稻中的非金卡默认拥有（共 38 种）
 * 名单 / 价格 / 卡池只要改这一个文件；服务器 api.php 里的兑换池列表需同步。
 * ========================================================================= */
(function (SG) {
  'use strict';
  const PL = SG.PLANTS || {};

  // V1.1 可选水稻中的非金卡默认拥有（两个礼盒不是正常水稻，不进拥有列表）
  const NEW_IDS = ['rice_true', 'rice_reaver', 'rice_overlord', 'rice_icy', 'rice_bomb', 'rice_turret', 'rice_spicy', 'wangda_chicken', 'monster_rice'];
  const GIFT_IDS = ['gift_surprise', 'gift_prank'];
  // V1.4：所有金色品质水稻都进入各自独立的「水稻诱导」卡池；
  // 新账号不再默认拥有任何金卡，金卡也不再放在水稻兑换中。
  const LIST = (SG.PLANT_ORDER || []).filter(id => PL[id] && !NEW_IDS.includes(id) && !GIFT_IDS.includes(id) && PL[id].quality !== 'gold');

  SG.SHOP = {
    newIds: NEW_IDS.slice(),
    giftIds: GIFT_IDS.slice(),
    defaultOwned: LIST.slice(),
    // 水稻兑换（水稻种子 价格；可自行调整）
    exchange: [
      { id: 'rice_true', price: 300 },
      { id: 'rice_reaver', price: 1200 },
      { id: 'rice_icy', price: 800 },
      { id: 'rice_bomb', price: 500 },
    ],
    // 水稻诱导卡池（不同水稻不同卡池）
    pools: [
      { id: 'pool_turret', target: 'rice_turret', name: '烤鸡投掷塔 · 限定诱导', subtitle: '叠满祭坛，烤鸡成雨', color: '#ffb03a' },
      { id: 'pool_spicy', target: 'rice_spicy', name: '热辣烤鸡 · 限定诱导', subtitle: '三行飘香，绿豆自来', color: '#ff6a4a' },
      { id: 'pool_chicken', target: 'wangda_chicken', name: '王打的大烤鸡 · 限定诱导', subtitle: '名字很长，效果很香', color: '#ffd166' },
      { id: 'pool_kaiji', target: 'monster_rice', name: '怪稻基德 · 限定诱导', subtitle: '下一棵水稻，我就变成它', color: '#c9a0ff' },
      { id: 'pool_energy', target: 'rice_energy', name: '电能机枪水稻 · 限定诱导', subtitle: '雷光成网，穿透整行', color: '#ffe169' },
      { id: 'pool_barrage', target: 'rice_barrage', name: '稻穗连弩 · 限定诱导', subtitle: '一息十矢，金色弹幕', color: '#d4af37' },
      { id: 'pool_idol', target: 'rice_idol', name: '稻神像 · 限定诱导', subtitle: '金像庇护，全场回响', color: '#f2c94c' },
      { id: 'pool_overlord', target: 'rice_overlord', name: '霸稻 · 限定诱导', subtitle: '三行黑潮，一株挡尽', color: '#ffb03a' },
      { id: 'pool_daosan', target: 'rice_daosan', name: '稻三 · 限定诱导', subtitle: '近锤远缠中飞镖，一株三形态', color: '#f2c14d' },
    ],
    TASTY_SEED_PRICE: 90,       // 90 水稻种子 → 1 美味烤鸡
    PULL_SEED_COST: 1,          // 每抽额外消耗 1 水稻种子
    PITY: 90,                   // 90 抽大保底
    probabilities: {
      seeds: 20,                // 10 水稻种子
      endless: 10,              // 999 无尽积分
      target: 1.2,
      exchange: 3.3,
      // 其余为突变致死的水稻种子
    },
    exchangeIds() { return this.exchange.map(e => e.id); },
    poolOf(id) { return this.pools.find(p => p.id === id) || null; },
    poolByTarget(id) { return this.pools.find(p => p.target === id) || null; },
    /** 是否属于可正常出战的商店水稻（排除礼盒与隐藏） */
    isShopPlant(id) { return !!(PL[id] && !this.giftIds.includes(id) && !PL[id].hidden && !PL[id].devOnly); },
  };
})(window.SG);
