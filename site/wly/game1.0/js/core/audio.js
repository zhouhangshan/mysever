/* =========================================================================
 * 神农大战绿豆 · 音频引擎（纯 Web Audio 程序化合成，零外部素材）
 * - SG.Audio.sfx('pig') 播放音效
 * - SG.Audio.music('school') 切换 BGM
 * ========================================================================= */
(function (SG) {
  'use strict';

  const Audio = {
    ctx: null,
    master: null,
    musicGain: null,
    sfxGain: null,
    ready: false,
    muted: false,
    musicVol: 0.16,
    sfxVol: 0.55,
    _music: null,
    _seqTimer: null,
    _nextNote: 0,
    _step: 0,
    _pendingMusic: 'home',

    /* 初始化（必须由用户手势触发，否则浏览器会挂起 AudioContext） */
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicOn === false ? 0 : this.musicVol;
      this.musicGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxOn === false ? 0 : this.sfxVol;
      this.sfxGain.connect(this.master);

      // 一点整体混响感
      try {
        const delay = this.ctx.createDelay(0.25);
        delay.delayTime.value = 0.11;
        const fb = this.ctx.createGain(); fb.gain.value = 0.16;
        const wet = this.ctx.createGain(); wet.gain.value = 0.16;
        delay.connect(fb); fb.connect(delay);
        delay.connect(wet); wet.connect(this.master);
        this.echo = delay;
      } catch (e) { /* ignore */ }

      this.ready = true;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      if (this._pendingMusic) this.music(this._pendingMusic);
    },

    setMuted(m) {
      this.muted = m;
      if (this.master) this.master.gain.value = m ? 0 : 0.9;
    },

    /* 分别控制音乐 / 音效 */
    setSfxEnabled(on) {
      this.sfxOn = on;
      if (this.sfxGain) this.sfxGain.gain.value = on ? this.sfxVol : 0;
    },
    setMusicEnabled(on) {
      this.musicOn = on;
      if (this.musicGain) this.musicGain.gain.value = on ? this.musicVol : 0;
    },

    now() { return this.ctx ? this.ctx.currentTime : 0; },

    /* ----------------------------- 基础合成 ----------------------------- */
    tone(opt) {
      if (!this.ready || this.muted) return;
      const c = this.ctx, t0 = this.now() + (opt.delay || 0);
      const dur = opt.dur || 0.15;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = opt.type || 'square';
      osc.frequency.setValueAtTime(opt.f || 440, t0);
      if (opt.f2) osc.frequency.linearRampToValueAtTime(opt.f2, t0 + dur);
      if (opt.vibrato) {
        const lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = opt.vibrato[0];
        lg.gain.value = opt.vibrato[1];
        lfo.connect(lg); lg.connect(osc.frequency);
        lfo.start(t0); lfo.stop(t0 + dur + 0.02);
      }
      const vol = (opt.vol == null ? 0.3 : opt.vol);
      const atk = opt.atk == null ? 0.005 : opt.atk;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(opt.bus === 'music' ? this.musicGain : this.sfxGain);
      if (this.echo && opt.echo) { g.connect(this.echo); }
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    },

    noise(opt) {
      if (!this.ready || this.muted) return;
      const c = this.ctx, t0 = this.now() + (opt.delay || 0);
      const dur = opt.dur || 0.15;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(); src.buffer = buf;
      const filt = c.createBiquadFilter();
      filt.type = opt.filter || 'lowpass';
      filt.frequency.setValueAtTime(opt.f || 1200, t0);
      if (opt.f2) filt.frequency.exponentialRampToValueAtTime(Math.max(40, opt.f2), t0 + dur);
      filt.Q.value = opt.q || 1;
      const g = c.createGain();
      const vol = opt.vol == null ? 0.25 : opt.vol;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + (opt.atk || 0.008));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filt); filt.connect(g);
      g.connect(opt.bus === 'music' ? this.musicGain : this.sfxGain);
      src.start(t0); src.stop(t0 + dur + 0.02);
    },

    /* ----------------------------- 音效表 ----------------------------- */
    sfx(name, opt) {
      if (!this.ready || this.muted) return;
      opt = opt || {};
      switch (name) {
        case 'shoot':
          this.tone({ f: 760, f2: 520, dur: 0.07, type: 'square', vol: 0.09 });
          break;
        case 'shootHeavy':
          this.tone({ f: 180, f2: 70, dur: 0.18, type: 'sawtooth', vol: 0.22 });
          this.noise({ f: 900, f2: 200, dur: 0.16, vol: 0.18 });
          break;
        case 'lob':
          this.tone({ f: 300, f2: 560, dur: 0.12, type: 'triangle', vol: 0.12 });
          break;
        case 'hit':
          this.noise({ f: 1600, f2: 500, dur: 0.06, vol: 0.12, filter: 'bandpass', q: 2 });
          break;
        case 'splat':
          this.noise({ f: 700, f2: 180, dur: 0.12, vol: 0.18 });
          this.tone({ f: 220, f2: 90, dur: 0.1, type: 'sync' in window ? 'square' : 'square', vol: 0.08 });
          break;
        case 'plant':
          this.tone({ f: 330, f2: 520, dur: 0.12, type: 'triangle', vol: 0.2 });
          this.noise({ f: 2400, dur: 0.09, vol: 0.1, filter: 'highpass' });
          break;
        case 'plantDie':
          this.tone({ f: 380, f2: 90, dur: 0.28, type: 'sawtooth', vol: 0.16 });
          break;
        case 'sun':
          this.tone({ f: 1180, dur: 0.12, type: 'sine', vol: 0.18, echo: true });
          this.tone({ f: 1760, dur: 0.16, type: 'sine', vol: 0.12, delay: 0.05 });
          break;
        case 'coin':
          this.tone({ f: 1320, dur: 0.06, type: 'square', vol: 0.12 });
          this.tone({ f: 1760, dur: 0.09, type: 'square', vol: 0.1, delay: 0.05 });
          break;
        case 'bell':
          this.tone({ f: 880, dur: 0.5, type: 'sine', vol: 0.16, echo: true });
          this.tone({ f: 1320, dur: 0.45, type: 'sine', vol: 0.1, delay: 0.02 });
          this.tone({ f: 660, dur: 0.6, type: 'sine', vol: 0.08, delay: 0.06 });
          break;
        case 'boar': // 野猪冲刺：鼻息 + 低频隆隆
          this.noise({ f: 620, f2: 240, dur: 0.42, vol: 0.3, filter: 'bandpass', q: 1.4 });
          this.tone({ f: 90, f2: 55, dur: 0.4, type: 'sawtooth', vol: 0.18, vibrato: [22, 18] });
          break;
        case 'pig': // 神威绿豆的猪叫（核心音效）
          this.tone({ f: 520, f2: 980, dur: 0.18, type: 'sawtooth', vol: 0.28, vibrato: [26, 90] });
          this.tone({ f: 980, f2: 420, dur: 0.26, type: 'sawtooth', vol: 0.24, delay: 0.16, vibrato: [30, 110] });
          this.noise({ f: 1500, f2: 600, dur: 0.4, vol: 0.18, filter: 'bandpass', q: 2 });
          this.tone({ f: 700, f2: 300, dur: 0.3, type: 'square', vol: 0.08, delay: 0.1, vibrato: [40, 60] });
          break;
        case 'thunder': // 打雷
          this.noise({ f: 3200, f2: 900, dur: 0.18, vol: 0.3, filter: 'highpass' });
          this.noise({ f: 520, f2: 60, dur: 1.6, vol: 0.42, delay: 0.05, atk: 0.02 });
          this.tone({ f: 60, f2: 34, dur: 1.5, type: 'sine', vol: 0.3, delay: 0.08 });
          break;
        case 'lightning':
          this.noise({ f: 6000, f2: 1200, dur: 0.12, vol: 0.3, filter: 'highpass' });
          this.tone({ f: 140, f2: 40, dur: 0.3, type: 'sawtooth', vol: 0.2 });
          break;
        case 'boom':
          this.noise({ f: 900, f2: 80, dur: 0.5, vol: 0.35 });
          this.tone({ f: 110, f2: 38, dur: 0.5, type: 'sine', vol: 0.28 });
          break;
        case 'smash':
          this.noise({ f: 500, f2: 60, dur: 0.35, vol: 0.4 });
          this.tone({ f: 80, f2: 30, dur: 0.4, type: 'square', vol: 0.22 });
          break;
        case 'slap':
          this.noise({ f: 2200, f2: 800, dur: 0.09, vol: 0.28, filter: 'bandpass', q: 3 });
          break;
        case 'whistle':
          this.tone({ f: 2100, f2: 2600, dur: 0.14, type: 'sine', vol: 0.16 });
          this.tone({ f: 2600, f2: 1900, dur: 0.2, type: 'sine', vol: 0.13, delay: 0.16 });
          break;
        case 'horn':
          this.tone({ f: 196, dur: 0.5, type: 'sawtooth', vol: 0.16, atk: 0.06 });
          this.tone({ f: 294, dur: 0.6, type: 'sawtooth', vol: 0.12, delay: 0.12, atk: 0.06 });
          break;
        case 'tea':
          this.tone({ f: 500, f2: 900, dur: 0.1, type: 'sine', vol: 0.16 });
          this.noise({ f: 1800, f2: 600, dur: 0.18, vol: 0.1, filter: 'bandpass' });
          break;
        case 'magic':
          [523, 659, 784, 1046].forEach((f, i) =>
            this.tone({ f, dur: 0.22, type: 'triangle', vol: 0.16, delay: i * 0.07, echo: true }));
          break;
        case 'fusion':
          this.tone({ f: 220, f2: 1400, dur: 0.5, type: 'sawtooth', vol: 0.14, echo: true });
          this.tone({ f: 440, f2: 2100, dur: 0.5, type: 'sine', vol: 0.12, delay: 0.04 });
          this.noise({ f: 3000, f2: 800, dur: 0.4, vol: 0.1, filter: 'highpass', delay: 0.15 });
          break;
        case 'pop':
          this.tone({ f: 900, f2: 1500, dur: 0.05, type: 'sine', vol: 0.14 });
          break;
        case 'click':
          this.tone({ f: 680, f2: 520, dur: 0.05, type: 'square', vol: 0.09 });
          break;
        case 'error':
          this.tone({ f: 200, f2: 120, dur: 0.16, type: 'square', vol: 0.16 });
          break;
        case 'wave':
          this.sfx('horn');
          break;
        case 'bossRoar':
          this.tone({ f: 78, f2: 42, dur: 1.1, type: 'sawtooth', vol: 0.3, vibrato: [7, 22] });
          this.noise({ f: 400, f2: 90, dur: 1.2, vol: 0.3 });
          this.tone({ f: 160, f2: 60, dur: 0.9, type: 'square', vol: 0.1, delay: 0.1 });
          break;
        case 'win':
          [523, 659, 784, 1046, 1318].forEach((f, i) =>
            this.tone({ f, dur: 0.4, type: 'triangle', vol: 0.18, delay: i * 0.11, echo: true }));
          break;
        case 'lose':
          [392, 349, 294, 196].forEach((f, i) =>
            this.tone({ f, dur: 0.5, type: 'sawtooth', vol: 0.14, delay: i * 0.16 }));
          break;
        default:
          break;
      }
    },

    /* ----------------------------- BGM ----------------------------- */
    // 用简单的音序器循环播放 chiptune：melody + bass + hat
    TRACKS: {
      home: {
        bpm: 104, root: 60,
        melody: [0, 4, 7, 12, 11, 7, 4, 7, 5, 9, 12, 16, 14, 12, 9, 7],
        bass: [0, 0, 5, 5, 7, 7, 5, 5],
        scale: [0, 2, 4, 5, 7, 9, 11],
      },
      school: {
        bpm: 116, root: 62,
        melody: [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 7, 12, 9, 7, 4, 2],
        bass: [0, 0, 3, 3, 5, 5, 3, 3],
        scale: [0, 2, 4, 5, 7, 9, 11],
      },
      tense: {
        bpm: 132, root: 57,
        melody: [0, 3, 7, 10, 7, 3, 0, -2, 0, 3, 8, 10, 7, 3, 0, 3],
        bass: [0, 0, 0, 0, 3, 3, 3, 3],
        scale: [0, 3, 5, 7, 10],
      },
      boss: {
        bpm: 144, root: 50,
        melody: [0, 7, 6, 7, 10, 7, 3, 0, 0, 7, 6, 7, 12, 10, 7, 3],
        bass: [0, 0, -2, -2, 3, 3, 1, 1],
        scale: [0, 2, 3, 5, 7, 8, 10],
      },
      sad: {
        bpm: 76, root: 55,
        melody: [0, 3, 7, 10, 7, 3, 0, -2, 0, 4, 7, 9, 7, 4, 2, 0],
        bass: [0, 0, 3, 3, 5, 5, 3, 3],
        scale: [0, 2, 3, 5, 7, 8, 10],
      },
    },

    midi(n) { return 440 * Math.pow(2, (n - 69) / 12); },

    music(key) {
      this._pendingMusic = key;
      if (!this.ready) return;
      if (this._music === key) return;
      this._music = key;
      this._step = 0;
      this._nextNote = this.now() + 0.1;
      if (this._seqTimer) { clearInterval(this._seqTimer); this._seqTimer = null; }
      if (!key) return;
      this._seqTimer = setInterval(() => this._schedule(), 60);
    },

    stopMusic() {
      if (this._seqTimer) clearInterval(this._seqTimer);
      this._seqTimer = null;
      this._music = null;
      this._pendingMusic = null;
    },

    _schedule() {
      if (!this.ready || !this._music) return;
      const tr = this.TRACKS[this._music];
      if (!tr) return;
      const stepDur = 60 / tr.bpm / 2; // 八分音符
      while (this._nextNote < this.now() + 0.25) {
        const s = this._step;
        const t = this._nextNote;
        const mel = tr.melody[s % tr.melody.length];
        const bass = tr.bass[Math.floor(s / 2) % tr.bass.length];
        // 旋律
        if (s % 2 === 0 || Math.random() < 0.4) {
          this._noteAt(this.midi(tr.root + mel), t, stepDur * 0.9, 'triangle', 0.5);
        }
        // 低音
        if (s % 4 === 0) this._noteAt(this.midi(tr.root - 24 + bass), t, stepDur * 3.6, 'square', 0.28);
        // 沙锤
        if (s % 2 === 1) this._hatAt(t, 0.06);
        this._step++;
        this._nextNote += stepDur;
      }
    },

    _noteAt(f, t, dur, type, vol) {
      const c = this.ctx;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = type; osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.1 * vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(this.musicGain);
      osc.start(t); osc.stop(t + dur + 0.02);
    },

    _hatAt(t, vol) {
      const c = this.ctx;
      const len = Math.floor(c.sampleRate * 0.04);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource(); src.buffer = buf;
      const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
      const g = c.createGain(); g.gain.value = vol;
      src.connect(f); f.connect(g); g.connect(this.musicGain);
      src.start(t);
    },
  };

  SG.Audio = Audio;
})(window.SG);
