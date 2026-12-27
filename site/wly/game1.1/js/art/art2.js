/* =========================================================================
 * 神农大战绿豆 · 美术 v2：新增水稻 / 绿豆 / Boss / 品质光效
 * 依赖 art/plants.js 与 art/zombies.js 里定义的 CG 绘制风格
 * ========================================================================= */
(function (SG) {
  'use strict';
  const D = SG.D, U = SG.U, INK = '#2c2118';
  const Art = SG.Art = SG.Art || {};

  function shadow(ctx, rx = 30, ry = 9, y = 40) {
    ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(40,28,16,.2)'; ctx.fill();
  }
  function soil(ctx, y = 37, rx = 31) {
    ctx.beginPath(); ctx.ellipse(0, y, rx, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7d5228'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, y - 3, rx * .8, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#a3703c'; ctx.fill();
  }
  function blade(ctx, x, y, len, ang, w, hi = '#8fd44a', lo = '#3f7d1f') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, lo); g.addColorStop(1, hi);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * .55, -w, len, w * .12); ctx.quadraticCurveTo(len * .5, w * .8, 0, 0);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }
  function face(ctx, x, y, t, o = {}) {
    const blink = (Math.sin(t * 1.6 + (o.seed || 0) * 2.1) > .965) ? 1 : 0;
    D.eyes(ctx, x, y, o.gap || 10, o.r || 6, o.look == null ? .5 : o.look, blink);
    ctx.beginPath();
    const m = o.mouth || 'smile';
    if (m === 'smile') ctx.arc(x, y + 11, 5.5, .12 * Math.PI, .88 * Math.PI);
    else if (m === 'open') { ctx.ellipse(x, y + 11, 4, 5, 0, 0, 7); ctx.fillStyle = '#7a2f24'; ctx.fill(); }
    else if (m === 'flat') { ctx.moveTo(x - 5, y + 11); ctx.lineTo(x + 5, y + 11); }
    else { ctx.moveTo(x - 5, y + 11); ctx.quadraticCurveTo(x, y + 15, x + 5, y + 11); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
  }
  function stem(ctx, topY = -18, color = '#63ac36') {
    ctx.beginPath(); ctx.moveTo(0, 32); ctx.quadraticCurveTo(-3, 6, 1, topY);
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.stroke();
  }
  function glow(ctx, color, r = 46, x = 0, y = -16) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  /* ======================= 新命名水稻 ======================= */
  Art.rice_base = function (ctx, t, o) {
    // 倒灌底座：一团根须托着稻穗，底部光环
    glow(ctx, 'rgba(182,128,255,.45)', 48, 0, 14);
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + Math.sin(t + i) * .1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, 10);
      ctx.quadraticCurveTo(Math.cos(a) * 28, 18, Math.cos(a) * 38, 26 + Math.sin(a) * 4);
      ctx.strokeStyle = '#5f8a3a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
    }
    D.ell(ctx, 0, 16, 34, 16); ctx.fillStyle = '#8a5c33'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    D.ell(ctx, 0, 12, 26, 10); ctx.fillStyle = '#d9a227'; ctx.fill(); ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 2; ctx.stroke();
    // 倒灌的稻穗（朝下）
    for (let i = -1; i <= 1; i++) {
      for (let k = 0; k < 4; k++) D.grain(ctx, i * 14, -2 + k * 8, 3.4, 7, i * .2, '#ffe08a', '#9a6f1e');
    }
    face(ctx, 0, 52, t, { gap: 6, r: 3.5, mouth: 'smile' });
    ctx.restore();
  };

  Art.rice_harvest = function (ctx, t, o) {
    shadow(ctx, 30, 9);
    glow(ctx, 'rgba(255,214,90,.6)', 48, 0, -14);
    // 金色稻捆
    D.rr(ctx, -22, -8, 44, 42, 12);
    const g = ctx.createLinearGradient(0, -8, 0, 34);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(1, '#d9a227');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = -1; i <= 1; i++) for (let k = 0; k < 4; k++) D.grain(ctx, i * 12, 0 + k * 8, 3.2, 6.4, i * .2, '#fff0b8', '#9a6f1e');
    face(ctx, 0, -2 + 16, t, { gap: 9, r: 5.4, mouth: 'smile' });
    for (let i = 0; i < 4; i++) {
      const a = t * 2 + i * 1.57;
      D.star(ctx, Math.cos(a) * 32, -12 + Math.sin(a) * 16, 4, 4, .45);
      ctx.fillStyle = 'rgba(255,240,150,.9)'; ctx.fill();
    }
  };

  Art.rice_sky = function (ctx, t, o) {
    shadow(ctx, 32, 9);
    soil(ctx, 37, 30);
    blade(ctx, -6, 32, 30, -2.4, 9);
    blade(ctx, 6, 32, 28, -.7, 9);
    stem(ctx, -34, '#7fb84a');
    // 光环
    ctx.save(); ctx.translate(0, -58 + (o.rising ? -8 : 0));
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 8, 0, 0, 7);
    ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    // 头
    D.circ(ctx, 0, -32, 20);
    const g = ctx.createRadialGradient(-6, -38, 3, 0, -32, 22);
    g.addColorStop(0, '#fffbe0'); g.addColorStop(1, '#c9e88a');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    face(ctx, 0, -32, t, { gap: 9, r: 5.8, mouth: 'flat' });
    // 三只眼睛似的光点
    for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.arc(i * 10, -44, 2.4, 0, 7); ctx.fillStyle = '#6ff6ff'; ctx.fill(); }
  };

  Art.rice_panda = function (ctx, t, o) {
    shadow(ctx, 30, 9);
    soil(ctx, 37, 29);
    blade(ctx, -4, 32, 28, -2.4, 9);
    blade(ctx, 5, 32, 26, -.7, 8);
    stem(ctx, -20, '#6cb52f');
    // 熊猫头标记
    ctx.save(); ctx.translate(0, 6);
    face(ctx, 0, -6, t, { gap: 9, r: 5.6, mouth: 'flat' });
    // 黑眼圈
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 9, -8, 6.5, 8, i * .2, 0, 7);
      ctx.strokeStyle = '#2c2c2c'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, 8, 9, 6, 0, 0, 7); ctx.fillStyle = '#e8e8e8'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    // 头顶竹笋
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(6, -34, 0, -42); ctx.quadraticCurveTo(-6, -34, 0, -22);
    ctx.fillStyle = '#9ad46a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  };

  Art.rice_cat = function (ctx, t, o) {
    shadow(ctx, 30, 9);
    soil(ctx, 37, 29);
    blade(ctx, -5, 32, 28, -2.4, 9);
    blade(ctx, 6, 32, 26, -.7, 8);
    stem(ctx, -22, '#6cb52f');
    // 猫耳
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.moveTo(i * 10, -36); ctx.lineTo(i * 22, -52); ctx.lineTo(i * 4, -44); ctx.closePath();
      ctx.fillStyle = '#f3d3b0'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i * 11, -38); ctx.lineTo(i * 18, -48); ctx.lineTo(i * 8, -43); ctx.closePath();
      ctx.fillStyle = '#f0a3b0'; ctx.fill();
    }
    D.circ(ctx, 0, -24, 17);
    ctx.fillStyle = '#f3d3b0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    face(ctx, 0, -25, t, { gap: 8, r: 5.2, mouth: 'smile' });
    // 导弹发射器
    for (let i = -1; i <= 1; i += 2) {
      D.rr(ctx, i * 20 - 5, -8, 10, 22, 3);
      ctx.fillStyle = '#8fce4d'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(i * 20, -9, 4, 0, 7); ctx.fillStyle = '#ffe08a'; ctx.fill(); ctx.stroke();
    }
  };

  Art.rice_ergui = function (ctx, t, o) {
    shadow(ctx, 34, 10);
    // 两个大桂圆般的球
    for (let i = -1; i <= 1; i += 2) {
      D.circ(ctx, i * 15, 4, 22);
      const g = ctx.createRadialGradient(i * 15 - 6, -2, 3, i * 15, 4, 24);
      g.addColorStop(0, '#f7e2ab'); g.addColorStop(1, '#c9a35c');
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      for (let k = 0; k < 3; k++) D.grain(ctx, i * 15 - 8 + k * 8, -2, 2.6, 5, .3, '#fff0b8', '#9a6f1e');
    }
    // 中间绳子
    ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-6, -18); ctx.lineTo(6, 26); ctx.stroke();
    face(ctx, 0, 2, t, { gap: 9, r: 5.6, mouth: 'flat' });
    // 冰红茶瓶小图标
    D.teaBottle(ctx, 26, -22, .75, t, 0);
  };

  Art.rice_eater = function (ctx, t, o) {
    shadow(ctx, 32, 9);
    soil(ctx, 37, 30);
    stem(ctx, -20, '#63ac36');
    // 大嘴身体
    D.ell(ctx, 0, -2, 24, 24); ctx.fillStyle = '#8fce4d'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath();
    const chew = Math.sin(t * 6) * 2;
    ctx.ellipse(0, 8, 16, (o.chewing ? 4 : 9) + chew, 0, 0, Math.PI);
    ctx.fillStyle = '#7a2f24'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    // 牙
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 5 - 2, 8); ctx.lineTo(i * 5, 14); ctx.lineTo(i * 5 + 2, 8);
      ctx.fillStyle = '#fffbe8'; ctx.fill();
    }
    // 眼
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.arc(i * 10, -8, 5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(i * 10 + 2, -8, 2.4, 0, 7); ctx.fillStyle = '#2c2118'; ctx.fill();
    }
    blade(ctx, -18, 24, 20, -2.2, 7);
    blade(ctx, 18, 24, 18, -.9, 7);
  };

  Art.rice_charm = function (ctx, t, o) {
    const pulse = 1 + Math.sin(t * 3) * .06;
    shadow(ctx, 28, 9);
    glow(ctx, 'rgba(255,150,210,.5)', 46, 0, -14);
    soil(ctx, 37, 27);
    stem(ctx, -18, '#8fc95a');
    ctx.save(); ctx.translate(0, -32); ctx.scale(pulse, pulse);
    // 心形
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-24, -4, -18, -24, 0, -12);
    ctx.bezierCurveTo(18, -24, 24, -4, 0, 12);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -20, 0, 12);
    g.addColorStop(0, '#ffb8e0'); g.addColorStop(1, '#ff5fa8');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    face(ctx, 0, -6, t, { gap: 8, r: 4.8, mouth: 'smile' });
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const a = t * 1.5 + i * 2.1;
      D.star(ctx, Math.cos(a) * 30, -24 + Math.sin(a) * 14, 4, 4, .42);
      ctx.fillStyle = 'rgba(255,180,230,.85)'; ctx.fill();
    }
  };

  Art.gift_surprise = function (ctx, t, o) {
    shadow(ctx, 30, 9);
    const wob = Math.sin(t * 3) * .05;
    ctx.save(); ctx.translate(0, 0); ctx.rotate(wob);
    D.rr(ctx, -24, -14, 48, 46, 6);
    const g = ctx.createLinearGradient(0, -14, 0, 32);
    g.addColorStop(0, '#ff8a8a'); g.addColorStop(1, '#c0392b');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 盖子
    D.rr(ctx, -28, -22, 56, 14, 5);
    ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.stroke();
    // 丝带
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-5, -22, 10, 54);
    ctx.beginPath(); ctx.ellipse(-12, -26, 10, 6, -.5, 0, 7); ctx.ellipse(12, -26, 10, 6, .5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(-12, -26, 10, 6, -.5, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(12, -26, 10, 6, .5, 0, 7); ctx.stroke();
    // 问号
    D.text(ctx, '?', 0, 12, { size: 26, align: 'center', color: '#fff7d0', stroke: '#8a3b2e', strokeW: 4, font: '"STKaiti","KaiTi",serif' });
    ctx.restore();
  };
  Art.gift_prank = function (ctx, t, o) {
    shadow(ctx, 30, 9);
    const wob = Math.sin(t * 7) * .1;
    ctx.save(); ctx.rotate(-.08 + wob);
    D.rr(ctx, -22, -10, 44, 42, 6);
    const g = ctx.createLinearGradient(0, -10, 0, 32);
    g.addColorStop(0, '#b6e08a'); g.addColorStop(1, '#4f8f2c');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    D.rr(ctx, -26, -20, 52, 14, 5);
    ctx.fillStyle = '#8a5c33'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-5, -20, 10, 52);
    D.text(ctx, '!', 0, 14, { size: 26, align: 'center', color: '#ffd166', stroke: '#3a2405', strokeW: 4 });
    ctx.restore();
  };
  Art.rende_shield = function (ctx, t, o) {
    const ratio = o.shieldHpRatio == null ? 1 : o.shieldHpRatio;
    const a = .22 + .1 * ratio;
    const g = ctx.createRadialGradient(-8, -18, 6, 0, -4, 52);
    g.addColorStop(0, 'rgba(255,246,190,' + (a + .14) + ')');
    g.addColorStop(.7, 'rgba(255,230,140,' + a + ')');
    g.addColorStop(1, 'rgba(255,220,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, -4, 42, 48, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,160,.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -4, 42, 48, 0, 0, 7); ctx.stroke();
    ctx.save(); ctx.globalAlpha = .55 + .15 * Math.sin(t * 2);
    D.text(ctx, '仁', 0, -6, { size: 26, align: 'center', color: '#fff3c4', stroke: 'rgba(180,140,40,.7)', strokeW: 4, font: '"STKaiti","KaiTi",serif' });
    ctx.restore();
  };

  Art.rice_energy = function (ctx, t, o) {
    shadow(ctx, 34, 9);
    soil(ctx, 37, 30);
    glow(ctx, 'rgba(120,255,220,.45)', 48, 0, -18);
    // 机身
    D.rr(ctx, -24, -22, 48, 40, 10);
    const g = ctx.createLinearGradient(0, -22, 0, 18);
    g.addColorStop(0, '#e6ffb8'); g.addColorStop(.5, '#8fe0a0'); g.addColorStop(1, '#2f9f7a');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 枪管
    for (let i = -1; i <= 1; i++) {
      D.rr(ctx, 22, -12 + i * 8, 22, 6, 3);
      ctx.fillStyle = '#5aa88a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(45, -9 + i * 8, 3, 0, 7); ctx.fillStyle = '#c9fff0'; ctx.fill();
    }
    // 眼睛
    const pulse = .6 + .4 * Math.sin(t * 5);
    ctx.save(); ctx.shadowColor = '#7ff6ff'; ctx.shadowBlur = 12 * pulse;
    ctx.beginPath(); ctx.ellipse(-6, -6, 9, 5, 0, 0, 7); ctx.fillStyle = '#7ff6ff'; ctx.fill(); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    // 电光
    for (let i = 0; i < 3; i++) {
      const ph = t % 1;
      ctx.beginPath(); ctx.moveTo(-8 + i * 8, -24); ctx.lineTo(-4 + i * 8 + Math.sin(t * 20 + i) * 4, -34); ctx.lineTo(-8 + i * 8, -40);
      ctx.strokeStyle = 'rgba(160,255,240,.8)'; ctx.lineWidth = 2; ctx.stroke();
    }
    blade(ctx, -20, 28, 22, -2.3, 8, '#a8f0c0', '#2f7a5a');
    blade(ctx, 18, 28, 20, -.8, 8, '#a8f0c0', '#2f7a5a');
  };

  Art.rice_big = function (ctx, t, o) {
    shadow(ctx, 40, 11);
    glow(ctx, 'rgba(255,214,90,.55)', 58, 0, -18);
    // 大稻：巨大的金色稻穗王冠
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * .9 + i * (Math.PI * .8 / 6);
      const x = Math.cos(a) * 30, y = -10 + Math.sin(a) * 30;
      D.grain(ctx, x, y, 4.4, 10, a + 1.57, i % 2 ? '#ffe08a' : '#fff0b8', '#9a6f1e');
    }
    D.circ(ctx, 0, -10, 24);
    const g = ctx.createRadialGradient(-6, -18, 4, 0, -10, 26);
    g.addColorStop(0, '#fffbe0'); g.addColorStop(1, '#d9a227');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    face(ctx, 0, -10, t, { gap: 10, r: 6, mouth: 'smile' });
    // 底叶
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * .9 + i * (Math.PI * .8 / 5);
      blade(ctx, 0, 20, 34, a, 10, '#ffe08a', '#b8902e');
    }
    D.rr(ctx, -8, 16, 16, 20, 4); ctx.fillStyle = '#d9a227'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    // 金光点
    for (let i = 0; i < 6; i++) {
      const a = t * 1.3 + i * 1.05;
      D.star(ctx, Math.cos(a) * 44, -18 + Math.sin(a) * 26, 3.6, 4, .42);
      ctx.fillStyle = 'rgba(255,240,160,.85)'; ctx.fill();
    }
  };

  Art.mung_pet = function (ctx, t, o) {
    shadow(ctx, 24, 8);
    soil(ctx, 36, 25);
    // 刚发芽的绿豆苗
    stem(ctx, -16, '#7bbf4a');
    ctx.save(); ctx.translate(0, -30);
    D.ell(ctx, 0, 4, 14, 18); ctx.fillStyle = '#9ad46a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    face(ctx, 0, 2, t, { gap: 6, r: 4.2, mouth: 'smile' });
    // 小芽
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(2, -22, -6, -26); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-9, -27, 7, 4, -.5, 0, 7); ctx.fillStyle = '#8fd44a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
    // 友好的医疗十字（我方）
    ctx.save(); ctx.translate(18, -30);
    ctx.fillStyle = 'rgba(120,200,90,.9)'; ctx.fillRect(-2, -7, 4, 14); ctx.fillRect(-7, -2, 14, 4);
    ctx.restore();
  };

  /* ======================= 通用扩充水稻（参数化） ======================= */
  const PLANT_ART = {
    rice_sniper: { shape: 'shooter', color: '#f2c451', head: 'sniper', quality: 'blue' },
    rice_twin: { shape: 'shooter', color: '#f2c451', head: 'twin', quality: 'green' },
    rice_frost: { shape: 'shooter', color: '#bfe9ff', head: 'ice', quality: 'blue' },
    rice_thunder: { shape: 'shooter', color: '#ffe08a', head: 'thunder', quality: 'purple' },
    rice_flame: { shape: 'shooter', color: '#ff9a3a', head: 'flame', quality: 'blue' },
    rice_melee: { shape: 'melee', color: '#8fd44a', quality: 'green' },
    rice_mortar: { shape: 'mortar', color: '#c9a35c', quality: 'purple' },
    rice_gravity: { shape: 'orb', color: '#b680ff', quality: 'purple' },
    rice_bank: { shape: 'bank', color: '#ffd166', quality: 'blue' },
    rice_lighthouse: { shape: 'lighthouse', color: '#ffe08a', quality: 'purple' },
    rice_armor: { shape: 'armor', color: '#8fa88a', quality: 'blue' },
    rice_spring: { shape: 'shooter', color: '#a8e05f', head: 'spring', quality: 'green' },
    rice_stun: { shape: 'shooter', color: '#d6c2ff', head: 'orb', quality: 'blue' },
    rice_poison: { shape: 'shooter', color: '#9acd5a', head: 'poison', quality: 'purple' },
    rice_root: { shape: 'vine', color: '#7cc23a', quality: 'green' },
    rice_barrage: { shape: 'shooter', color: '#ffe08a', head: 'barrage', quality: 'gold' },
    rice_idol: { shape: 'idol', color: '#ffd166', quality: 'gold' },
  };

  function genericShooter(spec) {
    return function (ctx, t, o) {
      const glowCol = spec.quality === 'gold' ? 'rgba(255,214,90,.45)' : null;
      shadow(ctx, 30, 9);
      if (glowCol) glow(ctx, glowCol, 44, 0, -16);
      soil(ctx, 37, 30);
      blade(ctx, -4, 32, 30, -2.5, 10);
      blade(ctx, 5, 32, 27, -.7, 9);
      stem(ctx, -20, '#63ac36');
      // 头
      ctx.save(); ctx.translate(2, -30);
      ctx.rotate((o.facing === -1 ? Math.PI : 0) + Math.sin(t * 2) * .03 - (o.fire || 0) * .1);
      switch (spec.head) {
        case 'sniper': {
          D.rr(ctx, -6, -8, 44, 14, 6);
          ctx.fillStyle = '#c9a35c'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
          D.rr(ctx, 32, -10, 10, 18, 3); ctx.fillStyle = '#8a8a99'; ctx.fill(); ctx.stroke();
          D.circ(ctx, 12, -14, 7); ctx.fillStyle = '#bde9ff'; ctx.fill(); ctx.stroke();
          D.grain(ctx, -12, 0, 3.4, 7, 1.4, spec.color, '#8a6320');
          break;
        }
        case 'twin': {
          for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(0, i * 10 - 6); ctx.rotate(i ? .16 : -.08); D.ell(ctx, 8, 0, 15, 8); ctx.fillStyle = spec.color; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore(); }
          break;
        }
        case 'ice': {
          ctx.save(); ctx.rotate(t * 1.5);
          for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); D.grain(ctx, 0, 0, 4, 9, 1.4, '#dff5ff', '#3a7bd5'); }
          ctx.restore();
          break;
        }
        case 'thunder': {
          ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(4, -2); ctx.lineTo(-2, 6); ctx.lineTo(12, 12);
          ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4; ctx.stroke();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
          break;
        }
        case 'flame': {
          D.rr(ctx, -4, -8, 26, 14, 5); ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
          for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(24 + i * 4, Math.sin(t * 10 + i) * 3, 4 - i, 0, 7); ctx.fillStyle = i ? '#ffd166' : '#ff7a3a'; ctx.fill(); }
          break;
        }
        case 'poison': {
          D.ell(ctx, 6, 0, 16, 10); ctx.fillStyle = '#7a9a4a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
          for (let i = 0; i < 3; i++) { const ph = (t * .8 + i * .33) % 1; ctx.beginPath(); ctx.arc(16 + i * 4, -6 - ph * 18, 4 + ph * 4, 0, 7); ctx.fillStyle = 'rgba(150,210,90,' + (.35 * (1 - ph)) + ')'; ctx.fill(); }
          break;
        }
        case 'spring': {
          ctx.beginPath();
          for (let i = 0; i < 4; i++) { const x = i * 7; ctx.moveTo(x, -6); ctx.lineTo(x + 4, 0); ctx.lineTo(x, 6); }
          ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 3; ctx.stroke();
          break;
        }
        case 'orb': {
          D.circ(ctx, 8, 0, 12); ctx.fillStyle = spec.color; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
          ctx.beginPath(); ctx.arc(8, 0, 6, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke();
          break;
        }
        case 'barrage': {
          for (let i = 0; i < 3; i++) { D.rr(ctx, 0, -10 + i * 8, 26, 5, 2.5); ctx.fillStyle = '#c9a35c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke(); }
          D.grain(ctx, 30, -8, 2.6, 5, 1.4, '#ffe08a', '#8a6320');
          D.grain(ctx, 32, 0, 2.6, 5, 1.4, '#ffe08a', '#8a6320');
          D.grain(ctx, 30, 8, 2.6, 5, 1.4, '#ffe08a', '#8a6320');
          break;
        }
        default: {
          D.ell(ctx, 6, 0, 17, 11); ctx.fillStyle = spec.color; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(22, 0, 3.6, 6, 0, 0, 7); ctx.fillStyle = '#6b4a1f'; ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();
      face(ctx, -1, -4, t, { gap: 8.6, r: 5.4, mouth: 'smile', seed: 2 });
    };
  }
  function genericMelee(spec) {
    return function (ctx, t, o) {
      shadow(ctx, 30, 9); soil(ctx, 37, 30);
      stem(ctx, -16, '#4f9f35');
      D.ell(ctx, 0, -8, 20, 22); ctx.fillStyle = spec.color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      face(ctx, 0, -10, t, { gap: 8, r: 5.2, mouth: 'flat' });
      // 螳螂镰刀
      for (let i = 0; i < 2; i++) {
        ctx.save(); ctx.translate(14, -18 + i * 14); ctx.rotate(-.4 + Math.sin(t * 4 + i) * .25);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, -8); ctx.lineTo(8, 4); ctx.closePath();
        ctx.fillStyle = '#7ac23a'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
        ctx.restore();
      }
    };
  }
  function genericMortar(spec) {
    return function (ctx, t, o) {
      shadow(ctx, 32, 9); soil(ctx, 37, 30);
      D.rr(ctx, -20, -6, 40, 26, 8); ctx.fillStyle = '#c9a35c'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.save(); ctx.translate(0, -10); ctx.rotate(-.5);
      D.rr(ctx, -9, -34, 18, 38, 8); ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -34, 8, 4, 0, 0, 7); ctx.fillStyle = '#3a2a16'; ctx.fill();
      ctx.restore();
      face(ctx, 0, 8, t, { gap: 8, r: 5, mouth: 'flat' });
      blade(ctx, -18, 26, 20, -2.3, 8); blade(ctx, 18, 26, 18, -.8, 8);
    };
  }
  function genericOrb(spec) {
    return function (ctx, t, o) {
      shadow(ctx, 30, 9); soil(ctx, 37, 28);
      stem(ctx, -26, '#6b4a8a');
      ctx.save(); ctx.translate(0, -34);
      glow(ctx, 'rgba(182,128,255,.5)', 40, 0, 0);
      D.circ(ctx, 0, 0, 20); ctx.fillStyle = '#2a1a3a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#b680ff'; ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.rotate(t * (1 + i * .3) + i * 2.1);
        ctx.beginPath(); ctx.ellipse(0, 0, 24 - i * 4, 7 - i, 0, 0, Math.PI * 2);
        ctx.strokeStyle = ['#b680ff', '#8fd4ff', '#ffb8f0'][i]; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fillStyle = '#e8d0ff'; ctx.fill();
      ctx.restore();
      for (let i = 0; i < 3; i++) { const a = t + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * 26, -30 + Math.sin(a) * 12, 2.6, 0, 7); ctx.fillStyle = '#d0b0ff'; ctx.fill(); }
    };
  }
  function genericBank(spec) {
    return function (ctx, t, o) {
      shadow(ctx, 30, 9); soil(ctx, 37, 28);
      D.rr(ctx, -22, -12, 44, 46, 8); ctx.fillStyle = '#d9a227'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      D.rr(ctx, -26, -20, 52, 12, 5); ctx.fillStyle = '#ffe08a'; ctx.fill(); ctx.stroke();
      D.text(ctx, '稻', 0, 10, { size: 22, align: 'center', color: '#5b4510', font: '"STKaiti","KaiTi",serif' });
      blade(ctx, -18, 28, 18, -2.4, 7); blade(ctx, 18, 28, 16, -.7, 7);
      for (let i = 0; i < 3; i++) { const ph = (t * .6 + i * .33) % 1; ctx.beginPath(); ctx.arc(-14 + i * 14, -24 - ph * 16, 3, 0, 7); ctx.fillStyle = 'rgba(255,240,160,' + (.5 * (1 - ph)) + ')'; ctx.fill(); }
    };
  }
  function genericLighthouse(spec) {
    return function (ctx, t, o) {
      shadow(ctx, 28, 9); soil(ctx, 37, 26);
      // 塔身
      ctx.beginPath(); ctx.moveTo(-16, 32); ctx.lineTo(-9, -18); ctx.lineTo(9, -18); ctx.lineTo(16, 32); ctx.closePath();
      const g = ctx.createLinearGradient(-14, 0, 14, 0);
      g.addColorStop(0, '#fff3c4'); g.addColorStop(.5, '#ffd166'); g.addColorStop(1, '#c9a227');
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      // 灯室
      D.rr(ctx, -12, -38, 24, 20, 5); ctx.fillStyle = '#fffbe0'; ctx.fill(); ctx.stroke();
      const a = .5 + .3 * Math.sin(t * 3);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const beam = ctx.createLinearGradient(20, -28, 120, -28);
      beam.addColorStop(0, 'rgba(255,240,160,' + a + ')'); beam.addColorStop(1, 'rgba(255,240,160,0)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(140, -70); ctx.lineTo(140, 10); ctx.lineTo(8, -22); ctx.closePath(); ctx.fill();
      ctx.restore();
      face(ctx, 0, 6, t, { gap: 7, r: 4.6, mouth: 'smile' });
    };
  }
  function genericArmor(spec) {
    return function (ctx, t, o) {
      shadow(ctx, 30, 9); soil(ctx, 37, 28);
      // 稻壳盔甲
      D.rr(ctx, -24, -24, 48, 48, 12); ctx.fillStyle = '#b8c2a8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      D.rr(ctx, -19, -19, 38, 18, 8); ctx.fillStyle = '#d9d2b8'; ctx.fill(); ctx.stroke();
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 8, -19); ctx.lineTo(i * 8, 2); ctx.strokeStyle = 'rgba(120,110,80,.5)'; ctx.lineWidth = 1.6; ctx.stroke(); }
      face(ctx, 0, 10, t, { gap: 8, r: 4.8, mouth: 'flat' });
      blade(ctx, -18, 30, 18, -2.4, 7); blade(ctx, 18, 30, 16, -.7, 7);
    };
  }
  function genericVine(spec) {
    return function (ctx, t, o) {
      shadow(ctx, 28, 9); soil(ctx, 37, 27);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(-12 + i * 12, 32);
        ctx.bezierCurveTo(-26 + i * 18, 6, -10 + i * 12 + Math.sin(t * 2 + i) * 8, -20, -6 + i * 10, -34);
        ctx.strokeStyle = i % 2 ? '#4a8f2f' : '#5fa832'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
      }
      leaf: for (let i = 0; i < 3; i++) { blade(ctx, -14 + i * 12, 4 - i * 8, 16, -2 + i * .3, 6); }
      D.circ(ctx, 0, -20, 12); ctx.fillStyle = '#c9ff9a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
      face(ctx, 0, -20, t, { gap: 5.4, r: 3.4, mouth: 'smile' });
    };
  }
  function genericIdol(spec) {
    return function (ctx, t, o) {
      shadow(ctx, 36, 10);
      glow(ctx, 'rgba(255,214,90,.5)', 60, 0, -20);
      // 底座
      D.rr(ctx, -30, 20, 60, 16, 6); ctx.fillStyle = '#c9a227'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      // 神像
      D.rr(ctx, -22, -30, 44, 52, 16);
      const g = ctx.createLinearGradient(0, -30, 0, 22);
      g.addColorStop(0, '#fff3c4'); g.addColorStop(.6, '#ffd166'); g.addColorStop(1, '#c9931e');
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      face(ctx, 0, -12, t, { gap: 9, r: 5.6, mouth: 'smile' });
      // 冠
      for (let i = -2; i <= 2; i++) { D.grain(ctx, i * 7, -36 - Math.abs(i) * 2, 3, 7, i * .2, '#fff6c4', '#9a6f1e'); }
      // 光环
      ctx.save(); ctx.globalAlpha = .6 + .3 * Math.sin(t * 2);
      ctx.beginPath(); ctx.ellipse(0, -46, 26, 8, 0, 0, 7); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
    };
  }

  Object.keys(PLANT_ART).forEach(id => {
    const spec = PLANT_ART[id];
    if (Art[id]) return;
    let fn;
    switch (spec.shape) {
      case 'shooter': fn = genericShooter(spec); break;
      case 'melee': fn = genericMelee(spec); break;
      case 'mortar': fn = genericMortar(spec); break;
      case 'orb': fn = genericOrb(spec); break;
      case 'bank': fn = genericBank(spec); break;
      case 'lighthouse': fn = genericLighthouse(spec); break;
      case 'armor': fn = genericArmor(spec); break;
      case 'vine': fn = genericVine(spec); break;
      case 'idol': fn = genericIdol(spec); break;
      default: fn = genericShooter(spec);
    }
    Art[id] = fn;
  });

  /* ======================= 新僵尸（命名 / 扩充） ======================= */
  function beanBody(ctx, w, h, y, col, wobble = 0) {
    ctx.save(); ctx.translate(0, y); ctx.rotate(wobble);
    const g = ctx.createRadialGradient(-w * .35, -h * .4, 4, 0, 0, w * 1.5);
    g.addColorStop(0, U.mix(col, '#ffffff', .45));
    g.addColorStop(.55, col);
    g.addColorStop(1, U.mix(col, '#000000', .35));
    ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }
  function legs(ctx, t, phase, col = '#4f8f2c', len = 20) {
    const sw = Math.sin(phase) * .5;
    for (let i = -1; i <= 1; i += 2) {
      ctx.save(); ctx.translate(i * 9, -14); ctx.rotate(sw * i);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len);
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(i * 3, len + 1, 7, 4, 0, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
    }
  }
  function mungFace(ctx, t, o = {}) {
    const y = o.y || -48, r = o.r || 5.4;
    for (let i = -1; i <= 1; i += 2) {
      const ex = i * (o.gap || 8);
      ctx.beginPath(); ctx.ellipse(ex, y, r, r * .92, 0, 0, 7);
      ctx.fillStyle = '#fffbe8'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex - r * .4, y + 1, r * .46, 0, 7); ctx.fillStyle = INK; ctx.fill();
      ctx.beginPath(); ctx.arc(ex - r * .55, y - r * .2, r * .16, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
      if (o.brow !== false) { ctx.beginPath(); ctx.moveTo(ex - r * .9 * i, y - r * 1.5); ctx.lineTo(ex + r * .9 * i, y - r * 1.05); ctx.strokeStyle = '#243d12'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke(); }
    }
    ctx.beginPath();
    if (o.mouth === 'open') { ctx.ellipse(0, y + 15, 7, 5, 0, 0, 7); ctx.fillStyle = '#5c1f18'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#fffbe8'; ctx.fillRect(-4, y + 11, 3, 4); ctx.fillRect(2, y + 11, 3, 4); }
    else { ctx.moveTo(-7, y + 14); ctx.quadraticCurveTo(0, y + 18, 7, y + 14); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke(); }
  }
  function arms(ctx, t, phase, col = '#6fae3f') {
    for (let i = -1; i <= 1; i += 2) {
      ctx.save(); ctx.translate(i * 22, -52); ctx.rotate(i * 1.15 + Math.sin(phase + i) * .1);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, 12, 4, 24);
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
      ctx.restore();
    }
  }
  function zombieBase(ctx, t, o, spec) {
    const ph = o.walk || 0;
    if (o.charm) { ctx.save(); ctx.globalAlpha = .9; }
    legs(ctx, t, ph, spec.legCol || '#4f8f2c', spec.legLen || 20);
    arms(ctx, t, ph, spec.armCol || spec.color || '#6fae3f');
    beanBody(ctx, spec.w || 24, spec.h || 28, spec.y || -44, spec.color || '#7bbf4a', Math.sin(ph) * .05);
    mungFace(ctx, t, { y: spec.faceY || -46, mouth: spec.mouth || 'flat', gap: spec.gap || 8, r: spec.faceR || 5.4 });
    if (o.charm) { ctx.restore(); }
  }

  // ---- 命名普通/精英 ----
  SG.ZOMBIE_ART = {
    qingdou: { color: '#4fd6c8', faceY: -46, mouth: 'flat' },
    douya: { color: '#5fbf4a', w: 27, h: 30, mouth: 'open', gap: 9, legLen: 22, arms: 'strong' },
    mung_helmet: { color: '#7bbf4a', hat: 'bucket' },
    mung_notes: { color: '#8cc95a', extra: 'paper' },
    mung_hopper: { color: '#8fd44a', extra: 'spring' },
    mung_cracker: { color: '#c9a33a', extra: 'cracker' },
    mung_driller: { color: '#8a9a7a', extra: 'drill' },
    mung_tutor: { color: '#9a8a5a', extra: 'book' },
    mung_jock: { color: '#6fbf3a', extra: 'sneaker' },
    mung_guard: { color: '#7bbf4a', extra: 'shield' },
    mung_spitter: { color: '#8fc45a', mouth: 'open', faceY: -46 },
    mung_radio: { color: '#8ac04a', extra: 'radio' },
    mung_mud: { color: '#6f8a4a', extra: 'mud' },
    mung_vaulter: { color: '#8ac04a', extra: 'pole' },
    mung_bicep: { color: '#6fae3f', w: 28, h: 30, arms: 'strong', mouth: 'open' },
    mung_twin: { color: '#8fc45a', extra: 'twin' },
    mung_chef: { color: '#8ac04a', extra: 'spoon' },
    mung_dj: { color: '#8ac04a', extra: 'dj' },
    mung_iced: { color: '#9fd8c8', extra: 'ice' },
    mung_podium: { color: '#7a9a5a', w: 30, h: 34, faceY: -58, y: -52, legLen: 16 },
    mung_fly: { color: '#8fd44a', extra: 'wing' },
    mung_shenwei_mini_placeholder: null,
    shenwei_mini: { color: '#5f9e35', extra: 'shenwei' },
    mung_bomber: { color: '#b08a3a', extra: 'cracker', w: 27, h: 30 },
    mung_sniper: { color: '#7a9a5a', extra: 'sniper' },
    mung_painter: { color: '#8abf6a', extra: 'palette' },
    mung_repeater: { color: '#7bbf4a', extra: 'twin' },
    mung_bulldozer: { color: '#8a8a3a', w: 32, h: 34, legLen: 16, extra: 'blade' },
    mung_lead: { color: '#6fae3f', extra: 'armband' },
    mung_math: { color: '#6f9a5a', extra: 'glasses' },
    mung_pigfarmer: { color: '#7aa84a', extra: 'pig' },
    mung_cook: { color: '#8a8a4a', extra: 'pot2' },
    mung_coach: { color: '#7a8a4a', extra: 'whistle' },
    mung_armor: { color: '#7a8a6a', w: 30, h: 32, extra: 'iron' },
    mung_mech: { color: '#6f9a8a', w: 30, h: 32, extra: 'mech' },
  };

  Art.drawGenericMung = function (ctx, t, o, spec) {
    ctx.save();
    const col = spec.color || '#7bbf4a';
    const ph = o.walk || 0;
    // 背后道具
    if (spec.extra === 'wing') {
      ctx.save(); ctx.translate(-18, -52); ctx.rotate(Math.sin(t * 18) * .35);
      ctx.beginPath(); ctx.ellipse(-10, 0, 14, 6, -.4, 0, 7); ctx.fillStyle = 'rgba(230,250,200,.85)'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
    legs(ctx, t, ph, U.mix(col, '#000000', .3), spec.legLen || 20);
    beanBody(ctx, spec.w || 24, spec.h || 28, spec.y || -44, col, Math.sin(ph) * .05);
    // 帽子/头饰
    if (spec.hat === 'bucket') {
      D.rr(ctx, -21, -74, 42, 28, 8); ctx.fillStyle = '#8a8a99'; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -74, 21, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#a9a9b8'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, -68); ctx.lineTo(34, -60); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    }
    if (spec.extra === 'shenwei') {
      for (let i = -1; i <= 1; i += 2) {
        ctx.beginPath(); ctx.moveTo(i * 26, -56); ctx.lineTo(i * 36, -70); ctx.lineTo(i * 20, -64); ctx.closePath();
        ctx.fillStyle = '#e8d9a0'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(0, -40, 12, 8, 0, 0, 7); ctx.fillStyle = '#f0a3b0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
    if (spec.extra === 'iron') {
      D.rr(ctx, -26, -74, 52, 44, 10); ctx.fillStyle = '#8a949e'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#5f6a74'; ctx.fillRect(-26, -56, 52, 6);
      ctx.beginPath(); ctx.ellipse(-9, -62, 5, 5, 0, 0, 7); ctx.fillStyle = '#1a1a1a'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(9, -62, 5, 5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#3a4a5a'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (spec.extra === 'mech') {
      D.rr(ctx, -30, -76, 60, 54, 12); ctx.fillStyle = '#7a8a9a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      D.rr(ctx, -20, -68, 40, 18, 6); ctx.fillStyle = '#bde9ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(-8, -59, 4, 0, 7); ctx.fillStyle = '#2c2118'; ctx.fill();
      ctx.beginPath(); ctx.arc(8, -59, 4, 0, 7); ctx.fillStyle = '#2c2118'; ctx.fill();
      D.rr(ctx, 24, -52, 20, 10, 4); ctx.fillStyle = '#5a6a7a'; ctx.fill(); ctx.stroke();
    }
    if (spec.extra === 'pot2') {
      D.rr(ctx, -18, -78, 36, 20, 6); ctx.fillStyle = '#b0b0b8'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -82, 4, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.stroke();
    }
    // 脸
    mungFace(ctx, t, {
      y: spec.faceY || -46, mouth: spec.mouth || 'flat', gap: spec.gap || 8, r: spec.faceR || 5.4,
      brow: spec.faceY == null || true,
    });
    // 附加物（前方）
    switch (spec.extra) {
      case 'paper': {
        ctx.save(); ctx.translate(24, -46); ctx.rotate(-.2);
        D.rr(ctx, -8, -12, 18, 22, 2); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
        ctx.strokeStyle = 'rgba(80,80,80,.5)'; ctx.lineWidth = 1.4;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-4, -6 + i * 5); ctx.lineTo(6, -6 + i * 5); ctx.stroke(); }
        ctx.restore(); break;
      }
      case 'spring': {
        ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-26 - i * 2, -20 - i * 4); ctx.lineTo(-22 - i * 2, -24 - i * 4); ctx.stroke(); }
        break;
      }
      case 'cracker': {
        D.rr(ctx, 16, -50, 12, 30, 4); ctx.fillStyle = '#c0392b'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
        ctx.fillStyle = '#ffd166'; ctx.fillRect(16, -40, 12, 4);
        break;
      }
      case 'drill': {
        ctx.beginPath(); ctx.moveTo(-34, -46); ctx.lineTo(-52, -56); ctx.lineTo(-34, -62); ctx.closePath();
        ctx.fillStyle = '#c9c9d4'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
        break;
      }
      case 'book': {
        D.rr(ctx, 20, -58, 22, 26, 3); ctx.fillStyle = '#6b8ad9'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(22, -56, 18, 5);
        break;
      }
      case 'sneaker': {
        for (let i = -1; i <= 1; i += 2) { D.rr(ctx, i * 9 - 8, 6, 16, 7, 3); ctx.fillStyle = '#e74c3c'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke(); }
        break;
      }
      case 'shield': {
        ctx.save(); ctx.translate(-26, -48); ctx.rotate(.1);
        D.rr(ctx, -12, -20, 20, 34, 8); ctx.fillStyle = '#9aa6b4'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.arc(-2, -2, 6, 0, 7); ctx.fillStyle = '#6f7a88'; ctx.fill();
        ctx.restore(); break;
      }
      case 'radio': {
        D.dd = null;
        ctx.beginPath(); ctx.moveTo(20, -52); ctx.lineTo(30, -66); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.beginPath(); ctx.arc(32, -68, 5, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(32, -68, 10, -1.2, .4); ctx.strokeStyle = 'rgba(255,214,120,.6)'; ctx.lineWidth = 2; ctx.stroke();
        break;
      }
      case 'mud': {
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-18 + i * 14, 8 + (i % 2) * 3, 4, 0, 7); ctx.fillStyle = '#5a4a2a'; ctx.fill(); }
        break;
      }
      case 'pole': {
        ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.moveTo(-28, 4); ctx.lineTo(-44, -74); ctx.stroke();
        break;
      }
      case 'twin': {
        beanBody(ctx, 15, 18, -34, U.mix(col, '#ffffff', .15), .3);
        break;
      }
      case 'spoon': {
        ctx.save(); ctx.translate(24, -40); ctx.rotate(-.3);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.strokeStyle = '#8a8a99'; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -38, 6, 8, 0, 0, 7); ctx.fillStyle = '#c9c9d4'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = INK; ctx.stroke();
        ctx.restore(); break;
      }
      case 'dj': {
        D.rr(ctx, -30, -72, 22, 14, 4); ctx.fillStyle = '#3a3a46'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.arc(-19, -65, 4, 0, 7); ctx.fillStyle = '#111'; ctx.fill();
        break;
      }
      case 'ice': {
        for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-20 + i * 14, -78 - (i % 2) * 6); ctx.rotate(i); ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(4, 0); ctx.lineTo(0, 5); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fillStyle = 'rgba(190,240,255,.85)'; ctx.fill(); ctx.strokeStyle = '#3a7bd5'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); }
        break;
      }
      case 'sniper': {
        D.rr(ctx, 18, -62, 12, 34, 4); ctx.fillStyle = '#5a6a4a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.arc(24, -64, 6, 0, 7); ctx.fillStyle = '#bde9ff'; ctx.fill(); ctx.stroke();
        break;
      }
      case 'palette': {
        ctx.beginPath(); ctx.ellipse(24, -40, 14, 10, .2, 0, 7); ctx.fillStyle = '#d9c9a8'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
        [['#e74c3c', -6, -3], ['#3498db', 6, -4], ['#f1c40f', 2, 4], ['#2ecc71', 10, 3]].forEach(c => { ctx.beginPath(); ctx.arc(24 + c[1], -40 + c[2], 3, 0, 7); ctx.fillStyle = c[0]; ctx.fill(); });
        break;
      }
      case 'blade': {
        ctx.beginPath(); ctx.moveTo(-34, 4); ctx.lineTo(-50, 12); ctx.lineTo(-30, -2); ctx.closePath(); ctx.fillStyle = '#c9c9d4'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
        break;
      }
      case 'armband': { D.rr(ctx, -22, -56, 12, 9, 2); ctx.fillStyle = '#c0392b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(); break; }
      case 'glasses': {
        ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(-8, -48, 7, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(8, -48, 7, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-1, -48); ctx.lineTo(1, -48); ctx.stroke();
        break;
      }
      case 'pig': {
        ctx.beginPath(); ctx.ellipse(0, -40, 12, 8, 0, 0, 7); ctx.fillStyle = '#f0a3b0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.moveTo(i * 12, -34); ctx.quadraticCurveTo(i * 18, -42, i * 15, -48); ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 3.4; ctx.stroke(); }
        break;
      }
      case 'whistle': {
        ctx.beginPath(); ctx.arc(22, -40, 5, 0, 7); ctx.fillStyle = '#c9c9d4'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.arc(22, -40, 10, -1, .4); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke();
        break;
      }
      default: break;
    }
    ctx.restore();
  };

  const origDrawZombie = Art.drawZombie;
  Art.drawZombie = function (ctx, id, x, y, t, o) {
    const spec = SG.ZOMBIE_ART[id];
    if (spec && !Art[id]) {
      // 新扩充单位：使用通用绘制
      o = o || {};
      const s = (o.scale || 1) * (o.pop || 1);
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath(); ctx.ellipse(0, 2, 24 * s, 7 * s, 0, 0, 7); ctx.fillStyle = 'rgba(40,28,16,.18)'; ctx.fill();
      ctx.scale(s, s);
      if (o.charm) ctx.globalAlpha = .85;
      Art.drawGenericMung(ctx, t, o, spec);
      ctx.restore();
      if (o.charm) { ctx.save(); ctx.fillStyle = 'rgba(255,140,220,.22)'; ctx.beginPath(); ctx.arc(x, y - 44 * s, 34 * s, 0, 7); ctx.fill(); ctx.restore(); }
      if (o.slow) { ctx.save(); ctx.globalAlpha = .22; ctx.beginPath(); ctx.ellipse(x, y - 46 * s, 27 * s, 46 * s, 0, 0, 7); ctx.fillStyle = '#7ad4ff'; ctx.fill(); ctx.restore(); }
      return;
    }
    return origDrawZombie(ctx, id, x, y, t, o);
  };

  /* -------- 命名 Boss 绘制 -------- */
  function bigBossAura(ctx, t, color, r = 70) {
    const a = .22 + .12 * Math.sin(t * 3);
    const g = ctx.createRadialGradient(0, -50, 10, 0, -50, r);
    g.addColorStop(0, U.rgba(color, a)); g.addColorStop(1, U.rgba(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -50, r, 0, 7); ctx.fill();
  }

  /* 车车菌：金色车 + 魔王豆 */
  Art.cheche = function (ctx, t, o) {
    bigBossAura(ctx, t, '#ffb03a', 78);
    if (o.clone) { ctx.save(); ctx.globalAlpha = .85; }
    // 车轮
    for (let i = 0; i < 2; i++) {
      ctx.save(); ctx.translate(-28 + i * 56, -8); ctx.rotate(Math.sin(t * 3 + i) * .06);
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fillStyle = '#2c2118'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill();
      ctx.restore();
    }
    // 车身
    D.rr(ctx, -44, -60, 88, 46, 14);
    const g = ctx.createLinearGradient(0, -60, 0, -14);
    g.addColorStop(0, '#ffe08a'); g.addColorStop(1, '#c9931e');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    // 魔王豆
    beanBody(ctx, 30, 34, -82, o.clone ? '#5a8f4a' : '#6fae3f', Math.sin(t * 2) * .04);
    // 眼睛（红）
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 10, -88, 6, 4.6, i * .2, 0, 7); ctx.fillStyle = '#ff3a3a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(i * 10, -88, 2.2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    }
    // 王冠
    ctx.beginPath(); ctx.moveTo(-18, -108); ctx.lineTo(-12, -128); ctx.lineTo(-4, -112); ctx.lineTo(4, -132); ctx.lineTo(12, -112); ctx.lineTo(18, -128); ctx.lineTo(22, -108); ctx.closePath();
    ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    // 大剑
    ctx.save(); ctx.translate(46, -70); ctx.rotate(-.35 + Math.sin(t * 2) * .05);
    ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(8, -58); ctx.lineTo(3, -10); ctx.lineTo(-3, -10); ctx.lineTo(-8, -58); ctx.closePath();
    ctx.fillStyle = '#e8f0ff'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-12, -12, 24, 6);
    ctx.restore();
    // 冰红茶杯
    D.teaBottle(ctx, -44, -78, 1.1, t, 1);
    if (o.clone) ctx.restore();
  };

  Art.huangdou = function (ctx, t, o) {
    bigBossAura(ctx, t, '#ffb03a', 76);
    legs(ctx, t, o.walk || 0, '#b89a3a', 18);
    // 黑曜石项链
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.arc(i * 9, -16 + Math.abs(i) * 2, 3.4, 0, 7);
      ctx.fillStyle = '#2a2030'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = '#8a6ad0'; ctx.stroke();
    }
    beanBody(ctx, 32, 36, -54, '#e0b83a', Math.sin(o.walk || 0) * .04);
    mungFace(ctx, t, { y: -58, gap: 10, r: 6, mouth: 'open' });
    // 岩浆裂纹
    ctx.strokeStyle = 'rgba(255,80,30,.8)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-16, -74); ctx.lineTo(-8, -62); ctx.lineTo(-14, -50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -40); ctx.lineTo(6, -32); ctx.stroke();
    // 黑曜石王冠
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 11 - 5, -86); ctx.lineTo(i * 11, -100 - Math.abs(i) * 2); ctx.lineTo(i * 11 + 5, -86); ctx.closePath();
      ctx.fillStyle = '#3a2a4a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#b680ff'; ctx.stroke();
    }
  };

  Art.yangge = function (ctx, t, o) {
    bigBossAura(ctx, t, '#ffd166', 76);
    if (o.tree) {
      // 小树苗
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-4, -50); ctx.lineTo(8, -50); ctx.lineTo(10, 0); ctx.closePath();
      ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-14 + i * 14, -58 - (i % 2) * 6, 16, 10, 0, 0, 7); ctx.fillStyle = '#7cc23a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
      ctx.translate(0, -34);
    }
    // 替身 [黄金体验]
    ctx.save(); ctx.globalAlpha = o.phase >= 2 ? .9 : .65;
    ctx.translate(o.tree ? 0 : -6, o.tree ? -34 : -98);
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 30, 0, 0, 7); ctx.fillStyle = 'rgba(255,214,74,.42)'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.ellipse(-9 + i * 18, -4, 5, 4, 0, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(0, 16); ctx.lineTo(10, 10); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4; ctx.stroke();
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-20, -14 + i * 8); ctx.lineTo(20, -14 + i * 8); ctx.strokeStyle = 'rgba(255,214,74,.35)'; ctx.lineWidth = 1.4; ctx.stroke(); }
    ctx.restore();
    legs(ctx, t, o.walk || 0, '#b89a3a', 18);
    beanBody(ctx, 30, 34, -50 + (o.tree ? -34 : 0), '#e0b83a', Math.sin(o.walk || 0) * .03);
    mungFace(ctx, t, { y: -54 + (o.tree ? -34 : 0), gap: 10, r: 6, mouth: 'smile' });
    // 发型
    ctx.beginPath(); ctx.arc(0, -62 + (o.tree ? -34 : 0), 22, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = '#f0c040'; ctx.lineWidth = 8; ctx.stroke();
  };

  Art.wutiaodou = function (ctx, t, o) {
    bigBossAura(ctx, t, '#c9a0ff', 70);
    legs(ctx, t, o.walk || 0, '#2f3a4a', 18);
    beanBody(ctx, 28, 32, -50, '#6fae3f', 0);
    // 白发
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(i * 5, -78); ctx.lineTo(i * 9, -100 - Math.abs(i) * 2); ctx.lineTo(i * 5 + 6, -78); ctx.closePath();
      ctx.fillStyle = '#f4f4f4'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#9a9a9a'; ctx.stroke();
    }
    // 黑色眼罩（没有六眼）
    D.rr(ctx, -18, -58, 36, 9, 3); ctx.fillStyle = '#1a1a1a'; ctx.fill();
    // 咒力条
    const ratio = (o.curse != null ? o.curse : 100) / (o.curseMax || 100);
    D.rr(ctx, -28, -116, 56, 6, 3); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill();
    D.rr(ctx, -28, -116, 56 * U.clamp(ratio, 0, 1), 6, 3); ctx.fillStyle = ratio > .4 ? '#b680ff' : '#7a6a9a'; ctx.fill();
    if (o.charging) D.text(ctx, '蓄力 ' + Math.max(0, Math.ceil((o.chargeLeft || 0))) + 's', 0, -128, { size: 13, align: 'center', color: '#ffd166' });
    // 无下限屏障
    if (o.curse > 0) { ctx.save(); ctx.globalAlpha = .25 + .1 * Math.sin(t * 4); ctx.beginPath(); ctx.arc(0, -50, 44, 0, 7); ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore(); }
  };

  Art.shenwei_big = function (ctx, t, o) {
    bigBossAura(ctx, t, '#c9a0ff', 88);
    legs(ctx, t, o.walk || 0, '#2f5f18', 20);
    // 巨大神威绿豆
    beanBody(ctx, 40, 46, -62, '#5f9e35', Math.sin(t * 1.6) * .02);
    // 猪鼻
    ctx.beginPath(); ctx.ellipse(0, -48, 16, 11, 0, 0, 7); ctx.fillStyle = '#f0a3b0'; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(-5, -48, 2.4, 0, 7); ctx.fillStyle = '#8a3b2e'; ctx.fill();
    ctx.beginPath(); ctx.arc(5, -48, 2.4, 0, 7); ctx.fill();
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.moveTo(i * 16, -42); ctx.quadraticCurveTo(i * 24, -54, i * 19, -64); ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 5; ctx.stroke();
    }
    // 眼睛
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 13, -72, 7, 5.4, 0, 0, 7); ctx.fillStyle = '#fffbe8'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(i * 13 - 2, -72, 2.8, 0, 7); ctx.fillStyle = o.invuln ? '#c9a0ff' : '#1a1a1a'; ctx.fill();
    }
    // 角
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.moveTo(i * 18, -98); ctx.lineTo(i * 30, -124); ctx.lineTo(i * 12, -106); ctx.closePath();
      ctx.fillStyle = '#e8d9a0'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    }
    // 虚化光环
    if (o.invuln) {
      ctx.save(); ctx.globalAlpha = .35 + .15 * Math.sin(t * 8);
      ctx.beginPath(); ctx.ellipse(0, -60, 56, 66, 0, 0, 7); ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    }
  };

  /* 秧歌/车车以外的 Boss 已由原 art 实现 */
})(window.SG);
