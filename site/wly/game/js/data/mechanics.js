/* =========================================================================
 * 神农大战绿豆 · 特殊机制（每个关卡最多一种）
 * 实例接口：update(g,dt) / renderBack(g,ctx) / render(g,ctx) / speedMult(g,z) / plantRateMult()
 * ========================================================================= */
(function (SG) {
  'use strict';

  const G = SG.GRID;
  const D = SG.D;
  const U = SG.U;

  function cellXY(col, row) { return { x: G.cx(col), y: G.cy(row) }; }

  const MECHANICS = {};

  /* ==================================================================
   * 绿豆亡灵之道：指定列变成枯草色，该列绿豆移速 ×1.3
   * ================================================================== */
  MECHANICS.undead_path = {
    title: '绿豆亡灵之道', color: '#8a6b3f',
    short: '第 {n} 列变成枯草色，绿豆移速 +30%',
    guide: '后山埋着历届复读生，他们的执念把这一列草都熬枯了。\n从枯草上走过的绿豆，移速 +30%。',
    make(params) {
      const col = (params && params.col != null) ? params.col : 5;
      let dust = 0;
      return {
        id: 'undead_path', col,
        update(g, dt) {
          dust += dt;
          if (dust > 0.28) {
            dust = 0;
            g.fx.dust(G.x + col * G.cw + U.rand(10, G.cw - 10), G.y + G.h - 4, '#a08560');
          }
        },
        speedMult(g, z) {
          const c = Math.floor((z.x - G.x) / G.cw);
          return c === col ? 1.3 : 1;
        },
        renderBack(g, ctx) {
          const x = G.x + col * G.cw;
          const t = g.t;
          // 枯草色叠加
          const grd = ctx.createLinearGradient(0, G.y, 0, G.bottom);
          grd.addColorStop(0, 'rgba(150,110,50,.28)');
          grd.addColorStop(.5, 'rgba(120,85,35,.34)');
          grd.addColorStop(1, 'rgba(90,62,25,.42)');
          ctx.fillStyle = grd;
          ctx.fillRect(x, G.y, G.cw, G.h);
          // 裂纹
          ctx.save();
          ctx.strokeStyle = 'rgba(70,48,20,.35)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 7; i++) {
            const sx = x + 12 + (i * 37) % (G.cw - 24);
            const sy = G.y + 30 + ((i * 91) % (G.h - 60));
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + 12, sy + 16);
            ctx.lineTo(sx + 4, sy + 34);
            ctx.stroke();
          }
          // 枯草
          for (let i = 0; i < 9; i++) {
            const gx = x + 10 + (i * 53) % (G.cw - 20);
            const gy = G.y + 40 + ((i * 137) % (G.h - 60));
            ctx.strokeStyle = 'rgba(120,92,45,.65)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.quadraticCurveTo(gx + 4 + Math.sin(t * 2 + i) * 4, gy - 12, gx + 1 + Math.sin(t * 2.4 + i) * 7, gy - 20);
            ctx.stroke();
          }
          // 边界警示
          ctx.setLineDash([8, 8]);
          ctx.lineDashOffset = -t * 20;
          ctx.strokeStyle = 'rgba(200,150,70,.5)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 1, G.y + 1, G.cw - 2, G.h - 2);
          ctx.setLineDash([]);
          ctx.restore();
        },
        render(g, ctx) {
          // 顶部小标签
          const x = G.x + col * G.cw + G.cw / 2;
          ctx.save();
          ctx.globalAlpha = .9;
          D.rr(ctx, x - 48, G.y + 4, 96, 20, 10);
          ctx.fillStyle = 'rgba(60,40,16,.72)'; ctx.fill();
          D.text(ctx, '亡灵之道', x, G.y + 14, { size: 12, align: 'center', color: '#f0d9a0' });
          ctx.restore();
        },
      };
    },
  };

  /* ==================================================================
   * 电击清醒装置：每隔一阵随机一行放电，该行水稻僵直 + 掉血
   * ================================================================== */
  MECHANICS.shock_desk = {
    title: '电击清醒装置', color: '#6fc3ff',
    short: '每 {n} 秒随机电击一行，该行水稻僵直 1.5 秒',
    guide: '直播班的电击桌是王大装的，美其名曰“清醒装置”。\n每隔 14 秒随机电击一行，被电的水稻僵直 1.5 秒、掉 12 血。\n把关键火力分散到不同行。',
    make(params) {
      const interval = (params && params.interval) || 14;
      const st = { cd: interval - 1.2, row: -1, warning: 0 };
      return {
        id: 'shock_desk',
        update(g, dt) {
          st.cd -= dt;
          if (st.cd <= 0) {
            const row = U.randInt(0, G.rows - 1);
            st.warning = 1.2;
            st.row = row;
            st.cd = interval;
            g.audio.sfx('whistle');
            g.toast('电击桌预热……第 ' + (row + 1) + ' 行', '#8fe3ff');
          }
          if (st.warning > 0) {
            st.warning -= dt;
            if (st.warning <= 0) {
              // 放电
              g.audio.sfx('boom');
              g.fx.flash('#bde9ff', .28);
              g.shake(5);
              for (let c = 0; c < G.cols; c++) {
                const p = g.plantAt(c, st.row);
                if (p) { g.damagePlant(p, 12, { shock: true }); p.stun = Math.max(p.stun || 0, 1.5); p.zapT = 0.4; }
              }
              for (let i = 0; i < 14; i++) {
                g.fx.spark(G.x + U.rand(0, G.w), G.cy(st.row) + U.rand(-30, 30), U.pick(['#bde9ff', '#6fc3ff', '#fff']));
              }
            }
          }
        },
        render(g, ctx) {
          if (st.row < 0) return;
          const y = G.cy(st.row);
          if (st.warning > 0) {
            const a = 0.18 + 0.2 * Math.sin(st.warning * 30);
            ctx.save();
            ctx.fillStyle = 'rgba(120,200,255,' + a + ')';
            ctx.fillRect(G.x, G.y + st.row * G.ch, G.w, G.ch);
            ctx.strokeStyle = 'rgba(160,230,255,.9)';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 8]);
            ctx.lineDashOffset = -g.t * 60;
            ctx.strokeRect(G.x + 2, G.y + st.row * G.ch + 2, G.w - 4, G.ch - 4);
            ctx.setLineDash([]);
            // 电弧
            for (let i = 0; i < 3; i++) {
              const x = G.x + U.rand(0, G.w);
              this._arc(ctx, x, y - 24, x + U.rand(-14, 14), y + 24, g.t);
            }
            ctx.restore();
          }
        },
        _arc(ctx, x1, y1, x2, y2, t) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          const seg = 5;
          for (let i = 1; i < seg; i++) {
            const p = i / seg;
            ctx.lineTo(U.lerp(x1, x2, p) + Math.sin(t * 40 + i * 2) * 7, U.lerp(y1, y2, p));
          }
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = '#cdf1ff';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        },
      };
    },
  };

  /* ==================================================================
   * 跑操催命鼓：哨声一响，全场绿豆冲刺 3 秒
   * ================================================================== */
  MECHANICS.drill_run = {
    title: '跑操催命鼓', color: '#ffb03a',
    short: '每 {n} 秒，哨声一响全场绿豆冲刺 3 秒（移速 ×2）',
    guide: '大课间十分钟跑一千公里，体育老师的哨子就是这个节奏。\n每 22 秒哨响一次，全场绿豆移速 ×2，持续 3 秒。\n听到哨声就准备好挨打，或者提前铺冰红茶藤。',
    make(params) {
      const interval = (params && params.interval) || 22;
      const st = { cd: interval, drill: 0, flash: 0 };
      return {
        id: 'drill_run',
        update(g, dt) {
          st.cd -= dt;
          st.drill = Math.max(0, st.drill - dt);
          st.flash = Math.max(0, st.flash - dt);
          if (st.cd <= 0) {
            st.cd = interval;
            st.drill = 3;
            st.flash = 0.6;
            g.audio.sfx('whistle');
            g.toast('跑操！十分钟一千公里！', '#ffcf6b', 1.6);
          }
        },
        speedMult(g, z) {
          if (z.id === 'egg_dj' || z.id === 'egg_doctor') return 1;
          return st.drill > 0 ? 2 : 1;
        },
        render(g, ctx) {
          if (st.drill > 0) {
            ctx.save();
            const a = 0.12 + 0.08 * Math.sin(g.t * 18);
            ctx.fillStyle = 'rgba(255,170,60,' + a + ')';
            ctx.fillRect(G.x, G.y, G.w, G.h);
            // 速度线
            ctx.strokeStyle = 'rgba(255,220,150,.6)';
            ctx.lineWidth = 2;
            for (let i = 0; i < 16; i++) {
              const y = G.y + ((i * 41 + g.t * 160) % G.h);
              const x = G.x + ((i * 137 + g.t * 300) % G.w);
              ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y); ctx.stroke();
            }
            ctx.restore();
          }
        },
      };
    },
  };

  /* ==================================================================
   * 糖气弥漫：全场水稻攻速 -30%
   * ================================================================== */
  MECHANICS.sugar_fog = {
    title: '糖气弥漫', color: '#ff9ecb',
    short: '每 {n} 秒糖气弥漫 {d} 秒，期间水稻攻速 -30%',
    guide: '霍华的糖气平等地袭击每一个人，包括王大，也包括你的水稻。\n糖气弥漫的 6 秒里，全场水稻攻速 -30%，绿豆不受影响。\n撑过去就好——或者提前攒一波火力。',
    make(params) {
      const interval = (params && params.interval) || 20;
      const dur = (params && params.duration) || 6;
      const st = { cd: interval, fog: 0 };
      return {
        id: 'sugar_fog',
        update(g, dt) {
          st.cd -= dt;
          if (st.cd <= 0) {
            st.cd = interval;
            st.fog = dur;
            g.audio.sfx('tea');
            g.toast('糖气弥漫！全场水稻攻速 -30%', '#ffb8dd', 1.8);
          }
          st.fog = Math.max(0, st.fog - dt);
        },
        plantRateMult() { return st.fog > 0 ? 0.7 : 1; },
        render(g, ctx) {
          if (st.fog <= 0) return;
          const a = 0.14 + 0.04 * Math.sin(g.t * 2);
          for (let i = 0; i < 5; i++) {
            const y = G.y + ((i * 120 + g.t * 16) % G.h);
            const grd = ctx.createLinearGradient(G.x, 0, G.right, 0);
            grd.addColorStop(0, 'rgba(255,180,220,0)');
            grd.addColorStop(.4, 'rgba(255,180,220,' + a + ')');
            grd.addColorStop(1, 'rgba(255,220,240,0)');
            ctx.fillStyle = grd;
            ctx.fillRect(G.x, y, G.w, 90);
          }
          // 糖晶粒子
          for (let i = 0; i < 12; i++) {
            const x = G.x + ((i * 137 + g.t * 40) % G.w);
            const y = G.y + ((i * 71 + g.t * 26) % G.h);
            ctx.fillStyle = 'rgba(255,255,255,.7)';
            D.star(ctx, x, y, 3, 4, .4); ctx.fill();
          }
        },
      };
    },
  };

  /* ==================================================================
   * 胜喵的蒸汽：随机烫伤 3 株水稻
   * ================================================================== */
  MECHANICS.steam_heat = {
    title: '胜喵的蒸汽', color: '#ff7a5c',
    short: '每 {n} 秒，随机 3 株水稻被蒸汽烫伤 40 点',
    guide: '胜喵体内热量极高，走过的地方空气都在抖。\n每 16 秒，随机 3 株水稻被蒸汽烫伤 40 点，并短暂减速。\n多修便宜的城墙，别把鸡蛋放一个格子。',
    make(params) {
      const interval = (params && params.interval) || 16;
      const st = { cd: interval };
      return {
        id: 'steam_heat',
        update(g, dt) {
          st.cd -= dt;
          if (st.cd <= 0) {
            st.cd = interval;
            const list = U.sample(g.plants.filter(p => !p.dead), 3);
            list.forEach(p => {
              g.damagePlant(p, 40, { steam: true });
              for (let i = 0; i < 8; i++) {
                g.fx.steam(p.cx + U.rand(-20, 20), p.cy + U.rand(-16, 8));
              }
            });
            if (list.length) { g.audio.sfx('slap'); g.toast('嘶——蒸汽烫伤！', '#ffb0a0'); }
          }
        },
        render(g, ctx) {
          ctx.save();
          ctx.globalAlpha = .16 + .03 * Math.sin(g.t * 3);
          ctx.fillStyle = '#ffd9c9';
          ctx.fillRect(G.x, G.y, G.w, G.h);
          ctx.restore();
        },
      };
    },
  };

  /* ==================================================================
   * 王大相对论：一行水稻被宣布“你们不行”
   * ================================================================== */
  MECHANICS.wang_relative = {
    title: '王大相对论', color: '#b04a4a',
    short: '每 {n} 秒，随机一行水稻攻击 -40%，持续 6 秒',
    guide: '王大的相对论：不管你打得好不好，结论永远指向“你们不行”。\n每 15 秒随机一行水稻攻击 -40%，持续 6 秒。\n别把主力全堆在一行。',
    make(params) {
      const interval = (params && params.interval) || 15;
      const dur = (params && params.duration) || 6;
      const st = { cd: interval, row: -1, timer: 0, stamp: 0 };
      return {
        id: 'wang_relative',
        update(g, dt) {
          st.cd -= dt;
          st.timer = Math.max(0, st.timer - dt);
          st.stamp = Math.max(0, st.stamp - dt);
          if (st.cd <= 0) {
            st.cd = interval;
            st.row = U.randInt(0, G.rows - 1);
            st.timer = dur;
            st.stamp = 2.2;
            g.plants.filter(p => p.row === st.row && !p.dead).forEach(p => {
              g.buffPlant(p, { dmg: 0.6, time: dur, name: '你们不行', bad: true });
            });
            g.audio.sfx('slap');
            g.toast('王大：你们不行。', '#ff9b9b', 1.6);
          }
        },
        render(g, ctx) {
          if (st.row < 0) return;
          if (st.timer > 0) {
            ctx.save();
            ctx.fillStyle = 'rgba(180,60,60,.13)';
            ctx.fillRect(G.x, G.y + st.row * G.ch, G.w, G.ch);
            ctx.restore();
          }
          if (st.stamp > 0) {
            const k = 1 - st.stamp / 2.2;
            const s = k < .2 ? U.easeBack(k / .2) : 1;
            ctx.save();
            ctx.globalAlpha = Math.min(1, st.stamp * 1.6);
            ctx.translate(G.x + G.w * .62, G.cy(st.row) - 10);
            ctx.rotate(-0.14);
            ctx.scale(s, s);
            ctx.strokeStyle = 'rgba(200,50,50,.9)';
            ctx.lineWidth = 4;
            D.rr(ctx, -108, -26, 216, 52, 8); ctx.stroke();
            D.text(ctx, '你 们 不 行', 0, 0, { size: 26, align: 'center', color: 'rgba(200,50,50,.95)', font: '"STKaiti","KaiTi",serif', weight: '700' });
            ctx.restore();
          }
        },
      };
    },
  };

  /* ==================================================================
   * 疯癫之巅：雷雨天，天雷随机劈水稻
   * ================================================================== */
  MECHANICS.storm = {
    title: '疯癫之巅', color: '#8ea6ff',
    short: '每 {n} 秒，天雷随机劈一格水稻',
    guide: '天台的雷专劈水稻。每隔 9 秒，一道天雷随机落在一格，劈掉那片水稻 35% 生命。\n雷只劈水稻，不劈绿豆——这就是它的不讲武德。',
    make(params) {
      const interval = (params && params.interval) || 9;
      const st = { cd: interval - 2 };
      return {
        id: 'storm',
        update(g, dt) {
          st.cd -= dt;
          if (st.cd <= 0) {
            st.cd = interval;
            // 优先劈有水稻的格子
            const cands = g.plants.filter(p => !p.dead);
            let col, row;
            if (cands.length && U.chance(.85)) {
              const p = U.pick(cands); col = p.col; row = p.row;
            } else {
              col = U.randInt(0, G.cols - 1); row = U.randInt(0, G.rows - 1);
            }
            g.strikeLightning(col, row, { dmgRatio: .35 });
          }
        },
        render(g, ctx) {
          // 顶部压顶乌云
          ctx.save();
          const grd = ctx.createLinearGradient(0, 0, 0, G.y + 60);
          grd.addColorStop(0, 'rgba(30,34,58,.55)');
          grd.addColorStop(1, 'rgba(30,34,58,0)');
          ctx.fillStyle = grd;
          ctx.fillRect(0, 0, SG.W, G.y + 60);
          ctx.restore();
        },
      };
    },
  };

  SG.MECHANICS = MECHANICS;
  SG.MECH_ORDER = ['undead_path', 'shock_desk', 'drill_run', 'sugar_fog', 'steam_heat', 'wang_relative', 'storm'];
})(window.SG);
