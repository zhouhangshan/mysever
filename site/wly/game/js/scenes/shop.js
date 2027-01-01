/* =========================================================================
 * 神农大战绿豆 · V1.2.0 水稻商店场景
 * 三个页签：水稻兑换 / 水稻诱导（抽卡动画）/ 水稻复苏
 * 数据与规则：data/shop.js、core/account_ext.js、api.php
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, e = SG.esc;

  SG.Scenes = SG.Scenes || {};

  function rewardLabel(r) {
    const P = SG.PLANTS;
    if (!r) return '';
    if (r.kind === 'target') { const d = P[r.id] || {}; return (d.short || d.name || r.id) + '（目标水稻）'; }
    if (r.kind === 'exchange') { const d = P[r.id] || {}; return (d.short || d.name || r.id) + '（兑换池水稻）'; }
    if (r.kind === 'endless') return '999 无尽积分（已累加到无尽最高分）';
    if (r.kind === 'seeds') return '10 颗水稻种子';
    if (r.kind === 'mutant') return '突变致死的水稻种子 ×1';
    return r.label || '';
  }
  function rewardKindClass(r) {
    if (!r) return '';
    if (r.kind === 'target') return 'gold';
    if (r.kind === 'exchange') return 'purple';
    if (r.kind === 'endless') return 'blue';
    if (r.kind === 'seeds') return 'green';
    return 'gray';
  }

  const Shop = {
    name: 'shop',
    time: 0,
    dom: null,
    tab: 'exchange',
    poolId: null,
    gachaBusy: false,

    enter(opts) {
      this.time = 0;
      opts = opts || {};
      this.tab = opts.tab || this.tab || 'exchange';
      if (!this.poolId || !SG.SHOP.poolOf(this.poolId)) this.poolId = SG.SHOP.pools[0].id;
      if (opts.pool && SG.SHOP.poolOf(opts.pool)) this.poolId = opts.pool;
      this.build();
      SG.App.showScreen('shop');
      SG.Audio.music('home');
    },
    exit() {
      this.gachaBusy = false;
      if (this.dom) this.dom.classList.remove('active');
    },
    update(dt) { this.time += dt; },
    render(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#22180f'); g.addColorStop(.55, '#19120c'); g.addColorStop(1, '#100c08');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      // 星空 / 稻穗光点
      for (let i = 0; i < 40; i++) {
        const x = (i * 173 + this.time * (6 + (i % 5) * 3)) % SG.W;
        const y = 90 + ((i * 97) % 560);
        ctx.save();
        ctx.globalAlpha = .06 + .05 * Math.sin(this.time * 1.3 + i);
        ctx.fillStyle = i % 4 === 0 ? '#ffd166' : '#c9ff9a';
        ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3), 0, 7); ctx.fill();
        ctx.restore();
      }
    },

    build() {
      const dom = document.getElementById('scene-shop');
      this.dom = dom;
      dom.innerHTML = `
        <div class="shop-wrap">
          <header class="screen-head shop-head">
            <button class="back-btn" id="shopBack">‹ 返回首页</button>
            <div class="head-titles">
              <h1>水稻商店</h1>
              <p>水稻兑换 · 水稻诱导 · 水稻复苏 —— 用种子与美味烤鸡，让神农的稻田再扩一圈。</p>
            </div>
            <div class="shop-wallet" id="shopWallet"></div>
          </header>
          <div class="shop-tabs" id="shopTabs">
            <button class="shop-tab on" data-tab="exchange">水稻兑换</button>
            <button class="shop-tab" data-tab="gacha">水稻诱导</button>
            <button class="shop-tab" data-tab="recover">水稻复苏</button>
          </div>
          <div class="shop-body" id="shopBody"></div>
        </div>
        <div class="gacha-overlay" id="gachaOverlay"></div>`;
      dom.classList.add('active');
      dom.querySelector('#shopBack').addEventListener('click', () => SG.App.go('home'));
      dom.querySelectorAll('#shopTabs .shop-tab').forEach(b => b.addEventListener('click', () => {
        if (this.gachaBusy) return;
        this.tab = b.dataset.tab; SG.Audio.sfx('click'); this.refresh();
      }));
      this.refresh();
    },

    refresh() {
      const dom = this.dom; if (!dom) return;
      dom.querySelectorAll('#shopTabs .shop-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === this.tab));
      const acct = SG.Store.getAccountInfo();
      const wallet = dom.querySelector('#shopWallet');
      wallet.innerHTML = acct ? `<div><span>水稻种子</span><b>${acct.seeds || 0}</b></div>
        <div><span>美味烤鸡</span><b>${acct.tasty || 0}</b></div>
        <div><span>突变种子</span><b>${acct.mutants || 0}</b></div>`
        : `<button class="ui-btn primary" id="shopLogin">登录账号后使用商店</button>`;
      const login = dom.querySelector('#shopLogin');
      if (login) login.addEventListener('click', () => SG.UI.loginPrompt(() => this.refresh()));
      const body = dom.querySelector('#shopBody');
      if (this.tab === 'exchange') this.renderExchange(body, acct);
      else if (this.tab === 'gacha') this.renderGacha(body, acct);
      else this.renderRecover(body, acct);
      // 统一绘制水稻立绘
      body.querySelectorAll('canvas[data-art]').forEach(cv => this.paintPlant(cv, cv.dataset.art));
    },

    paintPlant(cv, id) {
      try {
        const ctx = cv.getContext('2d');
        const w = cv.width, h = cv.height;
        ctx.clearRect(0, 0, w, h);
        const g = ctx.createRadialGradient(w / 2, h * .45, 4, w / 2, h * .55, w * .8);
        g.addColorStop(0, '#f4ffe2'); g.addColorStop(1, '#8fc45a');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.save(); ctx.translate(w / 2, h * .9);
        const s = Math.min(w, h) / 135;
        ctx.scale(s, s);
        SG.Art.drawPlant(ctx, id, 0, 4, this.time, {});
        ctx.restore();
      } catch (err) { }
    },

    /* ------------------------------ 水稻兑换 ------------------------------ */
    renderExchange(body, acct) {
      const owned = acct ? acct.owned || [] : SG.Store.getOwnedIds();
      const rows = SG.SHOP.exchange.map(item => {
        const p = SG.PLANTS[item.id] || {};
        const has = owned.includes(item.id);
        return `<div class="shop-card ${has ? 'owned' : ''}">
          <div class="shop-card-art"><canvas width="160" height="120" data-art="${item.id}"></canvas></div>
          <div class="shop-card-info">
            <div class="shop-card-name">${e(p.short || p.name || item.id)} ${has ? '<em class="owned-tag">已拥有</em>' : ''}</div>
            <div class="shop-card-desc">${e(p.desc || '')}</div>
            <div class="shop-card-price">🌾 ${item.price} 水稻种子</div>
          </div>
          <button class="ui-btn ${has ? 'ghost' : 'primary'} shop-buy" data-buy="${item.id}" ${has ? 'disabled' : ''}>${has ? '已拥有' : '兑换'}</button>
        </div>`;
      }).join('');
      body.innerHTML = `<div class="shop-note">部分新水稻需要在这里兑换后，才能在无尽、剧情、挑战与对掏中出战。旧版可选水稻已默认拥有。${acct ? '' : ' <b>请先登录账号。</b>'}</div>
        <div class="shop-grid shop-exchange">${rows}</div>`;
      body.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', async () => {
        if (!SG.Store.account) { SG.UI.toast('请先登录账号', '#ffd166'); return; }
        const id = b.dataset.buy;
        b.disabled = true;
        const r = await SG.Store.exchangePlant(id);
        b.disabled = false;
        if (r && r.ok) { SG.UI.toast(r.msg || '兑换成功', '#8ed44f', 1.6); SG.Audio.sfx('magic'); this.refresh(); }
        else { SG.UI.toast((r && (r.msg || r.error)) || '兑换失败', '#ff9b9b', 1.8); SG.Audio.sfx('error'); }
      }));
    },

    /* ------------------------------ 水稻诱导 ------------------------------ */
    renderGacha(body, acct) {
      const pools = SG.SHOP.pools;
      const pool = SG.SHOP.poolOf(this.poolId) || pools[0];
      this.poolId = pool.id;
      const target = SG.PLANTS[pool.target] || {};
      const owned = acct ? acct.owned || [] : [];
      const haveTarget = owned.includes(pool.target);
      const pulls = (acct && acct.gacha && acct.gacha[pool.id] && acct.gacha[pool.id].pulls) || 0;
      const pityLeft = Math.max(0, SG.SHOP.PITY - pulls);
      const allExchange = SG.SHOP.exchangeIds().every(id => owned.includes(id));
      const prob = SG.SHOP.probabilities;
      const endlessP = prob.endless + (haveTarget ? prob.target : 0) + (allExchange ? prob.exchange : 0);
      const mutantP = Math.max(0, 100 - prob.seeds - endlessP - (haveTarget ? 0 : prob.target) - (allExchange ? 0 : prob.exchange));
      body.innerHTML = `
        <div class="gacha-page">
          <aside class="gacha-pools">
            <div class="gacha-pools-title">选择诱导卡池</div>
            ${pools.map(pl => {
              const t = SG.PLANTS[pl.target] || {};
              const own = owned.includes(pl.target);
              return `<button class="gacha-pool ${pl.id === pool.id ? 'on' : ''}" data-pool="${pl.id}" style="--pc:${pl.color}">
                <span class="gp-name">${e(t.short || t.name || pl.name)}</span>
                <span class="gp-sub">${own ? '已拥有' : '目标水稻'}</span>
              </button>`;
            }).join('')}
          </aside>
          <section class="gacha-feature" style="--pc:${pool.color}">
            <div class="gacha-feature-bg"></div>
            <div class="gacha-feature-left">
              <div class="gacha-feature-tag">RICE INDUCTION · 水稻诱导</div>
              <div class="gacha-feature-name">${e(target.short || target.name || pool.name)}</div>
              <div class="gacha-feature-sub">${e(pool.subtitle || '')}</div>
              <div class="gacha-feature-desc">${e(target.desc || '')}</div>
              <div class="gacha-pity">${haveTarget ? '已获得目标水稻 · 目标概率已并入无尽积分' : '大保底：最多 ' + SG.SHOP.PITY + ' 抽必得目标（还差 ' + pityLeft + ' 抽）'}</div>
            </div>
            <div class="gacha-feature-art">
              <span class="gacha-chicken c1"><img class="chicken-ico" src="assets/img/roast_chicken.png" alt=""></span><span class="gacha-chicken c2"><img class="chicken-ico" src="assets/img/roast_chicken.png" alt=""></span><span class="gacha-chicken c3"><img class="chicken-ico" src="assets/img/roast_chicken.png" alt=""></span>
              <canvas width="300" height="300" data-art="${pool.target}"></canvas>
            </div>
          </section>
          <div class="gacha-info-row">
            <div class="gacha-probs">
              <b>单抽概率</b>
              <span>10 水稻种子：20%</span>
              <span>999 无尽积分：${endlessP.toFixed(1)}%</span>
              <span>目标水稻：${haveTarget ? '0%' : prob.target + '%'}</span>
              <span>兑换池随机未拥有：${allExchange ? '0%' : prob.exchange + '%'}</span>
              <span>突变种子：${mutantP.toFixed(1)}%</span>
            </div>
            <div class="gacha-cost-note">每次诱导消耗 <b>1 个美味烤鸡 + 1 颗水稻种子</b>。没有美味烤鸡时，点击诱导会提示用 90 颗水稻种子兑换 1 个。</div>
            <div class="gacha-actions">
              <button class="ui-btn primary big" id="gacha1" ${acct ? '' : 'disabled'}>诱导 1 次</button>
              <button class="ui-btn gold big" id="gacha10" ${acct ? '' : 'disabled'}>诱导 10 次</button>
            </div>
          </div>
        </div>`;
      body.querySelectorAll('.gacha-pool').forEach(b => b.addEventListener('click', () => { this.poolId = b.dataset.pool; SG.Audio.sfx('click'); this.refresh(); }));
      const b1 = body.querySelector('#gacha1'), b10 = body.querySelector('#gacha10');
      if (b1) b1.addEventListener('click', () => this.doGacha(1));
      if (b10) b10.addEventListener('click', () => this.doGacha(10));
    },

    async doGacha(times) {
      if (this.gachaBusy) return;
      if (!SG.Store.account) { SG.UI.toast('请先登录账号', '#ffd166'); SG.UI.loginPrompt(() => this.refresh()); return; }
      const acc = SG.Store.getAccountInfo();
      const needTasty = Math.max(0, times - (acc.tasty || 0));
      if (needTasty > 0) {
        const cost = needTasty * SG.SHOP.TASTY_SEED_PRICE;
        if ((acc.seeds || 0) < cost + times) {
          SG.UI.toast('水稻种子不足：还需 ' + (cost + times - (acc.seeds || 0)) + ' 颗', '#ff9b9b', 2);
          SG.Audio.sfx('error'); return;
        }
        SG.UI.modal({
          title: '兑换美味烤鸡', subtitle: '没有足够的美味烤鸡，是否用 90 颗水稻种子兑换 1 个？',
          html: `<div class="seed-rules"><div>· 本次诱导缺少 <b>${needTasty}</b> 个美味烤鸡</div>
            <div>· 用 <b>${cost}</b> 颗水稻种子兑换 ${needTasty} 个美味烤鸡</div>
            <div>· 每次诱导另需 1 颗水稻种子</div>
            <div>· 当前水稻种子：<b>${acc.seeds || 0}</b></div></div>`,
          buttons: [
            { label: '兑换并诱导', cls: 'primary', close: false, onClick: async () => {
              const r = await SG.Store.buyTasty(needTasty);
              if (r && r.ok) { SG.UI.closeAll(); SG.Audio.sfx('coin'); this.performPull(times); }
              else { SG.UI.toast((r && (r.msg || r.error)) || '兑换失败', '#ff9b9b', 1.8); SG.Audio.sfx('error'); }
            } },
            { label: '取消', cls: 'ghost' },
          ], width: '440px',
        });
        return;
      }
      this.performPull(times);
    },

    async performPull(times) {
      const acc = SG.Store.getAccountInfo();
      if (!acc) return;
      if ((acc.seeds || 0) < times) { SG.UI.toast('水稻种子不足（每次诱导需要 1 颗）', '#ff9b9b', 1.8); return; }
      this.gachaBusy = true;
      const r = await SG.Store.gacha(this.poolId, times);
      if (!r || !r.ok) {
        this.gachaBusy = false;
        SG.UI.toast((r && (r.msg || r.error)) || '诱导失败', '#ff9b9b', 1.8); SG.Audio.sfx('error');
        this.refresh(); return;
      }
      SG.Audio.sfx('magic');
      this.playGacha(SG.SHOP.poolOf(this.poolId), r.rewards || [], times);
    },

    /* ------------------------------ 抽卡动画 ------------------------------ */
    playGacha(pool, rewards, times) {
      const overlay = this.dom.querySelector('#gachaOverlay');
      const gold = rewards.some(r => r.kind === 'target');
      const best = rewards.find(r => r.kind === 'target') || rewards.find(r => r.kind === 'exchange') || rewards.find(r => r.kind === 'endless') || rewards.find(r => r.kind === 'seeds') || rewards[0];
      const showId = (best && (best.kind === 'target' || best.kind === 'exchange')) ? best.id : pool.target;
      let done = false;
      this.gachaBusy = true;
      overlay.innerHTML = `
        <div class="gacha-stage ${gold ? 'gold' : ''}" id="gachaStage">
          <button class="gacha-skip" id="gachaSkip">跳过 ›</button>
          <div class="gacha-stage-title">${e(pool.name)}</div>
          <div class="gacha-orbit">
            <span class="orb o1"><img class="chicken-ico" src="assets/img/roast_chicken.png" alt=""></span><span class="orb o2"><img class="chicken-ico" src="assets/img/roast_chicken.png" alt=""></span><span class="orb o3"><img class="chicken-ico" src="assets/img/roast_chicken.png" alt=""></span>
            <span class="orb o4"><img class="chicken-ico" src="assets/img/roast_chicken.png" alt=""></span><span class="orb o5"><img class="chicken-ico" src="assets/img/roast_chicken.png" alt=""></span><span class="orb o6"><img class="chicken-ico" src="assets/img/roast_chicken.png" alt=""></span>
          </div>
          <div class="gacha-tea" id="gachaTea" title="点击冰红茶"><span class="tea-cap"></span><span class="tea-body">冰红茶</span><em>点击</em></div>
          <div class="gacha-seed" id="gachaSeed"><span class="seed-core"></span><span class="seed-glow"></span></div>
          <div class="gacha-drops" id="gachaDrops"><i></i><i></i><i></i></div>
          <canvas class="gacha-sprout" id="gachaSprout" width="300" height="300"></canvas>
          <div class="gacha-result" id="gachaResult"></div>
        </div>`;
      overlay.classList.add('active');
      const stage = overlay.querySelector('#gachaStage');
      const tea = overlay.querySelector('#gachaTea');
      const sprout = overlay.querySelector('#gachaSprout');
      const resultEl = overlay.querySelector('#gachaResult');
      const skip = overlay.querySelector('#gachaSkip');
      const timers = [];
      const paintSprout = () => {
        try {
          const ctx = sprout.getContext('2d');
          const w = sprout.width, h = sprout.height;
          ctx.clearRect(0, 0, w, h);
          ctx.save(); ctx.translate(w / 2, h * .88);
          const s = Math.min(w, h) / 135 * 1.15;
          ctx.scale(s, s);
          SG.Art.drawPlant(ctx, showId, 0, 4, this.time, {});
          ctx.restore();
        } catch (err) { }
      };
      const showResults = () => {
        if (done) return; done = true;
        timers.forEach(t => clearTimeout(t));
        stage.classList.add('show-result');
        const list = rewards.map(r => `<div class="gacha-reward ${rewardKindClass(r)}"><span class="gr-kind">${r.kind === 'target' ? '目标' : r.kind === 'exchange' ? '兑换' : r.kind === 'endless' ? '积分' : r.kind === 'seeds' ? '种子' : '突变'}</span><b>${e(rewardLabel(r))}</b></div>`).join('');
        resultEl.innerHTML = `<div class="gacha-result-head">${gold ? '✦ 金色光辉 · 目标水稻！ ✦' : '诱导结果 · ' + times + ' 抽'}</div>
          <div class="gacha-result-list">${list}</div>
          <button class="ui-btn primary big" id="gachaConfirm">收下</button>`;
        resultEl.querySelector('#gachaConfirm').addEventListener('click', () => this.closeGacha());
      };
      skip.addEventListener('click', showResults);
      const startTea = () => {
        if (stage.classList.contains('dripping') || stage.classList.contains('show-result')) return;
        SG.Audio.sfx('tea');
        stage.classList.add('dripping');
        timers.push(setTimeout(() => { stage.classList.add('glowing'); SG.Audio.sfx('magic'); }, 850));
        timers.push(setTimeout(() => { paintSprout(); stage.classList.add('sprouting'); }, 1500));
        timers.push(setTimeout(() => { showResults(); }, 2900));
      };
      tea.addEventListener('click', startTea);
      // 自动引导：3 秒后冰红茶轻轻晃动（点击后开始滴落）
      timers.push(setTimeout(() => { tea.classList.add('hint'); }, 500));
      this._gachaTimers = timers;
    },

    closeGacha() {
      const overlay = this.dom && this.dom.querySelector('#gachaOverlay');
      if (overlay) overlay.classList.remove('active');
      this.gachaBusy = false;
      this.refresh();
    },

    /* ------------------------------ 水稻复苏 ------------------------------ */
    renderRecover(body, acct) {
      const mutants = acct ? (acct.mutants || 0) : 0;
      const owned = acct ? acct.owned || [] : [];
      const poolOptions = SG.SHOP.pools.map(p => {
        const t = SG.PLANTS[p.target] || {};
        const own = owned.includes(p.target);
        return `<option value="${p.target}" ${own ? 'disabled' : ''}>${e(t.short || t.name || p.target)}${own ? '（已拥有）' : ''}</option>`;
      }).join('');
      body.innerHTML = `<div class="shop-note">“突变致死的水稻种子”来自水稻诱导。收集它们，让死去的种子重新复苏。</div>
        <div class="shop-recover">
          <div class="recover-card">
            <div class="recover-icon">🧬</div>
            <div class="recover-title">复苏美味烤鸡</div>
            <div class="recover-desc">3 个“突变致死的水稻种子” → 1 个美味烤鸡</div>
            <button class="ui-btn primary" id="recTasty" ${!acct || mutants < 3 ? 'disabled' : ''}>用 3 个突变种子复苏</button>
          </div>
          <div class="recover-card">
            <div class="recover-icon">🌾</div>
            <div class="recover-title">复活水稻</div>
            <div class="recover-desc">40 个“突变致死的水稻种子” → 任意一个“水稻诱导”可抽取的水稻</div>
            <select id="recPlant" class="ui-select" ${!acct ? 'disabled' : ''}>${poolOptions}</select>
            <button class="ui-btn gold" id="recRice" ${!acct || mutants < 40 ? 'disabled' : ''}>用 40 个突变种子复苏</button>
          </div>
        </div>
        <div class="shop-note">当前突变种子：<b>${mutants}</b> ${acct ? '' : '· 请先登录账号'}</div>`;
      const bt = body.querySelector('#recTasty'), br = body.querySelector('#recRice');
      if (bt) bt.addEventListener('click', async () => {
        const r = await SG.Store.recover('tasty');
        if (r && r.ok) { SG.UI.toast(r.msg || '复苏成功', '#8ed44f', 1.5); SG.Audio.sfx('magic'); this.refresh(); }
        else { SG.UI.toast((r && (r.msg || r.error)) || '复苏失败', '#ff9b9b', 1.6); SG.Audio.sfx('error'); }
      });
      if (br) br.addEventListener('click', async () => {
        const sel = body.querySelector('#recPlant');
        if (!sel || !sel.value) return;
        const r = await SG.Store.recover('rice', sel.value);
        if (r && r.ok) { SG.UI.toast(r.msg || '复苏成功', '#8ed44f', 1.6); SG.Audio.sfx('magic'); this.refresh(); }
        else { SG.UI.toast((r && (r.msg || r.error)) || '复苏失败', '#ff9b9b', 1.8); SG.Audio.sfx('error'); }
      });
    },
  };

  SG.Scenes.shop = Shop;
})(window.SG);
