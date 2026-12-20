/* =========================================================================
 * 神农大战绿豆 · 战斗 HUD（Canvas 绘制）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, G = SG.GRID, P = SG.PAL;
  const INK = '#2c2118';

  const HUD = {
    /* ---------------------------------------------------------------
     * 布局（同时收集可点击热区）
     * --------------------------------------------------------------- */
    layout(game) {
      const hs = [];
      // 卡槽数量会随兑换码增加：动态压缩卡片宽度，避免和右侧按钮打架
      const n = Math.max(1, game.cards.length);
      const gap = n > 12 ? 4 : 5;
      const avail = 1074 - 214;
      const cw = Math.max(46, Math.min(62, Math.floor((avail - (n - 1) * gap) / n)));
      const ch = 88, y0 = 8;
      let x = 214;
      game.cards.forEach((c, i) => {
        c.rect = { x, y: y0, w: cw, h: ch };
        hs.push({ type: 'card', index: i, x, y: y0, w: cw, h: ch });
        x += cw + gap;
      });
      game.cardW = cw;

      // 右上角按钮
      const btns = [
        { type: 'code', label: '兑换码', x: 1088, w: 58 },
        { type: 'pause', label: '暂停', x: 1150, w: 50 },
        { type: 'speed', label: '×1', x: 1204, w: 50 },
      ];
      btns.forEach(b => {
        b.y = 10; b.h = 34;
        b.label = b.type === 'speed' ? ('×' + game.speed) : b.label;
        hs.push(b);
      });
      game.btnRects = btns;

      // 底部：冰红茶槽
      const ty = 662;
      game.teaRects = [];
      for (let i = 0; i < 3; i++) {
        const r = { x: 848 + i * 40, y: ty, w: 36, h: 42 };
        game.teaRects.push(r);
        if (i < game.tea) hs.push({ type: 'tea', x: r.x, y: r.y, w: r.w, h: r.h });
      }
      game.buyRect = { x: 972, y: ty, w: 62, h: 42 };
      hs.push({ type: 'buyTea', x: 972, y: ty, w: 62, h: 42 });
      game.mechRect = { x: 18, y: 690, w: 300, h: 22 };
      if (game.mech) hs.push({ type: 'mechanic', x: 18, y: 686, w: 310, h: 26 });

      game.hotspots = hs;
    },

    /* ---------------------------------------------------------------
     * 渲染
     * --------------------------------------------------------------- */
    render(game, ctx) {
      this.layout(game);
      const t = game.realT;

      /* ---------- 顶栏底板 ---------- */
      const barG = ctx.createLinearGradient(0, 0, 0, 104);
      barG.addColorStop(0, 'rgba(38,26,16,.94)');
      barG.addColorStop(1, 'rgba(38,26,16,.86)');
      ctx.fillStyle = barG;
      ctx.fillRect(0, 0, SG.W, 104);
      // 底部金线
      ctx.strokeStyle = 'rgba(217,162,39,.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 103); ctx.lineTo(SG.W, 103); ctx.stroke();

      /* ---------- 烤鸡计数器 ---------- */
      this.drawSunCounter(game, ctx, t);

      /* ---------- 卡片 ---------- */
      game.cards.forEach((c, i) => this.drawCard(game, ctx, c, i, t));

      /* ---------- 右上按钮 ---------- */
      for (const b of game.btnRects) {
        const hover = game.pointer && this.inRect(game.pointer, b);
        D.rr(ctx, b.x, b.y, b.w, b.h, 8);
        ctx.fillStyle = hover ? 'rgba(255,214,120,.22)' : 'rgba(255,255,255,.08)';
        ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(217,162,39,.5)'; ctx.stroke();
        D.text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, {
          size: b.type === 'code' ? 12 : 13, align: 'center',
          color: hover ? '#ffe08a' : 'rgba(255,244,214,.85)',
        });
      }

      /* ---------- 对掏模式：倒计时 ---------- */
      if (game.mode === 'duel' && game.duelTime != null) {
        const s = Math.max(0, Math.ceil(game.duelTime));
        const mm = Math.floor(s / 60), ss = s % 60;
        D.rr(ctx, 640 - 62, 112, 124, 34, 10);
        ctx.fillStyle = 'rgba(20,16,10,.82)'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = s <= 10 ? 'rgba(255,120,90,.9)' : 'rgba(255,214,120,.55)'; ctx.stroke();
        D.text(ctx, '⏱ ' + mm + ':' + U.pad(ss), 640, 129, {
          size: 20, align: 'center', color: s <= 10 ? '#ff9b8b' : '#ffe6a8',
          stroke: 'rgba(30,20,10,.8)', strokeW: 4,
        });
      }

      /* ---------- 对掏模式：双方视角提示 ---------- */
      if (game.mode === 'duel') {
        const side = game.duelSide || 'rice';
        D.rr(ctx, 14, 108, 132, 26, 8);
        ctx.fillStyle = side === 'mung' ? 'rgba(123,191,74,.28)' : 'rgba(95,168,50,.28)';
        ctx.fill();
        ctx.strokeStyle = side === 'mung' ? 'rgba(190,240,140,.7)' : 'rgba(255,214,120,.7)';
        ctx.lineWidth = 1.5; ctx.stroke();
        D.text(ctx, side === 'mung' ? 'P2 · 绿豆方' : 'P1 · 神农方', 80, 121, {
          size: 13, align: 'center', color: '#ffe6a8', stroke: 'rgba(0,0,0,.6)', strokeW: 3,
        });
      }

      /* ---------- 底栏 ---------- */
      const bg2 = ctx.createLinearGradient(0, 632, 0, SG.H);
      bg2.addColorStop(0, 'rgba(30,22,14,.92)');
      bg2.addColorStop(1, 'rgba(24,18,12,.97)');
      ctx.fillStyle = bg2;
      ctx.fillRect(0, 632, SG.W, SG.H - 632);
      ctx.strokeStyle = 'rgba(217,162,39,.4)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 633); ctx.lineTo(SG.W, 633); ctx.stroke();

      // 关卡信息
      const lv = game.level || {};
      D.text(ctx, lv.title || '自由战斗', 18, 656, { size: 21, color: '#ffe6a8', font: '"STKaiti","KaiTi",serif' });
      D.text(ctx, lv.chapter || '', 18, 680, { size: 12, color: 'rgba(255,244,214,.6)' });
      if (game.mech) {
        // 机制芯片
        D.rr(ctx, game.mechRect.x, game.mechRect.y, 186, 20, 6);
        ctx.fillStyle = 'rgba(217,162,39,.16)'; ctx.fill();
        ctx.strokeStyle = 'rgba(217,162,39,.5)'; ctx.lineWidth = 1; ctx.stroke();
        D.text(ctx, '⚡ ' + (game.mech.cfg.title || ''), game.mechRect.x + 8, game.mechRect.y + 10, {
          size: 11, color: '#ffd166',
        });
        D.text(ctx, '点此看引导', game.mechRect.x + 150, game.mechRect.y + 10, { size: 9, color: 'rgba(255,255,255,.45)' });
      } else {
        D.text(ctx, '常规战斗 · 无特殊机制', 18, 700, { size: 11, color: 'rgba(255,244,214,.35)' });
      }

      // 波次进度
      this.drawWaveProgress(game, ctx, t);

      // 冰红茶
      this.drawTea(game, ctx, t);

      // 分数 / 时间
      D.text(ctx, '分数 ' + game.score, 1264, 656, { size: 16, align: 'right', color: '#ffd166' });
      D.text(ctx, '用时 ' + U.timeStr(game.t), 1264, 680, { size: 12, align: 'right', color: 'rgba(255,244,214,.55)' });
      D.text(ctx, '击杀 ' + game.kills, 1264, 698, { size: 12, align: 'right', color: 'rgba(255,244,214,.45)' });

      /* ---------- Boss 血条 ---------- */
      if (game.boss) this.drawBoss(game, ctx, t);

      /* ---------- 播报 / Toast ---------- */
      this.drawAnnounce(game, ctx, t);
      this.drawToasts(game, ctx, t);
      this.drawCombo(game, ctx, t);
    },

    inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; },

    /* ------------------------------ 烤鸡 ------------------------------ */
    drawSunCounter(game, ctx, t) {
      const x = 12, y = 10, w = 190, h = 84;
      D.rr(ctx, x, y, w, h, 14);
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(255,240,200,.16)');
      g.addColorStop(1, 'rgba(255,200,90,.06)');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(217,162,39,.6)'; ctx.stroke();

      // 鸡腿图标
      const pulse = 1 + (game.sunFlash || 0) * .18;
      ctx.save();
      ctx.translate(52, 50);
      ctx.scale(pulse, pulse);
      D.drumstick(ctx, 0, 0, 2.1, t);
      ctx.restore();

      // 数字
      const n = Math.floor(game.sun);
      D.text(ctx, n, 138, 44, {
        size: 34, align: 'right', color: game.sunFlash > 0 ? '#fff3c4' : '#ffe6a8',
        stroke: 'rgba(40,20,0,.55)', strokeW: 6,
      });
      D.text(ctx, '烤鸡', 138, 72, { size: 12, align: 'right', color: 'rgba(255,244,214,.65)' });

      // 冰红茶小提示
      if (game.tea >= 3) {
        D.text(ctx, '冰红茶已满', 96, 88, { size: 10, align: 'center', color: '#ffd166' });
      }
    },

    /* ------------------------------ 卡片 ------------------------------ */
    drawCard(game, ctx, c, i, t) {
      const r = c.rect;
      if (!r) return;
      const hover = game.pointer && this.inRect(game.pointer, r);
      const selected = game.selectedCard === c;
      const ready = c.cd <= 0;
      const afford = c.special || game.sun >= (c.cost || 0);
      const lift = hover ? -3 : 0;

      ctx.save();
      ctx.translate(0, lift);

      // 卡底
      D.rr(ctx, r.x, r.y, r.w, r.h, 9);
      const bg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
      bg.addColorStop(0, '#fdf6e3');
      bg.addColorStop(1, '#e6d3a8');
      ctx.fillStyle = bg; ctx.fill();
      ctx.lineWidth = selected ? 3 : 2;
      ctx.strokeStyle = selected ? '#ffd166' : 'rgba(60,40,20,.75)';
      ctx.stroke();

      // 选中光晕
      if (selected) {
        ctx.save();
        ctx.shadowColor = 'rgba(255,214,120,.9)'; ctx.shadowBlur = 16;
        D.rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }

      // 图案
      ctx.save();
      D.rr(ctx, r.x + 2, r.y + 2, r.w - 4, 50, 7);
      ctx.clip();
      const artBg = ctx.createLinearGradient(0, r.y, 0, r.y + 52);
      artBg.addColorStop(0, '#d9f0c4'); artBg.addColorStop(1, '#a8d98a');
      ctx.fillStyle = artBg; ctx.fillRect(r.x, r.y, r.w, 52);
      const artScale = (r.w / 62) * 0.43;
      if (c.special) {
        SG.Art.drawZombie(ctx, 'mung_god', r.x + r.w / 2, r.y + 56, t, { scale: .34 * (r.w / 62) });
      } else {
        SG.Art.drawPlant(ctx, c.def.id, r.x + r.w / 2, r.y + 36, t * .8, { scale: artScale });
      }
      ctx.restore();

      // 冷却遮罩
      if (c.cd > 0) {
        const k = c.cd / (c.cdMax || 5);
        ctx.save();
        D.rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.clip();
        ctx.fillStyle = 'rgba(20,16,10,.62)';
        ctx.fillRect(r.x, r.y, r.w, r.h * k);
        // 冷却扫线
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.fillRect(r.x, r.y + r.h * k - 2, r.w, 2);
        ctx.restore();
        D.text(ctx, Math.ceil(c.cd), r.x + r.w / 2, r.y + r.h / 2, {
          size: 20, align: 'center', color: '#fff', stroke: 'rgba(0,0,0,.6)', strokeW: 4,
        });
      }

      // 不可用
      if (!afford && ready) {
        ctx.save();
        ctx.globalAlpha = .35;
        D.rr(ctx, r.x, r.y, r.w, r.h, 9);
        ctx.fillStyle = '#3a2a1a'; ctx.fill();
        ctx.restore();
      }

      // 名字
      D.text(ctx, c.special ? '绿豆神' : c.def.name, r.x + r.w / 2, r.y + 62, {
        size: c.special ? 9 : (c.def.name.length > 5 || r.w < 56 ? 8.6 : 10.5),
        align: 'center', color: '#3a2a18',
      });

      // 价格
      const px = r.x + r.w / 2;
      if (c.special) {
        D.text(ctx, '同归于尽', px, r.y + 78, { size: 9, align: 'center', color: '#a04a4a' });
      } else {
        D.drumstick(ctx, px - 17, r.y + 77, .55, t);
        D.text(ctx, c.cost, px + 10, r.y + 78, {
          size: 13, align: 'center',
          color: afford ? '#3a2a18' : '#a04a4a',
        });
      }

      // 隐藏标记
      if (c.def && c.def.hidden) {
        ctx.save();
        ctx.translate(r.x + r.w - 8, r.y + 8);
        D.star(ctx, 0, 0, 7, 5, .45);
        ctx.fillStyle = '#ffd166'; ctx.fill();
        ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 1; ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },

    /* ------------------------------ 波次 ------------------------------ */
    drawWaveProgress(game, ctx, t) {
      const x = 350, y = 668, w = 470, h = 15;
      if (game.mode === 'endless') {
        const k = (game.score % 5000) / 5000;
        const mult = 1 + Math.floor(game.score / 5000) * 0.2;
        D.text(ctx, '已撑过 ' + game.waveIndex + ' 波', x, 650, { size: 13, color: 'rgba(255,244,214,.8)' });
        D.text(ctx, '强度 ×' + mult.toFixed(1) + ' · 距下次强化 ' + Math.max(0, 5000 - (game.score % 5000)) + ' 分', x + w, 650, {
          size: 12, align: 'right', color: 'rgba(255,244,214,.5)',
        });
        D.rr(ctx, x, y, w, h, 7);
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(217,162,39,.45)'; ctx.stroke();
        D.rr(ctx, x + 2, y + 2, Math.max(6, (w - 4) * Math.max(.02, k)), h - 4, 5);
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, '#8ed44f'); g.addColorStop(.6, '#ffd166'); g.addColorStop(1, '#ff8a3a');
        ctx.fillStyle = g; ctx.fill();
        return;
      }
      const total = game.waveTotal || 1;
      const cur = Math.min(game.waveIndex, total);
      D.text(ctx, '第 ' + cur + ' / ' + total + ' 波', x, 650, { size: 13, color: 'rgba(255,244,214,.8)' });
      D.text(ctx, game.waves.length ? '下一波 ' + Math.max(0, Math.ceil(game.waves[0].t - game.levelTime)) + 's' : '最后一波', x + w, 650, {
        size: 12, align: 'right', color: 'rgba(255,244,214,.5)',
      });
      D.rr(ctx, x, y, w, h, 7);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(217,162,39,.45)'; ctx.stroke();
      const k = U.clamp(cur / total, 0, 1);
      if (k > 0) {
        D.rr(ctx, x + 2, y + 2, Math.max(6, (w - 4) * k), h - 4, 5);
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, '#8ed44f'); g.addColorStop(.6, '#ffd166'); g.addColorStop(1, '#ff8a3a');
        ctx.fillStyle = g; ctx.fill();
      }
      // 波次刻度
      for (let i = 1; i < total; i++) {
        const px = x + (w * i / total);
        ctx.beginPath(); ctx.moveTo(px, y + 2); ctx.lineTo(px, y + h - 2);
        ctx.strokeStyle = 'rgba(30,20,10,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
      }
    },

    /* ------------------------------ 冰红茶 ------------------------------ */
    drawTea(game, ctx, t) {
      D.text(ctx, '冰红茶', 848, 650, { size: 12, color: 'rgba(255,244,214,.75)' });
      for (let i = 0; i < 3; i++) {
        const r = game.teaRects[i];
        D.rr(ctx, r.x, r.y, r.w, r.h, 8);
        ctx.fillStyle = i < game.tea ? 'rgba(255,214,120,.13)' : 'rgba(255,255,255,.05)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = i < game.tea ? 'rgba(255,214,120,.7)' : 'rgba(255,255,255,.15)';
        ctx.stroke();
        if (i < game.tea) {
          D.teaBottle(ctx, r.x + r.w / 2, r.y + 22, 1.1, t + i, 0);
        } else {
          D.text(ctx, '空', r.x + r.w / 2, r.y + r.h / 2, { size: 11, align: 'center', color: 'rgba(255,255,255,.25)' });
        }
      }
      // 购买按钮
      const b = game.buyRect;
      D.rr(ctx, b.x, b.y, b.w, b.h, 8);
      ctx.fillStyle = 'rgba(255,214,120,.12)'; ctx.fill();
      ctx.strokeStyle = 'rgba(217,162,39,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      D.text(ctx, '兑换', b.x + b.w / 2, b.y + 14, { size: 11, align: 'center', color: '#ffd166' });
      D.text(ctx, '100', b.x + b.w / 2, b.y + 30, { size: 11, align: 'center', color: 'rgba(255,244,214,.7)' });
    },

    /* ------------------------------ Boss ------------------------------ */
    drawBoss(game, ctx, t) {
      const b = game.boss;
      if (!b) return;
      const k = U.easeOut(b.show || 0);
      const w = 560, h = 74;
      const x = (SG.W - w) / 2, y = 112 - (1 - k) * 40;
      ctx.save();
      ctx.globalAlpha = k;

      // 背板
      D.rr(ctx, x, y, w, h, 14);
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(70,20,26,.96)');
      g.addColorStop(.5, 'rgba(44,16,22,.96)');
      g.addColorStop(1, 'rgba(28,10,14,.97)');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 2.5;
      const bg2 = ctx.createLinearGradient(x, y, x + w, y + h);
      bg2.addColorStop(0, '#ffd166'); bg2.addColorStop(.5, '#c9a227'); bg2.addColorStop(1, '#ffd166');
      ctx.strokeStyle = bg2; ctx.stroke();

      // 四角装饰
      [[x + 6, y + 6, 1, 1], [x + w - 6, y + 6, -1, 1], [x + 6, y + h - 6, 1, -1], [x + w - 6, y + h - 6, -1, -1]].forEach(c => {
        ctx.save();
        ctx.translate(c[0], c[1]); ctx.scale(c[2], c[3]);
        ctx.strokeStyle = 'rgba(255,214,120,.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 12); ctx.lineTo(0, 0); ctx.lineTo(12, 0);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(10, 10, 2, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill();
        ctx.restore();
      });

      // 头像
      const px = x + 46, py = y + h / 2;
      ctx.beginPath(); ctx.arc(px, py, 28, 0, 7);
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd166'; ctx.stroke();
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, 27, 0, 7); ctx.clip();
      SG.Art.drawZombie(ctx, b.z ? b.z.type : 'mung_doctor', px, py + 34, t, { scale: .42 });
      ctx.restore();

      // 名字
      D.text(ctx, b.name, px + 44, y + 26, {
        size: 21, color: '#ffe6a8', font: '"STKaiti","KaiTi",serif',
        stroke: 'rgba(60,10,10,.7)', strokeW: 4,
      });
      // 阶段
      const phaseText = '第 ' + (b.phase || 1) + ' 阶段';
      D.text(ctx, phaseText, x + w - 24, y + 24, { size: 11, align: 'right', color: 'rgba(255,214,120,.85)' });
      // 阶段圆点（3 段，画在血条下方）
      for (let i = 0; i < 3; i++) {
        const px2 = x + w - 22 - i * 13;
        ctx.beginPath(); ctx.arc(px2, y + 64, 3.4, 0, 7);
        ctx.fillStyle = (b.phase || 1) > i ? '#ffd166' : 'rgba(255,255,255,.16)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,214,120,.45)'; ctx.lineWidth = 1; ctx.stroke();
      }
      // BOSS 标记
      D.text(ctx, 'BOSS', px + 44, y + 9, { size: 9, color: 'rgba(255,155,107,.95)', weight: '800' });

      // 血条
      const bx = px + 44, by = y + 40, bw = w - (bx - x) - 24, bh = 16;
      D.rr(ctx, bx, by, bw, bh, 8);
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,214,120,.45)'; ctx.stroke();
      const ratio = U.clamp(b.hp / b.maxHp, 0, 1);
      if (ratio > 0) {
        D.rr(ctx, bx + 2, by + 2, Math.max(3, (bw - 4) * ratio), bh - 4, 6);
        const hg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
        hg.addColorStop(0, '#ff4a3a'); hg.addColorStop(.6, '#ff8a3a'); hg.addColorStop(1, '#ffd166');
        ctx.fillStyle = hg; ctx.fill();
        // 流光
        ctx.save();
        ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
        ctx.globalAlpha = .25 + .15 * Math.sin(t * 4);
        ctx.fillStyle = '#fff';
        ctx.fillRect(bx + ((t * 120) % (bw + 120)) - 60, by, 40, bh);
        ctx.restore();
      }
      // 阶段刻度
      [0.33, 0.66].forEach(f => {
        const xx = bx + bw * f;
        ctx.beginPath(); ctx.moveTo(xx, by); ctx.lineTo(xx, by + bh);
        ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2; ctx.stroke();
      });
      // 血量数字
      D.text(ctx, Math.max(0, Math.ceil(b.hp)) + ' / ' + Math.ceil(b.maxHp), bx + bw / 2, by + bh / 2 + .5, {
        size: 10, align: 'center', color: 'rgba(255,255,255,.92)', stroke: 'rgba(0,0,0,.55)', strokeW: 3,
      });
      ctx.restore();
    },

    /* ------------------------------ 播报 ------------------------------ */
    drawAnnounce(game, ctx, t) {
      const a = game.announce;
      if (!a) return;
      const k = 1 - a.t / (a.big ? 2.2 : 1.6);
      const alpha = k < .15 ? k / .15 : k > .8 ? (1 - k) / .2 : 1;
      ctx.save();
      ctx.globalAlpha = U.clamp(alpha, 0, 1);
      const y = 250 + (a.big ? Math.sin(t * 3) * 2 : 0);
      if (a.big) {
        // 大波横幅
        const w = 520, h = 76;
        D.rr(ctx, 640 - w / 2, y - h / 2, w, h, 10);
        const g = ctx.createLinearGradient(640 - w / 2, 0, 640 + w / 2, 0);
        g.addColorStop(0, 'rgba(120,20,20,0)');
        g.addColorStop(.2, 'rgba(140,26,26,.92)');
        g.addColorStop(.8, 'rgba(140,26,26,.92)');
        g.addColorStop(1, 'rgba(120,20,20,0)');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(255,196,90,.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(640 - w / 2 + 20, y - h / 2); ctx.lineTo(640 + w / 2 - 20, y - h / 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(640 - w / 2 + 20, y + h / 2); ctx.lineTo(640 + w / 2 - 20, y + h / 2); ctx.stroke();
        D.text(ctx, a.text, 640, y, {
          size: 38, align: 'center', color: '#ffd166',
          font: '"STXingkai","KaiTi",serif',
          stroke: 'rgba(60,10,10,.9)', strokeW: 8,
        });
      } else {
        D.text(ctx, a.text, 640, y, {
          size: 26, align: 'center', color: '#fff3c4',
          stroke: 'rgba(30,20,10,.85)', strokeW: 6,
        });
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
      D.text(ctx, '连击 ×' + game.combo, 1264, 610, {
        size: 18, align: 'right', color: '#ffd166',
        stroke: 'rgba(30,20,10,.7)', strokeW: 5,
      });
      ctx.restore();
    },
  };

  SG.HUD = HUD;
})(window.SG);
