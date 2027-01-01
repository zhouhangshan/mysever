/* =========================================================================
 * 神农大战绿豆 · 剧情收录 & 配音系统
 * - 全部文本来自关卡剧本（opera.dj），按关卡 / 角色分类
 * - 配音文件放在 A/ 文件夹，A/manifest.js 中登记映射（键：关卡id|段落名|条目序号）
 * - 也可在游戏内解锁“配音管理”（密码：shennong）后导入 JSON 清单
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U;

  const Voice = {
    globalMap: {},
    localMap: {},
    unlocked: false,
    audio: null,
    playingKey: null,
    _lines: null,

    init() {
      // A/manifest.js 以 window.SG_VOICE 暴露（voice.php 录完会自动重写此文件）
      // 发布包可能不包含线上的 A/manifest.js（避免覆盖已有配音登记）：缺失时安全回退为空清单
    if (!window.SG_VOICE) window.SG_VOICE = {};
    this.globalMap = this.normalize(window.SG_VOICE || {});
      try { this.localMap = this.normalize(SG.Store.loadVoice() || {}); } catch (e) { this.localMap = {}; }
      this.refreshRemote();
    },

    /** 网页模式：读取 voice.php 写入的 A/voice_manifest.json（新录音不用改 JS 也能生效） */
    async refreshRemote() {
      try {
        if (typeof location === 'undefined' || !/^https?:$/.test(location.protocol)) return false;
        const res = await fetch('A/voice_manifest.json?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) return false;
        const j = await res.json();
        if (j && typeof j === 'object') { this.globalMap = Object.assign({}, this.globalMap, this.normalize(j)); this._lines = null; return true; }
      } catch (e) { }
      return false;
    },

    normalize(raw) {
      const out = {};
      if (!raw || typeof raw !== 'object') return out;
      const keys = Object.keys(raw);
      for (const k of keys) {
        const v = raw[k];
        if (typeof v === 'string') {
          // 既支持 "L01|开场|0"，也支持 "L01/开场/0"
          out[k.replace(/\//g, '|')] = v;
        } else if (v && typeof v === 'object') {
          Object.keys(v).forEach(section => {
            const sv = v[section];
            if (typeof sv === 'string') { out[k + '|' + section] = sv; return; }
            if (sv && typeof sv === 'object') {
              Object.keys(sv).forEach(idx => {
                if (typeof sv[idx] === 'string') out[k + '|' + section + '|' + idx] = sv[idx];
              });
            }
          });
        }
      }
      return out;
    },

    key(levelId, section, idx) { return levelId + '|' + section + '|' + idx; },
    src(levelId, section, idx) {
      if (!levelId) return null;
      const k = this.key(levelId, section, idx);
      return this.localMap[k] || this.globalMap[k] || null;
    },
    count() { return Object.keys(Object.assign({}, this.globalMap, this.localMap)).length; },

    playSrc(src, key) {
      this.stop();
      try {
        const a = new Audio(src);
        a.volume = 0.95;
        this.audio = a;
        this.playingKey = key || src;
        const p = a.play();
        if (p && p.catch) p.catch(() => { /* 自动播放被拦截或文件不存在 */ });
        a.onended = () => { if (this.audio === a) { this.audio = null; this.playingKey = null; } };
        a.onerror = () => { if (this.audio === a) { this.audio = null; this.playingKey = null; } };
        return true;
      } catch (e) { return false; }
    },

    /** 对话播放时调用：若该行配置了配音则自动播放 */
    playFor(levelId, section, idx) {
      if (!levelId || !SG.Store.settings || SG.Store.settings.voice === false) return;
      const src = this.src(levelId, section, idx);
      if (src) this.playSrc(src, this.key(levelId, section, idx));
    },
    stop() {
      if (this.audio) { try { this.audio.pause(); } catch (e) { } this.audio = null; }
      this.playingKey = null;
    },
    unlock(password) {
      if (String(password || '').trim() === 'shennong') { this.unlocked = true; return true; }
      return false;
    },

    /** 全部台词：按关卡顺序 + 段落顺序 */
    allLines() {
      if (this._lines) return this._lines;
      const out = [];
      const levels = (SG.Levels && SG.Levels.list) || [];
      const order = ['intro', 'win', 'lose'];
      levels.forEach(lv => {
        if (!lv || !lv._script) return;
        const parsed = lv._parsed || (lv._parsed = SG.Opera.parse(lv._script));
        const names = Object.keys(parsed.sections);
        // 按 config 中 dialog 指定的名字优先排序
        const prefer = order.map(k => lv.dialog && lv.dialog[k]).filter(Boolean);
        names.sort((a, b) => {
          const ia = prefer.indexOf(a), ib = prefer.indexOf(b);
          if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
          return 0;
        });
        names.forEach(secName => {
          const items = parsed.sections[secName] || [];
          items.forEach((it, idx) => {
            if (it.type !== 'line') return;
            out.push({
              levelId: lv.id, levelTitle: (lv.chapter || '') + ' · ' + (lv.title || ''),
              section: secName, idx, speaker: it.speaker || '旁白', action: it.action || '', text: it.text || '',
              audio: this.src(lv.id, secName, idx) || null,
            });
          });
        });
      });
      this._lines = out;
      return out;
    },

    importManifest(obj) {
      const m = this.normalize(obj);
      const n = Object.keys(m).length;
      if (!n) return 0;
      this.localMap = Object.assign({}, this.localMap, m);
      SG.Store.saveVoice(this.localMap);
      return n;
    },
    clearLocal() {
      this.localMap = {};
      SG.Store.saveVoice({});
    },
  };

  Voice.init();
  SG.Voice = Voice;
})(window.SG);
