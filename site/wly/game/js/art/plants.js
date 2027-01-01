/* =========================================================================
 * 神农大战绿豆 · 水稻绘制 v2
 * 统一语言：绿色稻叶 + 金黄稻穗 + 粗描边 + 大眼睛
 * 约定：原点 = 格子中心，向上约 -62，向下约 +44
 * ========================================================================= */
(function (SG) {
  'use strict';
  const D = SG.D, U = SG.U;
  const INK = '#2c2118';

  const Art = SG.Art = SG.Art || {};

  /* ------------------------------ 零件 ------------------------------ */
  function shadow(ctx, rx = 30, ry = 9, a = 0.2, y = 40) {
    ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(40,28,16,' + a + ')'; ctx.fill();
  }
  function soil(ctx, y = 37, rx = 33) {
    ctx.beginPath(); ctx.ellipse(0, y, rx, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7d5228'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, y - 3.5, rx * .8, 6.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#a3703c'; ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(i * 10, y + 2 + (i % 2) * 2, 2.2, 0, 7);
      ctx.fillStyle = 'rgba(60,38,16,.3)'; ctx.fill();
    }
  }
  // 稻叶：粗壮、带中脉
  function blade(ctx, x, y, len, ang, w, hi = '#8fd44a', lo = '#3f7d1f') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, lo); g.addColorStop(1, hi);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * .55, -w, len, w * .12);
    ctx.quadraticCurveTo(len * .5, w * .8, 0, 0);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 0); ctx.quadraticCurveTo(len * .55, -w * .15, len * .92, w * .05);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }
  // 稻穗（成串的金黄颗粒，带垂头）
  function ear(ctx, x, y, len, ang, t, col = '#ffd166', sway = .04) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.sin(t * 2 + x * .01) * sway);
    // 穗轴
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * .18, -len * .55, len * .06, -len);
    ctx.strokeStyle = '#b8902e'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
    // 颗粒
    const n = 6;
    for (let i = 0; i < n; i++) {
      const p = .2 + i * .16;
      const px = len * .16 * p - len * .12 * p * p;
      const py = -len * p;
      const sz = 3.6 * (1 - p * .3);
      D.grain(ctx, px - 5, py + 1, sz, sz * 2, -.55, col, '#9a6f1e');
      D.grain(ctx, px + 5, py, sz, sz * 2, .55, col, '#9a6f1e');
    }
    // 穗尖
    D.grain(ctx, len * .05, -len, 2.6, 6, 0, '#fff0b8', '#9a6f1e');
    ctx.restore();
  }
  function face(ctx, x, y, t, o = {}) {
    o = o || {};
    const blink = (Math.sin(t * 1.6 + (o.seed || 0) * 2.1) > .965) ? 1 : 0;
    D.eyes(ctx, x, y, o.gap || 10, o.r || 6, o.look == null ? .55 : o.look, blink);
    ctx.beginPath();
    const m = o.mouth || 'smile';
    if (m === 'smile') ctx.arc(x, y + 11, 5.5, .12 * Math.PI, .88 * Math.PI);
    else if (m === 'open') { ctx.ellipse(x, y + 11, 4, 4.8, 0, 0, 7); ctx.fillStyle = '#7a2f24'; ctx.fill(); }
    else if (m === 'flat') { ctx.moveTo(x - 5, y + 11); ctx.lineTo(x + 5, y + 11); }
    else { ctx.moveTo(x - 5, y + 11); ctx.quadraticCurveTo(x, y + 15, x + 5, y + 11); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
    if (o.blush !== false) {
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath(); ctx.ellipse(x + s * (o.gap || 10) * 1.9, y + 7, 4.5, 2.8, 0, 0, 7);
        ctx.fillStyle = 'rgba(235,120,120,.35)'; ctx.fill();
      }
    }
  }

  /* ==================================================================
   * 1. 水稻射手
   * ================================================================== */
  Art.rice_shooter = function (ctx, t, o) {
    const fire = o.fire || 0;
    const sway = Math.sin(t * 2.1 + (o.seed || 0)) * .05;
    shadow(ctx, 30, 9);
    soil(ctx, 37, 32);
    blade(ctx, -3, 31, 36, -2.62 + sway, 12);
    blade(ctx, 3, 32, 32, -.55 + sway, 11);
    ctx.save();
    ctx.translate(-fire * 6, 0);
    // 主茎
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.quadraticCurveTo(-3 + sway * 14, 4, 1, -18);
    ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 5.5; ctx.strokeStyle = '#63ac36'; ctx.stroke();
    // 枪管：横置的稻穗头
    ctx.save();
    ctx.translate(3, -30);
    ctx.rotate(-.12 + sway * .6);
    // 穗身
    const g = ctx.createLinearGradient(-18, -12, 26, 12);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(.45, '#ffd166'); g.addColorStop(1, '#d9a227');
    ctx.beginPath();
    ctx.moveTo(-17, -12);
    ctx.quadraticCurveTo(6, -18, 22, -8);
    ctx.quadraticCurveTo(26, 0, 22, 8);
    ctx.quadraticCurveTo(6, 18, -17, 12);
    ctx.quadraticCurveTo(-23, 0, -17, -12);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 枪口
    ctx.beginPath(); ctx.ellipse(22, 0, 4.6, 7.4, 0, 0, 7);
    ctx.fillStyle = '#6b4a1f'; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(23, 0, 2, 4, 0, 0, 7);
    ctx.fillStyle = '#2c1c0c'; ctx.fill();
    // 稻粒纹
    for (let i = 0; i < 4; i++) {
      D.grain(ctx, -12 + i * 8, -6, 2.8, 5, -.4, '#fff6cf', '#b8902e');
      D.grain(ctx, -10 + i * 8, 6, 2.6, 4.6, .4, '#f7d98a', '#b8902e');
    }
    // 准星
    ctx.beginPath(); ctx.arc(12, 0, 3, 0, 7);
    ctx.fillStyle = 'rgba(192,57,43,.85)'; ctx.fill();
    ctx.restore();
    // 脸
    face(ctx, -1, -4, t, { gap: 9, r: 6, mouth: 'smile', seed: o.seed });
    // 小手
    ctx.beginPath(); ctx.moveTo(-9, 8); ctx.lineTo(-18, 2);
    ctx.lineWidth = 3.2; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
    // 枪口火花
    if (fire > .5) {
      const a = (fire - .5) / .5;
      ctx.save(); ctx.globalAlpha = a;
      for (let i = 0; i < 5; i++) {
        D.star(ctx, 44 + U.rand(0, 14), -30 + U.rand(-9, 9), U.rand(3, 7), 5, .4);
        ctx.fillStyle = U.pick(['#ffe08a', '#ffb03a', '#fff']); ctx.fill();
      }
      ctx.restore();
    }
  };

  /* ==================================================================
   * 2. 烤鸡祭坛
   * ================================================================== */
  Art.rice_altar = function (ctx, t, o) {
    shadow(ctx, 32, 9);
    // 石台
    for (let i = 0; i < 3; i++) {
      const w = 46 - i * 9, y = 35 - i * 11;
      D.rr(ctx, -w / 2, y - 10, w, 11, 3);
      ctx.fillStyle = i % 2 ? '#cfc2a8' : '#ded2b8'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    }
    // 红布
    D.rr(ctx, -25, -2, 50, 9, 3);
    ctx.fillStyle = '#b5432f'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    // 烤鸡
    const bob = Math.sin(t * 2) * 1.6;
    ctx.save(); ctx.translate(0, -10 + bob);
    D.ell(ctx, 0, 4, 24, 6); ctx.fillStyle = '#fff7e6'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    if (SG.Art && SG.Art.drawChicken) SG.Art.drawChicken(ctx, -1, -13, 58, t, 1.45);
    else D.drumstick(ctx, -2, -2, 1.45, t);
    // 配菜
    ctx.beginPath(); ctx.arc(-19, 2, 5, 0, 7); ctx.fillStyle = '#7cc23a'; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(-13, 5, 3.6, 0, 7); ctx.fillStyle = '#c0392b'; ctx.fill(); ctx.stroke();
    ctx.restore();
    // 热气
    for (let i = 0; i < 3; i++) {
      const ph = (t * .75 + i * .33) % 1;
      ctx.beginPath();
      ctx.arc(-10 + i * 10 + Math.sin(ph * 6 + i) * 3, -34 - ph * 26, 4 + ph * 5, 0, 7);
      ctx.fillStyle = 'rgba(255,255,255,' + (0.34 * (1 - ph)) + ')'; ctx.fill();
    }
    // 香
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.moveTo(i * 24, 24); ctx.lineTo(i * 26, -4);
      ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(i * 26, -5, 2, 0, 7);
      ctx.fillStyle = 'rgba(255,120,60,' + (.5 + .5 * Math.sin(t * 4 + i)) + ')'; ctx.fill();
    }
    // 光晕
    const gg = ctx.createRadialGradient(0, -12, 4, 0, -12, 46);
    gg.addColorStop(0, 'rgba(255,214,120,.3)'); gg.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, -12, 46, 0, 7); ctx.fill();
  };

  /* ==================================================================
   * 3. 水稻城墙
   * ================================================================== */
  Art.rice_wall = function (ctx, t, o) {
    shadow(ctx, 36, 10);
    const shake = o.hurt ? Math.sin(t * 40) * 2 : 0;
    ctx.save(); ctx.translate(shake, 0);
    const rows = [{ y: 22, w: 78, h: 24 }, { y: -1, w: 72, h: 24 }, { y: -23, w: 62, h: 22 }];
    rows.forEach((r, i) => {
      D.rr(ctx, -r.w / 2, r.y - r.h / 2, r.w, r.h, 10);
      const g = ctx.createLinearGradient(0, r.y - r.h / 2, 0, r.y + r.h / 2);
      g.addColorStop(0, i === 0 ? '#f0d79a' : '#f7e2ab');
      g.addColorStop(1, '#c9a35c');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      // 草杆端面
      for (let k = -4; k <= 4; k++) {
        ctx.beginPath();
        ctx.arc(k * (r.w / 9), r.y, 2.4, 0, 7);
        ctx.fillStyle = 'rgba(255,240,190,.5)'; ctx.fill();
        ctx.strokeStyle = 'rgba(140,100,40,.5)'; ctx.lineWidth = .8; ctx.stroke();
      }
      // 捆绳
      ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 2.8;
      [-r.w * .3, r.w * .3].forEach(x => {
        ctx.beginPath(); ctx.moveTo(x, r.y - r.h / 2 - 1); ctx.lineTo(x, r.y + r.h / 2 + 1); ctx.stroke();
      });
      ctx.strokeStyle = 'rgba(150,110,50,.35)'; ctx.lineWidth = 1.4;
      for (let k = -3; k <= 3; k++) {
        ctx.beginPath(); ctx.moveTo(k * 10, r.y - r.h / 2 + 3); ctx.lineTo(k * 10 + (i % 2 ? 2 : -2), r.y + r.h / 2 - 3); ctx.stroke();
      }
    });
    // 脸
    face(ctx, 0, -24, t, { gap: 11, r: 6.4, mouth: o.hurt ? 'open' : 'flat', seed: 1 });
    // 小旗
    ctx.beginPath(); ctx.moveTo(26, -26); ctx.lineTo(26, -50);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(26, -50); ctx.lineTo(48 + Math.sin(t * 4) * 3, -44); ctx.lineTo(26, -37);
    ctx.closePath(); ctx.fillStyle = '#c0392b'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    D.text(ctx, '墙', 35, -44, { size: 10, align: 'center', color: '#fff' });
    ctx.restore();
  };

  /* ==================================================================
   * 4. 水稻加农炮
   * ================================================================== */
  Art.rice_cannon = function (ctx, t, o) {
    const fire = o.fire || 0;
    shadow(ctx, 34, 9);
    soil(ctx, 38, 30);
    // 轮子
    [-19, 17].forEach((x, i) => {
      const y = 26 - i * 2;
      ctx.beginPath(); ctx.arc(x, y, 12, 0, 7);
      ctx.fillStyle = '#a9743f'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.strokeStyle = '#6b4a1f'; ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(k * 1.57 + t * .6) * 9, y + Math.sin(k * 1.57 + t * .6) * 9); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fillStyle = '#6b4a1f'; ctx.fill();
    });
    // 炮身
    ctx.save();
    ctx.translate(-fire * 10, -2);
    ctx.rotate(-.07);
    const g = ctx.createLinearGradient(0, -17, 0, 11);
    g.addColorStop(0, '#d6ef9c'); g.addColorStop(.55, '#8fce4d'); g.addColorStop(1, '#4f8f2c');
    D.rr(ctx, -26, -17, 60, 28, 12);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 竹节
    ctx.strokeStyle = 'rgba(60,100,30,.45)'; ctx.lineWidth = 2;
    [-10, 6, 18].forEach(x => { ctx.beginPath(); ctx.moveTo(x, -15); ctx.lineTo(x, 9); ctx.stroke(); });
    // 炮口
    D.rr(ctx, 26, -14, 16, 22, 6);
    ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(42, -3, 3.6, 7, 0, 0, 7);
    ctx.fillStyle = '#2c1c0c'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(41.5, -3, 6, 9, 0, 0, 7);
    ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 2; ctx.stroke();
    // 装饰稻穗
    ear(ctx, -20, -14, 22, -.95, t);
    // 脸
    face(ctx, 0, -2, t, { gap: 9, r: 5.6, mouth: 'flat', seed: 3 });
    ctx.restore();
    // 炮口火花
    if (fire > .5) {
      const a = (fire - .5) / .5;
      ctx.save(); ctx.globalAlpha = a;
      for (let i = 0; i < 6; i++) {
        D.star(ctx, 50 + U.rand(0, 16), -4 + U.rand(-10, 10), U.rand(3, 8), 5, .4);
        ctx.fillStyle = U.pick(['#ffe08a', '#ffb03a', '#fff']); ctx.fill();
      }
      ctx.restore();
    }
  };

  /* ==================================================================
   * 5. 冰红茶藤
   * ================================================================== */
  Art.ice_tea_vine = function (ctx, t, o) {
    shadow(ctx, 30, 9);
    soil(ctx, 37, 28);
    // 藤
    ctx.beginPath();
    ctx.moveTo(-15, 34); ctx.bezierCurveTo(-25, 12, -16, -6, -7, -14);
    ctx.moveTo(15, 34); ctx.bezierCurveTo(25, 14, 17, -4, 8, -14);
    ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#4a8f2f'; ctx.stroke();
    // 冰叶
    blade(ctx, -17, 16, 22, -2.2, 7, '#9be7b0', '#2f7a4a');
    blade(ctx, 17, 14, 20, -.9, 7, '#9be7b0', '#2f7a4a');
    // 瓶
    ctx.save();
    ctx.translate(0, -12 + Math.sin(t * 1.7) * 2);
    ctx.rotate(Math.sin(t * 1.2) * .04);
    D.teaBottle(ctx, 0, 0, 1.7, t, 1);
    // 眼睛画在瓶身
    face(ctx, 0, 6, t, { gap: 7, r: 4.4, mouth: 'smile', seed: 4, blush: false });
    ctx.restore();
    // 冰晶
    for (let i = 0; i < 4; i++) {
      const a = t * .7 + i * 1.7;
      const x = Math.cos(a) * 28, y = Math.sin(a) * 19 - 16;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -5.5); ctx.lineTo(4.4, 0); ctx.lineTo(0, 5.5); ctx.lineTo(-4.4, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(190,240,255,.9)'; ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = '#3a7bd5'; ctx.stroke();
      ctx.restore();
    }
    // 冷雾
    for (let i = 0; i < 3; i++) {
      const ph = (t * .5 + i * .33) % 1;
      ctx.beginPath();
      ctx.arc(-16 + i * 16, 8 - ph * 30, 4 + ph * 7, 0, 7);
      ctx.fillStyle = 'rgba(205,245,255,' + (.26 * (1 - ph)) + ')'; ctx.fill();
    }
  };

  /* ==================================================================
   * 6. 稻穗地雷
   * ================================================================== */
  Art.rice_mine = function (ctx, t, o) {
    shadow(ctx, 26, 8);
    D.ell(ctx, 0, 31, 29, 12); ctx.fillStyle = '#7d5228'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    D.ell(ctx, 0, 27, 21, 7); ctx.fillStyle = '#a3703c'; ctx.fill();
    // 稻穗
    ear(ctx, -3, 24, 32, -.12, t, '#ffd166');
    blade(ctx, -5, 28, 17, -2.3, 6);
    blade(ctx, 5, 28, 15, -.8, 6);
    // 引信
    ctx.beginPath(); ctx.moveTo(7, 22); ctx.quadraticCurveTo(18, 14, 13, 3);
    ctx.strokeStyle = '#6b4a1f'; ctx.lineWidth = 2.6; ctx.stroke();
    // 红灯
    const blink = .5 + .5 * Math.sin(t * 8);
    ctx.beginPath(); ctx.arc(13, 1, 5, 0, 7);
    ctx.fillStyle = 'rgba(255,70,45,' + (.45 + blink * .55) + ')'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(13, 1, 2, 0, 7); ctx.fillStyle = '#ffe08a'; ctx.fill();
    ctx.beginPath(); ctx.arc(13, 1, 9 + blink * 5, 0, 7);
    ctx.fillStyle = 'rgba(255,90,50,' + (0.13 * blink) + ')'; ctx.fill();
    // 小字
    D.text(ctx, '雷', 0, 40, { size: 9, align: 'center', color: 'rgba(60,40,20,.55)' });
  };

  /* ==================================================================
   * 7. 绿豆投手
   * ================================================================== */
  Art.mung_lobber = function (ctx, t, o) {
    const fire = o.fire || 0;
    shadow(ctx, 33, 9);
    soil(ctx, 38, 28);
    // 支架
    ctx.beginPath(); ctx.moveTo(-17, 33); ctx.lineTo(-7, -4); ctx.moveTo(17, 33); ctx.lineTo(7, -4);
    ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#a9743f'; ctx.stroke();
    // 弹篮
    ctx.save();
    ctx.translate(0, -16 + Math.sin(t * 2.2) * (fire ? 0 : 1.6));
    ctx.rotate(fire * -.45);
    ctx.beginPath();
    ctx.ellipse(0, 0, 23, 12, 0, 0, Math.PI);
    ctx.fillStyle = '#c9a35c'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 23, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#8a6320'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    // 绿豆
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(-14 + i * 9, -5, 4.4, 5, .2, 0, 7);
      ctx.fillStyle = i % 2 ? '#7bbf4a' : '#98d45f'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    }
    // 脸
    face(ctx, 0, 12, t, { gap: 7.5, r: 4.6, mouth: 'smile', seed: 5 });
    ctx.restore();
  };

  /* ==================================================================
   * 8. 稻浪冲锋
   * ================================================================== */
  Art.rice_wave = function (ctx, t, o) {
    const fire = o.fire || 0;
    shadow(ctx, 32, 9);
    soil(ctx, 38, 29);
    ctx.save();
    ctx.translate(-fire * 8, 0);
    blade(ctx, -12, 31, 32, -2.5, 12, '#9adf55', '#3f7d1f');
    blade(ctx, -2, 33, 27, -1.85, 10, '#9adf55', '#3f7d1f');
    // 茎
    ctx.beginPath();
    ctx.moveTo(-1, 33); ctx.quadraticCurveTo(4, 6, 0, -18);
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#6cb52f'; ctx.stroke();
    face(ctx, 0, -6, t, { gap: 9, r: 5.6, mouth: 'flat', seed: 6 });
    ear(ctx, 1, -22, 26, .1, t);
    // 卷起的浪叶
    ctx.beginPath();
    ctx.moveTo(6, -6);
    ctx.quadraticCurveTo(28, -22, 20, -2);
    ctx.quadraticCurveTo(30, 8, 14, 14);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#a8e05f'; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
    // 浪花
    if (fire > .1) {
      ctx.save(); ctx.globalAlpha = Math.min(1, fire * 2.4);
      for (let k = 0; k < 3; k++) {
        const yy = 8 - k * 13;
        ctx.beginPath();
        ctx.moveTo(14, yy);
        ctx.quadraticCurveTo(40 + k * 8, yy - 20 - fire * 10, 62 + k * 10, yy + 2);
        ctx.strokeStyle = 'rgba(255,250,220,' + (.8 - k * .2) + ')';
        ctx.lineWidth = 6 - k * 1.4; ctx.lineCap = 'round'; ctx.stroke();
      }
      ctx.restore();
    }
  };

  /* ==================================================================
   * 9. 稻港十三枪
   * ================================================================== */
  Art.rice_spear = function (ctx, t, o) {
    const fire = o.fire || 0;
    shadow(ctx, 32, 9);
    soil(ctx, 37, 28);
    const specs = [[-16, -2.42, .9], [0, -1.57, 1], [15, -.72, .93]];
    specs.forEach((s, i) => {
      const [x, ang, sc] = s;
      ctx.save();
      ctx.translate(x, 31);
      ctx.rotate(ang + fire * .06);
      ctx.scale(sc, sc);
      ctx.translate(0, -fire * 8);
      // 枪杆
      D.rr(ctx, -3, -58, 6, 62, 3);
      ctx.fillStyle = '#c9a35c'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      // 枪头
      ctx.beginPath();
      ctx.moveTo(0, -72); ctx.lineTo(7, -55); ctx.lineTo(0, -47); ctx.lineTo(-7, -55); ctx.closePath();
      ctx.fillStyle = '#eef1f6'; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      // 红缨
      ctx.beginPath();
      ctx.moveTo(0, -50); ctx.quadraticCurveTo(-9, -44, -7, -34);
      ctx.moveTo(0, -50); ctx.quadraticCurveTo(9, -44, 7, -34);
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
      ctx.restore();
    });
    // 脸
    face(ctx, 0, 7, t, { gap: 8, r: 5.2, mouth: 'flat', seed: 7 });
    // 挂饰
    ear(ctx, 17, 15, 20, -.3, t);
  };

  /* ==================================================================
   * 10. 光合作用塔
   * ================================================================== */
  Art.rice_sun = function (ctx, t, o) {
    shadow(ctx, 30, 9);
    soil(ctx, 37, 26);
    blade(ctx, -8, 33, 28, -2.5, 10);
    blade(ctx, 8, 33, 26, -.7, 10);
    blade(ctx, 0, 33, 24, -1.6, 9, '#b6ea6a', '#3f7d1f');
    const pulse = 1 + Math.sin(t * 2) * .03;
    ctx.save();
    ctx.translate(0, -12 + Math.sin(t * 1.6) * 2);
    ctx.scale(pulse, pulse);
    // 稻穗光芒
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * .22;
      ctx.save();
      ctx.translate(Math.cos(a) * 30, Math.sin(a) * 30);
      ctx.rotate(a + Math.PI / 2);
      D.grain(ctx, 0, 0, 4, 9, 0, 'rgba(255,225,130,.95)', '#c9931e');
      ctx.restore();
    }
    // 花盘
    const g = ctx.createRadialGradient(-6, -7, 3, 0, 0, 25);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(.55, '#f5c542'); g.addColorStop(1, '#d9a227');
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 稻粒花心
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      D.grain(ctx, Math.cos(a) * 13, Math.sin(a) * 13, 3, 5.4, a + 1.57, '#c0842a', '#7a4a18');
    }
    face(ctx, 0, 0, t, { gap: 7.5, r: 5.2, mouth: 'open', seed: 8 });
    ctx.restore();
  };

  /* ==================================================================
   * 11. 野猪骑手
   * ================================================================== */
  Art.boar_rider = function (ctx, t, o) {
    const img = SG.Assets && SG.Assets.images && SG.Assets.images.boar;
    shadow(ctx, 38, 10);
    const bob = Math.sin(t * 3) * 2;
    ctx.save();
    ctx.translate(0, bob);
    if (img && img.complete && img.width) {
      ctx.save();
      ctx.scale(.185, .185);
      ctx.rotate(-.03);
      ctx.drawImage(img, -256, -230, 512, 512);
      ctx.restore();
      // 稻绳缰绳
      ctx.beginPath(); ctx.moveTo(-4, -18); ctx.quadraticCurveTo(10, -22, 18, -10);
      ctx.strokeStyle = '#f6cf72'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
      // 小稻帽
      ctx.save(); ctx.translate(-16, -26); ctx.rotate(-.16);
      ctx.beginPath(); ctx.ellipse(0, 0, 21, 7, 0, 0, 7); ctx.fillStyle = '#e8cf8a'; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(0, -17, 15, 0); ctx.closePath();
      ctx.fillStyle = '#f0daa0'; ctx.fill(); ctx.stroke();
      ctx.restore();
      // 鞍上的稻穗
      ear(ctx, 6, -10, 22, -.2, t);
    } else {
      D.ell(ctx, 0, 2, 34, 24); ctx.fillStyle = '#8a7d72'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      D.ell(ctx, -24, -4, 16, 14); ctx.fillStyle = '#a99c90'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-34, 2, 6, 4, 0, 0, 7); ctx.fillStyle = '#f0a3b0'; ctx.fill(); ctx.stroke();
      face(ctx, -22, -8, t, { gap: 6, r: 4, mouth: 'flat' });
    }
    ctx.restore();
    if (o.fire) {
      for (let i = 0; i < 3; i++) {
        D.star(ctx, -42 - i * 8, 18 + U.rand(-6, 6), 4 + U.rand(0, 3), 4, .4);
        ctx.fillStyle = 'rgba(255,220,140,.8)'; ctx.fill();
      }
    }
  };

  /* ==================================================================
   * 12. 水稻高达
   * ================================================================== */
  Art.rice_gundam = function (ctx, t, o) {
    const fire = o.fire || 0;
    shadow(ctx, 34, 10);
    ctx.save();
    ctx.translate(-fire * 4, 0);
    // 腿
    [-13, 13].forEach(x => {
      D.rr(ctx, x - 6, 12, 12, 24, 4);
      ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      D.rr(ctx, x - 8, 32, 16, 7, 3);
      ctx.fillStyle = '#5b5145'; ctx.fill(); ctx.stroke();
    });
    // 身体
    D.rr(ctx, -22, -20, 44, 36, 8);
    const g = ctx.createLinearGradient(0, -20, 0, 16);
    g.addColorStop(0, '#e6ffb8'); g.addColorStop(.5, '#8fce4d'); g.addColorStop(1, '#4f8f2c');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 胸甲纹
    ctx.beginPath(); ctx.moveTo(-6, 8); ctx.quadraticCurveTo(0, -8, 6, 8);
    ctx.strokeStyle = '#e8ffb0'; ctx.lineWidth = 2.4; ctx.stroke();
    // 肩炮
    D.rr(ctx, 16, -26, 16, 14, 4);
    ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(33, -19, 4, 0, 7); ctx.fillStyle = '#3a2a16'; ctx.fill();
    // 头
    D.rr(ctx, -14, -44, 28, 24, 8);
    ctx.fillStyle = '#d9f7a0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    const pulse = .6 + .4 * Math.sin(t * 4);
    ctx.save();
    ctx.shadowColor = '#5ff0ff'; ctx.shadowBlur = 12 * pulse;
    ctx.beginPath(); ctx.ellipse(0, -32, 9, 5.2, 0, 0, 7);
    ctx.fillStyle = '#6ff6ff'; ctx.fill();
    ctx.restore();
    ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -58);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -59, 3, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.stroke();
    blade(ctx, -20, -12, 22, 2.5, 8, '#8ed44f', '#3f7d1f');
    ctx.restore();
    if (fire > .2) {
      ctx.save(); ctx.globalAlpha = fire;
      ctx.beginPath(); ctx.arc(36, -19, 6 + fire * 5, 0, 7);
      ctx.fillStyle = 'rgba(120,240,255,.8)'; ctx.fill();
      ctx.restore();
    }
  };

  /* ==================================================================
   * 13. 超级战神稻
   * ================================================================== */
  Art.warrior_rice = function (ctx, t, o) {
    const fire = o.fire || 0;
    const pulse = 1 + Math.sin(t * 2.4) * .025;
    // 地面光环
    ctx.save();
    const auraR = 54 + Math.sin(t * 3) * 5;
    const aura = ctx.createRadialGradient(0, 12, 8, 0, 12, auraR);
    aura.addColorStop(0, 'rgba(255,255,220,.55)');
    aura.addColorStop(.45, 'rgba(150,255,220,.24)');
    aura.addColorStop(1, 'rgba(150,200,255,0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.ellipse(0, 20, auraR, 25, 0, 0, 7); ctx.fill();
    ctx.restore();
    // 彩虹环
    ctx.save();
    ctx.translate(0, -8);
    ctx.rotate(t * .45);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 46 - i * 7, 14 - i * 2.6, i * .5, 0, Math.PI * 2);
      ctx.strokeStyle = ['rgba(255,120,180,.55)', 'rgba(120,220,255,.5)', 'rgba(255,230,120,.55)'][i];
      ctx.lineWidth = 2.6; ctx.stroke();
    }
    ctx.restore();
    // 披风
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-16, -12);
    ctx.quadraticCurveTo(-48 - Math.sin(t * 3) * 6, 8, -36 - Math.sin(t * 2) * 5, 40);
    ctx.quadraticCurveTo(-16, 30, -8, 8);
    ctx.closePath();
    const cg = ctx.createLinearGradient(-42, 0, 0, 32);
    cg.addColorStop(0, '#ff6b9d'); cg.addColorStop(1, '#c0392b');
    ctx.fillStyle = cg; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.scale(pulse, pulse);
    // 腿
    [-12, 12].forEach(x => {
      ctx.beginPath(); ctx.moveTo(x, 36); ctx.quadraticCurveTo(x + 2, 22, x, 9);
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = '#9adf4f'; ctx.stroke();
      D.rr(ctx, x - 9, 34, 18, 8, 4);
      ctx.fillStyle = '#ffd166'; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    });
    // 身体（金甲）
    D.rr(ctx, -22, -24, 44, 40, 11);
    const bg = ctx.createLinearGradient(-20, -24, 20, 16);
    bg.addColorStop(0, '#fff6c4'); bg.addColorStop(.35, '#ffd166'); bg.addColorStop(.72, '#f0a03a'); bg.addColorStop(1, '#b5651d');
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-14, -13 + i * 10);
      ctx.quadraticCurveTo(0, -7 + i * 10, 14, -13 + i * 10);
      ctx.strokeStyle = 'rgba(140,80,20,.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    // 胸口稻徽
    ctx.save();
    ctx.shadowColor = '#fff2a0'; ctx.shadowBlur = 10;
    ear(ctx, 0, 9, 21, 0, t, '#fff6c4');
    ctx.restore();
    // 肩甲
    [-1, 1].forEach(s => {
      ctx.beginPath();
      ctx.ellipse(s * 25, -18, 10.5, 8.5, s * .3, 0, 7);
      ctx.fillStyle = '#ffe08a'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 25, -18, 3.6, 0, 7);
      ctx.fillStyle = '#ff5a8a'; ctx.fill();
    });
    // 头
    D.circ(ctx, 0, -36, 18);
    const hg = ctx.createRadialGradient(-6, -42, 3, 0, -36, 19);
    hg.addColorStop(0, '#fffbe0'); hg.addColorStop(1, '#ffd166');
    ctx.fillStyle = hg; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save();
    ctx.shadowColor = '#9ffcff'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.ellipse(-6.5, -37, 4.8, 3.1, -.15, 0, 7); ctx.fillStyle = '#6ff6ff'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(6.5, -37, 4.8, 3.1, .15, 0, 7); ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-4, -28); ctx.quadraticCurveTo(0, -25, 4, -28);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    // 王冠
    ctx.beginPath();
    ctx.moveTo(-14, -48); ctx.lineTo(-9.5, -59); ctx.lineTo(-4, -50); ctx.lineTo(0, -63);
    ctx.lineTo(4, -50); ctx.lineTo(9.5, -59); ctx.lineTo(14, -48); ctx.closePath();
    ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -52, 2.2, 0, 7); ctx.fillStyle = '#ff5a8a'; ctx.fill();
    // 右手野猪炮
    ctx.save();
    ctx.translate(21, -8);
    ctx.rotate(-.25 - fire * .1);
    D.rr(ctx, 0, -7, 28, 15, 7);
    const gunG = ctx.createLinearGradient(0, -7, 0, 8);
    gunG.addColorStop(0, '#ffe08a'); gunG.addColorStop(1, '#a8622a');
    ctx.fillStyle = gunG; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(29, 0, 5, 7.4, 0, 0, 7);
    ctx.fillStyle = '#f0a3b0'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(27.5, -2.4, 1.4, 0, 7); ctx.fillStyle = '#8a3b2e'; ctx.fill();
    ctx.beginPath(); ctx.arc(27.5, 2.4, 1.4, 0, 7); ctx.fill();
    ctx.restore();
    ctx.restore();

    // 环绕稻粒
    for (let i = 0; i < 5; i++) {
      const a = t * 1.2 + i * 1.256;
      const x = Math.cos(a) * 42, y = Math.sin(a) * 17 - 12;
      D.grain(ctx, x, y, 2.8, 5.4, a, '#fff6c4', '#c0842a');
    }
    if (o.fire) {
      for (let i = 0; i < 6; i++) {
        const a = U.rand(0, 6.28), r = U.rand(10, 42);
        D.star(ctx, Math.cos(a) * r, Math.sin(a) * r * .7 - 12, U.rand(2, 5), 4, .4);
        ctx.fillStyle = 'rgba(255,255,200,.9)'; ctx.fill();
      }
    }
  };

  /* ==================================================================
   * 入口
   * ================================================================== */
  Art.drawPlant = function (ctx, id, cx, cy, t, o) {
    o = o || {};
    const fn = Art[id];
    if (!fn) return;
    ctx.save();
    ctx.translate(cx, cy);
    const s = o.scale || 1;
    ctx.scale(s, s);
    // V1.2：霸稻是 3×3 巨型立绘；缩略图/商店/选卡默认缩小，战斗中传 big:true 保持巨型尺寸
    if (id === 'rice_overlord' && !o.big) ctx.scale(.38, .38);
    fn(ctx, t, o);
    ctx.restore();

    if (o.frozen) {
      ctx.save();
      ctx.globalAlpha = .26;
      ctx.beginPath(); ctx.arc(cx, cy - 4, 40 * s, 0, 7);
      ctx.fillStyle = '#9fe8ff'; ctx.fill();
      ctx.restore();
    }
    if (o.redhot) {
      ctx.save();
      ctx.globalAlpha = .28 + .12 * Math.sin(t * 10);
      ctx.beginPath(); ctx.arc(cx, cy - 4, 42 * s, 0, 7);
      ctx.fillStyle = '#ff5a3a'; ctx.fill();
      ctx.restore();
    }
    if (o.enhanced) {
      ctx.save();
      ctx.globalAlpha = .6;
      ctx.strokeStyle = '#ffd873';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -t * 30;
      ctx.beginPath(); ctx.arc(cx, cy - 2, 46 * s, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        const a = t * 2 + i * 2.1;
        D.star(ctx, cx + Math.cos(a) * 42 * s, cy - 12 + Math.sin(a) * 15, 4, 4, .4);
        ctx.fillStyle = 'rgba(255,236,150,.9)'; ctx.fill();
      }
    }
  };
})(window.SG);
