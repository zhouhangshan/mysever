/* =========================================================================
 * 神农大战绿豆 · 剧情收录 · 配音
 * 文本按关卡 / 角色分类；配音来自 A/ 文件夹；管理功能需密码 shennong
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, e = SG.esc;

  SG.Scenes = SG.Scenes || {};

  SG.Scenes.voice = {
    name: 'voice',
    time: 0,
    tab: 'level',
    charFilter: null,
    levelIdx: 0,

    enter() {
      this.time = 0;
      this.esc_ = e;
      this.build();
      SG.App.showScreen('voice');
      if (SG.Voice && SG.Voice.refreshRemote) SG.Voice.refreshRemote().then(ok => { if (ok && SG.App.current === 'voice') this.build(); });
      SG.Audio.music('school');
    },
    exit() { SG.Voice.stop(); if (this.dom) this.dom.classList.remove('active'); },
    update(dt) { this.time += dt; },
    render(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#151f1c'); g.addColorStop(1, '#0c1310');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      for (let i = 0; i < 22; i++) {
        const x = (i * 197 + this.time * 9) % SG.W;
        const y = (i * 89 + this.time * 14) % SG.H;
        ctx.save(); ctx.globalAlpha = .05;
        SG.D.grain(ctx, x, y, 4, 9, this.time * .2 + i, '#cde8a0', null);
        ctx.restore();
      }
    },

    build() {
      const dom = document.getElementById('scene-voice');
      const lines = SG.Voice.allLines();
      const chars = {};
      lines.forEach(l => { chars[l.speaker] = (chars[l.speaker] || 0) + 1; });
      const charOrder = Object.keys(chars).sort((a, b) => chars[b] - chars[a]);
      if (!this.charFilter) this.charFilter = charOrder[0] || '';
      this.levelIdx = U.clamp(this.levelIdx, 0, Math.max(0, SG.Levels.list.length - 1));
      const curLevel = SG.Levels.list[this.levelIdx];
      const voiced = lines.filter(l => l.audio).length;
      this.dom = dom;
      dom.innerHTML = `
        <div class="sub-wrap voice-wrap">
          <header class="screen-head">
            <button class="back-btn" id="vcBack">‹ 返回首页</button>
            <div class="head-titles">
              <h1>剧情收录 · 配音</h1>
              <p>共 ${lines.length} 条台词 · 已配音 ${voiced} 条 · 配音文件夹：<code>A/</code></p>
            </div>
            <button class="back-btn ${SG.Voice.unlocked ? 'unlocked' : ''}" id="vcAdmin">${SG.Voice.unlocked ? '🔓 配音管理' : '🔒 配音管理登录'}</button>
          </header>
          <div class="voice-body">
            <div class="voice-side">
              <div class="board-tabs small">
                <button class="board-tab ${this.tab === 'level' ? 'on' : ''}" data-tab="level">按关卡</button>
                <button class="board-tab ${this.tab === 'char' ? 'on' : ''}" data-tab="char">按角色</button>
              </div>
              ${this.tab === 'level' ? `
                <div class="voice-filter-title">选择关卡</div>
                <div class="voice-chips" id="voiceLevels">
                  ${SG.Levels.list.map((lv, i) => `<button class="voice-chip ${i === this.levelIdx ? 'on' : ''}" data-i="${i}">${e(lv.id)} · ${e(lv.title || '')}</button>`).join('')}
                </div>` : `
                <div class="voice-filter-title">选择角色（${charOrder.length}）</div>
                <div class="voice-chips" id="voiceChars">
                  ${charOrder.map(c => `<button class="voice-chip ${c === this.charFilter ? 'on' : ''}" data-c="${e(c)}">${e(c)} <i>${chars[c]}</i></button>`).join('')}
                </div>`}
              <div class="voice-hint">
                <b>配音文件怎么放？</b><br>
                把音频放进 <code>A/audio/</code>，在 <code>A/manifest.js</code> 里按<br>
                <code>"关卡id|段落|条目序号": "A/audio/文件名.mp3"</code><br>
                登记即可。游戏播放台词时会自动同步播放。
                <br><br>当前没有随游戏附带任何音频文件（作者尚未提供）。
              </div>
            </div>
            <div class="voice-main" id="voiceMain"></div>
          </div>
          ${SG.Voice.unlocked ? this.adminHtml(lines) : ''}
        </div>`;
      dom.classList.add('active');
      dom.querySelector('#vcBack').addEventListener('click', () => SG.App.go('home'));
      dom.querySelector('#vcAdmin').addEventListener('click', () => this.adminLogin());
      dom.querySelectorAll('.board-tab[data-tab]').forEach(b => b.addEventListener('click', () => { this.tab = b.dataset.tab; this.build(); }));
      dom.querySelectorAll('#voiceLevels .voice-chip').forEach(b => b.addEventListener('click', () => { this.levelIdx = parseInt(b.dataset.i, 10) || 0; this.build(); }));
      dom.querySelectorAll('#voiceChars .voice-chip').forEach(b => b.addEventListener('click', () => { this.charFilter = b.dataset.c; this.build(); }));
      this.bindAdmin(dom);
      this.renderList(lines);
    },

    renderList(lines) {
      const main = this.dom.querySelector('#voiceMain');
      let list;
      if (this.tab === 'level') {
        const lv = SG.Levels.list[this.levelIdx];
        list = lines.filter(l => l.levelId === lv.id);
        const groups = [];
        let last = '';
        list.forEach(l => { if (l.section !== last) { groups.push({ section: l.section, items: [] }); last = l.section; } groups[groups.length - 1].items.push(l); });
        main.innerHTML = `
          <div class="voice-level-head"><b>${e(lv.chapter || '')}</b> · ${e(lv.title || '')} <span>${e(lv.subtitle || '')}</span></div>
          ${groups.map(g => `<div class="voice-sec">${e(g.section)}（${g.items.length}）</div>${g.items.map(l => this.lineHtml(l)).join('')}`).join('')}
          ${!list.length ? '<div class="board-empty">本关没有台词</div>' : ''}`;
      } else {
        list = lines.filter(l => l.speaker === this.charFilter);
        main.innerHTML = `<div class="voice-level-head"><b>${e(this.charFilter || '')}</b> 的全部台词 <span>${list.length} 条</span></div>
          ${list.map(l => this.lineHtml(l, true)).join('')}`;
      }
      main.querySelectorAll('.voice-play').forEach(b => {
        b.addEventListener('click', () => {
          const key = b.dataset.key, src = decodeURIComponent(b.dataset.src || '');
          if (!src) { SG.UI.toast('这一条还没有配音文件', '#ffd166', 1.2); return; }
          SG.Voice.playSrc(src, key);
          main.querySelectorAll('.voice-play').forEach(x => x.classList.remove('playing'));
          b.classList.add('playing');
          SG.Audio.sfx('click');
        });
      });
      main.scrollTop = 0;
    },

    lineHtml(l, showLevel) {
      const key = `${l.levelId}|${l.section}|${l.idx}`;
      const ch = SG.charOf ? SG.charOf(l.speaker) : null;
      return `<div class="voice-line ${l.audio ? 'has' : ''}">
        <span class="voice-speaker" style="background:${ch && ch.color ? ch.color : '#5b4b36'}">${e(l.speaker)}</span>
        <span class="voice-text">${e(l.text)}${l.action ? ` <em>（${e(l.action)}）</em>` : ''}</span>
        ${showLevel ? `<span class="voice-where">${e(l.levelId)} · ${e(l.section)}</span>` : ''}
        ${l.audio
          ? `<button class="voice-play" data-key="${e(key)}" data-src="${e(encodeURIComponent(l.audio))}" title="${e(l.audio)}">▶ 播放</button>`
          : `<span class="voice-none" title="在 A/manifest.js 里登记 ${e(key)} 即可播放">未配音</span>`}
      </div>`;
    },

    adminHtml(lines) {
      const total = lines.length;
      return `<div class="voice-admin" id="voiceAdminPanel">
        <div class="voice-admin-title">🔓 配音管理（已解锁）</div>
        <div class="voice-admin-row">
          <span>当前已登记 ${SG.Voice.count()} 条配音 · 音频目录 <code>A/audio/</code> · 清单 <code>A/manifest.js</code></span>
          <span class="voice-admin-btns">
            <label class="ui-btn ghost">导入 JSON 清单<input type="file" id="voiceImport" accept=".json,application/json" hidden></label>
            <button class="ui-btn ghost" id="voiceTemplate">下载空白模板</button>
            <button class="ui-btn danger" id="voiceClear">清空本地导入</button>
            <a class="ui-btn primary" href="voice.php" target="_blank" rel="noopener" style="text-decoration:none">🎙 打开配音员录音页 voice.php ↗</a>
          </span>
        </div>
        <div class="settings-note">JSON 清单格式：<code>{"L01|开场|0":"A/audio/L01_开场_0.mp3"}</code>。导入后保存在本机 localStorage，可覆盖 A/manifest.js。修改 A 文件夹后刷新页面即可。</div>
      </div>`;
    },

    adminLogin() {
      if (SG.Voice.unlocked) { SG.UI.toast('配音管理已解锁', '#8ed44f', 1.2); return; }
      SG.UI.modal({
        title: '配音管理登录', subtitle: '请输入配音系统密码', icon: '🔒',
        html: `<div class="account-form"><input id="voicePass" class="ui-input" type="password" placeholder="密码" autocomplete="off"><div class="account-msg bad" id="voicePassMsg"></div></div>`,
        buttons: [
          {
            label: '登录', cls: 'primary', close: false, onClick: () => {
              const v = document.getElementById('voicePass').value;
              if (SG.Voice.unlock(v)) {
                SG.UI.closeAll();
                SG.UI.toast('配音管理已解锁', '#8ed44f', 1.4);
                SG.Audio.sfx('magic');
                this.build();
              } else {
                const m = document.getElementById('voicePassMsg');
                if (m) m.textContent = '密码错误';
                SG.Audio.sfx('error');
              }
            },
          },
          { label: '取消', cls: 'ghost' },
        ],
        width: '400px',
      });
      setTimeout(() => { const el = document.getElementById('voicePass'); if (el) el.focus(); }, 150);
    },

    bindAdmin(dom) {
      const imp = dom.querySelector('#voiceImport');
      if (imp) imp.addEventListener('change', (ev) => {
        const f = ev.target.files && ev.target.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          try {
            const n = SG.Voice.importManifest(JSON.parse(rd.result));
            SG.UI.toast(n ? ('已导入 ' + n + ' 条配音映射') : '清单为空或格式不对', n ? '#8ed44f' : '#ff9b9b', 1.6);
            this.build();
          } catch (err) { SG.UI.toast('JSON 解析失败', '#ff9b9b', 1.6); }
        };
        rd.readAsText(f, 'utf-8');
      });
      const tpl = dom.querySelector('#voiceTemplate');
      if (tpl) tpl.addEventListener('click', () => {
        const lines = SG.Voice.allLines();
        const t = {};
        lines.slice(0, 30).forEach(l => { t[`${l.levelId}|${l.section}|${l.idx}`] = ''; });
        const blob = new Blob([JSON.stringify(t, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'voice_manifest_template.json';
        document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      });
      const cl = dom.querySelector('#voiceClear');
      if (cl) cl.addEventListener('click', () => { SG.Voice.clearLocal(); SG.UI.toast('已清空本地导入的配音映射', '#ffd166', 1.4); this.build(); });
    },
  };
})(window.SG);
