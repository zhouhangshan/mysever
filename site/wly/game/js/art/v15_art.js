/* =========================================================================
 * 神农大战绿豆 · V1.5.0 美术
 * 金色水稻「稻三」立绘 + 暗器弹体
 * 在 v14_art.js 之后加载。
 * ========================================================================= */
(function (SG) {
  'use strict';
  const Art = SG.Art, D = SG.D;
  const INK = '#3a250c';

  function blade(ctx, x, y, len, ang, w, hi, lo) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, lo || '#3f7d1f'); g.addColorStop(1, hi || '#9be05a');
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * .55, -w, len, w * .12);
    ctx.quadraticCurveTo(len * .5, w * .8, 0, 0);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }

  function earStalk(ctx, x, y, len, sway, size) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -len * .55, 1, -len);
    ctx.strokeStyle = '#8e6a20'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const yy = -len * (.52 + i * .13);
      D.grain(ctx, -6, yy, 4.6, 8.2, -.6, i % 2 ? '#ffe58a' : '#ffd166', '#9a6f1e');
      D.grain(ctx, 6, yy - 3, 4.6, 8.2, .6, i % 2 ? '#fff0b0' : '#ffe08a', '#9a6f1e');
    }
    D.grain(ctx, 1, -len - 5, 3.4, 7, .05, '#fff6c9', '#9a6f1e');
    ctx.restore();
  }

  Art.rice_daosan = function (ctx, t, o) {
    o = o || {};
    const bob = Math.sin(t * 2.1) * 1.5;
    const sway = Math.sin(t * 2.3) * .05;

    // 地面
    ctx.beginPath(); ctx.ellipse(0, 40, 35, 9, 0, 0, 7); ctx.fillStyle = 'rgba(34,24,10,.22)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 36, 33, 10, 0, 0, 7); ctx.fillStyle = '#7d5228'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 32.5, 26, 6, 0, 0, 7); ctx.fillStyle = '#a3703c'; ctx.fill();

    // 金色光环
    const aura = ctx.createRadialGradient(0, -45, 8, 0, -45, 86);
    aura.addColorStop(0, 'rgba(255,229,150,.34)');
    aura.addColorStop(.55, 'rgba(255,208,90,.12)');
    aura.addColorStop(1, 'rgba(255,208,90,0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -45, 86, 0, 7); ctx.fill();

    ctx.save();
    ctx.translate(0, bob);

    // 后层稻叶
    blade(ctx, -4, 28, 44, -2.55 + sway, 10, '#a8df62', '#4a8a24');
    blade(ctx, 4, 28, 42, -1.15 - sway, 9, '#f0d36a', '#9b7a1c');
    blade(ctx, -2, 28, 48, -1.88 + sway * .5, 9, '#8bce4d', '#3a7a1d');
    blade(ctx, 2, 28, 30, -.45, 8, '#ffd166', '#a67a17');
    blade(ctx, -4, 28, 28, 2.75, 8, '#7bbf43', '#376c1c');

    // 三根稻穗（稻三）
    earStalk(ctx, -19, -52, 34, -.28 + sway, 1);
    earStalk(ctx, 0, -62, 38, sway * .7, 1.15);
    earStalk(ctx, 19, -52, 34, .28 - sway, 1);

    // 随身暗器：背后的三支小镖（暗器贯穿）
    ctx.save();
    ctx.translate(-22, -30);
    for (let i = 0; i < 3; i++) {
      const a = -2.15 + i * .28;
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(36, 0);
      ctx.strokeStyle = '#6b4a20'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(36, 0); ctx.lineTo(28, -3.6); ctx.lineTo(46, 0); ctx.lineTo(28, 3.6); ctx.closePath();
      const mg = ctx.createLinearGradient(28, -4, 46, 4); mg.addColorStop(0, '#fffbe6'); mg.addColorStop(1, '#d9a737');
      ctx.fillStyle = mg; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#5a3c10'; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 身体（金色稻粒）
    D.ell(ctx, 0, -32, 27, 34);
    const bg = ctx.createLinearGradient(-22, -64, 20, 4);
    bg.addColorStop(0, '#fff4be'); bg.addColorStop(.5, '#f4cf63'); bg.addColorStop(1, '#d79a2b');
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 3.2; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
    // 高光与肚皮
    ctx.beginPath(); ctx.ellipse(-9, -22, 7, 15, -.25, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
    D.ell(ctx, 0, -9, 16, 14); ctx.fillStyle = 'rgba(255,246,205,.55)'; ctx.fill();

    // 头巾 + “三”字徽记
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-27, -55);
    ctx.quadraticCurveTo(0, -63, 27, -55);
    ctx.lineTo(26, -47);
    ctx.quadraticCurveTo(0, -54, -26, -47);
    ctx.closePath();
    ctx.fillStyle = '#b83b2a'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    D.circ(ctx, 0, -52, 8.5); ctx.fillStyle = '#ffe08a'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = '#6b4310'; ctx.stroke();
    D.text(ctx, '三', 0, -51.5, { size: 12, align: 'center', color: '#7a2a10', weight: '900' });
    // 头巾飘带
    ctx.beginPath(); ctx.moveTo(-26, -52); ctx.quadraticCurveTo(-40, -48 + Math.sin(t * 3) * 3, -42, -38 + Math.sin(t * 3 + 1) * 3);
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();

    // 脸
    D.eyes(ctx, 0, -38, 9.5, 5.4, .55, (Math.sin(t * 1.6) > .965) ? 1 : 0);
    // 眉毛：认真
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-15, -47); ctx.lineTo(-5, -45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(15, -47); ctx.lineTo(5, -45); ctx.stroke();
    // 嘴
    ctx.beginPath(); ctx.moveTo(-5, -27); ctx.quadraticCurveTo(0, -24, 5, -27); ctx.stroke();
    // 腮红
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 18, -30, 4.2, 2.5, 0, 0, 7);
      ctx.fillStyle = 'rgba(226,112,90,.34)'; ctx.fill();
    }

    // 左臂：水稻藤蔓（缠绕）
    ctx.save();
    ctx.strokeStyle = '#4d8a2d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, -20); ctx.quadraticCurveTo(-38, -18, -36, -6);
    ctx.quadraticCurveTo(-34, 4, -44, 2); ctx.stroke();
    ctx.strokeStyle = '#9bdc5a'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = t * 1.5 + i * 2.1;
      ctx.beginPath(); ctx.ellipse(-39 - i * 3, -8 + i * 5, 8 - i, 5, .5 + i * .5, a, a + Math.PI * 1.4); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(-46, 1, 5, 11, -.8, 0, 7); ctx.fillStyle = '#8fd44f'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();

    // 右臂 + 昊天锤
    ctx.save();
    ctx.translate(22, -17);
    ctx.rotate(.08 + Math.sin(t * 2.8) * .05);
    // 手臂
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(7, 3, 12, -2);
    ctx.strokeStyle = '#d9a83b'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    // 锤柄
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(26, -42);
    ctx.strokeStyle = '#7a4d1d'; ctx.lineWidth = 6.5; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = '#c99a4a'; ctx.lineWidth = 2; ctx.stroke();
    // 锤头
    ctx.save(); ctx.translate(26, -44); ctx.rotate(.16);
    D.rr(ctx, -20, -15, 40, 30, 7);
    const hg = ctx.createLinearGradient(0, -15, 0, 15); hg.addColorStop(0, '#fff4b8'); hg.addColorStop(.5, '#f3c65a'); hg.addColorStop(1, '#b9781f');
    ctx.fillStyle = hg; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.strokeRect(-14, -10, 28, 6);
    D.text(ctx, '昊', 0, 5, { size: 15, align: 'center', color: '#5a330a', weight: '900' });
    ctx.restore();
    // 锤柄握把
    D.rr(ctx, 4, -6, 14, 10, 4); ctx.fillStyle = '#c9a35c'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();

    // 金色微光
    for (let i = 0; i < 5; i++) {
      const a = t * 1.2 + i * 1.26;
      const rr = 42 + (i % 2) * 12;
      const px = Math.cos(a) * rr, py = -48 + Math.sin(a * 1.3) * 30;
      D.star(ctx, px, py, 2.4 + (i % 2), 4, .4);
      ctx.fillStyle = 'rgba(255,239,170,' + (.35 + .25 * Math.sin(t * 3 + i)) + ')'; ctx.fill();
    }
    ctx.restore();
  };

  /* 稻三的暗器弹体：细长的金边破风镖，射程端点在 engine 中截断 */
  const oldDrawBullet = Art.drawBullet;
  Art.drawBullet = function (ctx, b, battle) {
    if (b.type !== 'daosan' && b.projType !== 'daosan') return oldDrawBullet ? oldDrawBullet.call(this, ctx, b, battle) : false;
    const t = (battle && battle.realT) || 0;
    const f = b.facing || 1;
    ctx.save();
    ctx.translate(b.x, b.y);
    if (f < 0) ctx.scale(-1, 1);
    // 拖尾
    const trail = ctx.createLinearGradient(-54, 0, 10, 0);
    trail.addColorStop(0, 'rgba(255,220,120,0)');
    trail.addColorStop(.6, 'rgba(255,220,120,.32)');
    trail.addColorStop(1, 'rgba(255,246,200,.7)');
    ctx.strokeStyle = trail; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(4, 0); ctx.stroke();
    // 镖身
    const g = ctx.createLinearGradient(-18, -7, 26, 8);
    g.addColorStop(0, '#5a3c14'); g.addColorStop(.5, '#ffe9a6'); g.addColorStop(1, '#b9791d');
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(8, -7); ctx.lineTo(27, 0); ctx.lineTo(8, 7); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#352006'; ctx.stroke();
    // 金边与符文
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(8, -3.2); ctx.lineTo(20, 0); ctx.lineTo(8, 3.2); ctx.closePath();
    ctx.fillStyle = '#fff6c9'; ctx.fill();
    ctx.fillStyle = '#7a3a10'; ctx.beginPath(); ctx.arc(2, 0, 1.8, 0, 7); ctx.fill();
    // 尾羽
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-30, -8 + Math.sin(t * 18) * 2); ctx.lineTo(-25, 0); ctx.lineTo(-30, 8); ctx.closePath();
    ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = '#4a2c0a'; ctx.lineWidth = 1.4; ctx.stroke();
    // 闪光
    ctx.globalAlpha = .55 + .35 * Math.sin(t * 22 + b.x * .05);
    D.star(ctx, 22, -8, 4, 4, .35); ctx.fillStyle = '#fffbe0'; ctx.fill();
    ctx.restore();
    return true;
  };
})(window.SG);
