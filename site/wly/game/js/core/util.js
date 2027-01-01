/* =========================================================================
 * 神农大战绿豆 · 核心工具
 * 全局命名空间 SG，所有模块挂在 SG 下（file:// 不支持 ES Module，故用经典脚本）
 * ========================================================================= */
window.SG = window.SG || {};

(function (SG) {
  'use strict';

  SG.W = 1280;
  SG.H = 720;

  /* ------------------------------ 数学 ------------------------------ */
  const U = {
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    lerp(a, b, t) { return a + (b - a) * t; },
    rand(a, b) { return a + Math.random() * (b - a); },
    randInt(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); },
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    chance(p) { return Math.random() < p; },
    dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); },
    // 缓动
    easeOut(t) { return 1 - Math.pow(1 - t, 3); },
    easeIn(t) { return t * t * t; },
    easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    easeBack(t) { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    // 正弦呼吸
    breathe(t, speed = 2, amp = 1) { return Math.sin(t * speed) * amp; },
    // 数字补零
    pad(n, len = 2) { return String(n).padStart(len, '0'); },
    // 秒 -> mm:ss
    timeStr(s) {
      s = Math.max(0, Math.floor(s));
      return U.pad(Math.floor(s / 60)) + ':' + U.pad(s % 60);
    },
    // 洗牌
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    // 数组随机取 n 个
    sample(arr, n) { return U.shuffle(arr).slice(0, n); },
    // 颜色
    rgba(hex, a) {
      const h = hex.replace('#', '');
      const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    },
    mix(c1, c2, t) {
      const p = (h) => { h = h.replace('#', ''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
      const a = p(c1), b = p(c2);
      return `rgb(${Math.round(U.lerp(a[0], b[0], t))},${Math.round(U.lerp(a[1], b[1], t))},${Math.round(U.lerp(a[2], b[2], t))})`;
    },
  };
  SG.U = U;

  /* ------------------------------ 绘图辅助 ------------------------------ */
  SG.D = {
    // 圆角矩形路径
    rr(ctx, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    },
    // 卡通描边填充
    ink(ctx, fill, lw = 3, stroke = '#2c2118') {
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (lw > 0) {
        ctx.lineWidth = lw;
        ctx.strokeStyle = stroke;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    },
    // 椭圆
    ell(ctx, x, y, rx, ry, rot = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
    },
    // 圆
    circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); },

    // 带描边的文字
    text(ctx, str, x, y, opt = {}) {
      const size = opt.size || 18;
      const font = opt.font || '"Microsoft YaHei","PingFang SC",system-ui,sans-serif';
      const weight = opt.weight || '700';
      ctx.font = `${weight} ${size}px ${font}`;
      ctx.textAlign = opt.align || 'left';
      ctx.textBaseline = opt.baseline || 'middle';
      if (opt.shadow) {
        ctx.shadowColor = 'rgba(0,0,0,.35)';
        ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
      }
      if (opt.stroke) {
        ctx.lineWidth = opt.strokeW || 5;
        ctx.strokeStyle = opt.stroke;
        ctx.lineJoin = 'round';
        ctx.strokeText(str, x, y);
      }
      ctx.fillStyle = opt.color || '#fff';
      ctx.fillText(str, x, y);
      if (opt.shadow) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }
    },

    // 米粒
    grain(ctx, x, y, w, h, rot, color = '#f6d78b', stroke = '#8a6320') {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.quadraticCurveTo(w, -h * .35, 0, h);
      ctx.quadraticCurveTo(-w, -h * .35, 0, -h);
      ctx.fillStyle = color; ctx.fill();
      if (stroke) { ctx.lineWidth = 1.6; ctx.strokeStyle = stroke; ctx.stroke(); }
      ctx.restore();
    },

    // 星形
    star(ctx, x, y, r, n = 5, inner = .45) {
      ctx.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const rad = i % 2 ? r * inner : r;
        const a = (Math.PI / n) * i - Math.PI / 2;
        const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
    },

    // 卡通眼睛
    eyes(ctx, x, y, gap, r, look = 0, blink = 0) {
      const hr = Math.max(0.1, r * (1 - blink * .9));
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(x + s * gap, y);
        ctx.beginPath(); ctx.ellipse(0, 0, r, hr, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#2c2118'; ctx.stroke();
        if (hr > r * .5) {
          ctx.beginPath(); ctx.arc(look * r * .35, r * .08, r * .52, 0, Math.PI * 2);
          ctx.fillStyle = '#2c2118'; ctx.fill();
          ctx.beginPath(); ctx.arc(look * r * .35 - r * .16, -r * .16, r * .16, 0, Math.PI * 2);
          ctx.fillStyle = '#fff'; ctx.fill();
        }
        ctx.restore();
      }
    },

    // 绘制图片（自适应框，保持比例）
    imgFit(ctx, img, x, y, w, h) {
      if (!img || !img.width) return;
      const s = Math.min(w / img.width, h / img.height);
      const dw = img.width * s, dh = img.height * s;
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    },
    imgContain(ctx, img, x, y, w, h) { SG.D.imgFit(ctx, img, x, y, w, h); },

    // 图标：烤鸡腿
    drumstick(ctx, x, y, s, t = 0) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-.42 + Math.sin(t * 2) * .05); ctx.scale(s, s);
      // 骨头（先画，压在肉下面）
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(22, 4);
      ctx.lineWidth = 11; ctx.strokeStyle = '#2c2118'; ctx.stroke();
      ctx.lineWidth = 7.5; ctx.strokeStyle = '#fdf3dd'; ctx.stroke();
      ctx.beginPath(); ctx.arc(24, 6, 4.6, 0, 7); ctx.fillStyle = '#fdf3dd'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#2c2118'; ctx.stroke();
      // 肉
      const g = ctx.createRadialGradient(-9, -6, 3, -4, 0, 20);
      g.addColorStop(0, '#f7bd63'); g.addColorStop(.55, '#e08a2e'); g.addColorStop(1, '#a8541a');
      ctx.beginPath();
      ctx.ellipse(-4, -2, 18, 14.5, .38, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 2.8; ctx.strokeStyle = '#2c2118'; ctx.stroke();
      // 脆皮纹
      ctx.beginPath();
      ctx.moveTo(-14, -6); ctx.quadraticCurveTo(-4, -13, 8, -8);
      ctx.strokeStyle = 'rgba(120,50,10,.4)'; ctx.lineWidth = 2; ctx.stroke();
      // 高光
      ctx.beginPath(); ctx.ellipse(-11, -8, 6, 3.6, .55, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
      ctx.restore();
    },

    // 冰红茶瓶
    teaBottle(ctx, x, y, s = 1, t = 0, glow = 0) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      if (glow) {
        ctx.shadowColor = 'rgba(255,210,120,' + (0.55 + 0.25 * Math.sin(t * 4)) + ')';
        ctx.shadowBlur = 16 * glow;
      }
      // 瓶身
      const g = ctx.createLinearGradient(-12, -18, 12, 18);
      g.addColorStop(0, '#ffd88a'); g.addColorStop(.5, '#e79a3c'); g.addColorStop(1, '#b5651d');
      SG.D.rr(ctx, -11, -12, 22, 30, 6);
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#2c2118'; ctx.stroke();
      // 标签
      SG.D.rr(ctx, -11, -2, 22, 13, 2);
      ctx.fillStyle = '#fff7e6'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#7a4a18'; ctx.stroke();
      ctx.fillStyle = '#b5651d';
      ctx.font = '700 7px "Microsoft YaHei",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('冰红茶', 0, 4.5);
      // 瓶盖
      SG.D.rr(ctx, -7, -18, 14, 7, 2);
      ctx.fillStyle = '#c0392b'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = '#2c2118'; ctx.stroke();
      // 液面高光
      ctx.beginPath(); ctx.ellipse(-4, -8, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
      ctx.restore();
    },

    // 绿豆小人基础体（给立绘画用）
    mungBody(ctx, s, color = '#7bbf4a') {
      ctx.save(); ctx.scale(s, s);
      const g = ctx.createRadialGradient(-10, -12, 4, 0, 0, 34);
      g.addColorStop(0, '#b8e07d'); g.addColorStop(.55, color); g.addColorStop(1, '#4f8f2c');
      SG.D.ell(ctx, 0, 0, 26, 30);
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#2c2118'; ctx.stroke();
      ctx.restore();
    },
  };

  /* ------------------------------ DOM 辅助 ------------------------------ */
  SG.$ = (sel, root) => (root || document).querySelector(sel);
  SG.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  SG.el = function (tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  /* ------------------------------ 战场网格 ------------------------------ */
  SG.GRID = {
    cols: 10, rows: 5,
    x: 210, y: 112, cw: 95, ch: 104,
    get w() { return this.cols * this.cw; },
    get h() { return this.rows * this.ch; },
    get right() { return this.x + this.w; },
    get bottom() { return this.y + this.h; },
    cx(col) { return this.x + col * this.cw + this.cw / 2; },
    cy(row) { return this.y + row * this.ch + this.ch / 2; },
    cellAt(px, py) {
      const col = Math.floor((px - this.x) / this.cw);
      const row = Math.floor((py - this.y) / this.ch);
      if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return null;
      return { col, row };
    },
    colAt(px) { return Math.floor((px - this.x) / this.cw); },
  };

  /* ------------------------------ 调色板 ------------------------------ */
  SG.PAL = {
    ink: '#2c2118',
    paper: '#f7efdc',
    paper2: '#efe2c4',
    gold: '#d9a227',
    goldLite: '#ffd873',
    green: '#5fa832',
    greenDark: '#2f6b1f',
    mung: '#7bbf4a',
    mungDark: '#4f8f2c',
    red: '#c0392b',
    blue: '#3a7bd5',
    cream: '#fff7e6',
    sky: '#9fd8f0',
  };

  /* ------------------------------ 品质体系 ------------------------------ */
  // 水稻：白 / 绿 / 蓝 / 紫 / 金 / 彩；绿豆：普通 / 精英 / 小 Boss / 大 Boss
  SG.QUALITY = {
    white:  { key: 'white',  name: '白色',  color: '#f2f2f2', glow: 'rgba(255,255,255,.55)', rank: 0 },
    green:  { key: 'green',  name: '绿色',  color: '#7ad04a', glow: 'rgba(122,208,74,.55)',  rank: 1 },
    blue:   { key: 'blue',   name: '蓝色',  color: '#5bb8ff', glow: 'rgba(91,184,255,.55)',  rank: 2 },
    purple: { key: 'purple', name: '紫色',  color: '#b680ff', glow: 'rgba(182,128,255,.55)', rank: 3 },
    gold:   { key: 'gold',   name: '金色',  color: '#ffd24a', glow: 'rgba(255,210,74,.65)',  rank: 4 },
    rainbow:{ key: 'rainbow',name: '彩色',  color: '#ff8ad8', glow: 'rgba(255,255,255,.8)',  rank: 5 },
    // 僵尸分类
    normal: { key: 'normal', name: '普通',  color: '#d7e6c9', glow: 'rgba(200,230,170,.4)', rank: 0 },
    elite:  { key: 'elite',  name: '精英',  color: '#ffb03a', glow: 'rgba(255,176,58,.65)',  rank: 1 },
    miniBoss:{ key: 'miniBoss', name: '小 Boss', color: '#ff7a5c', glow: 'rgba(255,122,92,.7)', rank: 2 },
    bigBoss:{ key: 'bigBoss', name: '大 Boss', color: '#e8453c', glow: 'rgba(232,69,60,.8)',  rank: 3 },
    special:{ key: 'special', name: '彩蛋',  color: '#ff9ecb', glow: 'rgba(255,158,203,.6)', rank: 0 },
  };
  SG.qualityOf = (q) => SG.QUALITY[q] || SG.QUALITY.white;
  SG.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  // 控制效果四档：普通 100% / 精英 50% / 小 Boss 25% / 大 Boss 0%
  SG.U.esc = SG.esc;
  SG.controlFactor = function (z) {
    if (!z) return 1;
    const c = z.zclass || z.cls || (z.def && z.def.zclass) || 'normal';
    const resist = z.ctrlResist == null ? 1 : z.ctrlResist;
    if (c === 'bigBoss') {
      // 王大可被控制（高三受控 -10%），其余大 Boss 仍免疫
      if (z.def && z.def.special === 'boss_wangda') return resist;
      return 0;
    }
    if (c === 'miniBoss') return 0.25 * resist;
    if (c === 'elite') return 0.5 * resist;
    return 1 * resist;
  };

  /* ------------------------------ 事件总线 ------------------------------ */
  SG.Bus = {
    _m: {},
    on(k, fn) { (this._m[k] = this._m[k] || []).push(fn); return () => this.off(k, fn); },
    off(k, fn) { const a = this._m[k]; if (a) { const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); } },
    emit(k, data) { (this._m[k] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); },
  };

  /* ------------------------------ 设备/性能分级 ------------------------------ */
  SG.device = (function () {
    const dpr = window.devicePixelRatio || 1;
    const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    const tier = (mobile && small) ? 1 : (dpr > 2 && mobile ? 2 : 3);
    return { dpr, mobile, small, tier, maxParticles: tier === 1 ? 160 : tier === 2 ? 260 : 420 };
  })();

  /* ------------------------------ 调试日志 ------------------------------ */
  SG.log = function () {
    if (SG.DEBUG) console.log.apply(console, arguments);
  };
  SG.DEBUG = /[?&]debug=1/.test(location.search) || /[?&]selftest=1/.test(location.search);
})(window.SG);
