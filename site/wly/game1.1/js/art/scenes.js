/* =========================================================================
 * 神农大战绿豆 · 场景背景
 * 布局约定（1280x720）：
 *   左 0..210     —— “家”/门卫室/食堂窗口…（野猪推车待命区）
 *   战场 210..1164, 112..632 —— 每关的地面风格 + 轻量道具
 *   右 1164..1280 —— 场景签名道具（绿豆从这里入场）
 *   上 0..112 / 下 632..720 —— 被 HUD 覆盖，只画气氛
 * ========================================================================= */
(function (SG) {
  'use strict';
  const D = SG.D, U = SG.U, G = SG.GRID;
  const INK = '#2c2118';
  const Art = SG.Art = SG.Art || {};

  /* ------------------------------ 通用 ------------------------------ */
  function sky(ctx, top, bottom) {
    const g = ctx.createLinearGradient(0, 0, 0, SG.H);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
  }
  function clouds(ctx, t, y0, n, alpha) {
    for (let i = 0; i < n; i++) {
      const speed = 5 + i * 2;
      const x = ((i * 300 + t * speed) % (SG.W + 400)) - 200;
      const y = y0 + (i % 3) * 40;
      const s = .7 + (i % 3) * .3;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.fillStyle = 'rgba(255,255,255,' + (alpha || .7) + ')';
      [[0, 0, 46], [46, -8, 34], [-46, 8, 32], [16, 16, 30]].forEach(c => {
        ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.fill();
      });
      ctx.restore();
    }
  }
  function grassTufts(ctx, x0, x1, y0, y1, n, color) {
    ctx.strokeStyle = color || 'rgba(70,130,40,.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i * 137.5) % Math.max(1, x1 - x0));
      const y = y0 + ((i * 71.3) % Math.max(1, y1 - y0));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 3, y - 8, x + 1, y - 13);
      ctx.stroke();
    }
  }
  function tree(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const g = ctx.createRadialGradient(-10, -50, 6, 0, -40, 54);
    g.addColorStop(0, U.mix(col || '#4e9b3a', '#ffffff', .35));
    g.addColorStop(1, U.mix(col || '#4e9b3a', '#000000', .3));
    ctx.beginPath();
    [[0, -48, 36], [-26, -34, 25], [26, -34, 25], [0, -68, 26]].forEach(c => {
      ctx.moveTo(c[0] + c[2], c[1]); ctx.arc(c[0], c[1], c[2], 0, 7);
    });
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,60,20,.5)'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-5, -34); ctx.lineTo(5, -34); ctx.lineTo(7, 0);
    ctx.fillStyle = '#8a6320'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------ 战场地面 ------------------------------ */
  const GROUND = {
    paving: {
      cells: ['#d3ccb9', '#c9c2ae', '#cec7b3', '#c4bda9'],
      line: 'rgba(120,110,88,.28)', label: '校门广场',
      detail(ctx, x, y, w, h, r, c) {
        // 白漆线 + 落叶
        if (r === 0) {
          ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x + 8, y + 12); ctx.lineTo(x + w - 8, y + 12); ctx.stroke();
        }
        if ((r * 9 + c) % 7 === 3) {
          ctx.save();
          ctx.translate(x + w * .65, y + h * .6); ctx.rotate(r + c);
          ctx.beginPath(); ctx.ellipse(0, 0, 7, 3, 0, 0, 7);
          ctx.fillStyle = 'rgba(190,140,60,.5)'; ctx.fill();
          ctx.restore();
        }
      },
    },
    floor: {
      cells: ['#e8dcc2', '#dfd2b5', '#e4d8bc', '#dacdad'],
      line: 'rgba(140,120,88,.25)', label: '室内地面',
      detail(ctx, x, y, w, h, r, c) {
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
        ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
        if ((r + c) % 5 === 0) {
          ctx.fillStyle = 'rgba(150,120,80,.06)';
          ctx.fillRect(x + w * .2, y + h * .2, w * .6, h * .6);
        }
      },
    },
    canteen: {
      cells: ['#efe6cf', '#e6dcc2', '#ebe2ca', '#e2d8bd'],
      line: 'rgba(150,130,96,.28)', label: '食堂地板',
      detail(ctx, x, y, w, h, r, c) {
        // 棋盘格小瓷砖
        const s = 26;
        for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) {
          ctx.fillStyle = ((i + k) % 2) ? 'rgba(255,255,255,.22)' : 'rgba(190,170,130,.12)';
          ctx.fillRect(x + i * w / 2, y + k * h / 2, w / 2, h / 2);
        }
        ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1;
        ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      },
    },
    grass: {
      cells: ['#84c946', '#79bf3c', '#7fc442', '#73b837'],
      line: 'rgba(50,95,25,.18)', label: '草地',
      detail(ctx, x, y, w, h, r, c) {
        ctx.strokeStyle = 'rgba(255,255,255,.14)';
        ctx.lineWidth = 1.6;
        for (let k = 0; k < 6; k++) {
          const gx = x + 10 + ((k * 37 + r * 13) % (w - 20));
          const gy = y + 14 + ((k * 23 + c * 17) % (h - 28));
          ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + 2, gy - 7, gx + 5, gy - 11); ctx.stroke();
        }
        if ((r === 2 && c === 8)) {
          // 小野花
          ctx.fillStyle = 'rgba(255,240,160,.8)';
          for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + 30 + i * 9, y + 70, 2.4, 0, 7); ctx.fill(); }
        }
      },
    },
    track: {
      cells: ['#d98d7a', '#d08470', '#d58978', '#cc7f6c'],
      line: 'rgba(255,255,255,.35)', label: '塑胶跑道',
      detail(ctx, x, y, w, h, r, c) {
        ctx.strokeStyle = 'rgba(255,255,255,.42)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x, y + h - 1); ctx.lineTo(x + w, y + h - 1); ctx.stroke();
        // 胶粒
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = 'rgba(60,30,20,.12)';
          ctx.fillRect(x + ((i * 53 + c * 17) % w), y + ((i * 31 + r * 23) % h), 2, 2);
        }
      },
    },
    wood: {
      cells: ['#cfa36b', '#c69a61', '#cb9f67', '#c2945b'],
      line: 'rgba(90,60,25,.22)', label: '木地板',
      detail(ctx, x, y, w, h, r, c) {
        ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
          ctx.beginPath(); ctx.moveTo(x + i * w / 4, y + 3); ctx.lineTo(x + i * w / 4, y + h - 3); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(90,60,25,.18)';
        ctx.beginPath(); ctx.moveTo(x + 4, y + h / 2); ctx.lineTo(x + w - 4, y + h / 2); ctx.stroke();
      },
    },
    concrete: {
      cells: ['#8e949e', '#888e98', '#8b9199', '#858b95'],
      line: 'rgba(40,45,55,.25)', label: '天台',
      detail(ctx, x, y, w, h, r, c) {
        ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x + 6, y + 10); ctx.lineTo(x + w - 10, y + 10);
        ctx.moveTo(x + 10, y + 16); ctx.lineTo(x + w - 16, y + 16); ctx.stroke();
        if ((r * 9 + c) % 6 === 2) {
          ctx.fillStyle = 'rgba(120,170,210,.12)';
          ctx.beginPath(); ctx.ellipse(x + w * .55, y + h * .62, 24, 7, 0, 0, 7); ctx.fill();
        }
      },
    },
    gold: {
      cells: ['#e8cf8a', '#dfc47e', '#e4ca84', '#d9bd78'],
      line: 'rgba(140,100,40,.3)', label: '果冻地板',
      detail(ctx, x, y, w, h, r, c) {
        ctx.fillStyle = 'rgba(255,240,180,.18)';
        ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x + 10, y + h - 12); ctx.lineTo(x + w * .4, y + h * .35);
        ctx.lineTo(x + w * .75, y + h * .5); ctx.stroke();
        if ((r + c) % 4 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,.28)';
          ctx.beginPath(); ctx.arc(x + 20, y + 18, 2, 0, 7); ctx.fill();
        }
      },
    },
  };

  function drawGround(ctx, style, t) {
    const cfg = GROUND[style] || GROUND.paving;
    for (let r = 0; r < G.rows; r++) {
      for (let c = 0; c < G.cols; c++) {
        const x = G.x + c * G.cw, y = G.y + r * G.ch;
        const idx = (r + c) % 4;
        ctx.fillStyle = cfg.cells[idx];
        ctx.fillRect(x, y, G.cw + 1, G.ch + 1);
        cfg.detail(ctx, x, y, G.cw, G.ch, r, c);
      }
    }
    // 网格
    ctx.strokeStyle = cfg.line;
    ctx.lineWidth = 1.2;
    for (let c = 0; c <= G.cols; c++) {
      ctx.beginPath(); ctx.moveTo(G.x + c * G.cw, G.y); ctx.lineTo(G.x + c * G.cw, G.bottom); ctx.stroke();
    }
    for (let r = 0; r <= G.rows; r++) {
      ctx.beginPath(); ctx.moveTo(G.x, G.y + r * G.ch); ctx.lineTo(G.right, G.y + r * G.ch); ctx.stroke();
    }
    // 四周暗角
    const vgL = ctx.createLinearGradient(G.x, 0, G.x + 50, 0);
    vgL.addColorStop(0, 'rgba(20,14,6,.35)'); vgL.addColorStop(1, 'rgba(20,14,6,0)');
    ctx.fillStyle = vgL; ctx.fillRect(G.x, G.y, 50, G.h);
    const vgR = ctx.createLinearGradient(G.right - 60, 0, G.right, 0);
    vgR.addColorStop(0, 'rgba(20,14,6,0)'); vgR.addColorStop(1, 'rgba(20,14,6,.3)');
    ctx.fillStyle = vgR; ctx.fillRect(G.right - 60, G.y, 60, G.h);
    // 外框
    ctx.strokeStyle = 'rgba(40,30,16,.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(G.x - 2, G.y - 2, G.w + 4, G.h + 4);
  }

  /* ------------------------------ 左侧“家” ------------------------------ */
  function leftZone(ctx, key, t) {
    const w = G.x;
    // 地面延展
    const base = { gate: '#b9b1a0', dorm: '#cbbfa4', canteen: '#ddd2b8', backhill: '#6d9b46', classroom: '#b9a27c', classroom_gold: '#c9ae76', track: '#c9c2b0', rooftop: '#6f757f', bus: '#b9b1a0' }[key] || '#b9b1a0';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, SG.H);
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, SG.H);

    if (key === 'gate' || key === 'bus') {
      // 门卫室
      D.rr(ctx, 22, 214, 148, 300, 10);
      ctx.fillStyle = '#e8e0cc'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 218); ctx.lineTo(96, 168); ctx.lineTo(182, 218); ctx.closePath();
      ctx.fillStyle = '#b5543f'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      D.rr(ctx, 42, 244, 44, 42, 5);
      ctx.fillStyle = '#bfe6f5'; ctx.fill(); ctx.strokeStyle = '#7aa8b8'; ctx.lineWidth = 2; ctx.stroke();
      D.rr(ctx, 104, 244, 42, 42, 5);
      ctx.fillStyle = '#bfe6f5'; ctx.fill(); ctx.stroke();
      D.rr(ctx, 46, 336, 76, 166, 4);
      ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      D.circ(ctx, 112, 420, 4.5); ctx.fillStyle = '#ffd166'; ctx.fill();
      D.rr(ctx, 38, 300, 104, 24, 5);
      ctx.fillStyle = '#2f4f2a'; ctx.fill();
      D.text(ctx, '门卫室', 90, 312, { size: 13, align: 'center', color: '#fff' });
    } else if (key === 'dorm') {
      // 宿舍墙 + 门 + 空调
      ctx.fillStyle = '#d8cdb6'; ctx.fillRect(6, 120, 196, 500);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(6, 120, 196, 500);
      ctx.strokeStyle = 'rgba(120,105,80,.22)'; ctx.lineWidth = 1;
      for (let y = 140; y < 620; y += 24) { ctx.beginPath(); ctx.moveTo(6, y); ctx.lineTo(202, y); ctx.stroke(); }
      // 门
      D.rr(ctx, 34, 380, 96, 210, 6);
      ctx.fillStyle = '#a9743f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      D.circ(ctx, 118, 486, 5); ctx.fillStyle = '#ffd166'; ctx.fill();
      // 空调
      D.rr(ctx, 44, 200, 120, 74, 8);
      ctx.fillStyle = '#e3dcc6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = '#b8ad94'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(54, 264 - i * 8); ctx.lineTo(154, 264 - i * 8); ctx.stroke(); }
      D.text(ctx, '公元前221', 104, 238, { size: 11, align: 'center', color: '#8a7a5a' });
      for (let i = 0; i < 3; i++) {
        const ph = (t * .5 + i * .33) % 1;
        ctx.beginPath();
        ctx.arc(62 + i * 34, 286 + ph * 36, 6 + ph * 9, 0, 7);
        ctx.fillStyle = 'rgba(255,220,180,' + (.18 * (1 - ph)) + ')'; ctx.fill();
      }
      // 门牌
      D.rr(ctx, 26, 340, 74, 26, 4);
      ctx.fillStyle = '#2f4f2a'; ctx.fill();
      D.text(ctx, '201', 63, 354, { size: 15, align: 'center', color: '#ffd166' });
    } else if (key === 'canteen') {
      // 打饭窗口
      ctx.fillStyle = '#e9e2d0'; ctx.fillRect(6, 130, 196, 480);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(6, 130, 196, 480);
      D.rr(ctx, 26, 160, 158, 96, 8);
      ctx.fillStyle = '#bfe6f5'; ctx.fill(); ctx.stroke();
      D.text(ctx, '今日套餐', 105, 196, { size: 15, align: 'center', color: '#3a5a3a' });
      D.text(ctx, '¥3.5 全套餐', 105, 224, { size: 13, align: 'center', color: '#b5543f' });
      // 菜盆
      for (let i = 0; i < 4; i++) {
        D.rr(ctx, 30, 300 + i * 40, 96, 30, 5);
        ctx.fillStyle = '#c9c2b0'; ctx.fill(); ctx.strokeStyle = '#6b6b76'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = ['#9a8a3a', '#8a5a3a', '#7a8a4a', '#b8a0a0'][i];
        ctx.fillRect(38, 306 + i * 40, 80, 9);
      }
      // 抖勺张
      ctx.save(); ctx.translate(160, 470);
      ctx.beginPath(); ctx.arc(0, -44, 21, 0, 7); ctx.fillStyle = '#f3d3b0'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -62, 23, 10, 0, Math.PI, 0); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      D.rr(ctx, -23, -24, 46, 66, 8); ctx.fillStyle = '#f2ede0'; ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(28, -8); ctx.rotate(-.4 + Math.sin(t * 3) * .28);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -42); ctx.strokeStyle = '#8a8a99'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -46, 7, 10, 0, 0, 7); ctx.fillStyle = '#c9c9d4'; ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();
    } else if (key === 'backhill') {
      // 草坡 + 树 + 警告牌
      ctx.fillStyle = '#5d8a3c'; ctx.fillRect(0, 100, G.x, SG.H);
      grassTufts(ctx, 0, G.x, 120, 700, 70);
      tree(ctx, 66, 560, 1.05, '#3f7a2c');
      ctx.save(); ctx.translate(140, 330); ctx.rotate(-.08);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 78); ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 6; ctx.stroke();
      D.rr(ctx, -56, -44, 112, 48, 5);
      ctx.fillStyle = '#e8e0cc'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      D.text(ctx, '禁止入内', 0, -20, { size: 16, align: 'center', color: '#c0392b' });
      ctx.restore();
    } else if (key === 'track') {
      // 看台
      ctx.fillStyle = '#c9c2b0'; ctx.fillRect(0, 112, G.x, 520);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#d2cbb9' : '#c4bda9';
        ctx.fillRect(0, 140 + i * 46, G.x, 40);
        ctx.strokeStyle = 'rgba(120,110,90,.35)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(0, 140 + i * 46, G.x, 40);
      }
      D.text(ctx, '看台', 60, 300, { size: 16, align: 'center', color: 'rgba(90,80,60,.5)' });
      // 郝严
      ctx.save(); ctx.translate(150, 600);
      D.rr(ctx, -22, -56, 44, 60, 8); ctx.fillStyle = '#4a4a3a'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -70, 18, 0, 7); ctx.fillStyle = '#c98f5e'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -84, 20, 9, 0, Math.PI, 0); ctx.fillStyle = '#1c1c1c'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(18, -64, 4.5, 0, 7); ctx.fillStyle = '#c9c9d4'; ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (key === 'classroom' || key === 'classroom_gold') {
      const gold = key === 'classroom_gold';
      ctx.fillStyle = gold ? '#e6d3a0' : '#d8d0bc'; ctx.fillRect(0, 100, G.x, SG.H);
      // 黑板
      D.rr(ctx, 12, 130, 186, 150, 8);
      ctx.fillStyle = '#2d4a3a'; ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = '#8a6320'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.font = '700 15px "STKaiti","KaiTi",serif';
      ctx.fillText('今日作业', 28, 162);
      ctx.font = '700 13px "STKaiti","KaiTi",serif';
      ctx.fillText('每科 1 mol', 28, 186);
      ctx.fillText('合计 6 mol', 28, 206);
      ctx.fillStyle = 'rgba(255,200,120,.8)';
      ctx.fillText('按“米”领取', 28, 234);
      // 讲台
      D.rr(ctx, 30, 300, 150, 60, 6);
      ctx.fillStyle = gold ? '#d9b96a' : '#a9743f'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      // 投影幕
      D.rr(ctx, 20, 400, 170, 100, 4);
      ctx.fillStyle = '#f7f7f2'; ctx.fill();
      ctx.strokeStyle = '#8a8a99'; ctx.lineWidth = 2.5; ctx.stroke();
      D.text(ctx, '你们不行', 105, 440, { size: 18, align: 'center', color: '#3a3a4a', font: '"STKaiti","KaiTi",serif' });
      D.text(ctx, '—— 王大', 105, 468, { size: 10, align: 'center', color: '#8a8a99' });
      // 门
      D.rr(ctx, 40, 520, 120, 180, 4);
      ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      D.text(ctx, '226', 100, 556, { size: 18, align: 'center', color: '#ffe6a8' });
    } else if (key === 'rooftop') {
      ctx.fillStyle = '#5a606a'; ctx.fillRect(0, 100, G.x, SG.H);
      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 2;
      for (let y = 130; y < SG.H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(G.x, y); ctx.stroke(); }
      // 水塔
      ctx.save(); ctx.translate(80, 250);
      ctx.fillStyle = '#6a7280';
      ctx.fillRect(-38, 30, 14, 120); ctx.fillRect(24, 30, 14, 120);
      D.rr(ctx, -50, -30, 100, 66, 10); ctx.fillStyle = '#5a6272'; ctx.fill();
      ctx.strokeStyle = '#2c323c'; ctx.lineWidth = 3; ctx.stroke();
      D.rr(ctx, -34, -48, 68, 22, 6); ctx.fillStyle = '#4a5262'; ctx.fill(); ctx.stroke();
      ctx.restore();
      // 落水管
      ctx.fillStyle = '#3a4250'; ctx.fillRect(160, 100, 14, 620);
    } else {
      ctx.fillStyle = '#9a9488'; ctx.fillRect(0, 100, G.x, SG.H);
    }

    // 与战场之间的墙/柱
    const wallG = ctx.createLinearGradient(G.x - 16, 0, G.x, 0);
    wallG.addColorStop(0, 'rgba(30,22,12,0)'); wallG.addColorStop(1, 'rgba(30,22,12,.4)');
    ctx.fillStyle = wallG; ctx.fillRect(G.x - 16, 0, 16, SG.H);
  }

  /* ------------------------------ 右侧入口区 ------------------------------ */
  function rightZone(ctx, key, t) {
    const x0 = G.right, w = SG.W - G.right;
    const base = { gate: '#a9d98a', dorm: '#d8cdb6', canteen: '#e2d8bd', backhill: '#5d8a3c', classroom: '#d8d0bc', classroom_gold: '#e6d3a0', track: '#c96b52', rooftop: '#4a505c', bus: '#a9d98a' }[key] || '#a9d98a';
    ctx.fillStyle = base; ctx.fillRect(x0, 0, w, SG.H);

    if (key === 'gate') {
      // 安检门
      ctx.save(); ctx.translate(x0 + 60, 470);
      ctx.fillStyle = 'rgba(200,220,230,.55)';
      D.rr(ctx, -40, -120, 80, 210, 10); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#7a8a9a'; ctx.stroke();
      const glow = .5 + .5 * Math.sin(t * 4);
      ctx.beginPath(); ctx.arc(-26, -96, 5, 0, 7); ctx.fillStyle = 'rgba(80,220,120,' + glow + ')'; ctx.fill();
      D.text(ctx, '安检门', 0, -60, { size: 12, align: 'center', color: '#4a5a6a' });
      ctx.restore();
      tree(ctx, x0 + 92, 690, 1.0, '#4e9b3a');
      // 横幅垂落
      ctx.save();
      ctx.translate(x0 + 18, 130);
      D.rr(ctx, -4, 0, 62, 200, 4);
      ctx.fillStyle = '#c0392b'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      D.text(ctx, '你们还有', 27, 76, { size: 12, align: 'center', color: '#fff' });
      D.text(ctx, '一次机会', 27, 96, { size: 12, align: 'center', color: '#fff' });
      ctx.restore();
    } else if (key === 'dorm') {
      // 上下铺
      for (let i = 0; i < 2; i++) {
        const by = 240 + i * 0;
        D.rr(ctx, x0 + 6, 300 + i * 0, 100, 12, 4);
        ctx.fillStyle = '#8a6320'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      }
      D.rr(ctx, x0 + 10, 220, 86, 24, 8);
      ctx.fillStyle = '#9fc'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      D.rr(ctx, x0 + 10, 340, 86, 24, 8);
      ctx.fillStyle = '#fc9'; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#6b4a1f'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x0 + 12, 230); ctx.lineTo(x0 + 12, 430);
      ctx.moveTo(x0 + 92, 230); ctx.lineTo(x0 + 92, 430); ctx.stroke();
      // 蟑螂
      for (let i = 0; i < 4; i++) {
        const bx = x0 + 20 + i * 22, by = 150 + Math.sin(t * 2 + i) * 4;
        ctx.beginPath(); ctx.ellipse(bx, by, 6, 4, 0, 0, 7); ctx.fillStyle = '#5a3a1a'; ctx.fill();
        ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 1; ctx.stroke();
      }
      D.text(ctx, '走廊', x0 + 56, 470, { size: 12, align: 'center', color: 'rgba(90,70,40,.6)' });
    } else if (key === 'canteen') {
      // 餐桌 + 吊灯
      const tx = x0 + 4;
      D.rr(ctx, tx, 330, 104, 16, 6);
      ctx.fillStyle = '#c9a35c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#8a6320';
      ctx.fillRect(tx + 12, 346, 10, 44); ctx.fillRect(tx + 82, 346, 10, 44);
      // 吊灯
      ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0 + 56, 112); ctx.lineTo(x0 + 56, 176); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x0 + 56, 182, 24, 10, 0, 0, 7);
      ctx.fillStyle = 'rgba(255,235,170,.95)'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      const lg = ctx.createRadialGradient(x0 + 56, 190, 4, x0 + 56, 190, 140);
      lg.addColorStop(0, 'rgba(255,240,190,.28)'); lg.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x0 + 56, 190, 140, 0, 7); ctx.fill();
      D.text(ctx, '二层', x0 + 56, 500, { size: 14, align: 'center', color: 'rgba(120,90,50,.6)' });
    } else if (key === 'backhill') {
      grassTufts(ctx, x0, SG.W, 120, 700, 26);
      // 坟
      for (let i = 0; i < 2; i++) {
        const gx = x0 + 40 + i * 56, gy = 300 + i * 150;
        ctx.beginPath(); ctx.ellipse(gx, gy + 30, 28, 10, 0, 0, 7);
        ctx.fillStyle = '#6b8f4a'; ctx.fill();
        D.rr(ctx, gx - 15, gy - 24, 30, 54, 12);
        ctx.fillStyle = '#b8b0a0'; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#5a5346'; ctx.stroke();
        D.text(ctx, '2019', gx, gy + 2, { size: 8, align: 'center', color: '#5a5346' });
      }
      tree(ctx, x0 + 70, 660, .9, '#3f7a2c');
    } else if (key === 'track') {
      // 球门 + 旗
      ctx.save(); ctx.translate(x0 + 46, 300);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-34, -110); ctx.lineTo(40, -110); ctx.lineTo(40, 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1.5;
      for (let x = -34; x <= 40; x += 12) { ctx.beginPath(); ctx.moveTo(x, -110); ctx.lineTo(x, 0); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = '#c9c9d4'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x0 + 92, 200); ctx.lineTo(x0 + 92, 620); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x0 + 92, 210);
      ctx.quadraticCurveTo(x0 + 130 + Math.sin(t * 3) * 6, 230, x0 + 126, 272);
      ctx.lineTo(x0 + 92, 262); ctx.closePath();
      ctx.fillStyle = '#c0392b'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    } else if (key === 'classroom' || key === 'classroom_gold') {
      const gold = key === 'classroom_gold';
      // 课桌
      for (let i = 0; i < 2; i++) {
        const tx = x0 + 2, ty = 180 + i * 120;
        D.rr(ctx, tx, ty, 100, 12, 4);
        ctx.fillStyle = gold ? '#e8cf8a' : '#c9a35c'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#8a6320';
        ctx.fillRect(tx + 10, ty + 12, 8, 40); ctx.fillRect(tx + 82, ty + 12, 8, 40);
      }
      // 白板
      D.rr(ctx, x0 + 8, 400, 96, 140, 4);
      ctx.fillStyle = gold ? '#fff8dc' : '#f7f7f2'; ctx.fill();
      ctx.strokeStyle = '#8a8a99'; ctx.lineWidth = 2.5; ctx.stroke();
      D.text(ctx, 'WANG', x0 + 56, 432, { size: 12, align: 'center', color: '#b5543f' });
      D.text(ctx, 'JELLY', x0 + 56, 452, { size: 12, align: 'center', color: '#3a5a8a' });
      if (gold) {
        // 果冻反光 + 金粉
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
          const gx = x0 + 20 + (i * 37 + t * 20) % 80;
          const gy = 150 + (i * 91 + t * 12) % 420;
          const rg = ctx.createRadialGradient(gx, gy, 2, gx, gy, 60);
          rg.addColorStop(0, 'rgba(255,220,120,.3)'); rg.addColorStop(1, 'rgba(255,220,120,0)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(gx, gy, 60, 0, 7); ctx.fill();
        }
        ctx.restore();
      }
    } else if (key === 'rooftop') {
      // 避雷针 + 栏杆
      ctx.save(); ctx.translate(x0 + 54, 420);
      ctx.strokeStyle = '#3a4250'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(0, -150); ctx.lineTo(26, 0); ctx.stroke();
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const yy = -i * 24, ww = 26 * (1 - i / 6);
        ctx.beginPath(); ctx.moveTo(-ww, yy); ctx.lineTo(ww, yy); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, -158, 5, 0, 7);
      ctx.fillStyle = 'rgba(255,90,74,' + (.4 + .6 * Math.abs(Math.sin(t * 3))) + ')'; ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#3a4250'; ctx.lineWidth = 3;
      for (let x = x0 + 6; x < SG.W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 620); ctx.lineTo(x, 680); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(x0, 620); ctx.lineTo(SG.W, 620); ctx.stroke();
    }

    // 入口阴影
    const sp = ctx.createLinearGradient(SG.W - 60, 0, SG.W, 0);
    sp.addColorStop(0, 'rgba(10,14,10,0)'); sp.addColorStop(1, 'rgba(10,14,10,.55)');
    ctx.fillStyle = sp; ctx.fillRect(SG.W - 60, 0, 60, SG.H);
  }

  /* ------------------------------ 整体绘制 ------------------------------ */
  const SCENES = {
    gate: { ground: 'paving', sky: ['#8fd3f4', '#dff2fb'], clouds: true },
    bus: { ground: 'paving', sky: ['#86c5e8', '#ffe9c4'], clouds: true },
    dorm: { ground: 'wood', sky: ['#c9bfa4', '#b1a68a'], clouds: false },
    canteen: { ground: 'canteen', sky: ['#e6dcc2', '#d3c8aa'], clouds: false },
    backhill: { ground: 'grass', sky: ['#93cbe8', '#e6f3d8'], clouds: true },
    classroom: { ground: 'wood', sky: ['#d8d0bc', '#b9b09a'], clouds: false },
    classroom_gold: { ground: 'gold', sky: ['#efe0b0', '#d4b878'], clouds: false },
    track: { ground: 'track', sky: ['#7ec8ee', '#e6f5d8'], clouds: true },
    rooftop: { ground: 'concrete', sky: ['#171d2e', '#3a4458'], clouds: false },
  };

  const cache = {};
  function build(key) {
    const cv = document.createElement('canvas');
    cv.width = SG.W; cv.height = SG.H;
    const c = cv.getContext('2d');
    const cfg = SCENES[key] || SCENES.gate;
    sky(c, cfg.sky[0], cfg.sky[1]);
    if (cfg.clouds) cloudsStatic(c, cfg.sky);
    drawGround(c, cfg.ground, 0);
    leftZone(c, key, 0);
    rightZone(c, key, 0);
    // 顶部/底部 边缘阴影（HUD 压住，但过渡更自然）
    const top = c.createLinearGradient(0, 0, 0, 112);
    top.addColorStop(0, 'rgba(20,16,10,.35)'); top.addColorStop(1, 'rgba(20,16,10,0)');
    c.fillStyle = top; c.fillRect(0, 0, SG.W, 112);
    const bot = c.createLinearGradient(0, 620, 0, 720);
    bot.addColorStop(0, 'rgba(20,16,10,0)'); bot.addColorStop(1, 'rgba(20,16,10,.4)');
    c.fillStyle = bot; c.fillRect(0, 620, SG.W, 100);
    return cv;
  }

  function cloudsStatic(c, skyCol) {
    for (let i = 0; i < 5; i++) {
      const x = i * 300 + 100, y = 30 + (i % 3) * 30;
      c.fillStyle = 'rgba(255,255,255,.65)';
      [[0, 0, 46], [46, -8, 34], [-46, 8, 32], [16, 16, 30]].forEach(cc => {
        c.beginPath(); c.arc(x + cc[0], y + cc[1], cc[2], 0, 7); c.fill();
      });
    }
  }

  Art.sceneKeys = Object.keys(SCENES);

  Art.drawScene = function (ctx, key, t) {
    if (!cache[key]) cache[key] = build(key);
    ctx.drawImage(cache[key], 0, 0);

    // 动态部分
    const cfg = SCENES[key] || SCENES.gate;
    if (cfg.clouds) clouds(ctx, t, 24, 3, .34);
    if (key === 'canteen') {
      // 蒸汽
      for (let i = 0; i < 2; i++) {
        const ph = (t * .4 + i * .5) % 1;
        ctx.beginPath();
        ctx.arc(300 + i * 120 + Math.sin(ph * 5) * 6, 220 - ph * 40, 10 + ph * 14, 0, 7);
        ctx.fillStyle = 'rgba(255,255,255,' + (.12 * (1 - ph)) + ')'; ctx.fill();
      }
    }
    if (key === 'rooftop') {
      // 雨水在地面反光
      ctx.save();
      ctx.globalAlpha = .06 + .02 * Math.sin(t * 2);
      ctx.fillStyle = '#9fc4e8';
      ctx.fillRect(G.x, G.y, G.w, G.h);
      ctx.restore();
    }
    // 场地光影
    const vg = ctx.createRadialGradient(640, 360, 200, 640, 360, 760);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,8,4,.28)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, SG.W, SG.H);
  };

  /* 剧情演出用的背景：加底部渐变，方便压对话框 */
  Art.drawStoryBg = function (ctx, key, t) {
    Art.drawScene(ctx, key, t);
    const g = ctx.createLinearGradient(0, 280, 0, SG.H);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)');
    ctx.fillStyle = g; ctx.fillRect(0, 280, SG.W, SG.H - 280);
  };
})(window.SG);
