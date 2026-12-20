/* =========================================================================
 * 神农大战绿豆 · 绿豆（僵尸）绘制
 * 约定：原点 = 脚底中心，身体向上生长（负 y），基础高度约 80px
 * ========================================================================= */
(function (SG) {
  'use strict';
  const D = SG.D, U = SG.U;
  const INK = '#2c2118';

  const Art = SG.Art = SG.Art || {};

  /* ------------------------------ 通用零件 ------------------------------ */
  function beanBody(ctx, opt) {
    const { w = 26, h = 30, y = -46, col = '#7bbf4a', tilt = 0, wobble = 0 } = opt;
    ctx.save();
    ctx.translate(0, y);
    ctx.rotate(tilt + wobble);
    const g = ctx.createRadialGradient(-w * .35, -h * .4, 4, 0, 0, w * 1.5);
    g.addColorStop(0, '#c8ea8f');
    g.addColorStop(.5, col);
    g.addColorStop(1, '#3f7d1f');
    ctx.beginPath();
    ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 豆子缝
    ctx.beginPath();
    ctx.moveTo(-w * .2, -h * .75);
    ctx.quadraticCurveTo(w * .45, 0, -w * .2, h * .75);
    ctx.strokeStyle = 'rgba(40,80,20,.35)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }

  function legs(ctx, t, phase, col = '#4f8f2c', len = 20) {
    const sw = Math.sin(phase) * .5;
    for (let i = -1; i <= 1; i += 2) {
      ctx.save();
      ctx.translate(i * 9, -14);
      ctx.rotate(sw * i);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len);
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke();
      // 脚
      ctx.beginPath(); ctx.ellipse(i * 3, len + 1, 7, 4, 0, 0, 7);
      ctx.fillStyle = '#3f7d1f'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
    }
  }

  function arms(ctx, t, phase, col = '#6fae3f', reach = 1) {
    for (let i = -1; i <= 1; i += 2) {
      const ang = -.35 * reach + Math.sin(phase + i) * .12 * reach;
      ctx.save();
      ctx.translate(i * 22, -52);
      ctx.rotate(i * (1.15 * reach) + ang);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, 12, 4, 24);
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
      // 手
      ctx.beginPath(); ctx.arc(4, 25, 4, 0, 7); ctx.fillStyle = '#8fd45a'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
    }
  }

  function zombieFace(ctx, t, opt = {}) {
    const y = opt.y || -48;
    const r = opt.r || 5.4;
    const look = opt.look == null ? -1 : opt.look;
    // 眼白
    for (let i = -1; i <= 1; i += 2) {
      const ex = i * (opt.gap || 8);
      ctx.beginPath(); ctx.ellipse(ex, y, r, r * .92, 0, 0, 7);
      ctx.fillStyle = '#fffbe8'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex + look * r * .42, y + 1, r * .46, 0, 7);
      ctx.fillStyle = '#2c2118'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex + look * r * .42 - r * .18, y - r * .2, r * .16, 0, 7);
      ctx.fillStyle = '#fff'; ctx.fill();
      // 怒眉
      if (opt.brow !== false) {
        ctx.beginPath();
        ctx.moveTo(ex - r * .9 * i, y - r * 1.5);
        ctx.lineTo(ex + r * .9 * i, y - r * 1.05);
        ctx.strokeStyle = '#243d12'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
      }
    }
    // 嘴
    ctx.beginPath();
    if (opt.mouth === 'open') {
      ctx.ellipse(0, y + 15, 7, 5, 0, 0, 7);
      ctx.fillStyle = '#5c1f18'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
      // 牙
      ctx.fillStyle = '#fffbe8';
      ctx.fillRect(-4, y + 11, 3, 4); ctx.fillRect(2, y + 11, 3, 4);
    } else {
      ctx.moveTo(-7, y + 14);
      ctx.quadraticCurveTo(0, y + 19, 7, y + 14);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      if (opt.teeth !== false) {
        ctx.beginPath(); ctx.moveTo(-4, y + 15); ctx.lineTo(-4, y + 19);
        ctx.moveTo(3, y + 16); ctx.lineTo(3, y + 20);
        ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }
  }

  function sprout(ctx, x, y, t, col = '#8fd45a') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2) * .1);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0, -8, -1, -12);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-5, -12, 6, 3.6, -.6, 0, 7);
    ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(4, -15, 5, 3, .5, 0, 7);
    ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function glowRing(ctx, t, color, r = 40) {
    ctx.save();
    const a = .25 + .15 * Math.sin(t * 4);
    const g = ctx.createRadialGradient(0, -40, r * .2, 0, -40, r);
    g.addColorStop(0, SG.U.rgba(color, a));
    g.addColorStop(1, SG.U.rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -40, r, 0, 7); ctx.fill();
    ctx.restore();
  }

  /* ==================================================================
   * 绿豆兵
   * ================================================================== */
  Art.mung_grunt = function (ctx, t, o) {
    const ph = o.walk || 0;
    const wob = Math.sin(ph) * .05;
    legs(ctx, t, ph);
    arms(ctx, t, ph);
    beanBody(ctx, { w: 24, h: 28, y: -44, wobble: wob });
    sprout(ctx, -2, -72, t);
    zombieFace(ctx, t, { y: -46, mouth: 'flat' });
  };

  /* ==================================================================
   * 铁锅绿豆
   * ================================================================== */
  Art.mung_pot = function (ctx, t, o) {
    const ph = o.walk || 0;
    legs(ctx, t, ph, '#3f7d1f');
    beanBody(ctx, { w: 25, h: 29, y: -44, wobble: Math.sin(ph) * .04 });
    arms(ctx, t, ph);
    // 铁锅
    ctx.save();
    ctx.translate(0, -70);
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.quadraticCurveTo(-26, -22, 0, -23);
    ctx.quadraticCurveTo(26, -22, 28, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -22, 0, 2);
    g.addColorStop(0, '#6b6b76'); g.addColorStop(1, '#2f2f36');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 高光
    ctx.beginPath(); ctx.ellipse(-12, -12, 8, 4, -.3, 0, 7);
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
    // 锅把
    ctx.beginPath(); ctx.moveTo(26, -10); ctx.lineTo(42, -16);
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = '#8a8a99'; ctx.stroke();
    ctx.restore();
    zombieFace(ctx, t, { y: -46, gap: 8, r: 5, mouth: 'open' });
  };

  /* ==================================================================
   * 绿豆亡灵
   * ================================================================== */
  Art.mung_ghost = function (ctx, t, o) {
    const ph = o.walk || 0;
    const fy = Math.sin(t * 2.4) * 3;
    ctx.save();
    ctx.translate(0, -8 + fy);
    ctx.globalAlpha = .82;
    // 幽灵尾巴
    ctx.beginPath();
    ctx.moveTo(-22, -30);
    ctx.quadraticCurveTo(-30, -4, -14, 6);
    ctx.quadraticCurveTo(-6, 12, 0, 4);
    ctx.quadraticCurveTo(6, 12, 14, 6);
    ctx.quadraticCurveTo(30, -4, 22, -30);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -70, 0, 10);
    g.addColorStop(0, 'rgba(214,246,190,.95)');
    g.addColorStop(1, 'rgba(140,200,150,.15)');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(60,100,40,.7)'; ctx.stroke();
    // 身体
    ctx.beginPath(); ctx.ellipse(0, -46, 23, 26, 0, 0, 7);
    ctx.fillStyle = 'rgba(200,240,190,.75)'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(60,100,40,.7)'; ctx.stroke();
    // 空洞眼
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 8, -50, 4.6, 5.4, 0, 0, 7);
      ctx.fillStyle = '#1a2a10'; ctx.fill();
      ctx.beginPath(); ctx.arc(i * 8 + U.rand(-1, 1), -51, 1.4, 0, 7);
      ctx.fillStyle = '#b6ff8a'; ctx.fill();
    }
    // 嘴
    ctx.beginPath(); ctx.ellipse(0, -36, 5, 4, 0, 0, 7);
    ctx.fillStyle = 'rgba(20,40,10,.75)'; ctx.fill();
    // 飘带
    ctx.beginPath(); ctx.moveTo(-20, -60); ctx.quadraticCurveTo(-32, -66, -26, -54);
    ctx.strokeStyle = 'rgba(180,230,170,.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    // 鬼火
    for (let i = 0; i < 2; i++) {
      const a = t * 1.6 + i * 3;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 26, -40 + Math.sin(a * 1.3) * 18, 3, 0, 7);
      ctx.fillStyle = 'rgba(160,255,140,.5)'; ctx.fill();
    }
  };

  /* ==================================================================
   * 冲刺绿豆
   * ================================================================== */
  Art.mung_runner = function (ctx, t, o) {
    const ph = (o.walk || 0) * 1.8;
    ctx.save();
    ctx.rotate(-.13);
    legs(ctx, t, ph, '#4f8f2c', 22);
    // 钉鞋
    for (let i = -1; i <= 1; i += 2) {
      ctx.save();
      ctx.translate(i * 9 + Math.sin(ph + i) * 4, 6);
      D.rr(ctx, -8, 0, 16, 6, 3);
      ctx.fillStyle = '#e74c3c'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
    }
    arms(ctx, t, ph + 1.5, '#6fae3f', 1.2);
    beanBody(ctx, { w: 23, h: 27, y: -44, tilt: -.1 });
    zombieFace(ctx, t, { y: -46, mouth: 'open', gap: 7.5 });
    // 汗
    const sd = (t * 1.4) % 1;
    ctx.beginPath();
    ctx.ellipse(-20, -58 - sd * 8, 3, 4.4, 0, 0, 7);
    ctx.fillStyle = 'rgba(150,220,255,.85)'; ctx.fill();
    ctx.restore();
    // 速度线
    for (let i = 0; i < 3; i++) {
      const yy = -70 + i * 16;
      ctx.beginPath(); ctx.moveTo(20 + i * 3, yy); ctx.lineTo(40 + i * 6, yy);
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.stroke();
    }
  };

  /* ==================================================================
   * 神威绿豆（精英 1）
   * ================================================================== */
  Art.mung_shenwei = function (ctx, t, o) {
    const inv = o.invuln ? 1 : 0;
    const ph = o.walk || 0;
    ctx.save();
    if (inv) ctx.globalAlpha = .55;
    glowRing(ctx, t, inv ? '#c78bff' : '#6fe38f', 52);
    // 脚（更壮）
    legs(ctx, t, ph, '#2f5f18', 18);
    // 肩甲
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath();
      ctx.ellipse(i * 29, -58, 11, 8, i * .3, 0, 7);
      ctx.fillStyle = '#3f7d1f'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i * 33, -64); ctx.lineTo(i * 38, -74);
      ctx.strokeStyle = '#e8e8f0'; ctx.lineWidth = 3; ctx.stroke();
    }
    // 身体
    beanBody(ctx, { w: 32, h: 36, y: -52, col: '#5f9e35', wobble: Math.sin(ph) * .03 });
    // 手臂（粗）
    for (let i = -1; i <= 1; i += 2) {
      ctx.save();
      ctx.translate(i * 30, -60);
      ctx.rotate(i * .95 + Math.sin(ph) * .1);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(6, 26);
      ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 7; ctx.strokeStyle = '#6fae3f'; ctx.stroke();
      ctx.restore();
    }
    // 猪鼻 + 獠牙
    ctx.beginPath(); ctx.ellipse(0, -34, 13, 9, 0, 0, 7);
    ctx.fillStyle = '#f0a3b0'; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(-4.5, -34, 2, 0, 7); ctx.fillStyle = '#8a3b2e'; ctx.fill();
    ctx.beginPath(); ctx.arc(4.5, -34, 2, 0, 7); ctx.fill();
    // 獠牙
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath();
      ctx.moveTo(i * 12, -30);
      ctx.quadraticCurveTo(i * 18, -38, i * 15, -44);
      ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 1.4; ctx.strokeStyle = '#b8a78a'; ctx.stroke();
    }
    // 眼睛（凶）
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 10, -56, 5.6, 4.6, 0, 0, 7);
      ctx.fillStyle = '#fffbe8'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(i * 10 - 2, -56, 2.4, 0, 7);
      ctx.fillStyle = inv ? '#a04aff' : '#2c2118'; ctx.fill();
      // 怒眉
      ctx.beginPath();
      ctx.moveTo(i * 4, -62); ctx.lineTo(i * 15, -59);
      ctx.strokeStyle = '#1a2a10'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
    }
    // 头顶角
    ctx.beginPath(); ctx.moveTo(-6, -84); ctx.lineTo(-2, -96); ctx.lineTo(3, -84);
    ctx.fillStyle = '#e8d9a0'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();

    // 虚化特效
    if (inv) {
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const a = t * 3 + i * .8;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 34, -50 + Math.sin(a) * 28, 2.4, 0, 7);
        ctx.fillStyle = 'rgba(200,150,255,.85)'; ctx.fill();
      }
      ctx.strokeStyle = 'rgba(200,150,255,.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]); ctx.lineDashOffset = -t * 40;
      ctx.beginPath(); ctx.ellipse(0, -44, 40, 50, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  };

  /* ==================================================================
   * 大风车绿豆（精英 2 · 巨人）
   * ================================================================== */
  Art.mung_giant = function (ctx, t, o) {
    const ph = o.walk || 0;
    const smash = o.smash || 0; // 0~1 抬手进度
    legs(ctx, t, ph, '#2f5f18', 22);
    // 身体更宽
    beanBody(ctx, { w: 38, h: 44, y: -54, col: '#5f9e35', wobble: Math.sin(ph) * .02 });
    // 试卷捆（扛在左肩）
    ctx.save();
    ctx.translate(-38, -92);
    ctx.rotate(-.22 + (1 - smash) * 0);
    for (let i = 0; i < 4; i++) {
      D.rr(ctx, -16 + i * 2, -10 + i * 3, 30, 20, 2);
      ctx.fillStyle = ['#fdfbf2', '#f7f2e0', '#fffdf6', '#f2ecd8'][i]; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#8a8578'; ctx.stroke();
      ctx.strokeStyle = '#c9c4b4'; ctx.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.moveTo(-10 + i * 2, -5 + i * 3 + k * 5);
        ctx.lineTo(10 + i * 2, -5 + i * 3 + k * 5); ctx.stroke();
      }
    }
    // 绑绳
    ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(16, 12); ctx.stroke();
    ctx.restore();
    // 手臂（砸）
    for (let i = -1; i <= 1; i += 2) {
      ctx.save();
      ctx.translate(i * 34, -66);
      const ang = i === 1 ? (-2.4 * (1 - smash) - .35) : (i * .8);
      ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, 30);
      ctx.lineWidth = 13; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 8; ctx.strokeStyle = '#6fae3f'; ctx.stroke();
      // 拳头
      ctx.beginPath(); ctx.arc(4, 32, 9, 0, 7);
      ctx.fillStyle = '#8fd45a'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
    }
    // 脸
    zombieFace(ctx, t, { y: -56, gap: 11, r: 6.4, mouth: 'open' });
    // 头顶大风车
    ctx.save();
    ctx.translate(0, -96);
    ctx.rotate(t * (smash > .5 ? 14 : 1.2));
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(26, -6); ctx.lineTo(30, 4); ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? '#ffd166' : '#f7f2e0';
      ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fillStyle = '#8a6320'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
    // 招牌名
    if (smash > .8) {
      ctx.save(); ctx.globalAlpha = (smash - .8) * 5;
      D.text(ctx, '大风车！', 0, -128, { size: 14, align: 'center', color: '#ffd166', stroke: '#2c2118', strokeW: 4 });
      ctx.restore();
    }
  };

  /* ==================================================================
   * 胜喵
   * ================================================================== */
  Art.shengmiao = function (ctx, t, o) {
    const ph = o.walk || 0;
    legs(ctx, t, ph, '#b03a3a', 20);
    // 身体（红白衫）
    ctx.save();
    ctx.translate(0, -52);
    const g = ctx.createLinearGradient(0, -32, 0, 28);
    g.addColorStop(0, '#ff8a7a'); g.addColorStop(1, '#c0392b');
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 28, 0, 0, 7);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
    // 头
    ctx.beginPath(); ctx.ellipse(0, -66, 22, 21, 0, 0, 7);
    ctx.fillStyle = '#f3d3b0'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 猫耳
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath();
      ctx.moveTo(i * 14, -82); ctx.lineTo(i * 20, -96); ctx.lineTo(i * 4, -86);
      ctx.closePath(); ctx.fillStyle = '#f3d3b0'; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i * 13, -84); ctx.lineTo(i * 17, -92); ctx.lineTo(i * 8, -86);
      ctx.closePath(); ctx.fillStyle = '#f0a3b0'; ctx.fill();
    }
    // 红发
    ctx.beginPath();
    ctx.moveTo(-20, -74);
    ctx.quadraticCurveTo(-6, -96, 18, -80);
    ctx.quadraticCurveTo(8, -78, 2, -70);
    ctx.quadraticCurveTo(-8, -72, -20, -74);
    ctx.fillStyle = '#c0392b'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    // 脸
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 8, -66, 4.4, 3.4, 0, 0, 7);
      ctx.fillStyle = '#2c2118'; ctx.fill();
      ctx.beginPath(); ctx.arc(i * 8 - 1.4, -67.2, 1.4, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(-5, -58); ctx.quadraticCurveTo(0, -54, 5, -58);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    // 腮红
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 14, -60, 4, 2.6, 0, 0, 7);
      ctx.fillStyle = 'rgba(240,120,120,.55)'; ctx.fill();
    }
    // coke 罐
    ctx.save();
    ctx.translate(24, -50); ctx.rotate(-.2 + Math.sin(ph) * .1);
    D.rr(ctx, -7, -14, 14, 26, 4);
    ctx.fillStyle = '#c0392b'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(0, 2, 6, -4); ctx.stroke();
    ctx.restore();
    // 蒸汽
    for (let i = 0; i < 4; i++) {
      const p = (t * .8 + i * .25) % 1;
      ctx.beginPath();
      ctx.arc(-18 + i * 12 + Math.sin(p * 5 + i) * 4, -84 - p * 30, 4 + p * 7, 0, 7);
      ctx.fillStyle = 'rgba(255,240,230,' + (.28 * (1 - p)) + ')'; ctx.fill();
    }
  };

  /* ==================================================================
   * 杰合鸟（Boss）
   * ================================================================== */
  Art.jieheniao = function (ctx, t, o) {
    const ph = o.walk || 0;
    glowRing(ctx, t, '#ffd166', 64);
    legs(ctx, t / 1.3, ph, '#2f5f18', 20);
    // 金链
    ctx.save();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, -44, 22 + i * 3, .25 * Math.PI, .75 * Math.PI);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.restore();
    beanBody(ctx, { w: 34, h: 38, y: -54, col: '#7bbf4a', wobble: Math.sin(ph) * .03 });
    // 西装马甲
    ctx.beginPath();
    ctx.moveTo(-22, -72); ctx.quadraticCurveTo(0, -44, 22, -72);
    ctx.lineTo(18, -34); ctx.quadraticCurveTo(0, -24, -18, -34); ctx.closePath();
    ctx.fillStyle = '#2f4f2a'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    // 领结
    ctx.beginPath();
    ctx.moveTo(0, -70); ctx.lineTo(-9, -76); ctx.lineTo(-9, -64); ctx.closePath();
    ctx.moveTo(0, -70); ctx.lineTo(9, -76); ctx.lineTo(9, -64); ctx.closePath();
    ctx.fillStyle = '#c0392b'; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
    // 脸
    zombieFace(ctx, t, { y: -58, gap: 9, r: 5.4, mouth: 'open' });
    // 单片眼镜
    ctx.beginPath(); ctx.arc(9, -58, 8, 0, 7);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -54); ctx.lineTo(22, -44);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.8; ctx.stroke();
    // 金冠（豆子）
    ctx.save();
    ctx.translate(0, -88);
    for (let i = -2; i <= 2; i++) {
      ctx.save(); ctx.translate(i * 9, Math.abs(i) * 3); ctx.rotate(i * .2);
      D.grain(ctx, 0, 0, 4, 8, 0, '#ffe08a', '#a8802a');
      ctx.restore();
    }
    ctx.restore();
    // 钱袋
    ctx.save();
    ctx.translate(-30, -28 + Math.sin(t * 2) * 2);
    ctx.beginPath();
    ctx.moveTo(-10, -14); ctx.quadraticCurveTo(0, 12, 10, -14); ctx.closePath();
    ctx.fillStyle = '#c9a227'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    D.text(ctx, '¥', 0, -2, { size: 12, align: 'center', color: '#5b4510' });
    ctx.restore();
    // 金币飘浮
    for (let i = 0; i < 4; i++) {
      const a = t * 1.4 + i * 1.57;
      const cx = Math.cos(a) * 46, cy = -50 + Math.sin(a) * 22;
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7);
      ctx.fillStyle = '#ffd166'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = '#a8802a'; ctx.stroke();
      D.text(ctx, '¥', cx, cy + .5, { size: 8, align: 'center', color: '#a8802a' });
    }
    // 护盾
    if (o.shield > 0) {
      ctx.save();
      ctx.globalAlpha = .35 + .1 * Math.sin(t * 5);
      ctx.beginPath(); ctx.ellipse(0, -52, 46, 56, 0, 0, 7);
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = 'rgba(255,220,130,.12)'; ctx.fill();
      ctx.restore();
    }
  };

  /* ==================================================================
   * 绿豆博士（最终 Boss）
   * ================================================================== */
  Art.mung_doctor = function (ctx, t, o) {
    const float = Math.sin(t * 1.6) * 5;
    ctx.save();
    ctx.translate(0, -14 + float);
    // 暗绿光环
    glowRing(ctx, t, '#7bffb0', 74);
    // 长袍
    ctx.beginPath();
    ctx.moveTo(-34, 10);
    ctx.quadraticCurveTo(-30, -62, 0, -70);
    ctx.quadraticCurveTo(30, -62, 34, 10);
    ctx.quadraticCurveTo(0, 24, -34, 10);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -70, 0, 20);
    g.addColorStop(0, '#f4fff4'); g.addColorStop(.6, '#dff0df'); g.addColorStop(1, '#bfd8bf');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    // 实验袍翻领
    ctx.beginPath();
    ctx.moveTo(-12, -66); ctx.lineTo(0, -44); ctx.lineTo(12, -66);
    ctx.strokeStyle = '#8aa88a'; ctx.lineWidth = 2.4; ctx.stroke();
    // 口袋
    D.rr(ctx, 12, -26, 16, 14, 2);
    ctx.strokeStyle = '#8aa88a'; ctx.lineWidth = 2; ctx.stroke();
    // 胸牌
    D.rr(ctx, -26, -38, 14, 10, 2);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = '#8aa88a'; ctx.stroke();
    D.text(ctx, '博士', -19, -33, { size: 6, align: 'center', color: '#3a5a3a' });

    // 头（大绿豆）
    ctx.beginPath(); ctx.ellipse(0, -80, 24, 26, 0, 0, 7);
    const hg = ctx.createRadialGradient(-8, -90, 4, 0, -80, 28);
    hg.addColorStop(0, '#c8ea8f'); hg.addColorStop(1, '#4f8f2c');
    ctx.fillStyle = hg; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();

    // 疯狂白发
    ctx.save();
    for (let i = -5; i <= 5; i++) {
      const a = i * .22 - Math.PI / 2;
      const r1 = 24, r2 = 40 + Math.abs(Math.sin(t * 2 + i)) * 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, -80 + Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a + .06) * r2, -80 + Math.sin(a + .06) * r2);
      ctx.lineTo(Math.cos(a + .16) * r1, -80 + Math.sin(a + .16) * r1);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? '#f4f4f4' : '#e4e4e4';
      ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#9a9a9a'; ctx.stroke();
    }
    ctx.restore();

    // 圆眼镜
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.arc(i * 9, -82, 8, 0, 7);
      ctx.fillStyle = 'rgba(220,255,255,.65)'; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = '#3a3a3a'; ctx.stroke();
      // 反光
      ctx.beginPath(); ctx.moveTo(i * 9 - 4, -87); ctx.lineTo(i * 9 + 1, -84);
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-1, -82); ctx.lineTo(1, -82);
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2; ctx.stroke();

    // 疯狂笑容
    ctx.beginPath();
    ctx.moveTo(-10, -70); ctx.quadraticCurveTo(0, -58, 10, -70);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const x = -8 + i * 4;
      ctx.moveTo(x, -68 + Math.abs(i - 2) * -1); ctx.lineTo(x, -63 + Math.abs(i - 2) * -1);
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();

    // 避雷针
    ctx.save();
    ctx.translate(30, -40);
    ctx.rotate(.16);
    ctx.beginPath(); ctx.moveTo(0, 24); ctx.lineTo(0, -50);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#b8c4cc'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -52, 4, 0, 7);
    ctx.fillStyle = '#ffe08a'; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
    // 电弧
    if (Math.sin(t * 6) > .4) {
      ctx.beginPath();
      ctx.moveTo(0, -52);
      ctx.lineTo(-8, -60); ctx.lineTo(4, -62); ctx.lineTo(-4, -72);
      ctx.strokeStyle = '#bde9ff'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();

    // 环绕的试卷
    for (let i = 0; i < 3; i++) {
      const a = t * .8 + i * 2.1;
      ctx.save();
      ctx.translate(Math.cos(a) * 52, -46 + Math.sin(a) * 16);
      ctx.rotate(a * 1.4);
      D.rr(ctx, -8, -10, 16, 20, 1);
      ctx.fillStyle = 'rgba(255,255,245,.9)'; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = '#9a9a8a'; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 雷云
    ctx.save();
    ctx.globalAlpha = .5 + .15 * Math.sin(t * 3);
    for (let i = 0; i < 4; i++) {
      const x = -50 + i * 34, y = -136 + Math.sin(t + i) * 4;
      ctx.beginPath(); ctx.arc(x, y, 16, 0, 7);
      ctx.fillStyle = '#3a3f5a'; ctx.fill();
    }
    ctx.restore();
  };

  /* ==================================================================
   * 绿豆神（隐藏 · 兑换码）
   * ================================================================== */
  Art.mung_god = function (ctx, t, o) {
    glowRing(ctx, t, '#ffe066', 90);
    // 多手
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * .9 + i * .36 + Math.sin(t * 2) * .05;
      ctx.save();
      ctx.translate(0, -50);
      ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(58, 0);
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 5.4; ctx.strokeStyle = '#8fd45a'; ctx.stroke();
      ctx.beginPath(); ctx.arc(60, 0, 6, 0, 7); ctx.fillStyle = '#c8ea8f'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
    beanBody(ctx, { w: 40, h: 44, y: -54, col: '#7bbf4a' });
    // 光环
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, -112, 34, 9, 0, 0, 7);
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    // 脸
    zombieFace(ctx, t, { y: -60, gap: 12, r: 7, mouth: 'open', brow: true });
    // 第三只眼
    ctx.beginPath(); ctx.ellipse(0, -104, 8, 5, 0, 0, 7);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -104, 3.4, 0, 7); ctx.fillStyle = '#ff4a4a'; ctx.fill();
    // 光柱
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createLinearGradient(0, -200, 0, 20);
    lg.addColorStop(0, 'rgba(255,230,120,0)');
    lg.addColorStop(.5, 'rgba(255,230,120,.18)');
    lg.addColorStop(1, 'rgba(255,230,120,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(-34, -200); ctx.lineTo(34, -200); ctx.lineTo(56, 20); ctx.lineTo(-56, 20);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  /* ==================================================================
   * 彩蛋：无害博士
   * ================================================================== */
  Art.egg_doctor = function (ctx, t, o) {
    Art.mung_doctor(ctx, t, { ...o, shield: 0 });
  };

  /* ==================================================================
   * 彩蛋：DJ 豆角
   * ================================================================== */
  Art.egg_dj = function (ctx, t, o) {
    const beat = Math.sin(t * 8);
    ctx.save();
    ctx.translate(0, beat * 3);
    glowRing(ctx, t, '#ff8ad8', 50);
    legs(ctx, t, t * 8, '#2f5f18', 16);
    beanBody(ctx, { w: 24, h: 28, y: -46, col: '#8ad45a' });
    // 耳机
    ctx.beginPath(); ctx.arc(0, -62, 26, Math.PI * 1.05, Math.PI * 1.95);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 26, -60, 7, 10, 0, 0, 7);
      ctx.fillStyle = '#c0392b'; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    }
    // 墨镜
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 8, -62, 7, 5, 0, 0, 7);
      ctx.fillStyle = '#1a1a1a'; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#555'; ctx.stroke();
    }
    // 打碟机
    ctx.save();
    ctx.translate(20, -18); ctx.rotate(-.2 + beat * .06);
    D.rr(ctx, -4, -16, 30, 22, 3);
    ctx.fillStyle = '#3a3a46'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(8, -5, 7, 0, 7); ctx.fillStyle = '#111'; ctx.fill();
    ctx.beginPath(); ctx.arc(8, -5, 2, 0, 7); ctx.fillStyle = '#ff8ad8'; ctx.fill();
    ctx.restore();
    // 音符
    for (let i = 0; i < 3; i++) {
      const p = (t * .9 + i * .33) % 1;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.translate(28 + i * 8, -70 - p * 30);
      ctx.rotate(Math.sin(t * 3 + i) * .3);
      D.text(ctx, ['♪', '♫', '♪'][i], 0, 0, { size: 18, align: 'center', color: '#ff8ad8', stroke: '#fff', strokeW: 3 });
      ctx.restore();
    }
    ctx.restore();
  };

  /* ==================================================================
   * 入口
   * ================================================================== */
  Art.drawZombie = function (ctx, id, x, y, t, o) {
    o = o || {};
    const fn = Art[id];
    if (!fn) return;
    const s = (o.scale || 1) * (o.pop || 1);
    ctx.save();
    ctx.translate(x, y);
    // 影子
    ctx.beginPath(); ctx.ellipse(0, 2, 24 * s, 7 * s, 0, 0, 7);
    ctx.fillStyle = 'rgba(40,28,16,.18)'; ctx.fill();
    ctx.scale(s, s);
    if (o.frozen) ctx.globalAlpha = .9;
    fn(ctx, t, o);
    ctx.restore();

    // Debuff 视觉
    if (o.slow) {
      ctx.save();
      ctx.globalAlpha = .28;
      ctx.beginPath(); ctx.ellipse(x, y - 46 * s, 27 * s, 46 * s, 0, 0, 7);
      ctx.fillStyle = '#7ad4ff'; ctx.fill();
      ctx.restore();
    }
    if (o.burn) {
      ctx.save();
      ctx.globalAlpha = .3 + .2 * Math.sin(t * 12);
      ctx.beginPath(); ctx.ellipse(x, y - 40 * s, 26 * s, 44 * s, 0, 0, 7);
      ctx.fillStyle = '#ff7a3a'; ctx.fill();
      ctx.restore();
    }
  };
})(window.SG);
