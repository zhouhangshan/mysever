/* =========================================================================
 * 神农大战绿豆 · V1.3.0 美术
 * 4 种水稻的新子弹模型 / 稻灌行者新立绘 / 白蛋、紫黑蛋、野猪王与手下
 * 在 dlc_art.js 之后加载
 * ========================================================================= */
(function (SG) {
  'use strict';
  const Art = SG.Art, D = SG.D, U = SG.U;
  const INK = '#2b1d0f';

  /* ================================ 子弹模型 ================================ */
  Art.drawBullet = function (ctx, b, battle) {
    const t = (battle && battle.realT) || 0;
    if (b.type === 'kingBoar') return Art._bullets.kingBoar(ctx, b, t);
    if (b.type === 'drumstick') return Art._bullets.drumstick(ctx, b, t);
    if (b.type === 'iceGrain') return Art._bullets.iceGrain(ctx, b, t);
    if (b.type === 'card') return Art._bullets.card(ctx, b, t);
    if (b.type === 'shadowSword') return Art._bullets.shadowSword(ctx, b, t);
    return false;
  };
  Art._bullets = {
    /* 战神稻 · 无限贯穿野猪王（金冠肌肉形态） */
    kingBoar(ctx, b, t) {
      const bs = b.bulletScale || 1;
      ctx.translate(b.x, b.y - 4);
      ctx.save();
      // 金色冲击波光环
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 64 * bs);
      g.addColorStop(0, 'rgba(255,230,140,.65)'); g.addColorStop(.55, 'rgba(255,180,60,.22)'); g.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 64 * bs, 0, 7); ctx.fill();
      // 速度线
      ctx.strokeStyle = 'rgba(255,240,180,.65)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const yy = -24 + i * 14;
        ctx.beginPath(); ctx.moveTo(-46 * bs, yy); ctx.lineTo(-80 * bs - (i % 2) * 14, yy); ctx.stroke();
      }
      const img = SG.Assets && SG.Assets.images && SG.Assets.images.boar;
      const hasImg = !!(img && img.complete && img.width);
      ctx.save();
      ctx.scale(bs, bs);
      if (hasImg) {
        // V1.4：新素材自带王冠与獠牙，整图绘制，不再叠加程序化王冠。
        ctx.save(); ctx.scale(-1, 1); ctx.drawImage(img, -58, -58, 116, 116); ctx.restore();
      } else {
        // 后备：灰色野猪
        ctx.beginPath(); ctx.ellipse(0, 0, 36, 26, 0, 0, 7); ctx.fillStyle = '#8a7d72'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(26, 2, 18, 15, 0, 0, 7); ctx.fillStyle = '#9a8d82'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(32, 2, 4, 0, 7); ctx.fillStyle = '#e8a0b0'; ctx.fill();
      }
      if (!hasImg) {
        // 旧版后备图的程序化黄金王冠 + 3 颗红宝石与白色獠牙
        ctx.beginPath(); ctx.moveTo(-22, -34); ctx.lineTo(-18, -54); ctx.lineTo(-8, -42); ctx.lineTo(0, -60); ctx.lineTo(8, -42); ctx.lineTo(18, -54); ctx.lineTo(22, -34); ctx.closePath();
        const cg = ctx.createLinearGradient(0, -60, 0, -34); cg.addColorStop(0, '#fff3b0'); cg.addColorStop(1, '#d9a23a');
        ctx.fillStyle = cg; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#6b4310'; ctx.stroke();
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath(); ctx.arc(i * 12, -42, 3.2, 0, 7); ctx.fillStyle = '#c0392b'; ctx.fill();
          ctx.beginPath(); ctx.arc(i * 12 - 1, -43, 1, 0, 7); ctx.fillStyle = '#ffd7c9'; ctx.fill();
        }
        ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#6b4310'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(24, -10); ctx.quadraticCurveTo(42, -22, 34, -30); ctx.quadraticCurveTo(32, -16, 20, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      // 前方撞击星
      if (Math.sin(t * 22 + b.x * .02) > .6) { ctx.beginPath(); ctx.arc(34 * bs, 0, 4 * bs, 0, 7); ctx.fillStyle = '#fff3b0'; ctx.fill(); }
      ctx.restore();
      return true;
    },
    /* 烤鸡投掷塔 · 刚出炉的蜜汁烤鸡 */
    drumstick(ctx, b, t) {
      ctx.translate(b.x, b.y - 2 + Math.sin(t * 12 + b.x * .02) * 2);
      ctx.rotate(Math.sin(t * 9 + b.x * .01) * .16);
      // 热气 & 油光
      const gl = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      gl.addColorStop(0, 'rgba(255,214,120,.5)'); gl.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill();
      // 鸡身
      ctx.save(); ctx.scale(1.05, .92);
      const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, 18);
      g.addColorStop(0, '#ffe2a0'); g.addColorStop(.5, '#e89a3a'); g.addColorStop(1, '#a65016');
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 12, 0, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#5a2a08'; ctx.stroke();
      // 翅膀
      ctx.beginPath(); ctx.ellipse(-10, 3, 8, 5, .4, 0, 7); ctx.fillStyle = '#f2b04e'; ctx.fill(); ctx.stroke();
      // 鸡腿骨
      ctx.beginPath(); ctx.moveTo(11, -3); ctx.lineTo(23, -11); ctx.strokeStyle = '#fff5da'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(25, -13, 3.6, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#5a2a08'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
      // 油滴、焦香
      ctx.fillStyle = 'rgba(255,240,180,.8)';
      for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * 14, -14 - i * 4 - Math.abs(Math.sin(a)) * 3, 1.6, 0, 7); ctx.fill(); }
      ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-12, -8); ctx.quadraticCurveTo(0, -16, 12, -6); ctx.stroke();
      return true;
    },
    /* 稻乐射手 · 冰晶音符寒冰弹 */
    iceGrain(ctx, b, t) {
      ctx.translate(b.x, b.y);
      const spin = t * 2.8 + b.x * .015;
      ctx.save();
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
      glow.addColorStop(0, 'rgba(180,240,255,.55)'); glow.addColorStop(1, 'rgba(120,220,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill();
      // 冰尾迹
      ctx.strokeStyle = 'rgba(190,240,255,.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-26, 3); ctx.quadraticCurveTo(-12, -4, 0, 0); ctx.stroke();
      ctx.save(); ctx.rotate(spin);
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(5, -5); ctx.lineTo(0, 12); ctx.lineTo(-5, -5); ctx.closePath();
        const g = ctx.createLinearGradient(0, -17, 0, 12); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#b8efff'); g.addColorStop(1, '#5bb8ee');
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#2e7fb5'; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.restore();
      // 小音符
      ctx.save(); ctx.rotate(-.3); ctx.fillStyle = '#e8fbff'; ctx.strokeStyle = '#3a8cc0'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(15, -12, 4, 3, -.4, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -12); ctx.lineTo(18, -23); ctx.quadraticCurveTo(23, -22, 24, -17); ctx.stroke();
      ctx.restore();
      ctx.restore();
      return true;
    },
    /* 怪稻基德 · 怪盗扑克牌 */
    card(ctx, b, t) {
      ctx.translate(b.x, b.y);
      ctx.save();
      ctx.rotate(-.22 + Math.sin(t * 7 + b.x * .02) * .22);
      ctx.shadowColor = '#c9a0ff'; ctx.shadowBlur = 12;
      D.rr(ctx, -13, -18, 26, 36, 4); ctx.fillStyle = '#fffaf0'; ctx.fill();
      ctx.strokeStyle = '#5a3a8a'; ctx.lineWidth = 2.2; ctx.stroke();
      D.rr(ctx, -10, -15, 20, 30, 3); ctx.fillStyle = '#3a1f5a'; ctx.fill();
      // 金边
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.2; ctx.strokeRect(-8.5, -13.5, 17, 27);
      // 花色
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-11, 0, -7, -8, 0, -4); ctx.bezierCurveTo(7, -8, 11, 0, 0, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3c0'; ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(4, -2); ctx.lineTo(0, -6); ctx.lineTo(-4, -2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 9px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('K', 0, -11);
      ctx.restore();
      // 残影
      ctx.globalAlpha = .2; ctx.save(); ctx.translate(-9, 2); ctx.rotate(-.35); D.rr(ctx, -10, -15, 20, 30, 3); ctx.fillStyle = '#c9a0ff'; ctx.fill(); ctx.restore();
      return true;
    },
    /* 紫黑蛋 · 暗影剑气 */
    shadowSword(ctx, b, t) {
      ctx.translate(b.x, b.y);
      ctx.save();
      ctx.scale(-1, 1);
      const g = ctx.createLinearGradient(-30, 0, 24, 0);
      g.addColorStop(0, 'rgba(80,30,120,.15)'); g.addColorStop(.5, 'rgba(150,70,220,.9)'); g.addColorStop(1, '#e8ccff');
      ctx.shadowColor = '#9a4add'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-2, -15, 26, -3); ctx.quadraticCurveTo(2, 3, -34, 0); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,255,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-32, 0); ctx.quadraticCurveTo(0, -11, 24, -2); ctx.stroke();
      ctx.restore();
      // 拖尾
      ctx.globalAlpha = .35; ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(40 + (b.t * 30 % 20), 0); ctx.stroke();
      return true;
    },
  };

  /* ================================ 稻灌行者（新立绘） ================================ */
  Art.rice_reaver = function (ctx, t, o) {
    const f = o.facing || 1;
    const bob = Math.sin(t * 2.2) * 2;
    // 虚影/影雾
    for (let i = 3; i >= 1; i--) {
      ctx.save(); ctx.globalAlpha = .07 + i * .035;
      ctx.beginPath(); ctx.moveTo(-20 - i * 10, 0); ctx.quadraticCurveTo(-30 - i * 8, -72, -4, -84); ctx.quadraticCurveTo(26 + i * 8, -78, 20 + i * 9, 0); ctx.closePath();
      ctx.fillStyle = '#93d8ff'; ctx.fill(); ctx.restore();
    }
    const aura = ctx.createRadialGradient(0, -44, 4, 0, -44, 74);
    aura.addColorStop(0, 'rgba(130,210,255,.18)'); aura.addColorStop(1, 'rgba(130,210,255,0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -44, 74, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(0, bob);
    if (f < 0) ctx.scale(-1, 1);
    // 斗篷外披
    ctx.beginPath(); ctx.moveTo(-32, -2); ctx.quadraticCurveTo(-38, -54, -20, -74); ctx.quadraticCurveTo(-4, -90, 12, -78); ctx.quadraticCurveTo(30, -60, 28, -2); ctx.closePath();
    const cg = ctx.createLinearGradient(-30, -84, 26, 0); cg.addColorStop(0, '#6b6f7c'); cg.addColorStop(.45, '#3e414c'); cg.addColorStop(1, '#1f2028');
    ctx.fillStyle = cg; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#13141a'; ctx.stroke();
    // 斗篷高光/折痕
    ctx.strokeStyle = 'rgba(200,220,255,.18)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-20, -62); ctx.quadraticCurveTo(-6, -22, -12, -3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -60); ctx.quadraticCurveTo(10, -28, 16, -4); ctx.stroke();
    // 兜帽与阴影脸
    ctx.beginPath(); ctx.ellipse(-2, -68, 19, 22, -.08, 0, 7); ctx.fillStyle = '#5a5f6b'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#16171d'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -68, 12, 15, 0, 0, 7); ctx.fillStyle = '#14151a'; ctx.fill();
    // 冷光眼
    for (const s of [-1, 1]) {
      ctx.save(); ctx.shadowColor = '#9be7ff'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.ellipse(s * 5, -70, 3, 1.8, s * .15, 0, 7); ctx.fillStyle = '#dff8ff'; ctx.fill(); ctx.restore();
    }
    // 灰色衣襟 / 胸甲
    ctx.beginPath(); ctx.moveTo(-24, -50); ctx.lineTo(0, -46); ctx.lineTo(24, -50); ctx.lineTo(18, -12); ctx.lineTo(-18, -12); ctx.closePath();
    ctx.fillStyle = 'rgba(150,160,178,.55)'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(20,22,28,.8)'; ctx.stroke();
    ctx.strokeStyle = 'rgba(230,240,255,.35)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-14, -44); ctx.lineTo(16, -26); ctx.stroke();
    // 飘动围巾
    ctx.strokeStyle = '#9bc7e8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, -54); ctx.quadraticCurveTo(-40, -50 + Math.sin(t * 4) * 6, -56, -38 + Math.sin(t * 4 + 1) * 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,246,255,.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-18, -52); ctx.quadraticCurveTo(-38, -48 + Math.sin(t * 4) * 5, -52, -38); ctx.stroke();
    // 手臂与刀
    ctx.save(); ctx.translate(26, -40); ctx.rotate(-.38 + Math.sin(t * 2.8) * .05);
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(8, 2); ctx.lineTo(16, -92); ctx.lineTo(7, -104); ctx.lineTo(-1, -92); ctx.closePath();
    const bg = ctx.createLinearGradient(-4, -100, 14, 0); bg.addColorStop(0, '#ffffff'); bg.addColorStop(.5, '#d7e2ee'); bg.addColorStop(1, '#8f9daf');
    ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#343a46'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(8, -92); ctx.lineTo(2, -6); ctx.stroke();
    // 护手
    D.rr(ctx, -10, -3, 22, 8, 3); ctx.fillStyle = '#6a4a9a'; ctx.fill(); ctx.strokeStyle = '#241436'; ctx.lineWidth = 1.4; ctx.stroke();
    D.rr(ctx, -13, 5, 28, 5, 2); ctx.fillStyle = '#d9a23a'; ctx.fill();
    ctx.restore();
    // 刀光
    const sw = (Math.sin(t * 3.4) * .5 + .5);
    if (sw > .45) {
      ctx.strokeStyle = 'rgba(200,240,255,' + (.35 * sw) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(30, -96); ctx.quadraticCurveTo(72, -60, 50, 2); ctx.stroke();
    }
    ctx.restore();
    // 脚边影
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 5, 0, 0, 7); ctx.fillStyle = 'rgba(120,180,230,.25)'; ctx.fill();
  };

  /* ================================ 白蛋 · 健肌蛋白 ================================ */
  Art.protein_egg = function (ctx, t, o) {
    const ch = o.charging ? (1 + Math.min(.28, Math.max(0, 1 - (o.chargeLeft || 0) / 3) * .28)) : 1;
    ctx.save(); ctx.scale(ch, ch);
    // 蛋白光晕
    const g0 = ctx.createRadialGradient(0, -48, 4, 0, -48, 64);
    g0.addColorStop(0, 'rgba(255,240,245,.35)'); g0.addColorStop(1, 'rgba(255,220,230,0)');
    ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, -48, 64, 0, 7); ctx.fill();
    // 黑细腿 + 白鞋
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#25252b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 12, -22); ctx.lineTo(s * 14, -4); ctx.stroke();
      D.rr(ctx, s * 14 - 9, -6, 18, 8, 4); ctx.fillStyle = '#f8f8f2'; ctx.fill(); ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    // 身体
    const g = ctx.createRadialGradient(-10, -64, 3, 0, -48, 45);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#fff0e8'); g.addColorStop(1, '#e8cdbf');
    ctx.beginPath(); ctx.ellipse(0, -48, 31, 38, 0, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#8a6a58'; ctx.stroke();
    // 头顶高光
    ctx.beginPath(); ctx.ellipse(-10, -76, 8, 4, -.4, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
    // 叉腰手臂：黑细臂 + 白手套
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#25252b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 28, -58); ctx.quadraticCurveTo(s * 42, -46, s * 34, -30); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 33, -29, 6, 0, 7); ctx.fillStyle = '#fdfdf8'; ctx.fill(); ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    // 挑眉笑脸
    ctx.strokeStyle = '#3a2018'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -62); ctx.lineTo(-6, -68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, -62); ctx.lineTo(6, -68); ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 12, -56, 3.2, 0, 7); ctx.fillStyle = '#2b1d0f'; ctx.fill(); ctx.beginPath(); ctx.arc(s * 11, -57, 1.1, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
    // 咧嘴大笑（露出自信白牙）
    ctx.beginPath(); ctx.moveTo(-16, -42); ctx.quadraticCurveTo(0, -29, 16, -42); ctx.quadraticCurveTo(0, -35, -16, -42); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#5a2a20'; ctx.stroke();
    // 粉腮红（怒气越深越红，用 o.hurt? 不能获取怒气，给固定粉腮）
    ctx.fillStyle = 'rgba(255,140,160,.38)';
    ctx.beginPath(); ctx.ellipse(-22, -48, 8, 5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(22, -48, 8, 5, 0, 0, 7); ctx.fill();
    if (o.charging) {
      ctx.strokeStyle = 'rgba(255,200,220,.7)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; ctx.beginPath(); ctx.arc(Math.cos(a) * 42, -48 + Math.sin(a) * 22, 3, 0, 7); ctx.stroke(); }
    }
    ctx.restore();
  };
  Art.protein_mini = function (ctx, t, o) {
    ctx.save();
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#25252b'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(s * 8, -12); ctx.lineTo(s * 9, -2); ctx.stroke();
      D.rr(ctx, s * 9 - 6, -3, 12, 5, 2); ctx.fillStyle = '#fdfdf8'; ctx.fill();
    }
    const g = ctx.createRadialGradient(-5, -30, 2, 0, -22, 24);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efd1c2');
    ctx.beginPath(); ctx.ellipse(0, -20, 17, 20, 0, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#8a6a58'; ctx.stroke();
    for (const s of [-1, 1]) { ctx.strokeStyle = '#3a2018'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s * 11, -28); ctx.lineTo(s * 3, -25); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 6, -22, 2, 0, 7); ctx.fillStyle = '#2b1d0f'; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-5, -15); ctx.lineTo(5, -15); ctx.lineTo(0, -11); ctx.closePath(); ctx.fillStyle = '#c0392b'; ctx.fill();
    ctx.restore();
  };

  /* ================================ 紫黑蛋 · 紫茄伯爵 ================================ */
  Art.violet_egg = function (ctx, t, o) {
    // 蝙蝠披风
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * 22, -42); ctx.scale(s, 1);
      const fw = Math.sin(t * 4 + s) * .18;
      ctx.rotate(fw);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(28, -26, 50, -12); ctx.quadraticCurveTo(36, -6, 34, 6); ctx.quadraticCurveTo(22, 2, 18, 14); ctx.quadraticCurveTo(10, 8, 0, 18); ctx.closePath();
      ctx.fillStyle = '#2a1b3a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#6a3a9a'; ctx.stroke();
      ctx.restore();
    }
    // 黑细腿白鞋
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#1d1b22'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 11, -20); ctx.lineTo(s * 13, -4); ctx.stroke();
      D.rr(ctx, s * 14 - 9, -6, 18, 8, 4); ctx.fillStyle = '#fbfaf4'; ctx.fill(); ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    // 蛋身（蓝紫渐变）
    const g = ctx.createRadialGradient(-10, -58, 3, 0, -42, 45);
    g.addColorStop(0, '#b9a8ff'); g.addColorStop(.45, '#6a4ac0'); g.addColorStop(1, '#2c1a55');
    ctx.beginPath(); ctx.ellipse(0, -42, 27, 35, 0, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#180f2a'; ctx.stroke();
    // 高光
    ctx.beginPath(); ctx.ellipse(-10, -66, 6, 10, -.4, 0, 7); ctx.fillStyle = 'rgba(230,220,255,.35)'; ctx.fill();
    // 黑色高礼帽（带紫色圆球尖刺）
    D.rr(ctx, -30, -86, 60, 10, 5); ctx.fillStyle = '#17131e'; ctx.fill(); ctx.strokeStyle = '#8a5ac0'; ctx.lineWidth = 1.8; ctx.stroke();
    D.rr(ctx, -20, -116, 40, 34, 6); ctx.fillStyle = '#1d1726'; ctx.fill(); ctx.strokeStyle = '#8a5ac0'; ctx.lineWidth = 2; ctx.stroke();
    D.rr(ctx, -20, -92, 40, 7, 2); ctx.fillStyle = '#7a3ab8'; ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(i * 9, -120, 4, 0, 7); ctx.fillStyle = '#b680ff'; ctx.fill(); ctx.strokeStyle = '#3a1a5a'; ctx.lineWidth = 1.4; ctx.stroke();
    }
    // 紫色邪魅眼 + 粉紫挑眉
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 11, -54, 5.5, 4.2, s * .2, 0, 7); ctx.fillStyle = '#ffe6ff'; ctx.fill(); ctx.strokeStyle = '#241536'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 11, -54, 2.2, 3.2, 0, 0, 7); ctx.fillStyle = '#6a1ab8'; ctx.fill();
      ctx.strokeStyle = '#ff9ee0'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(s * 20, -63); ctx.lineTo(s * 5, -58); ctx.stroke();
    }
    // 咧嘴 + 两颗大白门牙
    ctx.beginPath(); ctx.moveTo(-10, -36); ctx.quadraticCurveTo(0, -27, 10, -36); ctx.strokeStyle = '#d9c0ff'; ctx.lineWidth = 2; ctx.fillStyle = 'none'; ctx.stroke();
    D.rr(ctx, -6, -36, 4.5, 9, 1.5); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#4a2a6a'; ctx.lineWidth = 1; ctx.stroke();
    D.rr(ctx, 1.5, -36, 4.5, 9, 1.5); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    // 紫色圆手
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 31, -36, 6, 0, 7); ctx.fillStyle = '#8a5ad0'; ctx.fill(); ctx.strokeStyle = '#241536'; ctx.lineWidth = 1.6; ctx.stroke(); }
    // 粉色腮红
    ctx.fillStyle = 'rgba(255,150,200,.3)'; ctx.beginPath(); ctx.ellipse(-19, -44, 6, 4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(19, -44, 6, 4, 0, 0, 7); ctx.fill();
  };
  Art.violet_decoy = function (ctx, t, o) {
    ctx.globalAlpha = .8;
    const g = ctx.createRadialGradient(-5, -30, 2, 0, -22, 28);
    g.addColorStop(0, '#8a6ad0'); g.addColorStop(1, '#3a2558');
    ctx.beginPath(); ctx.ellipse(0, -22, 20, 24, 0, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#1a102c'; ctx.stroke();
    for (const s of [-1, 1]) { ctx.strokeStyle = '#d8c0ff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(s * 10, -30); ctx.lineTo(s * 3, -23); ctx.moveTo(s * 3, -30); ctx.lineTo(s * 10, -23); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(6, -14); ctx.strokeStyle = '#d8c0ff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.globalAlpha = 1;
  };

  /* ================================ 野猪王 / 手下 ================================ */
  Art.boar_king = function (ctx, t, o) {
    const ph = o.walk || 0;
    const paw = Math.sin(t * 2.4) * 2;
    ctx.save(); ctx.translate(0, paw * .4);
    // 金色皇权光晕
    const g0 = ctx.createRadialGradient(0, -70, 8, 0, -70, 116);
    g0.addColorStop(0, 'rgba(255,214,120,.24)'); g0.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, -70, 116, 0, 7); ctx.fill();
    // 后腿与蹄
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 26, -20, 15, 24, s * .1, 0, 7); ctx.fillStyle = '#6b6b72'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#25252b'; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 27, -3, 16, 7, 0, 0, 7); ctx.fillStyle = '#1c1c20'; ctx.fill();
    }
    // 身体（灰色肌肉）
    const bg = ctx.createLinearGradient(0, -116, 0, -10); bg.addColorStop(0, '#a2a2ab'); bg.addColorStop(.5, '#787880'); bg.addColorStop(1, '#4a4a52');
    ctx.beginPath(); ctx.ellipse(0, -62, 50, 55, -.05, 0, 7); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1c1c22'; ctx.stroke();
    // 腹肌
    ctx.strokeStyle = 'rgba(30,30,36,.65)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-8, -80); ctx.quadraticCurveTo(0, -74, 8, -80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, -68); ctx.lineTo(11, -68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, -56); ctx.lineTo(10, -56); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -82); ctx.lineTo(0, -44); ctx.stroke();
    // 前肢（强壮）
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * 48, -78); ctx.rotate(s * (-.35 + Math.sin(t * 3 + s) * .10));
      ctx.beginPath(); ctx.ellipse(0, 14, 14, 28, 0, 0, 7); ctx.fillStyle = '#8c8c95'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#1c1c22'; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 4, 40, 13, 12, 0, 0, 7); ctx.fillStyle = '#a0a0a8'; ctx.fill(); ctx.stroke();
      // 前蹄
      ctx.beginPath(); ctx.ellipse(s * 4, 52, 12, 6, 0, 0, 7); ctx.fillStyle = '#1c1c20'; ctx.fill();
      ctx.restore();
    }
    // 大猪头
    ctx.save(); ctx.translate(0, -122); ctx.rotate(Math.sin(t * 1.8) * .03);
    ctx.beginPath(); ctx.ellipse(-2, 0, 46, 40, 0, 0, 7); ctx.fillStyle = '#8f8f98'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1c1c22'; ctx.stroke();
    // 耳朵
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 28, -30); ctx.lineTo(s * 50, -44); ctx.lineTo(s * 44, -12); ctx.closePath(); ctx.fillStyle = '#7a7a83'; ctx.fill(); ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 2.4; ctx.stroke(); }
    // 鬃毛
    ctx.fillStyle = '#4a4a52';
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 9, -36); ctx.lineTo(i * 10 + 5, -52 - Math.abs(i) * 2); ctx.lineTo(i * 9 + 10, -34); ctx.closePath(); ctx.fill(); }
    // 眼睛（凶狠）+ 眉毛
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 18, -6, 9, 7, s * .15, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 18, -5, 4.4, 0, 7); ctx.fillStyle = '#2b1d0f'; ctx.fill();
      ctx.strokeStyle = '#2b2b32'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(s * 32, -18); ctx.lineTo(s * 8, -11); ctx.stroke();
    }
    // 粉色猪鼻
    ctx.beginPath(); ctx.ellipse(0, 14, 22, 15, 0, 0, 7); ctx.fillStyle = '#e8a0b0'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#5a3a3a'; ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 8, 14, 4.5, 6, 0, 0, 7); ctx.fillStyle = '#7a3a4a'; ctx.fill(); }
    // 白色獠牙
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 36, 22); ctx.quadraticCurveTo(s * 54, 12, s * 46, -6); ctx.quadraticCurveTo(s * 46, 16, s * 28, 32); ctx.closePath();
      ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = '#5a4a30'; ctx.stroke();
    }
    // 粉腮
    ctx.fillStyle = 'rgba(255,130,160,.35)'; ctx.beginPath(); ctx.ellipse(-30, 8, 10, 7, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(30, 8, 10, 7, 0, 0, 7); ctx.fill();
    // 金冠（三颗红宝石）
    const crownY = -60;
    ctx.beginPath(); ctx.moveTo(-36, crownY); ctx.lineTo(-30, crownY - 30); ctx.lineTo(-16, crownY - 14); ctx.lineTo(0, crownY - 38); ctx.lineTo(16, crownY - 14); ctx.lineTo(30, crownY - 30); ctx.lineTo(36, crownY); ctx.closePath();
    const cg = ctx.createLinearGradient(0, crownY - 38, 0, crownY); cg.addColorStop(0, '#fff2a8'); cg.addColorStop(.5, '#ffd24a'); cg.addColorStop(1, '#b57614');
    ctx.fillStyle = cg; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = '#5a3a08'; ctx.stroke();
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.arc(i * 18, crownY - 13, 5, 0, 7); ctx.fillStyle = '#c0392b'; ctx.fill(); ctx.strokeStyle = '#5a1a12'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(i * 18 - 1.5, crownY - 15, 1.6, 0, 7); ctx.fillStyle = '#ffd8d0'; ctx.fill();
    }
    ctx.restore();
    // 卷尾
    ctx.save(); ctx.translate(-36, -50); ctx.rotate(-.5); ctx.strokeStyle = '#77777f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, 5.4); ctx.stroke(); ctx.restore();
    // 肌肉充血 / 第三阶段：红色气焰
    if (o.phase >= 3 || o.invuln) {
      ctx.save(); ctx.globalAlpha = .5 + .2 * Math.sin(t * 8);
      ctx.strokeStyle = '#ff6a4a'; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const a = t * 1.6 + i * 1.05; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 64, -76 + Math.sin(a) * 60); ctx.lineTo(Math.cos(a) * 80, -76 + Math.sin(a) * 78); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  };
  Art.boar_piglet = function (ctx, t, o) {
    const bob = Math.sin(t * 7) * .8;
    ctx.save(); ctx.translate(0, bob);
    // 小腿
    for (const s of [-1, 1]) { ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s * 9, -12); ctx.lineTo(s * 10, -2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(s * 10, -1, 6, 3, 0, 0, 7); ctx.fillStyle = '#1c1c20'; ctx.fill(); }
    // 灰身
    const g = ctx.createLinearGradient(0, -50, 0, -8); g.addColorStop(0, '#a0a0a8'); g.addColorStop(1, '#5e5e66');
    ctx.beginPath(); ctx.ellipse(0, -30, 26, 22, 0, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#1c1c22'; ctx.stroke();
    // 头 + 鼻
    ctx.beginPath(); ctx.ellipse(20, -32, 18, 16, 0, 0, 7); ctx.fillStyle = '#8f8f98'; ctx.fill(); ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(34, -28, 9, 7, 0, 0, 7); ctx.fillStyle = '#e8a0b0'; ctx.fill(); ctx.strokeStyle = '#5a3a3a'; ctx.lineWidth = 1.6; ctx.stroke();
    // 小獠牙
    ctx.beginPath(); ctx.moveTo(28, -20); ctx.quadraticCurveTo(36, -10, 41, -18); ctx.quadraticCurveTo(35, -16, 29, -24); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#5a4a30'; ctx.lineWidth = 1.2; ctx.stroke();
    // 眼
    ctx.beginPath(); ctx.ellipse(22, -36, 4, 3.4, 0, 0, 7); ctx.fillStyle = '#2b1d0f'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(17, -35, 2.2, 2, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    // 小耳朵
    ctx.beginPath(); ctx.moveTo(12, -44); ctx.lineTo(22, -52); ctx.lineTo(27, -42); ctx.closePath(); ctx.fillStyle = '#7a7a83'; ctx.fill(); ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 1.8; ctx.stroke();
    // 尾巴
    ctx.strokeStyle = '#77777f'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-26, -32, 6, .5, 5.2); ctx.stroke();
    if (o.charging) { ctx.globalAlpha = .5; ctx.beginPath(); ctx.arc(20, -28, 34, 0, 7); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.restore();
  };
  Art.crown_guard = function (ctx, t, o) {
    // 比猪崽更壮的迷你金冠猪
    ctx.save(); ctx.translate(0, Math.sin(t * 2.4) * 1.2);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 20, -18, 13, 19, s * .1, 0, 7); ctx.fillStyle = '#6b6b72'; ctx.fill(); ctx.strokeStyle = '#25252b'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 21, -2, 13, 6, 0, 0, 7); ctx.fillStyle = '#1c1c20'; ctx.fill();
    }
    const bg = ctx.createLinearGradient(0, -100, 0, -8); bg.addColorStop(0, '#aaaab2'); bg.addColorStop(1, '#565660');
    ctx.beginPath(); ctx.ellipse(0, -50, 36, 42, 0, 0, 7); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#1c1c22'; ctx.stroke();
    // 小腹肌
    ctx.strokeStyle = 'rgba(30,30,36,.55)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-6, -62); ctx.lineTo(6, -62); ctx.moveTo(-7, -52); ctx.lineTo(7, -52); ctx.moveTo(-6, -42); ctx.lineTo(6, -42); ctx.moveTo(0, -66); ctx.lineTo(0, -34); ctx.stroke();
    // 手臂
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 36, -56, 10, 20, s * -.2, 0, 7); ctx.fillStyle = '#8c8c95'; ctx.fill(); ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 2.2; ctx.stroke(); }
    // 头
    ctx.save(); ctx.translate(0, -92);
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 30, 0, 0, 7); ctx.fillStyle = '#8f8f98'; ctx.fill(); ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 2.6; ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 22, -22); ctx.lineTo(s * 38, -36); ctx.lineTo(s * 32, -8); ctx.closePath(); ctx.fillStyle = '#7a7a83'; ctx.fill(); ctx.stroke(); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 13, -4, 6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.beginPath(); ctx.arc(s * 13, -3, 3, 0, 7); ctx.fillStyle = '#2b1d0f'; ctx.fill(); ctx.strokeStyle = '#2b2b32'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s * 25, -14); ctx.lineTo(s * 6, -9); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 12, 17, 12, 0, 0, 7); ctx.fillStyle = '#e8a0b0'; ctx.fill(); ctx.strokeStyle = '#5a3a3a'; ctx.lineWidth = 1.8; ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 6, 12, 3.4, 4.6, 0, 0, 7); ctx.fillStyle = '#7a3a4a'; ctx.fill(); }
    // 迷你金冠
    ctx.beginPath(); ctx.moveTo(-26, -26); ctx.lineTo(-20, -48); ctx.lineTo(-8, -36); ctx.lineTo(0, -56); ctx.lineTo(8, -36); ctx.lineTo(20, -48); ctx.lineTo(26, -26); ctx.closePath();
    const cg = ctx.createLinearGradient(0, -56, 0, -26); cg.addColorStop(0, '#fff2a8'); cg.addColorStop(1, '#b57614'); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = 2; ctx.stroke();
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * 11, -37, 3, 0, 7); ctx.fillStyle = '#c0392b'; ctx.fill(); }
    ctx.restore();
    // 4 层护盾光点
    if (o.shield) {
      ctx.save(); ctx.globalAlpha = .35; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, -54, 52, 0, 7); ctx.stroke();
      for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.57; ctx.beginPath(); ctx.arc(Math.cos(a) * 52, -54 + Math.sin(a) * 52, 3, 0, 7); ctx.fillStyle = '#fff3b0'; ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
  };
  Art.rage_cart = function (ctx, t, o) {
    // 敌方狂暴小推车：木车 + 灰毛野猪头 + 铁轮
    const bob = Math.sin(t * 9) * 1.4;
    ctx.save(); ctx.translate(0, bob);
    // 轮
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.arc(s * 20, -8, 14, 0, 7); ctx.fillStyle = '#2c2c34'; ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.save(); ctx.translate(s * 20, -8); ctx.rotate(t * 8); ctx.strokeStyle = '#8a8a99'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke(); } ctx.restore();
    }
    // 车体
    D.rr(ctx, -34, -42, 68, 26, 7); ctx.fillStyle = '#8a5a2a'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#2b1a0a'; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,20,8,.5)'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 12, -40); ctx.lineTo(i * 12, -18); ctx.stroke(); }
    // 尖刺保险杠
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-40, -26 + i * 5); ctx.lineTo(-54, -29 + i * 5); ctx.lineTo(-40, -21 + i * 5); ctx.closePath(); ctx.fillStyle = '#c9c9d4'; ctx.fill(); ctx.strokeStyle = '#3a3a46'; ctx.lineWidth = 1.4; ctx.stroke(); }
    // 野猪头
    ctx.beginPath(); ctx.ellipse(20, -64, 24, 21, -.1, 0, 7); ctx.fillStyle = '#8f8f98'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#1c1c22'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(38, -58, 9, 7, 0, 0, 7); ctx.fillStyle = '#e8a0b0'; ctx.fill(); ctx.strokeStyle = '#5a3a3a'; ctx.lineWidth = 1.6; ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(18 + s * 8, -68, 4.5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.beginPath(); ctx.arc(18 + s * 8, -68, 2, 0, 7); ctx.fillStyle = '#b02a2a'; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(32, -52); ctx.quadraticCurveTo(42, -42, 48, -50); ctx.quadraticCurveTo(42, -50, 34, -58); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#5a4a30'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -80); ctx.lineTo(12, -92); ctx.lineTo(20, -82); ctx.closePath(); ctx.fillStyle = '#7a7a83'; ctx.fill(); ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 1.6; ctx.stroke();
    // 速度线
    ctx.strokeStyle = 'rgba(255,180,120,.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-30 - i * 6, -78 + i * 16); ctx.lineTo(-58 - i * 6, -78 + i * 16); ctx.stroke(); }
    ctx.restore();
  };
})(window.SG);
