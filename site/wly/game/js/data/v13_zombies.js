/* =========================================================================
 * 神农大战绿豆 · V1.3.0 新绿豆数据
 * 白蛋小Boss / 紫黑蛋小Boss / 野猪王大Boss + 野猪崽、金冠守卫、小蛋白蛋、狂暴小推车
 * 在 dlc_zombies.js 之后加载
 * ========================================================================= */
(function (SG) {
  'use strict';
  const Z = SG.ZOMBIES;

  Z.protein_egg = {
    id: 'protein_egg', name: '纯白蛋·健肌蛋白', short: '白蛋', en: 'Protein Egg', zclass: 'miniBoss',
    hp: 4000, speed: 20, dmg: 46, eatInterval: 1.0, scale: 1.4, score: 1200,
    special: 'protein_egg', boss: true,
    tags: ['小Boss', '肉盾', '蛋白护盾', '自爆'],
    desc: '奶白色蛋身、粉晕腮红、挑眉咧嘴大笑的憨壮小Boss。每 12 秒生成相当于最大生命 15% 的蛋白护盾；护盾存在时免疫眩晕、击退与策反。每次受击怒气 +3%，满 100% 进入 6 秒硬汉模式（移速 +50%、顶退前方水稻 1 格）；半血分裂出 2 只小蛋白蛋。',
    lore: '原本是绿豆博士培育的普通白煮蛋。天天看野猪王健身之后，它坚信“只要够自信，蛋白也能撞碎水稻”……然后它真的开始练了。',
    tip: '在前方 1 格出现水稻时蓄力 3 秒自爆（3×3 大量伤害 + 10 秒冰红茶封印）；蓄力期间护盾被打碎则爆炸范围缩为 1×1。稻灌行者 / 天稻 可打断其蓄力并眩晕 5 秒。',
  };
  Z.violet_egg = {
    id: 'violet_egg', name: '暗夜礼帽蛋·紫茄伯爵', short: '紫黑蛋', en: 'Violet Count', zclass: 'miniBoss',
    hp: 3200, speed: 30, dmg: 42, eatInterval: 1.0, scale: 1.35, score: 1300, air: true,
    special: 'violet_egg', boss: true,
    tags: ['小Boss', '低空', '礼帽魔术', '偷烤鸡', '诅咒'],
    desc: '蓝紫渐变蛋身、高礼帽与蝙蝠披风的诡计魔术师。默认低空悬浮（需对空水稻才能攻击，被控制命中后会落地）。每次受击 20% 概率钻入礼帽消失 0.5 秒并瞬移到上下相邻行，留下假蛋诱饵；披风可抵挡 3 次控制效果。',
    lore: '绿豆方派来的魔术师蛋。两颗大白门牙专门用来偷啃烤鸡祭坛和咬断冰红茶吸管。',
    tip: '每 10 秒暗影突袭：消失 1.5 秒后向随机三路释放暗影剑气并减速；每 12 秒向随机 3 棵水稻倾倒紫茶 8 秒（攻速 -25%、禁冰红茶、禁回血）。残血时会与普通怪换位并获得 2 次护盾。',
  };
  Z.boar_king = {
    id: 'boar_king', name: '野猪王', short: '野猪王', en: 'Boar King (Muscle Crown)', zclass: 'bigBoss',
    hp: 90000, speed: 9, dmg: 55, eatInterval: 1.0, scale: 2.0, score: 30000,
    special: 'boss_boar', boss: true, challengeOnly: true,
    tags: ['大 Boss', '肌肉金冠', '万猪奔腾', '3 阶段'],
    desc: '头戴红宝石黄金王冠、浑身肌肉与粉腮红的野猪王。每秒受伤不超过最大生命 4%（高三阶段失效）；王冠 3 颗红宝石对应 75% / 50% / 25% 血量，每碎一颗永久 +10% 减伤、+15% 攻速并震退全场水稻 1 格。',
    lore: '据说绿豆方用 999 只香喷喷的烤鸡贿赂了原本守护底线的野猪王。它戴上金冠、练出一身肌肉后彻底倒戈——连小推车都成了它的部下。',
    tip: '无限贯穿野猪王可无视减伤与金冠；霸稻 0.00001% 野猪王可对野猪王造成 10% 真实伤害，但若场上烤鸡 >999 只会把它直接召唤出来！',
  };

  Z.boar_piglet = {
    id: 'boar_piglet', name: '狂野猪崽', short: '野猪崽', en: 'Wild Piglet', zclass: 'elite',
    hp: 650, speed: 62, dmg: 0, eatInterval: 1.0, scale: 0.95, score: 300,
    special: 'boarPiglet',
    tags: ['精英', '自爆', '高速'],
    desc: '移速高、血量中等、没有普通攻击。靠近前方 1 格的水稻时停下蓄力 2.5 秒，随后自爆造成范围大量伤害，并震碎周围 3×3 水稻的冰红茶（10 秒内无法使用）。',
    lore: '野猪王的近卫队，还没长牙就已经会冲了。',
    tip: '趁它蓄力时集火击杀；注意别让 3×3 里的关键水稻被炸。',
  };
  Z.crown_guard = {
    id: 'crown_guard', name: '黄金王冠守卫', short: '金冠守卫', en: 'Crown Guard', zclass: 'elite',
    hp: 1800, speed: 17, dmg: 28, eatInterval: 1.0, scale: 1.3, score: 420,
    special: 'crownGuard', hitShield: 4,
    tags: ['精英', '次数护盾', '嘲讽'],
    desc: '头戴迷你王冠的肌肉小猪。拥有 4 次受击护盾；会定期嘲讽附近三行水稻，强制它们把火力倾泻到自己身上，为野猪王分担伤害。',
    lore: '它相信只要自己挡得够久，野猪王就会分它一个烤鸡腿。',
    tip: '用高频率攻击先打掉 4 次护盾；嘲讽时注意它身上的减伤。',
  };
  Z.protein_mini = {
    id: 'protein_mini', name: '小蛋白蛋', short: '小蛋白', en: 'Mini Protein', zclass: 'normal',
    hp: 140, speed: 72, dmg: 0, eatInterval: 1.0, scale: 0.6, score: 80,
    special: 'proteinMini',
    tags: ['普通', '高速', '自爆'],
    desc: '白蛋半血分裂出的小蛋白蛋，移速极快、血量较低，接触水稻后自爆造成少量伤害。',
    lore: '还没有练出肌肉，但已经学会了勇敢。',
    tip: '让稻穗地雷或范围水稻清理它们。',
  };
  Z.rage_cart = {
    id: 'rage_cart', name: '狂暴小推车', short: '狂暴推车', en: 'Raging Cart', zclass: 'elite',
    hp: 900, speed: 120, dmg: 60, eatInterval: 0.9, scale: 1.3, score: 450,
    special: 'rageCart',
    tags: ['精英', '冲锋', '碾压'],
    desc: '被野猪王驯服的狂暴小推车，从右侧高速冲锋，沿途碾压所有水稻。',
    lore: '原本是神农的小推车，现在上面坐着猪。',
    tip: '它不会吃植物，只会一路撞过去；用高伤害尽早击毁。',
  };

  Z.violet_decoy = {
    id: 'violet_decoy', name: '假蛋诱饵', short: '假蛋', en: 'Decoy Egg', zclass: 'normal',
    hp: 180, speed: 0, dmg: 0, eatInterval: 1.0, scale: 1.05, score: 40,
    special: 'violetDecoy',
    tags: ['诱饵', '假蛋'],
    desc: '紫黑蛋钻入礼帽时留在原地的假蛋诱饵。被击破会释放一小片紫雾，伤害并污染附近的水稻。',
    lore: '它甚至不是蛋，只是帽子里掉出来的一团颜色。',
    tip: '打它会吃一层紫茶污染，注意先清掉。',
  };

  ['protein_egg', 'violet_egg', 'boar_king', 'boar_piglet', 'crown_guard', 'protein_mini', 'rage_cart', 'violet_decoy'].forEach(id => {
    if (SG.ZOMBIE_ORDER.indexOf(id) < 0) SG.ZOMBIE_ORDER.push(id);
  });
})(window.SG);
