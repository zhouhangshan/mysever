/* =========================================================================
 * 神农大战绿豆 · 入口 / 场景管理 / 主循环
 * ========================================================================= */
(function (SG) {
  'use strict';

  const App = {
    canvas: null,
    ctx: null,
    scene: null,
    scenes: null,
    current: '',
    last: 0,
    ready: false,
    scale: 1,
    dpr: 1,

    async init() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.scenes = SG.Scenes;

      SG.Store.loadSettings();
      SG.Store.loadProgress();
      SG.Store.loadBoard();
      SG.Store.loadDex();
      SG.Store.loadAccounts();
      SG.Store.loadLineups();
      this.daily = null;
      // v1.1.1：通过 http(s) 访问时先尝试全服同步（record.txt + 账号数据）；file:// 离线则走本地存档
      const isSelfTest = /[?&]selftest=1/.test(location.search);
      let remoteOK = false;
      if (!isSelfTest) { try { remoteOK = await SG.Store.remoteInit(); } catch (e) { remoteOK = false; } }
      if (!remoteOK) {
        this.daily = SG.Store.claimDaily();
        if (SG.Store.tryLoadRecordFile) { try { SG.Store.tryLoadRecordFile(); } catch (e) { } }
      } else {
        // 全服轮询：他人提交后的新榜单 / 新账号名会在主页自动刷新
        setInterval(() => {
          SG.Store.remoteRefreshState().then(ok => {
            if (!ok) return;
            if (this.current === 'home' && SG.Scenes.home && SG.Scenes.home.build) { try { SG.Scenes.home.build(); } catch (e) { } }
          });
        }, 20000);
      }

      const s = SG.Store.settings;
      SG.Audio.setSfxEnabled(s.sfx);
      SG.Audio.setMusicEnabled(s.music);

      // 资源
      SG.Assets = {
        images: {},
        load(map) {
          return Promise.all(Object.entries(map).map(([k, src]) => new Promise(res => {
            const im = new Image();
            im.onload = () => { SG.Assets.images[k] = im; res(im); };
            im.onerror = () => res(null);
            im.src = src;
            setTimeout(() => res(im), 4000);
          })));
        },
      };
      await SG.Assets.load({
        boar: 'assets/img/boar.png',
        taige: 'assets/img/taige.jpg',
        shennong: 'assets/img/shennong.jpg',
        wuzhu: 'assets/img/wuzhu.jpg',
        huangche: 'assets/img/huangche.jpg',
        fenglan: 'assets/img/fenglan.jpg',
        huohua: 'assets/img/huohua.jpg',
        wangda: 'assets/img/wangda.jpg',
        jieheniao: 'assets/img/jieheniao.jpg',
        shengmiao: 'assets/img/shengmiao.jpg',
        protein_egg: 'assets/img/white_egg.png',
        violet_egg: 'assets/img/violet_egg.png',
        boar_king: 'assets/img/boar_king.png',
        chicken: 'assets/img/roast_chicken.png',
      });

      // 关卡
      const log = SG.DEBUG ? console.log : null;
      await SG.Levels.load(log);

      // 预生成程序化立绘
      this.preRender();

      this.resize();
      const refit = () => { this.resize(); setTimeout(() => this.resize(), 120); setTimeout(() => this.resize(), 520); };
      window.addEventListener('resize', refit);
      window.addEventListener('orientationchange', refit);
      if (window.visualViewport) window.visualViewport.addEventListener('resize', refit);
      setTimeout(refit, 450);
      this.bind();

      // 关闭 loading
      const ld = document.getElementById('loading');
      if (ld) { ld.classList.add('done'); setTimeout(() => ld.remove(), 600); }
      this.ready = true;

      // 自检模式
      if (/[?&]selftest=1/.test(location.search) && SG.SelfTest) {
        setTimeout(() => SG.SelfTest.run(), 100);
      }

      if (!/[?&]selftest=1/.test(location.search)) this.go('home');

      // 开发用：直接进入某个界面 / 关卡（用于截图与调试）
      const q = new URLSearchParams(location.search);
      if (q.get('screen')) this.go(q.get('screen'), { tab: q.get('tab'), pool: q.get('pool') });
      if (q.get('register')) { (async () => { try { const nm = q.get('register'); if (SG.Store.remote) { await SG.Store.remoteRegister(nm, '123456'); } else if (!SG.Store.isRegistered(nm)) SG.Store.register(nm, 'x'); else SG.Store.login(nm, 'x'); this.go('home'); } catch (e) { } })(); }
      if (q.get('challenge')) {
        const c = SG.getChallenge(q.get('challenge'));
        if (c) this.go('battle', { level: c, mode: 'challenge', skipStory: true, extra: { challengeBoss: c.bossId } });
      }
      if (q.get('ent')) {
        this.go('battle', {
          level: SG.Levels.list[0], mode: 'entertainment', skipStory: true,
          extra: { giftMode: q.get('ent') === 'prank' ? 'gift_prank' : 'gift_surprise', stage: 1 },
        });
      }
      if (q.get('level')) {
        const lv = SG.Levels.get(q.get('level'));
        if (lv) {
          if (q.get('lineup') === '1') this.go('lineup', { level: lv, mode: 'story', skipStory: q.get('story') !== '1' });
          else this.go('battle', { level: lv, mode: 'story', skipStory: q.get('story') !== '1' });
        }
      }
      if (q.get('demo') === '1' && SG.Demo && this.scene && this.scene.battle) SG.Demo.fill(this.scene);
      this.last = performance.now();
      requestAnimationFrame(ts => this.loop(ts));
    },

    preRender() {
      // 预渲染程序化头像，减少对话时的卡顿
      ['fenglan', 'huohua', 'wangda', 'jieheniao', 'shengmiao'].forEach(id => {
        try { SG.Art.portraitDataURL(id, 256); } catch (e) { }
      });
    },

    resize() {
      const vv = window.visualViewport;
      const vw = Math.max(1, (vv && vv.width) || window.innerWidth || 1);
      const vh = Math.max(1, (vv && vv.height) || window.innerHeight || 1);
      const s = Math.max(.1, Math.min(vw / SG.W, vh / SG.H));
      this.scale = s;
      const stage = document.getElementById('stage');
      if (stage) stage.style.transform = `translate(-50%,-50%) scale(${s})`;
      // 关键修复（v1.1.1）：canvas 的 CSS 尺寸必须保持 1280×720（由 #stage 统一缩放 s）。
      // 之前这里把 CSS 宽高也乘了 s → 被 #stage 再缩一次（s²），手机横屏就缩成四分之一小画面。
      let dpr = Math.min(2, window.devicePixelRatio || 1);
      let cw = Math.round(SG.W * s * dpr), ch = Math.round(SG.H * s * dpr);
      const maxPixels = 2600000; // 限制 backing store 像素数，避免高分辨率手机过热掉帧
      if (cw * ch > maxPixels) { const k = Math.sqrt(maxPixels / (cw * ch)); dpr *= k; cw = Math.round(SG.W * s * dpr); ch = Math.round(SG.H * s * dpr); }
      if (this.canvas.width !== cw || this.canvas.height !== ch) {
        this.canvas.width = cw; this.canvas.height = ch;
      }
      this.canvas.style.width = SG.W + 'px';
      this.canvas.style.height = SG.H + 'px';
      this.ctx.setTransform(cw / SG.W, 0, 0, ch / SG.H, 0, 0);
      this.ctx.imageSmoothingEnabled = true;
    },

    bind() {
      const c = this.canvas;
      const fwd = (fn) => (e) => {
        if (!this.scene || !this.scene[fn]) return;
        SG.Audio.init();
        this.scene[fn](e);
      };
      c.addEventListener('pointerdown', (e) => { e.preventDefault(); fwd('onPointerDown')(e); });
      c.addEventListener('pointermove', (e) => { fwd('onPointerMove')(e); });
      c.addEventListener('pointerup', (e) => { fwd('onPointerUp')(e); });
      c.addEventListener('pointercancel', (e) => { fwd('onPointerUp')(e); });
      c.addEventListener('pointerleave', (e) => { fwd('onPointerUp')(e); });
      c.addEventListener('contextmenu', e => e.preventDefault());
      c.style.touchAction = 'none';

      // 首次交互解锁音频
      const unlock = () => { SG.Audio.init(); window.removeEventListener('pointerdown', unlock); };
      window.addEventListener('pointerdown', unlock);

      // ESC 返回
      window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (SG.UI._modalStack.length) { SG.UI._modalStack[SG.UI._modalStack.length - 1].close(); return; }
        if (this.current !== 'home' && this.current !== 'battle') { SG.App.go('home'); }
      });

      // 全局错误显示
      window.addEventListener('error', (e) => this.showError(e.message, e.filename, e.lineno));
      window.addEventListener('unhandledrejection', (e) => this.showError(String(e.reason && e.reason.message || e.reason), '', ''));
    },

    showError(msg, file, line) {
      let box = document.getElementById('errlog');
      if (!box) {
        box = SG.el('div', '', '');
        box.id = 'errlog';
        document.body.appendChild(box);
      }
      box.innerHTML += `<div>⚠ ${msg} ${file ? '<small>' + String(file).split('/').pop() + ':' + line + '</small>' : ''}</div>`;
      box.style.display = 'block';
      console.error(msg, file, line);
    },

    showScreen(name) {
      ['home', 'levels', 'bestiary', 'endless', 'duel', 'modes', 'challenge', 'entertainment', 'voice', 'lineup'].forEach(n => {
        const d = document.getElementById('scene-' + n);
        if (d) d.classList.toggle('active', n === name);
      });
      this.screen = name;
    },

    go(name, opts) {
      if (this.scene && this.scene.exit) {
        try { this.scene.exit(); } catch (e) { console.error(e); }
      }
      SG.UI.closeAll();
      SG.Dialogue.hide();
      if (!this.scenes[name]) { console.warn('未知场景', name); return; }
      this.current = name;
      this.scene = this.scenes[name];
      // 过渡
      const fade = document.getElementById('fade');
      if (fade) {
        fade.classList.add('on');
        setTimeout(() => fade.classList.remove('on'), 260);
      }
      this.scene.enter(opts || {});
    },

    loop(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - this.last) / 1000));
      this.last = ts;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, SG.W, SG.H);
      if (this.scene) {
        try {
          this.scene.update(dt);
          if (this.scene.render) this.scene.render(ctx);
        } catch (e) {
          this.showError(e.message, e.stack ? e.stack.split('\n')[1] : '', 0);
          console.error(e);
        }
      }
      if (/[?&]probe=1/.test(location.search) && this.scene && this.scene.battle) {
        const b = this.scene.battle;
        document.title = 't=' + b.t.toFixed(1) + ' st=' + b.state + ' p=' + b.paused + ' dlg=' + (SG.Dialogue.active ? 1 : 0);
      }
      requestAnimationFrame(t => this.loop(t));
    },
  };

  SG.App = App;
  window.addEventListener('DOMContentLoaded', () => {
    App.init().catch(e => {
      console.error(e);
      App.showError('初始化失败：' + e.message, '', '');
    });
  });
})(window.SG);
