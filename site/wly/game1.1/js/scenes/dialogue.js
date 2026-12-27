/* =========================================================================
 * 神农大战绿豆 · 剧情对话系统（visual novel 风格）
 * 用法：SG.Dialogue.play(sectionItems, { bg, title, onEnd, onBattle })
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U;

  const Dialogue = {
    active: false,
    items: [],
    idx: -1,
    line: null,
    typed: 0,
    typing: false,
    auto: false,
    autoT: 0,
    waitT: 0,
    bg: null,
    opts: {},
    portraitCache: {},
    _resumeTimer: null,

    /* ------------------------------ DOM ------------------------------ */
    init() {
      if (this.root) return;
      const root = SG.el('div', 'dlg-root');
      root.id = 'dialogue';
      root.innerHTML = `
        <div class="dlg-inner">
          <div class="dlg-portrait-wrap" id="dlgPortraitWrap">
            <div class="dlg-portrait-ring"></div>
            <img class="dlg-portrait" id="dlgPortrait" alt="">
            <canvas class="dlg-portrait-cv" id="dlgPortraitCv" width="256" height="256"></canvas>
          </div>
          <div class="dlg-box">
            <div class="dlg-nameplate" id="dlgName"><span id="dlgNameText"></span><em id="dlgAction"></em></div>
            <div class="dlg-text" id="dlgText"></div>
            <div class="dlg-caret" id="dlgCaret">▼</div>
            <div class="dlg-tools">
              <button class="dlg-btn ghost" id="dlgAuto">自动</button>
              <button class="dlg-btn ghost" id="dlgSkip">跳过剧情</button>
              <button class="dlg-btn primary" id="dlgNext">继续 <span>▸</span></button>
            </div>
          </div>
        </div>
        <div class="dlg-flash" id="dlgFlash"></div>
      `;
      (document.getElementById('stage') || document.getElementById('app')).appendChild(root);

      this.root = root;
      this.elText = root.querySelector('#dlgText');
      this.elName = root.querySelector('#dlgName');
      this.elNameText = root.querySelector('#dlgNameText');
      this.elAction = root.querySelector('#dlgAction');
      this.elPortrait = root.querySelector('#dlgPortrait');
      this.elPortraitCv = root.querySelector('#dlgPortraitCv');
      this.elWrap = root.querySelector('#dlgPortraitWrap');
      this.elCaret = root.querySelector('#dlgCaret');
      this.elFlash = root.querySelector('#dlgFlash');

      root.querySelector('#dlgNext').addEventListener('click', () => { SG.Audio.init(); this.next(); });
      root.querySelector('#dlgSkip').addEventListener('click', () => { SG.Audio.sfx('click'); this.skip(); });
      root.querySelector('#dlgAuto').addEventListener('click', (e) => {
        this.auto = !this.auto;
        e.currentTarget.classList.toggle('on', this.auto);
        SG.Audio.sfx('click');
      });
      // 点击对话框空白区域继续
      root.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        if (e.target.closest('.dlg-box')) this.next();
      });
      // 键盘
      this._key = (e) => {
        if (!this.active) return;
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.next(); }
        else if (e.key === 'Escape') { this.skip(); }
      };
      window.addEventListener('keydown', this._key);
    },

    /* ------------------------------ 播放 ------------------------------ */
    play(items, opts) {
      this.init();
      opts = opts || {};
      this.items = (items || []).slice();
      this.opts = opts;
      this.idx = -1;
      this.auto = !!opts.auto;
      this.active = true;
      this.waitT = 0;
      if (opts.bg) this.bg = opts.bg;
      this.root.classList.add('show');
      this.root.querySelector('#dlgAuto').classList.toggle('on', this.auto);
      SG.Audio.sfx('click');
      this.next();
    },

    next() {
      if (!this.active) return;
      if (this.typing) {
        // 立即显示完整
        this.typed = this.line.text.length;
        this.renderText();
        this.typing = false;
        this.elCaret.style.opacity = 1;
        return;
      }
      this.step();
    },

    step() {
      if (!this.active) return;
      this.idx++;
      while (this.idx < this.items.length) {
        const it = this.items[this.idx];
        if (it.type === 'beat') {
          // 停顿一拍
          this.idx++;
          continue;
        }
        if (it.type === 'dir') {
          if (it.name === 'battle') { this.finish('battle'); return; }
          if (it.name === 'end') { this.finish('end'); return; }
          this.execDir(it);
          this.idx++;
          continue;
        }
        // 台词
        this.showLine(it);
        return;
      }
      this.finish('end');
    },

    execDir(it) {
      const a = it.arg;
      switch (it.name) {
        case 'bg':
          if (a) { this.bg = a; }
          break;
        case 'bgm':
          if (a) SG.Audio.music(a);
          break;
        case 'sfx':
          if (a) SG.Audio.sfx(a);
          break;
        case 'shake':
          this.shake();
          break;
        case 'flash':
          this.flash();
          break;
        case 'rain':
          this.rain = (a === 'on');
          if (this.opts.onRain) this.opts.onRain(this.rain);
          break;
        case 'wait':
          this.waitT = Math.max(this.waitT, parseFloat(a) || .5);
          break;
        case 'code':
          this.showCodeHint();
          break;
        default: break;
      }
    },

    showLine(it) {
      this.line = it;
      const ch = SG.charOf(it.speaker);
      // 旁白 / 系统 / 未填写 都按旁白处理（系统会被别名到 narrator）
      const isNarr = !ch || ch === SG.CHARS.narrator || it.speaker === '旁白' || !it.speaker;
      const name = ch ? ch.name : (it.speaker || '旁白');
      // 未登记的角色（如“安检员”）照常显示名字，只是没有立绘
      const plain = !ch && !isNarr;

      // 名字
      this.elNameText.textContent = isNarr ? '' : name;
      this.elAction.textContent = it.action ? '（' + it.action + '）' : '';
      this.elName.style.background = isNarr ? 'transparent' : ((ch && ch.color) || '#6b5a45');
      this.elName.style.visibility = isNarr ? 'hidden' : 'visible';

      // 立绘
      if (isNarr || plain) {
        this.elWrap.classList.add('narr');
      } else {
        this.elWrap.classList.remove('narr');
        this.elWrap.classList.toggle('side-right', ch.side === 'right');
        this.setPortrait(ch);
      }
      // 旁白样式
      this.root.classList.toggle('narration', isNarr);

      // 打字机
      this.typed = 0;
      this.typing = true;
      this.elCaret.style.opacity = 0;
      this.elText.innerHTML = '';
      this.typeSpeed = 42; // 字/秒
      this.renderText();
      // 配音：若 A/manifest.js（或本地导入清单）中登记了这条台词，则自动播放
      try { if (SG.Voice) SG.Voice.playFor(this.opts.levelId, this.opts.section, this.idx); } catch (e) { }
    },

    setPortrait(ch) {
      const key = this.elNameText.textContent;
      if (ch.img) {
        this.elPortrait.style.display = 'block';
        this.elPortraitCv.style.display = 'none';
        if (this.elPortrait.getAttribute('src') !== ch.img) this.elPortrait.setAttribute('src', ch.img);
        return;
      }
      this.elPortrait.style.display = 'none';
      this.elPortraitCv.style.display = 'block';
      if (!this.portraitCache[ch.name]) {
        const cv = document.createElement('canvas');
        cv.width = 256; cv.height = 256;
        SG.Art.drawPortrait(cv.getContext('2d'), SG.CHAR_ALIAS[ch.name] ? ch.name : this._idOf(ch), 256, 0);
        this.portraitCache[ch.name] = cv.toDataURL('image/png');
      }
      const ctx = this.elPortraitCv.getContext('2d');
      const im = new Image();
      im.onload = () => { ctx.clearRect(0, 0, 256, 256); ctx.drawImage(im, 0, 0); };
      im.src = this.portraitCache[ch.name];
    },

    _idOf(ch) {
      return ch.name;
    },

    renderText() {
      const text = this.line ? this.line.text : '';
      const n = Math.floor(this.typed);
      this.elText.textContent = text.slice(0, n);
      // 打字声
      if (this.typing && Math.random() < .5) SG.Audio.sfx('click');
    },

    update(dt) {
      if (!this.active) return;
      if (this.waitT > 0) { this.waitT -= dt; if (this.waitT > 0) return; }
      if (this.typing) {
        this.typed += this.typeSpeed * dt;
        if (this.typed >= this.line.text.length) {
          this.typed = this.line.text.length;
          this.typing = false;
          this.elCaret.style.opacity = 1;
          this.autoT = 0;
        }
        this.renderText();
      } else if (this.auto) {
        this.autoT += dt;
        const wait = Math.max(1.1, this.line.text.length * .07);
        if (this.autoT > wait) { this.autoT = 0; this.next(); }
      }
      // 立绘呼吸
      if (this.elWrap) {
        const k = Math.sin(performance.now() / 900) * 2;
        this.elWrap.style.transform = `translateY(${k}px)`;
      }
    },

    shake() {
      this.root.classList.add('shake');
      setTimeout(() => this.root && this.root.classList.remove('shake'), 420);
    },

    flash() {
      if (!this.elFlash) return;
      this.elFlash.classList.remove('on');
      void this.elFlash.offsetWidth;
      this.elFlash.classList.add('on');
      SG.Audio.sfx('thunder');
    },

    showCodeHint() {},

    skip() {
      if (!this.active) return;
      SG.Audio.sfx('click');
      this.finish('skip');
    },

    finish(reason) {
      if (!this.active) return;
      this.active = false;
      this.line = null;
      this.typing = false;
      this.root.classList.remove('show');
      try { if (SG.Voice) SG.Voice.stop(); } catch (e) { }
      const cb = this.opts.onEnd;
      const battle = this.opts.onBattle;
      this.opts = {};
      if (reason === 'battle' && battle) battle();
      if (cb) cb(reason);
    },

    hide() {
      this.active = false;
      try { if (SG.Voice) SG.Voice.stop(); } catch (e) { }
      if (this.root) this.root.classList.remove('show');
    },
  };

  SG.Dialogue = Dialogue;
})(window.SG);
