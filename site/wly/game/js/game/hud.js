/* =========================================================================
 * 神农大战绿豆 · 战斗 HUD v2.0
 * 卡槽分页、品质边框、百草枯、冰红茶 5 格/冷却/改价、Boss 列表、对掏 HUD
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, G = SG.GRID;
  const INK = '#2c2118';
  const PAGE_SIZE = 12;

  const HUD = {
    layout(game) {
      const hs = [];
      const total = game.cards.length;
      const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      game.cardPage = U.clamp(game.cardPage || 0, 0, pages - 1);
      const showArrows = pages > 1;
      const arrowW = showArrows ? 18 : 0;
      const cx0 = 214 + (showArrows ? arrowW + 4 : 0);
      const areaW = 1074 - cx0;
      const gap = 5, ch = 88, y0 = 8;
      const cw = Math.max(42, Math.min(62, Math.floor((areaW - (PAGE_SIZE - 1) * gap) / PAGE_SIZE)));
      const start = game.cardPage * PAGE_SIZE;
      const visible = game.cards.slice(start, start + PAGE_SIZE);
      visible.forEach((c, i) => {
        const x = cx0 + i * (cw + gap);
        c.rect = { x, y: y0, w: cw, h: ch };
        hs.push({ type: 'card', index: start + i, x, y: y0, w: cw, h: ch });
      });
      game.pageInfo = { page: game.cardPage, pages, visible, start, cardW: cw, x0: cx0 };
      if (showArrows) {
        hs.push({ type: 'cardPrev', x: 214, y: 30, w: 18, h: 40 });
        hs.push({ type: 'cardNext', x: 1074 - 18, y: 30, w: 18, h: 40 });
      }
      // 右上按钮
      const btns = [
        { type: 'code', label: '兑换码', x: 1088, w: 58 },
        { type: 'pause', label: '暂停', x: 1150, w: 50 },
        { type: 'speed', label: '×1', x: 1204, w: 50 },
      ];
      btns.forEach(b => { b.y = 10; b.h = 34; b.label = b.type === 'speed' ? ('×' + game.speed) : b.label; hs.push(b); });
      game.btnRects = btns;

      // 底部：冰红茶 5 格 + 购买 + 百草枯
      const ty = 662;
      game.teaRects = [];
      for (let i = 0; i < 5; i++) {
        const r = { x: 820 + i * 38, y: ty, w: 34, h: 42 };
        game.teaRects.push(r);
        if (i < game.tea) hs.push({ type: 'tea', x: r.x, y: r.y, w: r.w, h: r.h });
      }
      game.buyRect = { x: 1016, y: ty, w: 62, h: 42 };
      hs.push({ type: 'buyTea', x: 1016, y: ty, w: 62, h: 42 });
      game.shovelRect = { x: 1086, y: ty, w: 46, h: 42 };
      hs.push({ type: 'shovel', x: 1086, y: ty, w: 46, h: 42 });
      game.mechRect = { x: 18, y: 690, w: 300, h: 22 };
      if (game.mech) hs.push({ type: 'mechanic', x: 18, y: 686, w: 310, h: 26 });
      game.hotspots = hs;
    },

    render(game, ctx) {
      this.layout(game);
      const t = game.realT, pal = SG.PAL;

      /* ---------- 顶栏 ---------- */
      const barG = ctx.createLinearGradient(0, 0, 0, 104);
      barG.addColorStop(0, 'rgba(38,26,16,.95)');
      barG.addColorStop(1, 'rgba(38,26,16,.88)');
      ctx.fillStyle = barG;
      ctx.fillRect(0, 0, SG.W, 104);
      ctx.strokeStyle = 'rgba(217,162,39,.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 103); ctx.lineTo(SG.W, 103); ctx.stroke();

      this.drawSunCounter(game, ctx, t);

      const pi = game.pageInfo;
      for (const c of pi.visible) this.drawCard(game, ctx, c, t);
      if (pi.pages > 1) {
        const pressL = game.pointer && this.inRect(game.pointer, { x: 214, y: 30, w: 18, h: 40 });
        const pressR = game.pointer && this.inRect(game.pointer, { x: 1074 - 18, y: 30, w: 18, h: 40 });
        D.rr(ctx, 214, 30, 18, 40, 6); ctx.fillStyle = pressL ? 'rgba(255,214,120,.25)' : 'rgba(255,255,255,.08)'; ctx.fill();
        ctx.strokeStyle = 'rgba(217,162,39,.5)'; ctx.lineWidth = 1.2; ctx.stroke();
        D.text(ctx, '‹', 223, 50, { size: 18, align: 'center', color: '#ffe08a' });
        D.rr(ctx, 1074 - 18, 30, 18, 40, 6); ctx.fillStyle = pressR ? 'rgba(255,214,120,.25)' : 'rgba(255,255,255,.08)'; ctx.fill(); ctx.stroke();
        D.text(ctx, '›', 1074 - 9, 50, { size: 18, align: 'center', color: '#ffe08a' });
        D.text(ctx, (game.cardPage + 1) + '/' + pi.pages, 214 - 4, 92, { size: 10, align: 'center', color: 'rgba(255,244,214,.6)' });
      }

      for (const b of game.btnRects) {
        const hover = game.pointer && this.inRect(game.pointer, b);
        D.rr(ctx, b.x, b.y, b.w, b.h, 8);
        ctx.fillStyle = hover ? 'rgba(255,214,120,.22)' : 'rgba(255,255,255,.08)'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(217,162,39,.5)'; ctx.stroke();
        D.text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, { size: b.type === 'code' ? 12 : 13, align: 'center', color: hover ? '#ffe08a' : 'rgba(255,244,214,.85)' });
      }

      /* ---------- 底栏 ---------- */
      const bg2 = ctx.createLinearGradient(0, 632, 0, SG.H);
      bg2.addColorStop(0, 'rgba(30,22,14,.93)'); bg2.addColorStop(1, 'rgba(24,18,12,.98)');
      ctx.fillStyle = bg2; ctx.fillRect(0, 632, SG.W, SG.H - 632);
      ctx.strokeStyle = 'rgba(217,162,39,.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 633); ctx.lineTo(SG.W, 633); ctx.stroke();

      const lv = game.level || {};
      D.text(ctx, lv.title || '自由战斗', 18, 656, { size: 21, color: '#ffe6a8', font: '"STKaiti","KaiTi",serif' });
      D.text(ctx, lv.chapter || '', 18, 680, { size: 12, color: 'rgba(255,244,214,.6)' });
      if (game.mech) {
        D.rr(ctx, game.mechRect.x, game.mechRect.y, 186, 20, 6);
        ctx.fillStyle = 'rgba(217,162,39,.16)'; ctx.fill();
        ctx.strokeStyle = 'rgba(217,162,39,.5)'; ctx.lineWidth = 1; ctx.stroke();
        D.text(ctx, '⚡ ' + (game.mech.cfg.title || game.mech.meta.title || '机制'), game.mechRect.x + 8, game.mechRect.y + 10, { size: 11, color: '#ffd166' });
        D.text(ctx, '点此看引导', game.mechRect.x + 150, game.mechRect.y + 10, { size: 9, color: 'rgba(255,255,255,.45)' });
      } else {
        D.text(ctx, '常规战斗 · 无特殊机制', 18, 700, { size: 11, color: 'rgba(255,244,214,.35)' });
      }

      if (game.mode === 'duel') this.drawDuel(game, ctx, t);
      else this.drawWaveProgress(game, ctx, t);

      // 冰红茶
      D.text(ctx, '冰红茶 ' + game.tea + '/' + game.teaCap, 820, 650, { size: 12, color: 'rgba(255,244,214,.75)' });
      if (game.teaCd > 0) D.text(ctx, '冷却 ' + Math.ceil(game.teaCd) + 's', 869, 650, { size: 11, color: '#ffb0a0' });
      for (let i = 0; i < 5; i++) {
        const r = game.teaRects[i];
        D.rr(ctx, r.x, r.y, r.w, r.h, 8);
        ctx.fillStyle = i < game.tea ? 'rgba(255,214,120,.13)' : 'rgba(255,255,255,.05)'; ctx.fill();
        ctx.lineWidth = 1.4; ctx.strokeStyle = i < game.tea ? 'rgba(255,214,120,.7)' : 'rgba(255,255,255,.14)'; ctx.stroke();
        if (i < game.tea) D.teaBottle(ctx, r.x + r.w / 2, r.y + 22, 1.0, t + i, 0);
        else D.text(ctx, '空', r.x + r.w / 2, r.y + r.h / 2, { size: 10, align: 'center', color: 'rgba(255,255,255,.22)' });
      }
      // 购买按钮
      const b = game.buyRect;
      const canBuy = game.sun >= game.teaCost && game.teaCd <= 0 && game.tea < game.teaCap;
      D.rr(ctx, b.x, b.y, b.w, b.h, 8);
      ctx.fillStyle = canBuy ? 'rgba(255,214,120,.14)' : 'rgba(255,255,255,.05)'; ctx.fill();
      ctx.strokeStyle = canBuy ? 'rgba(217,162,39,.6)' : 'rgba(255,255,255,.15)'; ctx.lineWidth = 1.5; ctx.stroke();
      D.text(ctx, '兑换', b.x + b.w / 2, b.y + 14, { size: 11, align: 'center', color: canBuy ? '#ffd166' : 'rgba(255,244,214,.4)' });
      D.text(ctx, String(game.teaCost), b.x + b.w / 2, b.y + 30, { size: 11, align: 'center', color: canBuy ? 'rgba(255,244,214,.75)' : 'rgba(255,244,214,.3)' });
      // 百草枯
      const sh = game.shovelRect;
      const shOn = game.selectedTool === 'shovel';
      D.rr(ctx, sh.x, sh.y, sh.w, sh.h, 8);
      ctx.fillStyle = shOn ? 'rgba(140,220,110,.3)' : 'rgba(255,255,255,.06)'; ctx.fill();
      ctx.strokeStyle = shOn ? '#8ed44f' : 'rgba(200,200,200,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
      this.drawHerbicideIcon(ctx, sh.x + sh.w / 2, sh.y + 13, .68, t, shOn);
      D.text(ctx, '百草枯', sh.x + sh.w / 2, sh.y + 39, { size: 8, align: 'center', color: shOn ? '#d6ffb0' : 'rgba(255,244,214,.62)' });

      // 分数 / 时间
      D.text(ctx, '分数 ' + game.score, 1264, 656, { size: 16, align: 'right', color: '#ffd166' });
      D.text(ctx, '用时 ' + U.timeStr(game.t), 1264, 680, { size: 12, align: 'right', color: 'rgba(255,244,214,.55)' });
      D.text(ctx, '击杀 ' + game.kills, 1264, 698, { size: 12, align: 'right', color: 'rgba(255,244,214,.45)' });

      /* ---------- Boss 列表 ---------- */
      if (game.bosses && game.bosses.length) this.drawBosses(game, ctx, t);

      this.drawAnnounce(game, ctx, t);
      this.drawToasts(game, ctx, t);
      this.drawCombo(game, ctx, t);
      if (this.drawWangdaTimer) this.drawWangdaTimer(game, ctx, t);
    },

    inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; },

    /** 百草枯：除草剂喷瓶图标（HUD按钮 / 拖拽时用） */
    drawHerbicideIcon(ctx, x, y, s, t, active) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      if (active) { ctx.shadowColor = '#a6e86a'; ctx.shadowBlur = 10; }
      // 瓶身
      D.rr(ctx, -11, -9, 22, 30, 7);
      const bg = ctx.createLinearGradient(-11, 0, 11, 0);
      bg.addColorStop(0, '#f6ffd9'); bg.addColorStop(.5, '#cfe8a0'); bg.addColorStop(1, '#88b24e');
      ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      // 肩部
      D.rr(ctx, -9, -14, 18, 8, 4); ctx.fillStyle = '#e7f5c0'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      // 喷头
      D.rr(ctx, -12, -21, 21, 9, 4); ctx.fillStyle = '#f2c14e'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      // 喷嘴（朝右）
      D.rr(ctx, 7, -20, 10, 7, 2.5); ctx.fillStyle = '#e0a92e'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(17, -18); ctx.lineTo(22, -20); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      // 扳机
      ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(-11, -3); ctx.strokeStyle = '#5c4a1e'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.stroke();
      // 绿色标签 + 叶子
      D.rr(ctx, -8, 0, 16, 15, 4); ctx.fillStyle = 'rgba(93,150,50,.92)'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(7, 3, 1, 2); ctx.quadraticCurveTo(-6, 4, 0, 10); ctx.fillStyle = '#f2ffd0'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(4, 5); ctx.strokeStyle = '#6d9f2e'; ctx.lineWidth = 1.2; ctx.stroke();
      // 喷雾点
      for (let i = 0; i < 3; i++) {
        const ph = (t * .8 + i * .33) % 1;
        ctx.beginPath(); ctx.arc(24 + ph * 8, -16 - ph * 5 + i * 2, 1.6, 0, 7);
        ctx.fillStyle = 'rgba(200,255,150,' + (0.75 * (1 - ph)) + ')'; ctx.fill();
      }
      ctx.restore();
    },

    drawSunCounter(game, ctx, t) {
      const x = 12, y = 10, w = 190, h = 84;
      D.rr(ctx, x, y, w, h, 14);
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(255,240,200,.16)'); g.addColorStop(1, 'rgba(255,200,90,.06)');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(217,162,39,.6)'; ctx.stroke();
      const pulse = 1 + (game.sunFlash || 0) * .18;
      ctx.save(); ctx.translate(52, 50); ctx.scale(pulse, pulse);
      if (SG.Art && SG.Art.drawChicken) SG.Art.drawChicken(ctx, 0, -2, 86, t, 2.1);
      else D.drumstick(ctx, 0, 0, 2.1, t);
      ctx.restore();
      D.text(ctx, Math.floor(game.sun), 138, 44, { size: 34, align: 'right', color: game.sunFlash > 0 ? '#fff3c4' : '#ffe6a8', stroke: 'rgba(40,20,0,.55)', strokeW: 6 });
      D.text(ctx, '烤鸡', 138, 72, { size: 12, align: 'right', color: 'rgba(255,244,214,.65)' });
      if (game.tea >= game.teaCap) D.text(ctx, '冰红茶已满', 96, 88, { size: 10, align: 'center', color: '#ffd166' });
    },

    drawCard(game, ctx, c, t) {
      const r = c.rect;
      if (!r) return;
      const def = c.def;
      const hover = game.pointer && this.inRect(game.pointer, r);
      const selected = game.selectedCard === c;
      const ready = c.cd <= 0;
      const exhausted = c.used >= c.maxCards;
      const afford = game.sun >= c.cost && !exhausted;
      const q = SG.qualityOf(c.quality);
      const lift = hover ? -3 : 0;
      ctx.save();
      ctx.translate(0, lift);
      D.rr(ctx, r.x, r.y, r.w, r.h, 9);
      const bg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
      bg.addColorStop(0, '#fdf6e3'); bg.addColorStop(1, '#e6d3a8');
      ctx.fillStyle = bg; ctx.fill();
      ctx.lineWidth = selected ? 3 : 2;
      ctx.strokeStyle = selected ? '#ffd166' : q.color;
      if (q.key === 'gold' || q.key === 'rainbow') { ctx.save(); ctx.shadowColor = q.glow; ctx.shadowBlur = selected ? 16 : 9; }
      ctx.stroke();
      if (q.key === 'gold' || q.key === 'rainbow') ctx.restore();
      // 品质角标
      D.rr(ctx, r.x + r.w - 14, r.y + 3, 11, 11, 3);
      ctx.fillStyle = q.color; ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.stroke();

      // 图案
      ctx.save();
      D.rr(ctx, r.x + 2, r.y + 2, r.w - 4, 50, 7); ctx.clip();
      const artBg = ctx.createLinearGradient(0, r.y, 0, r.y + 52);
      artBg.addColorStop(0, '#d9f0c4'); artBg.addColorStop(1, '#a8d98a');
      ctx.fillStyle = artBg; ctx.fillRect(r.x, r.y, r.w, 52);
      const artScale = (r.w / 62) * 0.43;
      SG.Art.drawPlant(ctx, def.id, r.x + r.w / 2, r.y + 36, t * .8, { scale: artScale });
      ctx.restore();

      // 冷却
      if (c.cd > 0) {
        const k = c.cd / (c.cdMax || 5);
        ctx.save();
        D.rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.clip();
        ctx.fillStyle = 'rgba(20,16,10,.62)'; ctx.fillRect(r.x, r.y, r.w, r.h * k);
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(r.x, r.y + r.h * k - 2, r.w, 2);
        ctx.restore();
        D.text(ctx, Math.ceil(c.cd), r.x + r.w / 2, r.y + r.h / 2, { size: 19, align: 'center', color: '#fff', stroke: 'rgba(0,0,0,.6)', strokeW: 4 });
      }
      if (!afford && ready) {
        ctx.save(); ctx.globalAlpha = .35; D.rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.fillStyle = '#3a2a1a'; ctx.fill(); ctx.restore();
        if (exhausted) D.text(ctx, '用完', r.x + r.w / 2, r.y + r.h / 2, { size: 13, align: 'center', color: '#fff', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
      }
      // 名字
      D.text(ctx, def.name, r.x + r.w / 2, r.y + 62, { size: (def.name.length > 5 || r.w < 56) ? 8.4 : 10.5, align: 'center', color: '#3a2a18' });
      // 价格
      const px = r.x + r.w / 2;
      if (SG.Art && SG.Art.drawChicken) SG.Art.drawChicken(ctx, px - 16, r.y + 77, 27, t, .5);
      else D.drumstick(ctx, px - 16, r.y + 77, .5, t);
      D.text(ctx, Math.floor(c.cost), px + 9, r.y + 78, { size: 12, align: 'center', color: afford ? '#3a2a18' : '#a04a4a' });
      if (c.maxCards < Infinity) {
        D.text(ctx, (c.maxCards - c.used) + '/' + c.maxCards, r.x + r.w - 4, r.y + 47, { size: 9, align: 'right', color: '#3a2a18' });
      }
      if (def.hidden) {
        ctx.save(); ctx.translate(r.x + r.w - 8, r.y + 22);
        D.star(ctx, 0, 0, 6, 5, .45); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 1; ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },

    drawWaveProgress(game, ctx, t) {
      const x = 350, y = 668, w = 450, h = 15;
      if (game.mode === 'endless') {
        const k = (game.score % 5000) / 5000;
        const mult = 1 + Math.floor(game.score / 5000) * 0.2;
        D.text(ctx, '已撑过 ' + game.waveIndex + ' 波' + (game.mech ? ' · ' + (game.mech.meta.title || '') : ''), x, 650, { size: 13, color: 'rgba(255,244,214,.8)' });
        D.text(ctx, '强度 ×' + mult.toFixed(1) + ' · 距下次变数 ' + Math.max(0, 5000 - (game.score % 5000)) + ' 分', x + w, 650, { size: 12, align: 'right', color: 'rgba(255,244,214,.5)' });
        D.rr(ctx, x, y, w, h, 7); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(217,162,39,.45)'; ctx.stroke();
        D.rr(ctx, x + 2, y + 2, Math.max(6, (w - 4) * Math.max(.02, k)), h - 4, 5);
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, '#8ed44f'); g.addColorStop(.6, '#ffd166'); g.addColorStop(1, '#ff8a3a');
        ctx.fillStyle = g; ctx.fill();
        return;
      }
      if (game.mode === 'challenge') {
        D.text(ctx, '挑战：' + (game.challengeBossId ? ((SG.ZOMBIES[game.challengeBossId] || {}).short || (SG.ZOMBIES[game.challengeBossId] || {}).name || '') : 'Boss'), x, 650, { size: 13, color: 'rgba(255,244,214,.85)' });
        D.text(ctx, '击败 Boss 通关 · 记录用时', x + w, 650, { size: 12, align: 'right', color: 'rgba(255,244,214,.5)' });
        D.rr(ctx, x, y, w, h, 7); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(217,162,39,.45)'; ctx.stroke();
        let ratio = 0;
        const boss = game.bosses.find(b => b.z && !b.z.dead && b.z.type === game.challengeBossId);
        if (boss) ratio = boss.z.hp / boss.z.maxHp;
        if (ratio > 0) {
          D.rr(ctx, x + 2, y + 2, Math.max(6, (w - 4) * U.clamp(ratio, 0, 1)), h - 4, 5);
          ctx.fillStyle = '#ff8a3a'; ctx.fill();
        }
        return;
      }
      if (game.mode === 'entertainment') {
        D.text(ctx, '娱乐模式 · 第 ' + ((game.extra.stage || 1)) + ' 关', x, 650, { size: 13, color: 'rgba(255,244,214,.85)' });
        D.text(ctx, game.extra.giftMode === 'gift_prank' ? '恶搞礼盒模式' : '随机礼盒模式', x + w, 650, { size: 12, align: 'right', color: 'rgba(255,244,214,.5)' });
        D.rr(ctx, x, y, w, h, 7); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(217,162,39,.45)'; ctx.stroke();
        const k = game.waves.length ? 1 - game.waves.length / Math.max(1, game.waveTotal) : 1;
        if (k > 0) { D.rr(ctx, x + 2, y + 2, Math.max(6, (w - 4) * k), h - 4, 5); ctx.fillStyle = '#8ed44f'; ctx.fill(); }
        return;
      }
      const total = game.waveTotal || 1;
      const cur = Math.min(game.waveIndex, total);
      D.text(ctx, '第 ' + cur + ' / ' + total + ' 波', x, 650, { size: 13, color: 'rgba(255,244,214,.8)' });
      D.text(ctx, game.waves.length ? '下一波 ' + Math.max(0, Math.ceil(game.waves[0].t - game.levelTime)) + 's' : '最后一波', x + w, 650, { size: 12, align: 'right', color: 'rgba(255,244,214,.5)' });
      D.rr(ctx, x, y, w, h, 7); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(217,162,39,.45)'; ctx.stroke();
      const k = U.clamp(cur / total, 0, 1);
      if (k > 0) {
        D.rr(ctx, x + 2, y + 2, Math.max(6, (w - 4) * k), h - 4, 5);
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, '#8ed44f'); g.addColorStop(.6, '#ffd166'); g.addColorStop(1, '#ff8a3a');
        ctx.fillStyle = g; ctx.fill();
      }
      for (let i = 1; i < total; i++) {
        const px = x + (w * i / total);
        ctx.beginPath(); ctx.moveTo(px, y + 2); ctx.lineTo(px, y + h - 2);
        ctx.strokeStyle = 'rgba(30,20,10,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
      }
    },

    drawDuel(game, ctx, t) {
      const du = game.duel;
      if (!du) return;
      // 覆盖底部左侧的关卡标题/机制文字，为 P2 绿豆卡槽腾出空间（HUD 重排）
      const bg = ctx.createLinearGradient(0, 632, 0, SG.H);
      bg.addColorStop(0, 'rgba(30,22,14,.96)'); bg.addColorStop(1, 'rgba(22,16,10,.99)');
      ctx.save(); ctx.fillStyle = bg; ctx.fillRect(0, 634, 812, SG.H - 634); ctx.restore();
      // 顶部计时：15 分钟倒计时
      const tl = Math.max(0, du.timeLeft || 0);
      D.rr(ctx, 548, 112, 184, 30, 15); ctx.fillStyle = 'rgba(22,16,10,.84)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,120,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      D.text(ctx, '剩余 ' + U.timeStr(tl), 640, 127, { size: 15, align: 'center', color: '#ffe6a8', stroke: 'rgba(0,0,0,.5)', strokeW: 3 });
      // 左下角：矿泉水瓶图标 + 嘉希禾数量
      this.drawBottleIcon(ctx, 36, 674, .88, t, true);
      D.text(ctx, '嘉希禾', 36, 643, { size: 10, align: 'center', color: 'rgba(255,244,214,.7)' });
      D.text(ctx, String(Math.floor(du.jx || 0)), 36, 714, { size: 15, align: 'center', color: '#b6f08a', stroke: 'rgba(0,0,0,.6)', strokeW: 4 });
      // 底部 P2 绿豆卡槽（最多 10 个）
      const pool = du.pool || [];
      D.text(ctx, 'P2 绿豆卡槽 · 拖到任意行放置 / A D 选豆 W S 选行 空格部署', 74, 641, { size: 10, color: 'rgba(255,244,214,.55)' });
      for (let i = 0; i < Math.min(pool.length, 10); i++) {
        const id = pool[i], zdef = SG.ZOMBIES[id] || {};
        const x = 74 + i * 70, y = 647, w = 66, h = 66;
        const q = SG.qualityOf(zdef.zclass || 'normal');
        const sel = du.sel === i;
        const cost = game.duelCost(zdef);
        D.rr(ctx, x, y, w, h, 9);
        ctx.fillStyle = sel ? 'rgba(255,214,120,.20)' : 'rgba(255,255,255,.06)'; ctx.fill();
        ctx.lineWidth = sel ? 2.4 : 1.3;
        ctx.strokeStyle = sel ? '#ffd166' : U.rgba(q.color || '#ffffff', .5); ctx.stroke();
        // 小头像
        ctx.save();
        ctx.beginPath(); ctx.rect(x + 3, y + 3, w - 6, 34); ctx.clip();
        try { SG.Art.drawZombie(ctx, id, x + w / 2, y + 35, t, { scale: Math.min(.32, .28 * (zdef.scale || 1)) }); } catch (err) { }
        ctx.restore();
        D.text(ctx, String(zdef.short || zdef.name || id).slice(0, 5), x + w / 2, y + 46, { size: 9.5, align: 'center', color: '#fff2d0' });
        D.text(ctx, String(cost), x + w / 2, y + 59, { size: 10, align: 'center', color: '#ffd166' });
        D.text(ctx, String(i + 1), x + 8, y + 11, { size: 8, align: 'left', color: 'rgba(255,244,214,.45)' });
        if ((du.jx || 0) < cost) { ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = '#000'; D.rr(ctx, x, y, w, h, 9); ctx.fill(); ctx.restore(); }
      }
    },

    drawBottleIcon(ctx, x, y, s, t, active) {
      ctx.save();
      ctx.translate(x, y); ctx.scale(s, s);
      // 瓶身
      D.rr(ctx, -14, -22, 28, 48, 8);
      const g = ctx.createLinearGradient(-14, 0, 14, 0);
      g.addColorStop(0, 'rgba(150,220,255,.55)'); g.addColorStop(.5, 'rgba(220,245,255,.72)'); g.addColorStop(1, 'rgba(110,190,235,.5)');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(235,250,255,.8)'; ctx.lineWidth = 1.8; ctx.stroke();
      // 水
      ctx.save(); D.rr(ctx, -14, -22, 28, 48, 8); ctx.clip();
      ctx.fillStyle = 'rgba(120,200,255,.55)'; ctx.fillRect(-14, 1 + Math.sin(t * 2) * 1.2, 28, 26);
      ctx.restore();
      // 瓶盖与瓶颈
      D.rr(ctx, -9, -36, 18, 9, 3); ctx.fillStyle = '#4aa3ff'; ctx.fill();
      ctx.strokeStyle = 'rgba(230,250,255,.8)'; ctx.lineWidth = 1.4; ctx.stroke();
      D.rr(ctx, -11, -28, 22, 8, 3); ctx.fillStyle = 'rgba(180,235,255,.6)'; ctx.fill();
      // 标签
      D.rr(ctx, -12, -6, 24, 17, 4); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
      ctx.strokeStyle = 'rgba(60,130,190,.6)'; ctx.lineWidth = 1; ctx.stroke();
      D.text(ctx, '矿泉水', 0, 5, { size: 7, align: 'center', color: '#2a6f9e' });
      // 高光
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(-8, 18); ctx.stroke();
      ctx.restore();
    },

    drawBosses(game, ctx, t) {
      const list = game.bosses;
      let y = 112;
      for (let bi = 0; bi < list.length && bi < 3; bi++) {
        const b = list[bi];
        if (!b.z) continue;
        const k = U.easeOut(b.show || 0);
        const w = 560, h = 74;
        const x = (SG.W - w) / 2;
        ctx.save();
        ctx.globalAlpha = k;
        ctx.translate(0, -(1 - k) * 40);
        D.rr(ctx, x, y, w, h, 14);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, 'rgba(70,20,26,.96)'); g.addColorStop(.5, 'rgba(44,16,22,.96)'); g.addColorStop(1, 'rgba(28,10,14,.97)');
        ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 2.5;
        const bg2 = ctx.createLinearGradient(x, y, x + w, y + h);
        bg2.addColorStop(0, '#ffd166'); bg2.addColorStop(.5, '#c9a227'); bg2.addColorStop(1, '#ffd166');
        ctx.strokeStyle = bg2; ctx.stroke();
        [[x + 6, y + 6, 1, 1], [x + w - 6, y + 6, -1, 1], [x + 6, y + h - 6, 1, -1], [x + w - 6, y + h - 6, -1, -1]].forEach(c => {
          ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[3]);
          ctx.strokeStyle = 'rgba(255,214,120,.85)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 0); ctx.lineTo(12, 0); ctx.stroke();
          ctx.restore();
        });
        const px = x + 46, py = y + h / 2;
        ctx.beginPath(); ctx.arc(px, py, 28, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd166'; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(px, py, 27, 0, 7); ctx.clip();
        SG.Art.drawZombie(ctx, b.z.type, px, py + 34, t, { scale: .42, clone: b.z.isClone });
        ctx.restore();
        D.text(ctx, b.name, px + 44, y + 26, { size: 21, color: '#ffe6a8', font: '"STKaiti","KaiTi",serif', stroke: 'rgba(60,10,10,.7)', strokeW: 4 });
        const clsName = (SG.qualityOf(b.z.zclass || 'miniBoss')).name;
        D.text(ctx, clsName + ' · 第 ' + (b.phase || 1) + ' 阶段', x + w - 24, y + 24, { size: 11, align: 'right', color: 'rgba(255,214,120,.85)' });
        for (let i = 0; i < 3; i++) {
          const px2 = x + w - 22 - i * 13;
          ctx.beginPath(); ctx.arc(px2, y + 62, 3.4, 0, 7);
          ctx.fillStyle = (b.phase || 1) > i ? '#ffd166' : 'rgba(255,255,255,.16)';
          ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.45)'; ctx.lineWidth = 1; ctx.stroke();
        }
        const bx = px + 44, by = y + 40, bw = w - (bx - x) - 24, bh = 16;
        D.rr(ctx, bx, by, bw, bh, 8); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,214,120,.45)'; ctx.stroke();
        const ratio = U.clamp(b.hp / b.maxHp, 0, 1);
        if (ratio > 0) {
          D.rr(ctx, bx + 2, by + 2, Math.max(3, (bw - 4) * ratio), bh - 4, 6);
          const hg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
          hg.addColorStop(0, '#ff4a3a'); hg.addColorStop(.6, '#ff8a3a'); hg.addColorStop(1, '#ffd166');
          ctx.fillStyle = hg; ctx.fill();
        }
        [0.33, 0.66].forEach(f => { const xx = bx + bw * f; ctx.beginPath(); ctx.moveTo(xx, by); ctx.lineTo(xx, by + bh); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2; ctx.stroke(); });
        D.text(ctx, Math.max(0, Math.ceil(b.hp)) + ' / ' + Math.ceil(b.maxHp), bx + bw / 2, by + bh / 2 + .5, { size: 10, align: 'center', color: 'rgba(255,255,255,.92)', stroke: 'rgba(0,0,0,.55)', strokeW: 3 });
        if (b.z.type === 'cheche' && b.z.phase === 1) {
          D.text(ctx, '攻击次数 ' + (b.z.attackCount || 0), bx + bw - 6, y + 10, { size: 10, align: 'right', color: '#ffb8a8' });
        }
        if (b.z.type === 'wutiaodou' || b.z.def.special === 'wutiao') {
          D.text(ctx, '咒力 ' + Math.round(b.z.curse) + '%', bx + bw - 6, y + 10, { size: 10, align: 'right', color: '#c9a0ff' });
        }
        ctx.restore();
        y += 82;
      }
    },

    drawAnnounce(game, ctx, t) {
      const a = game.announce;
      if (!a) return;
      const k = 1 - a.t / (a.big ? 2.2 : 1.6);
      const alpha = k < .15 ? k / .15 : k > .8 ? (1 - k) / .2 : 1;
      ctx.save();
      ctx.globalAlpha = U.clamp(alpha, 0, 1);
      const y = 250 + (a.big ? Math.sin(t * 3) * 2 : 0);
      if (a.big) {
        const w = 520, h = 76;
        D.rr(ctx, 640 - w / 2, y - h / 2, w, h, 10);
        const g = ctx.createLinearGradient(640 - w / 2, 0, 640 + w / 2, 0);
        g.addColorStop(0, 'rgba(120,20,20,0)'); g.addColorStop(.2, 'rgba(140,26,26,.92)');
        g.addColorStop(.8, 'rgba(140,26,26,.92)'); g.addColorStop(1, 'rgba(120,20,20,0)');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(255,196,90,.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(640 - w / 2 + 20, y - h / 2); ctx.lineTo(640 + w / 2 - 20, y - h / 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(640 - w / 2 + 20, y + h / 2); ctx.lineTo(640 + w / 2 - 20, y + h / 2); ctx.stroke();
        D.text(ctx, a.text, 640, y, { size: 38, align: 'center', color: '#ffd166', font: '"STXingkai","KaiTi",serif', stroke: 'rgba(60,10,10,.9)', strokeW: 8 });
      } else {
        D.text(ctx, a.text, 640, y, { size: 26, align: 'center', color: '#fff3c4', stroke: 'rgba(30,20,10,.85)', strokeW: 6 });
      }
      ctx.restore();
    },

    drawToasts(game, ctx, t) {
      game.toasts.forEach((to, i) => {
        const k = 1 - to.t / to.max;
        const alpha = k < .12 ? k / .12 : k > .8 ? (1 - k) / .2 : 1;
        const y = 190 + i * 30 - (1 - k) * 8;
        ctx.save();
        ctx.globalAlpha = U.clamp(alpha, 0, 1);
        ctx.font = '700 14px "Microsoft YaHei",sans-serif';
        const w = ctx.measureText(to.text).width + 30;
        D.rr(ctx, 640 - w / 2, y - 13, w, 26, 13);
        ctx.fillStyle = 'rgba(28,20,12,.82)'; ctx.fill();
        ctx.strokeStyle = U.rgba(to.color.startsWith('#') ? to.color : '#ffffff', .5);
        ctx.lineWidth = 1.2; ctx.stroke();
        D.text(ctx, to.text, 640, y, { size: 14, align: 'center', color: to.color });
        ctx.restore();
      });
    },

    drawCombo(game, ctx, t) {
      if (game.combo < 3) return;
      ctx.save();
      ctx.globalAlpha = U.clamp(game.comboT / 2, 0, 1) * .9;
      D.text(ctx, '连击 ×' + game.combo, 1264, 610, { size: 18, align: 'right', color: '#ffd166', stroke: 'rgba(30,20,10,.7)', strokeW: 5 });
      ctx.restore();
    },
  };

  SG.HUD = HUD;
})(window.SG);
