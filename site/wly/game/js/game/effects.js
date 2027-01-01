/* =========================================================================
 * 神农大战绿豆 · 粒子 / 屏幕特效
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D;

  const MAX = SG.device.maxParticles;

  const FX = function () {
    this.parts = [];
    this.texts = [];
    this.bolts = [];
    this.rings = [];
    this.rain = [];
    this.shakeT = 0;
    this.shakeAmp = 0;
    this.flashA = 0;
    this.flashColor = '#fff';
    this.time = 0;
    this._rainInit = false;
  };

  FX.prototype = {
    /* ------------------------------ 基础 ------------------------------ */
    clear() {
      this.parts.length = 0; this.texts.length = 0;
      this.bolts.length = 0; this.rings.length = 0;
      this.shakeT = 0; this.flashA = 0;
    },

    spawn(o) {
      if (this.parts.length >= MAX) this.parts.shift();
      this.parts.push({
        x: o.x, y: o.y,
        vx: o.vx || 0, vy: o.vy || 0,
        life: o.life || .6, max: o.life || .6,
        size: o.size || 4, size2: o.size2 != null ? o.size2 : 0,
        color: o.color || '#fff', color2: o.color2 || null,
        gravity: o.gravity || 0, drag: o.drag == null ? .98 : o.drag,
        shape: o.shape || 'circle',
        rot: o.rot || 0, spin: o.spin || 0,
        alpha: o.alpha == null ? 1 : o.alpha,
        glow: o.glow || 0,
        add: o.add || false,
      });
    },

    /* ------------------------------ 预设 ------------------------------ */
    hit(x, y, color) {
      for (let i = 0; i < 6; i++) {
        const a = U.rand(0, 6.28), s = U.rand(60, 190);
        this.spawn({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: U.rand(.2, .42), size: U.rand(2, 4.4), color: color || '#c9f58a', shape: 'circle', gravity: 420, drag: .93 });
      }
    },
    splat(x, y, color) {
      for (let i = 0; i < 10; i++) {
        const a = U.rand(-Math.PI, 0), s = U.rand(50, 240);
        this.spawn({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(.3, .6), size: U.rand(3, 7), color: color || '#7bbf4a', shape: 'circle', gravity: 700, drag: .96 });
      }
    },
    leaf(x, y, n) {
      n = n || 6;
      for (let i = 0; i < n; i++) {
        const a = U.rand(-Math.PI, 0), s = U.rand(40, 140);
        this.spawn({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(.5, .9), size: U.rand(3, 6), color: U.pick(['#8ed44f', '#5fa832', '#c9e88a']), shape: 'leaf', gravity: 260, drag: .97, rot: U.rand(0, 6.28), spin: U.rand(-6, 6) });
      }
    },
    gold(x, y, n) {
      n = n || 8;
      for (let i = 0; i < n; i++) {
        const a = U.rand(-Math.PI, 0), s = U.rand(80, 260);
        this.spawn({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: U.rand(.5, .9), size: U.rand(3, 6), color: U.pick(['#ffd166', '#ffe08a', '#f0a03a']), shape: 'star', gravity: 620, drag: .98, spin: U.rand(-8, 8) });
      }
    },
    steam(x, y) {
      this.spawn({ x: x + U.rand(-8, 8), y: y + U.rand(-6, 6), vx: U.rand(-10, 10), vy: U.rand(-50, -22), life: U.rand(.6, 1.1), size: U.rand(6, 13), size2: U.rand(18, 26), color: 'rgba(255,240,235,.55)', shape: 'circle', drag: .99 });
    },
    dust(x, y, color) {
      this.spawn({ x, y, vx: U.rand(-12, 12), vy: U.rand(-26, -8), life: U.rand(.5, .9), size: U.rand(2, 4), color: color || 'rgba(200,180,140,.7)', shape: 'circle', drag: .98 });
    },
    spark(x, y, color) {
      const a = U.rand(0, 6.28), s = U.rand(80, 280);
      this.spawn({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(.15, .3), size: U.rand(2, 4), color: color || '#ffe08a', shape: 'line', gravity: 300, drag: .9 });
    },
    explode(x, y, r, color) {
      this.ring(x, y, r, color || '#ffb03a');
      for (let i = 0; i < 18; i++) {
        const a = U.rand(0, 6.28), s = U.rand(60, r * 4);
        this.spawn({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
          life: U.rand(.3, .7), size: U.rand(3, 8),
          color: U.pick(['#ffd166', '#ff8a3a', '#fff', '#c0392b']),
          shape: U.chance(.5) ? 'circle' : 'star',
          gravity: 300, drag: .94, glow: 1,
        });
      }
      for (let i = 0; i < 6; i++) {
        this.spawn({ x: x + U.rand(-r * .4, r * .4), y: y + U.rand(-r * .4, r * .4), vx: U.rand(-30, 30), vy: U.rand(-60, -10), life: U.rand(.6, 1.2), size: U.rand(8, 18), size2: U.rand(26, 40), color: 'rgba(90,80,70,.45)', shape: 'circle', drag: .96 });
      }
    },
    ring(x, y, r, color) {
      this.rings.push({ x, y, r: 6, max: r, life: .5, maxLife: .5, color: color || '#fff' });
    },
    fusion(x, y) {
      for (let i = 0; i < 26; i++) {
        const a = U.rand(0, 6.28), s = U.rand(40, 230);
        this.spawn({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: U.rand(.6, 1.1), size: U.rand(3, 7), color: U.pick(['#fff2a0', '#ffd166', '#9ffcff', '#ff9ad5']), shape: 'star', gravity: 120, drag: .96, glow: 1, spin: 4 });
      }
      this.ring(x, y, 78, '#ffe08a');
      this.ring(x, y, 46, '#9ffcff');
    },
    text(x, y, str, color, size) {
      this.texts.push({ x, y, str, color: color || '#fff', size: size || 20, life: 1.1, max: 1.1, vy: -42 });
    },
    lightning(x1, y1, x2, y2, color) {
      const pts = [];
      const seg = 9;
      for (let i = 0; i <= seg; i++) {
        const p = i / seg;
        const jitter = i === 0 || i === seg ? 0 : U.rand(-26, 26);
        pts.push({ x: U.lerp(x1, x2, p) + jitter, y: U.lerp(y1, y2, p) });
      }
      this.bolts.push({ pts, life: .32, max: .32, color: color || '#dff4ff' });
    },
    shake(amp) {
      this.shakeAmp = Math.max(this.shakeAmp, amp);
      this.shakeT = Math.max(this.shakeT, .35);
    },
    flash(color, a) {
      this.flashColor = color || '#fff';
      this.flashA = Math.max(this.flashA, a == null ? .5 : a);
    },

    /* ------------------------------ 更新 ------------------------------ */
    update(dt) {
      this.time += dt;
      const parts = this.parts;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy *= Math.pow(p.drag, dt * 60);
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rot += p.spin * dt;
      }
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const tx = this.texts[i];
        tx.life -= dt; tx.y += tx.vy * dt; tx.vy *= .96;
        if (tx.life <= 0) this.texts.splice(i, 1);
      }
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        this.bolts[i].life -= dt;
        if (this.bolts[i].life <= 0) this.bolts.splice(i, 1);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        r.r = U.lerp(r.r, r.max, .18);
        if (r.life <= 0) this.rings.splice(i, 1);
      }
      if (this.shakeT > 0) {
        this.shakeT -= dt;
        if (this.shakeT <= 0) this.shakeAmp = 0;
      }
      this.flashA = Math.max(0, this.flashA - dt * 2.2);
    },

    /* ------------------------------ 渲染 ------------------------------ */
    render(ctx) {
      // 环
      for (const r of this.rings) {
        const k = r.life / r.maxLife;
        ctx.save();
        ctx.globalAlpha = k * .9;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7);
        ctx.strokeStyle = r.color; ctx.lineWidth = 3 * k + 1; ctx.stroke();
        ctx.restore();
      }
      // 粒子
      for (const p of this.parts) {
        const k = Math.max(0, p.life / p.max);
        ctx.save();
        ctx.globalAlpha = Math.min(1, k * 1.4) * p.alpha;
        if (p.glow) { ctx.shadowColor = p.color; ctx.shadowBlur = 12; }
        if (p.shape === 'circle') {
          const s = p.size2 ? U.lerp(p.size2, p.size, k) : p.size;
          ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(.4, s), 0, 7);
          ctx.fillStyle = p.color; ctx.fill();
        } else if (p.shape === 'square') {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else if (p.shape === 'star') {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          D.star(ctx, 0, 0, p.size, 5, .42);
          ctx.fillStyle = p.color; ctx.fill();
        } else if (p.shape === 'leaf') {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * .4, 0, 0, 7);
          ctx.fillStyle = p.color; ctx.fill();
        } else if (p.shape === 'chicken') {
          ctx.translate(p.x, p.y + Math.sin((p.life || 0) * 3 + p.x * .01) * 3);
          ctx.globalAlpha *= .75;
          if (SG.Art && SG.Art.drawChicken) SG.Art.drawChicken(ctx, 0, 0, Math.max(28, p.size * 2.8), 1.2, Math.max(.5, p.size / 16));
          else D.drumstick(ctx, 0, 0, Math.max(.5, p.size / 16), 1.2);
        } else if (p.shape === 'slash') {
          // V1.3：稻灌行者的月牙斩击特效
          ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
          ctx.strokeStyle = p.color; ctx.lineCap = 'round';
          ctx.shadowColor = p.color; ctx.shadowBlur = 10;
          ctx.lineWidth = Math.max(2, p.size * .16);
          ctx.beginPath(); ctx.arc(0, 0, p.size, -1.05, 1.05); ctx.stroke();
          ctx.globalAlpha *= .6; ctx.lineWidth = Math.max(1, p.size * .07);
          ctx.beginPath(); ctx.arc(-p.size * .22, 0, p.size * .85, -.8, .8); ctx.stroke();
        } else if (p.shape === 'line') {
          ctx.strokeStyle = p.color; ctx.lineWidth = p.size * .6;
          ctx.beginPath(); ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * .02, p.y - p.vy * .02); ctx.stroke();
        } else if (p.shape === 'grain') {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          D.grain(ctx, 0, 0, p.size * .8, p.size * 1.7, 0, p.color, null);
        }
        ctx.restore();
      }
      // 闪电
      for (const b of this.bolts) {
        const k = b.life / b.max;
        ctx.save();
        ctx.globalAlpha = k;
        ctx.shadowColor = '#9fe8ff'; ctx.shadowBlur = 26;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
        ctx.beginPath();
        b.pts.forEach((pt, i) => i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y));
        ctx.stroke();
        ctx.strokeStyle = '#9fe8ff'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.restore();
      }
      // 飘字
      for (const tx of this.texts) {
        const k = tx.life / tx.max;
        ctx.save();
        ctx.globalAlpha = Math.min(1, k * 1.6);
        const s = tx.size * (1 + (1 - k) * .12);
        D.text(ctx, tx.str, tx.x, tx.y, {
          size: s, align: 'center', color: tx.color,
          stroke: 'rgba(30,20,10,.85)', strokeW: Math.max(3, s * .22),
        });
        ctx.restore();
      }
    },

    renderScreen(ctx) {
      if (this.flashA > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(.8, this.flashA);
        ctx.fillStyle = this.flashColor;
        ctx.fillRect(0, 0, SG.W, SG.H);
        ctx.restore();
      }
    },

    /* ------------------------------ 雨 ------------------------------ */
    initRain(n) {
      this.rain = [];
      for (let i = 0; i < n; i++) {
        this.rain.push({
          x: U.rand(0, SG.W), y: U.rand(-SG.H, SG.H),
          v: U.rand(700, 1200), len: U.rand(14, 30), a: U.rand(.15, .5),
        });
      }
      this._rainInit = true;
    },
    updateRain(dt, intensity) {
      if (!this._rainInit) this.initRain(140);
      const n = Math.floor(140 * intensity);
      for (let i = 0; i < this.rain.length; i++) {
        const r = this.rain[i];
        r.y += r.v * dt;
        r.x += r.v * dt * .18;
        if (r.y > SG.H + 40) { r.y = -40; r.x = U.rand(-100, SG.W); }
      }
      this._rainIntensity = intensity;
      this._rainCount = n;
    },
    renderRain(ctx, intensity) {
      if (!this.rain.length || intensity <= 0) return;
      ctx.save();
      ctx.strokeStyle = 'rgba(190,220,255,.55)';
      ctx.lineWidth = 1.4;
      const n = Math.min(this.rain.length, Math.floor(this.rain.length * intensity));
      for (let i = 0; i < n; i++) {
        const r = this.rain[i];
        ctx.globalAlpha = r.a * intensity;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * .2, r.y + r.len);
        ctx.stroke();
      }
      ctx.restore();
      // 雨雾
      ctx.save();
      ctx.globalAlpha = .08 * intensity;
      ctx.fillStyle = '#9fc4e8';
      ctx.fillRect(0, 0, SG.W, SG.H);
      ctx.restore();
    },
  };

  SG.FX = FX;
})(window.SG);
