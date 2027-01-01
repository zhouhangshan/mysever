/* =========================================================================
 * 神农大战绿豆 · V1.2.0 DLC 程序化美术
 * 在 art2.js 之后加载：为 9 种新水稻、王大 / 蛋怪 / 5 个新精英补上立绘
 * ========================================================================= */
(function (SG) {
  'use strict';
  const Art = SG.Art, D = SG.D, U = SG.U;
  const INK = '#2b1d0f';

  function bean(ctx, x, y, rx, ry, col, tilt) {
    const g = ctx.createRadialGradient(x - rx * .35, y - ry * .45, 2, x, y, rx * 1.35);
    g.addColorStop(0, U.mix(col, '#ffffff', .32));
    g.addColorStop(.55, col);
    g.addColorStop(1, U.mix(col, '#000000', .35));
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, tilt || 0, 0, 7);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  }
  function face(ctx, x, y, r, opts) {
    opts = opts || {};
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + s * r * 1.05, y, r * .72, r, 0, 0, 7);
      ctx.fillStyle = opts.eye || '#fff'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + s * r * 1.05 + (opts.look || 0), y + 1, r * .34, 0, 7);
      ctx.fillStyle = opts.pupil || '#2b1d0f'; ctx.fill();
    }
    if (opts.brow) {
      ctx.strokeStyle = opts.browCol || INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(x - r * 1.8, y - r * 1.5); ctx.lineTo(x - r * .4, y - r * 1.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + r * 1.8, y - r * 1.5); ctx.lineTo(x + r * .4, y - r * 1.1); ctx.stroke();
    }
    if (opts.mouth === 'smile') { ctx.beginPath(); ctx.arc(x, y + r * 1.2, r * 1.0, .15, Math.PI - .15); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke(); }
    else if (opts.mouth === 'angry') { ctx.beginPath(); ctx.arc(x, y + r * 2.1, r * 1.0, Math.PI + .25, Math.PI * 2 - .25); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke(); }
  }
  function legs(ctx, x, col, ph, spread) {
    spread = spread || 10;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + s * spread, -6 + Math.sin((ph || 0) + s) * 2, 4.2, 9, s * .1, 0, 7);
      ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
  function aura(ctx, color, r, y) {
    const g = ctx.createRadialGradient(0, y || -50, 8, 0, y || -50, r);
    g.addColorStop(0, U.rgba(color, .22 + .06 * Math.sin(Date.now() / 500)));
    g.addColorStop(1, U.rgba(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, y || -50, r, 0, 7); ctx.fill();
  }

  /* =============================== 新水稻 =============================== */
  Art.rice_true = function (ctx, t, o) {
    const sway = Math.sin(t * 2.2) * .05;
    ctx.save(); ctx.rotate(sway);
    // 小土堆
    ctx.beginPath(); ctx.ellipse(0, -1, 17, 5, 0, 0, 7); ctx.fillStyle = 'rgba(110,84,48,.45)'; ctx.fill();
    // 三根稻茎
    for (const dx of [-10, 1, 11]) {
      const h = dx === 1 ? 46 : 36;
      ctx.strokeStyle = '#4f8f2c'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(dx, -2); ctx.quadraticCurveTo(dx + 3, -h * .55, dx - 2, -h); ctx.stroke();
      // 叶
      ctx.beginPath(); ctx.moveTo(dx, -h * .35); ctx.quadraticCurveTo(dx + 14, -h * .55, dx + 17, -h * .2); ctx.quadraticCurveTo(dx + 8, -h * .35, dx, -h * .35); ctx.fillStyle = '#6fae3f'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = '#3c6a22'; ctx.stroke();
      // 稻穗
      for (let i = 0; i < 4; i++) D.grain(ctx, dx - 2 + (i % 2 ? 4 : -3), -h - i * 5, 2.2, 4.6, (i % 2 ? .45 : -.45), '#fff0b8', '#9a6f1e');
    }
    // 小脸（真的水稻……吗？）
    face(ctx, 1, -20, 2.9, { mouth: 'smile', eye: '#fffdf0' });
    ctx.restore();
  };

  Art.rice_reaver = function (ctx, t, o) {
    aura(ctx, '#9be7ff', 64, -50);
    // 身后虚影
    for (let i = 3; i >= 1; i--) {
      ctx.save(); ctx.globalAlpha = .1 + .05 * i;
      ctx.beginPath(); ctx.moveTo(-18 - i * 8, -4); ctx.quadraticCurveTo(-20 - i * 8, -72, 0, -78); ctx.quadraticCurveTo(20 + i * 8, -72, 18 + i * 8, -4); ctx.closePath();
      ctx.fillStyle = '#7ef0d0'; ctx.fill();
      ctx.restore();
    }
    // 斗篷
    ctx.beginPath(); ctx.moveTo(-26, -3); ctx.quadraticCurveTo(-30, -60, -8, -72); ctx.quadraticCurveTo(0, -84, 8, -72); ctx.quadraticCurveTo(30, -60, 26, -3); ctx.closePath();
    const g = ctx.createLinearGradient(0, -80, 0, 0); g.addColorStop(0, '#5a5a66'); g.addColorStop(1, '#2c2c34');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#16161c'; ctx.stroke();
    // 兜帽内部
    ctx.beginPath(); ctx.ellipse(0, -62, 13, 15, 0, 0, 7); ctx.fillStyle = '#17171d'; ctx.fill();
    // 眼睛
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 5, -64, 2.6, 1.8, 0, 0, 7); ctx.fillStyle = '#9be7ff'; ctx.fill(); }
    // 长刀
    ctx.save(); ctx.translate(26, -28); ctx.rotate(-.22 + Math.sin(t * 2.4) * .06);
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(7, 2); ctx.lineTo(12, -78); ctx.lineTo(4, -88); ctx.lineTo(-2, -78); ctx.closePath();
    ctx.fillStyle = '#e4e8ee'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#3a3a46'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(5, -78); ctx.lineTo(2, -4); ctx.stroke();
    D.rr(ctx, -7, -4, 16, 7, 3); ctx.fillStyle = '#b680ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
    // 刀气
    if (Math.sin(t * 3) > .75) { ctx.strokeStyle = 'rgba(190,230,255,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(38, -70); ctx.quadraticCurveTo(56, -40, 40, -10); ctx.stroke(); }
  };

  Art.rice_overlord = function (ctx, t, o) {
    aura(ctx, '#ffd166', 150, -120);
    // 稻穗王座
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * 46, -6); ctx.rotate(s * .18);
      ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 20, -90, s * 8, -180); ctx.stroke();
      for (let i = 0; i < 7; i++) D.grain(ctx, s * (10 + i * 1.3), -186 + i * 15, 8, 15, s * .5, '#ffe08a', '#9a6f1e');
      ctx.restore();
    }
    // 王座底座
    ctx.beginPath(); ctx.ellipse(0, -6, 96, 22, 0, 0, 7); ctx.fillStyle = '#6b4a1e'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    // 金色稻神本体
    bean(ctx, 0, -110, 76, 92, '#f2c14d');
    // 头顶稻穗
    for (let i = -3; i <= 3; i++) {
      ctx.save(); ctx.translate(i * 15, -178 + Math.abs(i) * 5); ctx.rotate(i * .13);
      ctx.strokeStyle = '#7bc043'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -12); ctx.stroke();
      D.grain(ctx, 0, -18, 6, 13, i * .2, '#fff3b0', '#9a6f1e');
      D.grain(ctx, -6, -6, 5, 11, -.5, '#ffe08a', '#9a6f1e');
      D.grain(ctx, 6, -6, 5, 11, .5, '#ffe08a', '#9a6f1e');
      ctx.restore();
    }
    // 金色王冠
    ctx.beginPath(); ctx.moveTo(-44, -170); ctx.lineTo(-34, -208); ctx.lineTo(-16, -184); ctx.lineTo(0, -220); ctx.lineTo(16, -184); ctx.lineTo(34, -208); ctx.lineTo(44, -170); ctx.closePath();
    ctx.fillStyle = '#ffe08a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#7a4a10'; ctx.stroke();
    // 眉眼
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 26, -120, 13, 16, 0, 0, 7); ctx.fillStyle = '#fffbe8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 26, -118, 7, 0, 7); ctx.fillStyle = '#5a3010'; ctx.fill();
      ctx.strokeStyle = '#5a3010'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(s * 44, -150); ctx.lineTo(s * 13, -139); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-18, -78); ctx.lineTo(0, -70); ctx.lineTo(18, -78); ctx.strokeStyle = '#5a3010'; ctx.lineWidth = 5; ctx.fillStyle = 'none';
    // 稻穗胡须
    for (let s = -1; s <= 1; s += 2) { ctx.strokeStyle = '#fff0b8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s * 20, -84); ctx.quadraticCurveTo(s * 46, -76, s * 52, -42); ctx.stroke(); }
    // 时间光环
    ctx.strokeStyle = 'rgba(255,224,138,.5)'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -t * 20;
    ctx.beginPath(); ctx.arc(0, -110, 118 + Math.sin(t * 2) * 4, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  };

  Art.rice_icy = function (ctx, t, o) {
    aura(ctx, '#9be7ff', 56, -48);
    // 冰晶底座
    for (let i = -2; i <= 2; i++) {
      ctx.save(); ctx.translate(i * 13, -4); ctx.rotate(i * .3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(6, -16); ctx.lineTo(0, -40 - Math.abs(i) * 5); ctx.lineTo(-6, -16); ctx.closePath();
      const g = ctx.createLinearGradient(0, 0, 0, -40); g.addColorStop(0, 'rgba(120,200,255,.45)'); g.addColorStop(1, 'rgba(230,250,255,.95)');
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#4d9fd0'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
    // 茎与冰球
    ctx.strokeStyle = '#7ad4ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-6, -30, 0, -50); ctx.stroke();
    const r = 22 + Math.sin(t * 3) * 1.5;
    const g = ctx.createRadialGradient(-6, -62, 2, 0, -54, r);
    g.addColorStop(0, '#f4fdff'); g.addColorStop(.55, '#a8e6ff'); g.addColorStop(1, '#3b9ad8');
    ctx.beginPath(); ctx.arc(0, -54, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#2c7bb0'; ctx.stroke();
    // 雪花
    ctx.save(); ctx.translate(0, -54); ctx.rotate(t * .4); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-r * .65, 0); ctx.lineTo(r * .65, 0); ctx.stroke(); }
    ctx.restore();
    // 小脸
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 7, -56, 2.6, 3.6, 0, 0, 7); ctx.fillStyle = '#164a6a'; ctx.fill(); }
    // 环绕冰弹
    for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * 32, -54 + Math.sin(a) * 14, 3, 0, 7); ctx.fillStyle = '#d6f6ff'; ctx.fill(); }
  };

  Art.rice_bomb = function (ctx, t, o) {
    const beat = (Math.sin(t * 15) * .5 + .5);
    const s = 1 + beat * .18;
    ctx.save(); ctx.scale(s, s);
    // 烟灰底座
    ctx.beginPath(); ctx.ellipse(0, -3, 28, 10, 0, 0, 7); ctx.fillStyle = '#3a3632'; ctx.fill(); ctx.strokeStyle = '#1e1c1a'; ctx.lineWidth = 2; ctx.stroke();
    // 灰烬堆
    ctx.beginPath(); ctx.moveTo(-26, -2); ctx.quadraticCurveTo(-22, -48, 0, -55); ctx.quadraticCurveTo(22, -48, 26, -2); ctx.closePath();
    const g = ctx.createLinearGradient(0, -55, 0, 0); g.addColorStop(0, '#6a6258'); g.addColorStop(1, '#2f2b27');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#161412'; ctx.stroke();
    // 裂纹与火光
    ctx.strokeStyle = 'rgba(255,110,40,' + (.55 + beat * .4) + ')'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-8, -48); ctx.lineTo(-2, -30); ctx.lineTo(-10, -18); ctx.moveTo(10, -46); ctx.lineTo(5, -26); ctx.lineTo(12, -12); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -34, 9, 12, 0, 0, 7); ctx.fillStyle = 'rgba(255,140,50,' + (.25 + beat * .4) + ')'; ctx.fill();
    // 眼睛
    for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * 8, -30, 3.2, 4, 0, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 1.4; ctx.stroke(); }
    // 火星
    for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.7; ctx.beginPath(); ctx.arc(Math.cos(a) * 20, -46 - (i % 2) * 14 + Math.sin(a * 2) * 4, 2, 0, 7); ctx.fillStyle = '#ffb03a'; ctx.fill(); }
    ctx.restore();
  };

  Art.rice_turret = function (ctx, t, o) {
    // 木架
    D.rr(ctx, -32, -14, 64, 14, 4); ctx.fillStyle = '#7a5324'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#5f3f1a'; ctx.fillRect(-24, -20, 8, 18); ctx.fillRect(16, -20, 8, 18);
    D.rr(ctx, -6, -64, 12, 54, 4); ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    // 横梁
    ctx.save(); ctx.translate(0, -56); ctx.rotate(Math.sin(t * 1.6) * .08);
    D.rr(ctx, -44, -6, 88, 11, 5); ctx.fillStyle = '#9a6f1e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    // 投掷臂与烤鸡
    ctx.strokeStyle = '#d9a23a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, -2); ctx.lineTo(-48, -26); ctx.stroke();
    // 烤鸡
    ctx.save(); ctx.translate(-50, -32); ctx.rotate(-.3);
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 12, 0, 0, 7); ctx.fillStyle = '#e8a04a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(22, -12); ctx.strokeStyle = '#f4e3b0'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(16, -14, 3, 0, 7); ctx.fillStyle = '#fff3d0'; ctx.fill();
    ctx.restore();
    // 右侧配重
    D.rr(ctx, 22, -20, 20, 15, 4); ctx.fillStyle = '#5a3a1a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    // 小脸与稻叶
    ctx.beginPath(); ctx.ellipse(-18, -12, 10, 5, -.4, 0, 7); ctx.fillStyle = '#6fae3f'; ctx.fill();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 6, -48, 2.4, 3.2, 0, 0, 7); ctx.fillStyle = '#1a1208'; ctx.fill(); }
  };

  Art.rice_spicy = function (ctx, t, o) {
    aura(ctx, '#ff8a3a', 58, -40);
    // 绿色菜叶
    ctx.beginPath(); ctx.ellipse(0, -3, 34, 10, 0, 0, 7); ctx.fillStyle = '#5a9c36'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    for (let s = -1; s <= 1; s += 2) { ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(s * 30, -22, s * 42, -2); ctx.quadraticCurveTo(s * 24, 0, 0, -3); ctx.fillStyle = '#72b845'; ctx.fill(); ctx.strokeStyle = '#2f5b1c'; ctx.lineWidth = 1.6; ctx.stroke(); }
    // 烤鸡身体
    const bob = Math.sin(t * 2.4) * 2;
    ctx.save(); ctx.translate(0, bob);
    ctx.beginPath(); ctx.ellipse(0, -42, 30, 26, -.1, 0, 7);
    const g = ctx.createRadialGradient(-10, -52, 3, 0, -40, 38); g.addColorStop(0, '#ffd27a'); g.addColorStop(.55, '#e2832c'); g.addColorStop(1, '#9a3f12');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#4a1f08'; ctx.stroke();
    // 鸡翅
    ctx.save(); ctx.translate(-26, -42); ctx.rotate(-.5 + Math.sin(t * 5) * .08);
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 8, 0, 0, 7); ctx.fillStyle = '#f0a04a'; ctx.fill(); ctx.strokeStyle = '#4a1f08'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    // 鸡腿骨
    ctx.beginPath(); ctx.moveTo(20, -44); ctx.lineTo(36, -52); ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(38, -53, 4, 0, 7); ctx.fillStyle = '#fffbe8'; ctx.fill(); ctx.strokeStyle = '#4a1f08'; ctx.lineWidth = 1.4; ctx.stroke();
    // 脸
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 9, -50, 4, 5, 0, 0, 7); ctx.fillStyle = '#fffdf0'; ctx.fill(); ctx.strokeStyle = '#4a1f08'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.beginPath(); ctx.arc(s * 9, -50, 2, 0, 7); ctx.fillStyle = '#2b1d0f'; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-8, -36); ctx.quadraticCurveTo(0, -30, 8, -36); ctx.strokeStyle = '#4a1f08'; ctx.lineWidth = 2; ctx.fillStyle = 'none'; ctx.stroke();
    // 小辣椒
    ctx.save(); ctx.translate(-26, -60); ctx.rotate(-.5); ctx.beginPath(); ctx.ellipse(0, 0, 4, 11, 0, 0, 7); ctx.fillStyle = '#e03a2a'; ctx.fill(); ctx.strokeStyle = '#6a1a10'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
    ctx.restore();
    // 热气
    for (let i = 0; i < 3; i++) {
      const a = t * 2 + i * 2.1; const x = -16 + i * 16, y = -76 - (Math.sin(a) * .5 + .5) * 14;
      ctx.beginPath(); ctx.ellipse(x, y, 4, 7, .2, 0, 7); ctx.fillStyle = 'rgba(255,200,150,' + (.22 + .12 * Math.sin(a)) + ')'; ctx.fill();
    }
  };

  Art.wangda_chicken = function (ctx, t, o) {
    aura(ctx, '#ffd166', 78, -48);
    // 盘子
    ctx.beginPath(); ctx.ellipse(0, -3, 44, 13, 0, 0, 7); ctx.fillStyle = '#f2e6ce'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -5, 34, 9, 0, 0, 7); ctx.fillStyle = '#fff9ec'; ctx.fill();
    // 大烤鸡
    ctx.save(); ctx.translate(0, -2 + Math.sin(t * 2) * 2);
    ctx.beginPath(); ctx.ellipse(0, -42, 38, 31, -.08, 0, 7);
    const g = ctx.createRadialGradient(-14, -54, 4, 0, -40, 48); g.addColorStop(0, '#fff0b0'); g.addColorStop(.45, '#ffbf4d'); g.addColorStop(1, '#b85f16');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#5a2a08'; ctx.stroke();
    // 鸡翅
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * 34, -42); ctx.rotate(s * (-.5 + Math.sin(t * 5) * .1));
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 10, 0, 0, 7); ctx.fillStyle = '#f2b04e'; ctx.fill(); ctx.strokeStyle = '#5a2a08'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
    }
    // 鸡腿
    ctx.save(); ctx.translate(24, -44); ctx.rotate(-.2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, -6); ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(33, -7, 5, 0, 7); ctx.fillStyle = '#fffbe8'; ctx.fill(); ctx.strokeStyle = '#5a2a08'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
    // 脸（得意）
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 11, -52, 5, 6, 0, 0, 7); ctx.fillStyle = '#fffdf0'; ctx.fill(); ctx.strokeStyle = '#5a2a08'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.beginPath(); ctx.arc(s * 12, -52, 2.4, 0, 7); ctx.fillStyle = '#3a1c08'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, -40, 12, .2, Math.PI - .2); ctx.strokeStyle = '#5a2a08'; ctx.lineWidth = 2.4; ctx.stroke();
    // 闪电
    ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(40, -78); ctx.lineTo(32, -64); ctx.lineTo(40, -64); ctx.lineTo(33, -50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-42, -70); ctx.lineTo(-34, -58); ctx.lineTo(-42, -58); ctx.lineTo(-35, -46); ctx.stroke();
    ctx.restore();
    // 环绕光点
    for (let i = 0; i < 6; i++) { const a = t * 1.2 + i * 1.05; ctx.beginPath(); ctx.arc(Math.cos(a) * 52, -48 + Math.sin(a) * 20, 3, 0, 7); ctx.fillStyle = i % 2 ? '#ffe08a' : '#ff9b4a'; ctx.fill(); }
  };

  Art.monster_rice = function (ctx, t, o) {
    aura(ctx, '#c9a0ff', 58, -46);
    // 紫色斗篷
    ctx.beginPath(); ctx.moveTo(-22, -2); ctx.quadraticCurveTo(-28, -58, 0, -72); ctx.quadraticCurveTo(28, -58, 22, -2); ctx.closePath();
    const g = ctx.createLinearGradient(0, -72, 0, 0); g.addColorStop(0, '#6a4a9a'); g.addColorStop(1, '#2c1f44');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#170f24'; ctx.stroke();
    // 脸与面具
    ctx.beginPath(); ctx.ellipse(0, -55, 16, 18, 0, 0, 7); ctx.fillStyle = '#f2e6ff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#2c1f44'; ctx.stroke();
    // 单眼面具
    ctx.beginPath(); ctx.ellipse(0, -58, 10, 7, 0, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = '#2c1f44'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -58, 3, 6, 0, 0, 7); ctx.fillStyle = '#3a1a5a'; ctx.fill();
    // 卡牌扇
    ctx.save(); ctx.translate(24, -38); ctx.rotate(-.22 + Math.sin(t * 2) * .05);
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(i * 7, -i * 5); ctx.rotate(i * .28);
      D.rr(ctx, -9, -13, 18, 26, 3); ctx.fillStyle = '#fff8e8'; ctx.fill(); ctx.strokeStyle = '#3a1a5a'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = i === 1 ? '#c0392b' : '#3a1a5a'; ctx.beginPath(); ctx.arc(0, -1, 3.4, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    // 礼帽
    D.rr(ctx, -22, -84, 44, 9, 4); ctx.fillStyle = '#241638'; ctx.fill(); ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 1.6; ctx.stroke();
    D.rr(ctx, -14, -100, 28, 20, 5); ctx.fillStyle = '#3a2558'; ctx.fill(); ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 1.6; ctx.stroke();
    D.rr(ctx, -14, -84, 28, 5, 2); ctx.fillStyle = '#ffd166'; ctx.fill();
    // 小稻叶
    ctx.beginPath(); ctx.ellipse(-18, -20, 12, 6, -.6, 0, 7); ctx.fillStyle = '#6fae3f'; ctx.fill(); ctx.strokeStyle = '#2f5b1c'; ctx.lineWidth = 1.4; ctx.stroke();
  };

  /* =============================== 新绿豆 / 精英 =============================== */
  Art.douzong_qiangzhe = function (ctx, t, o) {
    const bob = Math.sin(t * 2.2) * 5;
    // 云
    ctx.save(); ctx.globalAlpha = .75;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-16 + i * 16, -4 + Math.sin(t * 2 + i) * 2, 16, 7, 0, 0, 7); ctx.fillStyle = '#dff0ff'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = '#8ab4d0'; ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.translate(0, bob);
    // 灰色长袍
    ctx.beginPath(); ctx.moveTo(-30, -26); ctx.quadraticCurveTo(-20, -70, 0, -62); ctx.quadraticCurveTo(20, -70, 30, -26); ctx.lineTo(20, -10); ctx.lineTo(-20, -10); ctx.closePath();
    const g = ctx.createLinearGradient(0, -70, 0, -10); g.addColorStop(0, '#9aa6b4'); g.addColorStop(1, '#5a6572');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    // 头
    bean(ctx, 0, -72, 20, 23, '#9bb7c9');
    face(ctx, 0, -74, 4, { brow: true, mouth: 'angry', browCol: '#26323a' });
    // 白发 / 长须
    ctx.strokeStyle = '#eef4f8'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -62); ctx.quadraticCurveTo(-14, -40, -8, -26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -62); ctx.quadraticCurveTo(14, -40, 8, -26); ctx.stroke();
    // 炸弹
    ctx.beginPath(); ctx.arc(30, -34, 9, 0, 7); ctx.fillStyle = '#2a2a33'; ctx.fill(); ctx.strokeStyle = '#0f0f14'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = '#c9a25a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(36, -42); ctx.quadraticCurveTo(42, -50, 38, -56); ctx.stroke();
    ctx.beginPath(); ctx.arc(38, -57, 2.4, 0, 7); ctx.fillStyle = '#ffb03a'; ctx.fill();
    ctx.restore();
  };

  Art.xiaohuangche = function (ctx, t, o) {
    // 黄色小车
    D.rr(ctx, -34, -22, 68, 22, 8); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    D.rr(ctx, -22, -38, 34, 18, 6); ctx.fillStyle = '#ffe680'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 22, -2, 10, 0, 7); ctx.fillStyle = '#2c2c34'; ctx.fill(); ctx.strokeStyle = '#0f0f14'; ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); ctx.arc(s * 22, -2, 4, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); }
    // 豆司机
    bean(ctx, 0, -56, 17, 20, '#e8c23a');
    face(ctx, 0, -58, 3.4, { brow: true, mouth: 'angry' });
    // 小剑
    ctx.save(); ctx.translate(26, -50); ctx.rotate(-.3 + Math.sin(t * 3) * .1);
    ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(6, 0); ctx.lineTo(8, -46); ctx.lineTo(3, -56); ctx.lineTo(-2, -46); ctx.closePath(); ctx.fillStyle = '#e8f0ff'; ctx.fill(); ctx.strokeStyle = '#3a4654'; ctx.lineWidth = 1.8; ctx.stroke();
    D.rr(ctx, -5, -2, 12, 5, 2); ctx.fillStyle = '#5a6a7a'; ctx.fill();
    ctx.restore();
    // 速度线
    ctx.strokeStyle = 'rgba(255,230,120,.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-46 - i * 5, -52 + i * 14); ctx.lineTo(-64 - i * 5, -52 + i * 14); ctx.stroke(); }
  };

  Art.fenghao_douluo = function (ctx, t, o) {
    aura(ctx, '#ffb03a', 64, -52);
    const rings = Math.max(0, (o.rings == null ? 9 : o.rings));
    // 脚下龙卷
    ctx.strokeStyle = 'rgba(201,160,255,.35)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, -6 - i * 6, 30 - i * 5, 7, 0, 0, 7); ctx.stroke(); }
    // 魂环（在身后）
    for (let i = 0; i < Math.min(9, rings); i++) {
      ctx.save(); ctx.translate(0, -26 - i * 6.2); ctx.rotate(Math.sin(t * 1.2 + i) * .08);
      ctx.beginPath(); ctx.ellipse(0, -14, 40 - i * 2.2, 11, 0, 0, 7);
      ctx.strokeStyle = i % 3 === 0 ? '#ffe08a' : i % 3 === 1 ? '#c9a0ff' : '#ff9b6b'; ctx.lineWidth = 3.2; ctx.globalAlpha = .8; ctx.stroke();
      ctx.restore();
    }
    bean(ctx, 0, -56, 21, 25, '#8a63b8');
    // 紫金冠
    ctx.beginPath(); ctx.moveTo(-16, -76); ctx.lineTo(-10, -92); ctx.lineTo(-3, -80); ctx.lineTo(4, -96); ctx.lineTo(11, -80); ctx.lineTo(18, -92); ctx.lineTo(16, -76); ctx.closePath(); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    face(ctx, 0, -58, 4, { brow: true, mouth: 'angry' });
    // 手臂
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 18, -58); ctx.quadraticCurveTo(s * 34, -44, s * 28, -30); ctx.strokeStyle = '#6a4a98'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); }
  };

  Art.huangdouyuan = function (ctx, t, o) {
    legs(ctx, 0, '#b8a33a', o.walk || t, 13);
    // 粗壮身体
    bean(ctx, 0, -48, 28, 34, '#e0c04a');
    // 强壮手臂
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * 28, -48); ctx.rotate(s * (-.5 + Math.sin(t * 3) * .1));
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 22, 0, 0, 7); ctx.fillStyle = '#d4b23a'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 20, 9, 0, 7); ctx.fillStyle = '#f0d66a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
    face(ctx, 0, -56, 5, { brow: true, mouth: 'angry', look: 1 });
    // 头顶毛发
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 6, -80); ctx.lineTo(i * 10, -92); ctx.lineTo(i * 2, -82); ctx.closePath(); ctx.fillStyle = '#9a7a1a'; ctx.fill(); }
    // 大棒
    ctx.save(); ctx.translate(38, -54); ctx.rotate(.5 + Math.sin(t * 2.6) * .15);
    D.rr(ctx, -4, -46, 8, 48, 3); ctx.fillStyle = '#7a5324'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -50, 12, 0, 7); ctx.fillStyle = '#9a6f2a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  };

  Art.douzhan_shengfo = function (ctx, t, o) {
    aura(ctx, '#ffd166', 66, -60);
    // 莲花座
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * 12, -4, 11, 8, i * .25, 0, 7); ctx.fillStyle = i % 2 ? '#ffd8a8' : '#ffe6c0'; ctx.fill(); ctx.strokeStyle = '#b07a3a'; ctx.lineWidth = 1.6; ctx.stroke(); }
    // 金色身体
    bean(ctx, 0, -62, 25, 32, '#f2c14d');
    // 袈裟
    ctx.strokeStyle = '#b5651d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-18, -70); ctx.lineTo(14, -28); ctx.stroke(); ctx.beginPath(); ctx.moveTo(18, -70); ctx.lineTo(-14, -28); ctx.stroke();
    // 法相光晕
    ctx.strokeStyle = 'rgba(255,224,138,.85)'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(0, -72, 42 + Math.sin(t * 2) * 2, 0, 7); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = t * .5 + i * Math.PI / 6; ctx.beginPath(); ctx.arc(Math.cos(a) * 42, -72 + Math.sin(a) * 42, 2.4, 0, 7); ctx.fillStyle = '#fff3b0'; ctx.fill(); }
    // 平静的脸
    face(ctx, 0, -66, 4.4, { mouth: 'smile', eye: '#fff9e8' });
    // 头顶戒疤 / 金冠
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * 7, -88, 2.2, 0, 7); ctx.fillStyle = '#b5651d'; ctx.fill(); }
    // 法杖
    ctx.save(); ctx.translate(32, -50); ctx.rotate(.15);
    D.rr(ctx, -2, -62, 5, 72, 2); ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -66, 9, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  };

  Art.wangda = function (ctx, t, o) {
    ctx.save(); ctx.scale(.58, .58);
    aura(ctx, '#ffd166', 130, -110);
    const bob = Math.sin(t * 1.6) * 3;
    ctx.save(); ctx.translate(0, bob);
    // 红光讲台 / 底座
    ctx.beginPath(); ctx.ellipse(0, -3, 76, 16, 0, 0, 7); ctx.fillStyle = '#5a2a16'; ctx.fill(); ctx.strokeStyle = '#2b130a'; ctx.lineWidth = 3; ctx.stroke();
    D.rr(ctx, -66, -34, 132, 34, 8); ctx.fillStyle = '#7a4422'; ctx.fill(); ctx.strokeStyle = '#2b130a'; ctx.lineWidth = 3; ctx.stroke();
    D.rr(ctx, -48, -24, 96, 16, 4); ctx.fillStyle = '#a86a33'; ctx.fill();
    // 西装身体
    ctx.beginPath(); ctx.moveTo(-44, -58); ctx.quadraticCurveTo(-52, -150, 0, -158); ctx.quadraticCurveTo(52, -150, 44, -58); ctx.closePath();
    const suit = ctx.createLinearGradient(0, -158, 0, -58); suit.addColorStop(0, '#3a4252'); suit.addColorStop(1, '#1c2029');
    ctx.fillStyle = suit; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0e1116'; ctx.stroke();
    // 白衬衫与红领带
    ctx.beginPath(); ctx.moveTo(-22, -152); ctx.lineTo(0, -118); ctx.lineTo(22, -152); ctx.closePath(); ctx.fillStyle = '#f4f1e6'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-7, -144); ctx.lineTo(7, -144); ctx.lineTo(5, -104); ctx.lineTo(0, -94); ctx.lineTo(-5, -104); ctx.closePath(); ctx.fillStyle = '#c0392b'; ctx.fill(); ctx.strokeStyle = '#5a1a12'; ctx.lineWidth = 1.8; ctx.stroke();
    // 颈与头
    ctx.fillStyle = '#e8c39a'; ctx.fillRect(-11, -166, 22, 14);
    bean(ctx, 0, -186, 46, 50, '#f0d0a0');
    // 头发（地中海+两侧）
    ctx.fillStyle = '#1c1a18';
    ctx.beginPath(); ctx.ellipse(-42, -204, 15, 28, .25, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(42, -204, 15, 28, -.25, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -234, 36, 12, 0, Math.PI, 0); ctx.fill();
    // 眼镜
    ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(-17, -190, 15, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(17, -190, 15, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -190); ctx.lineTo(2, -190); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(-17, -190, 13, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(17, -190, 13, 0, 7); ctx.fill();
    // 眼睛（严肃）
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 17, -190, 4.2, 5.6, 0, 0, 7); ctx.fillStyle = '#20180f'; ctx.fill(); ctx.beginPath(); ctx.arc(s * 16, -192, 1.5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
    ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.moveTo(-32, -214); ctx.lineTo(-8, -206); ctx.stroke(); ctx.beginPath(); ctx.moveTo(32, -214); ctx.lineTo(8, -206); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-13, -164); ctx.quadraticCurveTo(0, -156, 13, -164); ctx.strokeStyle = '#5a2a1a'; ctx.lineWidth = 3.4; ctx.fillStyle = 'none'; ctx.stroke();
    // 左手教鞭
    ctx.save(); ctx.translate(52, -118); ctx.rotate(.35 + Math.sin(t * 1.8) * .05);
    D.rr(ctx, -5, -2, 10, 112, 4); ctx.fillStyle = '#e8c39a'; ctx.fill(); ctx.strokeStyle = '#2b1d0f'; ctx.lineWidth = 2; ctx.stroke();
    D.rr(ctx, -4, -44, 8, 46, 3); ctx.fillStyle = '#d9a23a'; ctx.fill(); ctx.strokeStyle = '#5a3a12'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
    // 右手粉笔
    ctx.save(); ctx.translate(-54, -118); ctx.rotate(-.4);
    D.rr(ctx, -4, -4, 8, 34, 3); ctx.fillStyle = '#f4f1e6'; ctx.fill(); ctx.strokeStyle = '#2b1d0f'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
    // 漂浮的粉笔灰
    for (let i = 0; i < 6; i++) { const a = t * .8 + i * 1.05; ctx.beginPath(); ctx.arc(Math.cos(a) * 70, -120 + Math.sin(a * 1.3) * 46, 2.2, 0, 7); ctx.fillStyle = 'rgba(255,248,220,.6)'; ctx.fill(); }
    // 背后黑板 / 光环
    ctx.save(); ctx.globalAlpha = .16;
    D.rr(ctx, -92, -250, 184, 80, 10); ctx.fillStyle = '#1f4a3a'; ctx.fill(); ctx.strokeStyle = '#d9a23a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    ctx.restore();
    ctx.restore();
  };

  Art.wangda_egg = function (ctx, t, o) {
    const wob = Math.sin(t * 8) * .05;
    ctx.save(); ctx.rotate(wob);
    // 影子被 drawZombie 画在外部；这里画蛋
    const g = ctx.createRadialGradient(-9, -50, 3, 0, -38, 42);
    g.addColorStop(0, '#fffaf0'); g.addColorStop(.65, '#f2e2bc'); g.addColorStop(1, '#c9a86a');
    ctx.beginPath(); ctx.ellipse(0, -38, 27, 37, 0, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#7a5a2a'; ctx.stroke();
    // 裂纹
    ctx.strokeStyle = '#a06a2a'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(-14, -58); ctx.lineTo(-6, -48); ctx.lineTo(-12, -38); ctx.lineTo(-2, -30); ctx.moveTo(14, -48); ctx.lineTo(6, -38); ctx.lineTo(12, -26); ctx.stroke();
    // 生气的眼睛
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 9, -42, 5, 6.5, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#5a3a12'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 9, -41, 2.2, 0, 7); ctx.fillStyle = '#2b1d0f'; ctx.fill();
      ctx.strokeStyle = '#5a3a12'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(s * 16, -51); ctx.lineTo(s * 4, -47); ctx.stroke();
    }
    ctx.restore();
  };

  // 新精英/蛋怪的通用外观参数（未单独写立绘的走通用豆子；不影响已定义的专属立绘）
  ['douzong_qiangzhe', 'xiaohuangche', 'fenghao_douluo', 'huangdouyuan', 'douzhan_shengfo', 'wangda_egg', 'wangda'].forEach(function (id) {
    if (!SG.ZOMBIE_ART[id] && SG.ZOMBIES && SG.ZOMBIES[id]) {
      SG.ZOMBIE_ART[id] = { color: id === 'wangda_egg' ? '#f2e2bc' : (id === 'huangdouyuan' ? '#e0c04a' : id === 'douzhan_shengfo' ? '#f2c14d' : '#8a94a8') };
    }
  });
})(window.SG);
