/* =========================================================================
 * 神农大战绿豆 · 剧情演出背景（电影感全屏构图，不画战斗网格）
 * 覆盖 scenes.js 里的 Art.drawStoryBg
 * ========================================================================= */
(function (SG) {
  'use strict';
  const D = SG.D, U = SG.U, INK = '#2c2118';
  const Art = SG.Art;

  /* ------------------------------ 小工具 ------------------------------ */
  function sky(ctx, a, b) {
    const g = ctx.createLinearGradient(0, 0, 0, SG.H);
    g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
  }
  function clouds(ctx, t, y0, n, alpha) {
    for (let i = 0; i < n; i++) {
      const x = ((i * 300 + t * 7) % (SG.W + 420)) - 210;
      const y = y0 + (i % 3) * 46;
      const s = .85 + (i % 3) * .3;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.fillStyle = 'rgba(255,255,255,' + (alpha || .6) + ')';
      [[0, 0, 52], [52, -10, 38], [-52, 8, 36], [18, 18, 34]].forEach(c => {
        ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.fill();
      });
      ctx.restore();
    }
  }
  function grass(ctx, x0, x1, y0, y1, n, col) {
    ctx.strokeStyle = col || 'rgba(60,120,40,.4)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i * 137.5) % (x1 - x0));
      const y = y0 + ((i * 71.3) % (y1 - y0));
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 4, y - 10, x + 2, y - 17); ctx.stroke();
    }
  }
  function tree(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const g = ctx.createRadialGradient(-12, -60, 8, 0, -50, 66);
    g.addColorStop(0, U.mix(col || '#4e9b3a', '#fff', .35));
    g.addColorStop(1, U.mix(col || '#4e9b3a', '#000', .32));
    ctx.beginPath();
    [[0, -58, 44], [-32, -42, 30], [32, -42, 30], [0, -84, 32]].forEach(c => {
      ctx.moveTo(c[0] + c[2], c[1]); ctx.arc(c[0], c[1], c[2], 0, 7);
    });
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,60,20,.45)'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-6, -42); ctx.lineTo(6, -42); ctx.lineTo(9, 0);
    ctx.fillStyle = '#8a6320'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }
  function floor(ctx, y, a, b) {
    const g = ctx.createLinearGradient(0, y, 0, SG.H);
    g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, y, SG.W, SG.H - y);
    ctx.strokeStyle = 'rgba(50,40,25,.14)'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const yy = y + 10 + i * i * 3 + i * 18;
      if (yy > SG.H) break;
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(SG.W, yy); ctx.stroke();
    }
  }
  function banner(ctx, x, y, w, h, bg, txt, size, color, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    D.rr(ctx, -w / 2, -h / 2, w, h, 3);
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    D.text(ctx, txt, 0, 0, { size: size || 16, align: 'center', color: color || '#fff' });
    ctx.restore();
  }

  /* ------------------------------ 场景 ------------------------------ */
  const STORY = {
    /* 大巴 */
    bus(ctx, t) {
      sky(ctx, '#8fc9e8', '#ffe6b8');
      clouds(ctx, t, 40, 4, .5);
      ctx.beginPath(); ctx.moveTo(0, 380);
      for (let x = 0; x <= SG.W; x += 50) ctx.lineTo(x, 400 - Math.sin(x * .004 + 1) * 46);
      ctx.lineTo(SG.W, SG.H); ctx.lineTo(0, SG.H); ctx.closePath();
      ctx.fillStyle = '#8fbf70'; ctx.fill();
      ctx.fillStyle = '#6b6b63'; ctx.fillRect(0, 470, SG.W, 250);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6;
      ctx.setLineDash([54, 44]);
      ctx.beginPath(); ctx.moveTo(0, 610); ctx.lineTo(SG.W, 610); ctx.stroke();
      ctx.setLineDash([]);
      // 大巴
      ctx.save(); ctx.translate(190, 512);
      D.rr(ctx, 0, -230, 820, 230, 26);
      ctx.fillStyle = '#f2f0e6'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#b5543f'; ctx.fillRect(0, -104, 820, 30);
      for (let i = 0; i < 7; i++) {
        D.rr(ctx, 50 + i * 108, -206, 88, 78, 8);
        ctx.fillStyle = 'rgba(150,210,235,.85)'; ctx.fill();
        ctx.strokeStyle = '#7a8a9a'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = 'rgba(50,55,70,.4)';
        ctx.beginPath(); ctx.arc(50 + i * 108 + 44, -168, 14, 0, 7); ctx.fill();
        ctx.fillRect(50 + i * 108 + 26, -156, 36, 26);
      }
      [130, 690].forEach(x => {
        ctx.beginPath(); ctx.arc(x, 0, 40, 0, 7); ctx.fillStyle = '#2c2118'; ctx.fill();
        ctx.beginPath(); ctx.arc(x, 0, 16, 0, 7); ctx.fillStyle = '#8a8a99'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#111'; ctx.stroke();
      });
      D.text(ctx, '福水中学 · 复读专线', 410, -14, {
        size: 30, align: 'center', color: '#b5543f', font: '"STKaiti","KaiTi",serif',
      });
      ctx.restore();
      // 塑料袋与鸭蛋
      ctx.save(); ctx.translate(1092, 500); ctx.scale(.82,.82);
      ctx.beginPath();
      ctx.moveTo(-52, 0); ctx.quadraticCurveTo(-60, -74, -28, -96);
      ctx.quadraticCurveTo(0, -108, 28, -96);
      ctx.quadraticCurveTo(60, -74, 52, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(238,242,242,.92)'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      D.ell(ctx, 0, -34, 25, 31); ctx.fillStyle = '#fffaf0'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#c9bfa6'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -54); ctx.lineTo(-5, -42); ctx.lineTo(-13, -34);
      ctx.strokeStyle = '#c9bfa6'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -60); ctx.lineTo(9, -53); ctx.lineTo(5, -49);
      ctx.fillStyle = '#f0b24b'; ctx.fill();
      ctx.restore();
    },

    /* 校门 */
    gate(ctx, t) {
      sky(ctx, '#8fd3f4', '#dff2fb');
      clouds(ctx, t, 30, 5, .55);
      ctx.beginPath(); ctx.moveTo(0, 330);
      for (let x = 0; x <= SG.W; x += 50) ctx.lineTo(x, 340 - Math.sin(x * .003 + 2) * 40);
      ctx.lineTo(SG.W, SG.H); ctx.lineTo(0, SG.H); ctx.closePath();
      ctx.fillStyle = '#a8d98a'; ctx.fill();
      ctx.save(); ctx.globalAlpha = .5;
      D.rr(ctx, 480, 120, 700, 220, 8);
      ctx.fillStyle = '#e8e0cc'; ctx.fill();
      ctx.fillStyle = 'rgba(120,180,200,.5)';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 13; c++) ctx.fillRect(502 + c * 52, 142 + r * 66, 34, 34);
      ctx.restore();
      const gx = 640;
      [gx - 360, gx + 360].forEach(x => {
        D.rr(ctx, x - 28, 160, 56, 300, 8); ctx.fillStyle = '#e8e0cc'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
        D.rr(ctx, x - 38, 144, 76, 24, 4); ctx.fillStyle = '#c9bfa6'; ctx.fill(); ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(gx - 360, 190); ctx.quadraticCurveTo(gx, 100, gx + 360, 190);
      ctx.lineWidth = 26; ctx.strokeStyle = '#c9a227'; ctx.stroke();
      D.rr(ctx, gx - 180, 150, 360, 66, 10);
      ctx.fillStyle = '#2f4f2a'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#ffd166'; ctx.stroke();
      D.text(ctx, '福 水 中 学', gx, 184, {
        size: 38, align: 'center', color: '#ffd166', font: '"STXingkai","KaiTi",serif',
        stroke: '#1a2a12', strokeW: 6,
      });
      banner(ctx, gx, 284, 700, 40, '#c0392b', '热烈欢迎 2024 级复读生——你们还有一次机会', 18, '#fff', .005);
      banner(ctx, gx, 330, 700, 34, '#efe6cf', '严禁携带水稻、烤鸡、冰红茶、玩偶、四次元口袋入校', 15, '#8a2d22', -.004);
      banner(ctx, gx, 368, 700, 30, '#ddd2b8', '恭喜我校 2019 届张同学考入清华大学', 13, '#8a7a5a', .003);
      ctx.save(); ctx.translate(150, 660);
      D.rr(ctx, -110, -300, 220, 300, 10); ctx.fillStyle = '#e8e0cc'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-126, -300); ctx.lineTo(0, -362); ctx.lineTo(126, -300); ctx.closePath();
      ctx.fillStyle = '#b5543f'; ctx.fill(); ctx.stroke();
      D.rr(ctx, -78, -270, 62, 56, 5); ctx.fillStyle = '#bfe6f5'; ctx.fill();
      ctx.strokeStyle = '#7aa8b8'; ctx.lineWidth = 2; ctx.stroke();
      D.rr(ctx, 14, -270, 62, 56, 5); ctx.fillStyle = '#bfe6f5'; ctx.fill(); ctx.stroke();
      D.rr(ctx, -40, -196, 80, 196, 5); ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.stroke();
      ctx.restore();
      tree(ctx, 1150, 720, 1.6, '#4e9b3a');
      floor(ctx, 640, '#cfc7b2', '#a9a08c');
      for (let i = 0; i < 8; i++) {
        const x = (i * 271 + t * 22) % SG.W;
        const y = 560 + (i * 37) % 150;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * .6 + i);
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 3.6, 0, 0, 7);
        ctx.fillStyle = 'rgba(190,140,60,.5)'; ctx.fill();
        ctx.restore();
      }
    },

    /* 201 宿舍 */
    dorm(ctx, t) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#e8dfc8'); g.addColorStop(1, '#c2b89c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      ctx.fillStyle = 'rgba(180,165,140,.4)';
      [[210, 70, 120, 50], [900, 90, 150, 40], [1100, 40, 90, 60]].forEach(r => {
        ctx.beginPath(); ctx.moveTo(r[0], r[1]);
        ctx.lineTo(r[0] + r[2], r[1] + 8); ctx.lineTo(r[0] + r[2] - 26, r[1] + r[3]);
        ctx.lineTo(r[0] + 10, r[1] + r[3] - 10); ctx.closePath(); ctx.fill();
      });
      for (let i = 0; i < 10; i++) {
        const x = 320 + i * 66 + Math.sin(t * 1.2 + i) * 4;
        const y = 40 + Math.sin(t * 2 + i * .7) * 3;
        ctx.save(); ctx.translate(x, y);
        ctx.beginPath(); ctx.ellipse(0, 0, 10, 6, 0, 0, 7); ctx.fillStyle = '#5a3a1a'; ctx.fill();
        ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(-17, -9); ctx.moveTo(-10, 3); ctx.lineTo(-17, 9);
        ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
      }
      D.rr(ctx, 470, 110, 300, 190, 8);
      ctx.fillStyle = 'rgba(160,215,240,.9)'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#8a7a5a'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(620, 110); ctx.lineTo(620, 300); ctx.moveTo(470, 205); ctx.lineTo(770, 205);
      ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 3.5; ctx.stroke();
      for (let i = 0; i < 2; i++) {
        const bx = 830 + i * 210;
        [560, 380].forEach((by, k) => {
          D.rr(ctx, bx, by, 180, 16, 5); ctx.fillStyle = '#8a6320'; ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
          D.rr(ctx, bx + 14, by - 30, 150, 30, 12);
          ctx.fillStyle = k ? ['#9fc', '#fc9'][i] : ['#c96', '#f9b'][i]; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
        });
        ctx.strokeStyle = '#6b4a1f'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(bx + 8, 370); ctx.lineTo(bx + 8, 660);
        ctx.moveTo(bx + 172, 370); ctx.lineTo(bx + 172, 660); ctx.stroke();
      }
      [420, 760, 1090].forEach((lx, i) => {
        ctx.strokeStyle = '#7a6a5a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 90); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(lx, 100, 32, 14, 0, 0, 7);
        ctx.fillStyle = 'rgba(255,240,190,.95)'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        const lg = ctx.createRadialGradient(lx, 110, 6, lx, 110, 190);
        lg.addColorStop(0, 'rgba(255,240,190,.28)'); lg.addColorStop(1, 'rgba(255,240,190,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, 110, 190, 0, 7); ctx.fill();
      });
      D.rr(ctx, 150, 170, 190, 110, 10);
      ctx.fillStyle = '#e3dcc6'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.strokeStyle = '#b8ad94'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(166, 262 - i * 11); ctx.lineTo(324, 262 - i * 11); ctx.stroke(); }
      D.text(ctx, '公元前 221', 245, 212, { size: 15, align: 'center', color: '#8a7a5a' });
      for (let i = 0; i < 4; i++) {
        const ph = (t * .5 + i * .25) % 1;
        ctx.beginPath();
        ctx.arc(180 + i * 44, 290 + ph * 60, 10 + ph * 16, 0, 7);
        ctx.fillStyle = 'rgba(255,220,180,' + (.16 * (1 - ph)) + ')'; ctx.fill();
      }
      D.rr(ctx, 40, 380, 120, 300, 6);
      ctx.fillStyle = '#a9743f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      D.rr(ctx, 34, 330, 78, 30, 4); ctx.fillStyle = '#2f4f2a'; ctx.fill();
      D.text(ctx, '201', 73, 345, { size: 17, align: 'center', color: '#ffd166' });
      floor(ctx, 660, '#b3a488', '#8f8168');
    },

    /* 食堂 */
    canteen(ctx, t) {
      for (let y = 0; y < 300; y += 42) {
        for (let x = 0; x < SG.W; x += 42) {
          ctx.fillStyle = ((x / 42 + y / 42) % 2) ? '#e6dcc2' : '#eee4cb';
          ctx.fillRect(x, y, 42, 42);
        }
      }
      ctx.strokeStyle = 'rgba(160,145,115,.4)'; ctx.lineWidth = 1;
      for (let x = 0; x < SG.W; x += 42) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 300); ctx.stroke(); }
      for (let y = 0; y < 300; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SG.W, y); ctx.stroke(); }
      D.rr(ctx, 460, 40, 360, 110, 8);
      ctx.fillStyle = '#2f4f2a'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#ffd166'; ctx.stroke();
      D.text(ctx, '今日菜单', 640, 66, { size: 20, align: 'center', color: '#ffd166' });
      D.text(ctx, '双色馒头 · 会动的鸭蛋 · 不白的白粥', 640, 96, { size: 14, align: 'center', color: '#e8e0cc' });
      D.text(ctx, '全套餐 ¥3.5', 640, 124, { size: 16, align: 'center', color: '#ffb03a' });
      D.rr(ctx, 60, 250, 400, 200, 10);
      ctx.fillStyle = 'rgba(200,230,240,.85)'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#8a7a5a'; ctx.stroke();
      for (let i = 0; i < 4; i++) {
        D.rr(ctx, 90 + i * 92, 320, 76, 44, 6);
        ctx.fillStyle = '#c9c2b0'; ctx.fill(); ctx.strokeStyle = '#6b6b76'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = ['#9a8a3a', '#8a5a3a', '#7a8a4a', '#b8a0a0'][i];
        ctx.fillRect(96 + i * 92, 328, 64, 10);
      }
      for (let i = 0; i < 3; i++) {
        const tx = 520 + i * 240;
        D.rr(ctx, tx, 420 + i * 20, 210, 20, 6);
        ctx.fillStyle = '#c9a35c'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
        ctx.fillStyle = '#8a6320';
        ctx.fillRect(tx + 18, 440 + i * 20, 12, 90);
        ctx.fillRect(tx + 180, 440 + i * 20, 12, 90);
        for (let k = 0; k < 3; k++) {
          D.rr(ctx, tx + 20 + k * 60, 404 + i * 20, 46, 16, 4);
          ctx.fillStyle = '#fff7e6'; ctx.fill();
          ctx.strokeStyle = '#b8ad94'; ctx.lineWidth = 1.6; ctx.stroke();
        }
      }
      for (let i = 0; i < 4; i++) {
        const lx = 240 + i * 260;
        ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(lx, 250); ctx.lineTo(lx, 300); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(lx, 308, 26, 11, 0, 0, 7);
        ctx.fillStyle = 'rgba(255,235,170,.95)'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        const lg = ctx.createRadialGradient(lx, 316, 5, lx, 316, 150);
        lg.addColorStop(0, 'rgba(255,235,170,.2)'); lg.addColorStop(1, 'rgba(255,235,170,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, 316, 150, 0, 7); ctx.fill();
      }
      for (let i = 0; i < 3; i++) {
        const ph = (t * .35 + i * .33) % 1;
        ctx.beginPath();
        ctx.arc(300 + i * 160 + Math.sin(ph * 5) * 10, 330 - ph * 90, 14 + ph * 24, 0, 7);
        ctx.fillStyle = 'rgba(255,255,255,' + (.12 * (1 - ph)) + ')'; ctx.fill();
      }
      floor(ctx, 600, '#cbbfa4', '#a89a80');
    },

    /* 后山 */
    backhill(ctx, t) {
      sky(ctx, '#93cbe8', '#e6f3d8');
      clouds(ctx, t, 30, 5, .5);
      ctx.beginPath(); ctx.moveTo(0, 330);
      for (let x = 0; x <= SG.W; x += 50) ctx.lineTo(x, 340 - Math.sin(x * .0035 + 3) * 52);
      ctx.lineTo(SG.W, SG.H); ctx.lineTo(0, SG.H); ctx.closePath();
      ctx.fillStyle = '#7fae62'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 430);
      for (let x = 0; x <= SG.W; x += 50) ctx.lineTo(x, 440 - Math.sin(x * .005 + 8) * 34);
      ctx.lineTo(SG.W, SG.H); ctx.lineTo(0, SG.H); ctx.closePath();
      ctx.fillStyle = '#6a9c4e'; ctx.fill();
      grass(ctx, 0, SG.W, 470, 710, 240);
      tree(ctx, 190, 580, 1.5, '#3f7a2c');
      tree(ctx, 1120, 560, 1.3, '#4e8b34');
      tree(ctx, 980, 620, .9, '#3f7a2c');
      for (let i = 0; i < 4; i++) {
        const gx = 420 + i * 200, gy = 470 + (i % 2) * 26;
        ctx.beginPath(); ctx.ellipse(gx, gy + 44, 44, 15, 0, 0, 7);
        ctx.fillStyle = '#5d8a3c'; ctx.fill();
        D.rr(ctx, gx - 22, gy - 30, 44, 78, 18);
        ctx.fillStyle = '#b8b0a0'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = '#5a5346'; ctx.stroke();
        D.text(ctx, '2019届', gx, gy + 8, { size: 10, align: 'center', color: '#5a5346' });
      }
      ctx.save(); ctx.translate(880, 470); ctx.rotate(-.06);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 170);
      ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 10; ctx.stroke();
      D.rr(ctx, -90, -70, 180, 78, 6);
      ctx.fillStyle = '#e8e0cc'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      D.text(ctx, '禁止入内', 0, -34, { size: 26, align: 'center', color: '#c0392b' });
      ctx.restore();
      ctx.save(); ctx.globalAlpha = .26; ctx.translate(250, 670);
      D.ell(ctx, 0, 0, 44, 27); ctx.fillStyle = '#2c2118'; ctx.fill();
      D.ell(ctx, -38, -6, 18, 15); ctx.fill();
      ctx.restore();
    },

    /* 教室（gold=true 时是嘉豪大赛的金色版） */
    classroom(ctx, t, gold) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, gold ? '#f2e2b0' : '#e8e4d4');
      g.addColorStop(1, gold ? '#c9a86a' : '#bfb8a2');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      D.rr(ctx, 250, 60, 780, 250, 10);
      ctx.fillStyle = '#2d4a3a'; ctx.fill();
      ctx.lineWidth = 10; ctx.strokeStyle = '#8a6320'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.86)';
      ctx.font = '700 30px "STKaiti","KaiTi",serif';
      ctx.fillText('今日作业：每科 1 mol，合计 6 mol', 296, 130);
      ctx.font = '700 24px "STKaiti","KaiTi",serif';
      ctx.fillText('1 mol = 6.02×10²³ 张　请按“米”领取', 296, 180);
      ctx.fillStyle = 'rgba(255,200,120,.9)';
      ctx.fillText('王大：你们不行。', 296, 232);
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.font = 'italic 20px Georgia,serif';
      ctx.fillText('∃x∈226, ∀y, score(y) < standard', 296, 278);
      D.rr(ctx, 1040, 80, 210, 150, 4);
      ctx.fillStyle = '#f7f7f2'; ctx.fill();
      ctx.strokeStyle = '#8a8a99'; ctx.lineWidth = 3; ctx.stroke();
      D.text(ctx, '你们不行', 1145, 140, { size: 24, align: 'center', color: '#3a3a4a', font: '"STKaiti","KaiTi",serif' });
      for (let i = 0; i < 3; i++) {
        const lx = 420 + i * 340;
        D.rr(ctx, lx - 80, 330, 160, 12, 6);
        ctx.fillStyle = 'rgba(255,255,240,.95)'; ctx.fill();
        const lg = ctx.createLinearGradient(0, 330, 0, 470);
        lg.addColorStop(0, 'rgba(255,255,230,.2)'); lg.addColorStop(1, 'rgba(255,255,230,0)');
        ctx.fillStyle = lg; ctx.fillRect(lx - 110, 330, 220, 140);
      }
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          const tx = 210 + c * 240 + (r % 2) * 26, ty = 470 + r * 110;
          D.rr(ctx, tx, ty, 170, 18, 4);
          ctx.fillStyle = gold ? '#e8cf8a' : '#c9a35c'; ctx.fill();
          ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
          ctx.fillStyle = '#8a6320';
          ctx.fillRect(tx + 14, ty + 18, 10, 60);
          ctx.fillRect(tx + 146, ty + 18, 10, 60);
          ctx.save(); ctx.translate(tx + 40, ty - 6); ctx.rotate(-.06);
          D.rr(ctx, 0, 0, 80, 30, 2); ctx.fillStyle = '#fffdf6'; ctx.fill();
          ctx.strokeStyle = '#c9c4b4'; ctx.lineWidth = 1; ctx.stroke();
          ctx.restore();
        }
      }
      if (gold) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) {
          const x = 200 + ((i * 233 + t * 40) % 900);
          const y = 200 + ((i * 137 + t * 20) % 420);
          const rg = ctx.createRadialGradient(x, y, 2, x, y, 110);
          rg.addColorStop(0, 'rgba(255,220,120,.3)'); rg.addColorStop(1, 'rgba(255,220,120,0)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, 110, 0, 7); ctx.fill();
        }
        ctx.restore();
      }
    },

    /* 操场 */
    track(ctx, t) {
      sky(ctx, '#7ec8ee', '#dff3fb');
      clouds(ctx, t, 26, 6, .55);
      ctx.fillStyle = '#c9c2b0'; ctx.fillRect(0, 300, SG.W, 120);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#d2cbb9' : '#c4bda9';
        ctx.fillRect(0, 320 + i * 22, SG.W, 18);
      }
      D.text(ctx, '看台', 90, 420, { size: 20, color: 'rgba(90,80,60,.5)' });
      ctx.fillStyle = '#c96b52'; ctx.fillRect(0, 420, SG.W, 300);
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(0, 450 + i * 46); ctx.lineTo(SG.W, 450 + i * 46); ctx.stroke();
      }
      ctx.save(); ctx.translate(620, 430);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(-130, -110); ctx.lineTo(130, -110); ctx.lineTo(130, 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
      for (let x = -130; x <= 130; x += 26) { ctx.beginPath(); ctx.moveTo(x, -110); ctx.lineTo(x, 0); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = '#c9c9d4'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(1180, 220); ctx.lineTo(1180, 650); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1180, 230);
      ctx.quadraticCurveTo(1250 + Math.sin(t * 3) * 10, 250, 1244, 300);
      ctx.lineTo(1180, 288); ctx.closePath();
      ctx.fillStyle = '#c0392b'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.save(); ctx.translate(1020, 580);
      D.rr(ctx, -30, -80, 60, 84, 10); ctx.fillStyle = '#4a4a3a'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -100, 26, 0, 7); ctx.fillStyle = '#c98f5e'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -120, 30, 13, 0, Math.PI, 0); ctx.fillStyle = '#1c1c1c'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(26, -92, 6, 0, 7); ctx.fillStyle = '#c9c9d4'; ctx.fill(); ctx.stroke();
      ctx.restore();
    },

    /* 天台（决战） */
    rooftop(ctx, t) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#151b2b'); g.addColorStop(.55, '#2b3550'); g.addColorStop(1, '#3a4458');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      for (let i = 0; i < 8; i++) {
        const x = ((i * 220 + t * 16) % (SG.W + 300)) - 150;
        const y = 20 + (i % 3) * 50;
        ctx.beginPath();
        ctx.arc(x, y, 70, 0, 7); ctx.arc(x + 70, y + 12, 52, 0, 7); ctx.arc(x - 64, y + 14, 46, 0, 7);
        ctx.fillStyle = i % 2 ? 'rgba(58,68,92,.75)' : 'rgba(44,53,74,.8)'; ctx.fill();
      }
      for (let i = 0; i < 16; i++) {
        const bw = 56 + (i * 37) % 80, bh = 70 + (i * 71) % 170;
        ctx.fillStyle = 'rgba(22,27,40,.9)';
        ctx.fillRect(i * 86, 470 - bh, bw, bh + 120);
        ctx.fillStyle = 'rgba(255,214,120,.16)';
        for (let k = 0; k < 4; k++) if ((i + k) % 3 === 0) ctx.fillRect(i * 86 + 10 + k * 14, 470 - bh + 14, 6, 8);
      }
      ctx.save(); ctx.translate(360, 400);
      ctx.fillStyle = '#6a7280';
      ctx.fillRect(-14, 90, 16, 190); ctx.fillRect(74, 90, 16, 190);
      D.rr(ctx, -60, 10, 136, 86, 12); ctx.fillStyle = '#5a6272'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#2c323c'; ctx.stroke();
      D.rr(ctx, -36, -18, 88, 28, 8); ctx.fillStyle = '#4a5262'; ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.translate(1090, 500);
      ctx.strokeStyle = '#3a4250'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(0, -190); ctx.lineTo(34, 0); ctx.stroke();
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 7; i++) {
        const yy = -i * 27, ww = 34 * (1 - i / 7);
        ctx.beginPath(); ctx.moveTo(-ww, yy); ctx.lineTo(ww, yy); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, -198, 6, 0, 7);
      ctx.fillStyle = 'rgba(255,90,74,' + (.4 + .6 * Math.abs(Math.sin(t * 3))) + ')'; ctx.fill();
      ctx.shadowColor = 'rgba(255,90,74,.9)'; ctx.shadowBlur = 18; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
      ctx.fillStyle = '#4a505c'; ctx.fillRect(0, 620, SG.W, 100);
      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 2;
      for (let x = 0; x < SG.W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 620); ctx.lineTo(x + 30, 720); ctx.stroke(); }
      ctx.strokeStyle = '#2c323c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 600); ctx.lineTo(SG.W, 600); ctx.stroke();
      for (let x = 16; x < SG.W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x, 650); ctx.stroke(); }
      ctx.save(); ctx.translate(640, 130 + Math.sin(t * 1.4) * 3);
      D.rr(ctx, -260, -26, 520, 52, 8);
      ctx.fillStyle = 'rgba(60,20,20,.75)'; ctx.fill();
      ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 3; ctx.stroke();
      D.text(ctx, '决 战 疯 癫 之 巅', 0, 0, { size: 32, align: 'center', color: '#ffd166', font: '"STXingkai","KaiTi",serif' });
      ctx.restore();
    },
  };

  Art.storyKeys = Object.keys(STORY);

  Art.drawStoryBg = function (ctx, key, t) {
    ctx.save();
    // 轻微镜头漂移（呼吸感）
    const dx = Math.sin(t * .18) * 8, dy = Math.cos(t * .14) * 5;
    ctx.translate(SG.W / 2, SG.H / 2 + 20);
    ctx.scale(1.03, 1.03);
    ctx.translate(-SG.W / 2 + dx, -SG.H / 2 + dy);
    if (key === 'classroom_gold') STORY.classroom(ctx, t, true);
    else if (STORY[key]) STORY[key](ctx, t);
    else Art.drawScene(ctx, key, t);
    ctx.restore();
    // 暗角 + 底部压暗
    const vg = ctx.createRadialGradient(640, 340, 260, 640, 360, 820);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,6,8,.5)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, SG.W, SG.H);
    const g = ctx.createLinearGradient(0, 300, 0, SG.H);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)');
    ctx.fillStyle = g; ctx.fillRect(0, 300, SG.W, SG.H - 300);
  };
})(window.SG);
