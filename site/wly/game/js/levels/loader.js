/* =========================================================================
 * 神农大战绿豆 · 关卡加载 & opera.dj 剧本解析
 * - 优先使用 js/levels/manifest.js 内嵌数据（file:// 双击可用）
 * - 若通过 http 打开，会尝试 fetch 真实文件（热改剧本立即生效）
 * ========================================================================= */
(function (SG) {
  'use strict';

  /* ------------------------------ 剧本解析 ------------------------------ */
  const Opera = {
    /**
     * 解析 opera.dj 文本
     * @returns {{sections: Object<string, Array>, order: string[]}}
     */
    parse(text) {
      const sections = {};
      const order = [];
      let cur = null;
      const raw = String(text || '').replace(/\r\n?/g, '\n').split('\n');
      for (let line of raw) {
        const t = line.trim();
        if (!t) {
          if (cur) cur.push({ type: 'beat' });
          continue;
        }
        if (t.startsWith('#') || t.startsWith('//')) continue;
        const m = t.match(/^={2,}\s*(.+?)\s*={2,}$/);
        if (m) {
          cur = [];
          sections[m[1]] = cur;
          order.push(m[1]);
          continue;
        }
        if (!cur) { cur = []; sections['默认'] = cur; order.push('默认'); }
        if (t[0] === '@') {
          const parts = t.slice(1).split(/\s+/);
          cur.push({ type: 'dir', name: parts[0], arg: parts.slice(1).join(' ') });
          continue;
        }
        // 角色名：台词（支持全角/半角冒号）
        // 注意：正文里可能出现 "6:30——6:40" 这种半角冒号，不能误判为角色名。
        let splitAt = -1;
        const full = t.indexOf('：');
        if (full > 0 && full <= 16) {
          splitAt = full;
        } else {
          const m2 = t.match(/^([\u4e00-\u9fa5A-Za-z·]{1,8})[:：]\s*(.+)$/);
          if (m2) splitAt = t.indexOf(':', 0) >= 0 ? t.indexOf(':') : full;
        }
        if (splitAt > 0) {
          let spk = t.slice(0, splitAt).trim();
          const body = t.slice(splitAt + 1).trim();
          let action = '';
          const am = spk.match(/^(.*?)[（(](.+?)[）)]$/);
          if (am) { spk = am[1].trim(); action = am[2].trim(); }
          cur.push({ type: 'line', speaker: spk || '旁白', action, text: body });
        } else {
          cur.push({ type: 'line', speaker: '旁白', action: '', text: t });
        }
      }
      return { sections, order };
    },
  };

  /* ------------------------------ 关卡注册表 ------------------------------ */
  const Levels = {
    list: [],
    byId: {},
    loaded: false,

    async load(log) {
      // 1) 内嵌清单
      if (window.SG_LEVELS && window.SG_LEVELS.length) {
        this.list = window.SG_LEVELS.slice().sort((a, b) => (a.index || 0) - (b.index || 0));
      }
      // 2) http 下尝试读取真实文件，覆盖内嵌（方便热改）
      if (location.protocol === 'http:' || location.protocol === 'https:') {
        try {
          const base = window.SG_LEVEL_FOLDERS || [];
          const out = [];
          for (const folder of base) {
            const c = await fetch(`levels/${folder}/level_config.json?t=${Date.now()}`).then(r => r.ok ? r.json() : null).catch(() => null);
            if (!c) continue;
            const sc = await fetch(`levels/${folder}/opera.dj?t=${Date.now()}`).then(r => r.ok ? r.text() : '').catch(() => '');
            c._script = sc;
            c._folder = folder;
            out.push(c);
          }
          if (out.length === this.list.length || out.length > 0) {
            this.list = out.sort((a, b) => (a.index || 0) - (b.index || 0));
          }
        } catch (e) { /* 用内嵌数据 */ }
      }
      this.byId = {};
      this.list.forEach(l => { this.byId[l.id] = l; });
      this.loaded = true;
      if (log) log('关卡加载完成：' + this.list.length + ' 关');
      return this.list;
    },

    get(id) { return this.byId[id]; },

    /** 取得某段落剧本条目 */
    section(level, name) {
      if (!level || !level._script || !name) return null;
      const parsed = level._parsed || (level._parsed = Opera.parse(level._script));
      return parsed.sections[name] || null;
    },

    allSections(level) {
      if (!level || !level._script) return [];
      const parsed = level._parsed || (level._parsed = Opera.parse(level._script));
      return parsed.order;
    },
  };

  /* ------------------------------ 无尽模式关卡 ------------------------------ */
  Levels.makeEndless = function (seeds) {
    const scenes = ['gate', 'dorm', 'canteen', 'backhill', 'classroom', 'track'];
    return {
      id: 'endless', index: 0, chapter: '无尽模式', title: '无尽复读',
      subtitle: '分数每 5000，敌人就多一分绝望',
      scene: U_pick(scenes), weather: 'clear', bgm: 'tense',
      difficulty: 5, hpScale: 1, dmgScale: 1, speedScale: 1,
      tagline: '福中不会放学。',
      brief: '敌人随分数变强：每 5000 分全体绿豆血量、伤害 +20%，随机更换特殊机制与背景；每 10000 分随机出现一个 Boss。',
      enemies: ['mung_grunt', 'mung_pot', 'mung_ghost', 'mung_runner', 'mung_shenwei'],
      seeds, startSun: 175, sunFirst: 4, sunInterval: 8, sunValue: 25,
      mechanic: { id: 'none' },
      waves: [], boss: null, reward: { sun: 0, score: 0 }, rareBoss: true,
    };
  };

  function U_pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  SG.Opera = Opera;
  SG.Levels = Levels;
})(window.SG);
