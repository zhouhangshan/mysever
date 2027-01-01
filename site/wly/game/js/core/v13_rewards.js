/* =========================================================================
 * 神农大战绿豆 · V1.3.0 Boss 击败奖励（水稻种子 / 突变种子）
 * 在 account_ext.js 之后加载；全服模式调用 api.php?action=boss_reward
 * ========================================================================= */
(function (SG) {
  'use strict';
  const S = SG.Store;

  S.bossRewardLocal = function (kind) {
    const a = this.getAccountInfo();
    if (!a) return { ok: false, msg: '请先登录账号' };
    let seeds = 0, mutants = 0;
    if (kind === 'protein_egg') seeds = 10;
    else if (kind === 'violet_egg') { seeds = 15; if (Math.random() < 0.35) mutants = 1; }
    else if (kind === 'boar_king') { seeds = 50; mutants = 1; }
    else if (kind === 'twin_eggs') seeds = 50;
    else return { ok: false, msg: '未知的 Boss 奖励' };
    a.seeds = (a.seeds || 0) + seeds;
    a.mutants = (a.mutants || 0) + mutants;
    this.saveAccounts();
    return { ok: true, seeds, mutants, account: a };
  };

  S.grantBossReward = function (kind) {
    if (this.remote && this.account) return this._shopRemote('boss_reward', { boss: kind });
    if (!this.account) return Promise.resolve({ ok: false, guest: true, msg: '请先登录账号' });
    return Promise.resolve(this.bossRewardLocal(kind));
  };
})(window.SG);
