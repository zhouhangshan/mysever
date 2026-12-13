/* =========================================================================
 * 神农大战绿豆 · 首页
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D;

  SG.Scenes = SG.Scenes || {};

  const Home = {
    name: 'home',
    time: 0,
    dom: null,

    enter() {
      this.time = 0;
      this.build();
      SG.Audio.music('home');
      SG.App.showScreen('home');
    },

    exit() {
      if (this.dom) this.dom.classList.remove('active');
    },

    build() {
      let dom = document.getElementById('scene-home');
      const board = SG.Store.loadBoard().slice(0, 5);
      const rec = SG.Store.getRecord();
      const cleared = Object.keys(SG.Store.loadProgress().levels).length;
      dom.innerHTML = `
        <div class="home-wrap">
          <div class="home-left">
            <div class="home-kicker">复读宇宙 · 第一卷</div>
            <h1 class="home-title"><span>神农</span><i>大战</i><span class="mung">绿豆</span></h1>
            <div class="home-sub">《屎记·复读列传》同人塔防 · 福水中学 226 班出品</div>
            <div class="home-menu">
              <button class="menu-btn primary" data-go="levels">
                <b>剧情模式</b><span>六个活人，一万亩后山，和一群绿豆</span>
              </button>
              <button class="menu-btn" data-go="endless">
                <b>无尽模式</b><span>选 5 种水稻，看能撑到第几波</span>
              </button>
              <button class="menu-btn" data-go="duel">
                <b>对掏模式</b><span>2P 分屏 · 联机接口预留中</span><em class="tag">开发中</em>
              </button>
              <button class="menu-btn" data-go="bestiary">
                <b>图鉴</b><span>水稻 / 绿豆 / 机制 / 人物</span>
              </button>
            </div>
            <div class="home-foot">
              <span>最高分 <b class="gold">${rec.score}</b></span>
              <span>通关 <b>${cleared}</b> / ${SG.Levels.list.length || 12}</span>
              <a href="#" id="homeSettings">设置</a>
              <a href="#" id="homeRecord">导出 record.txt</a>
            </div>
          </div>
          <div class="home-right">
            <div class="board-card">
              <div class="board-title">最强神农<em>排行榜</em></div>
              <div class="board-list">
                ${board.map((b, i) => `
                  <div class="board-row">
                    <span class="rank r${i + 1}">${i + 1}</span>
                    <span class="name">${b.name}</span>
                    <span class="note">${b.note || ''}</span>
                    <span class="score">${b.score}</span>
                  </div>`).join('')}
              </div>
              <div class="board-foot">破纪录后会邀请你留下名号</div>
            </div>
            <div class="home-tips">
              <span class="tip-chip">拖拽卡片种水稻</span>
              <span class="tip-chip">冰红茶拖到水稻上</span>
              <span class="tip-chip">同种相邻可合体</span>
            </div>
          </div>
        </div>
      `;
      this.dom = dom;
      dom.classList.add('active');

      dom.querySelectorAll('[data-go]').forEach(btn => {
        btn.addEventListener('click', () => {
          SG.Audio.init(); SG.Audio.sfx('click');
          const go = btn.dataset.go;
          if (go === 'duel') { SG.UI.toast('对掏模式还在施工，先看看 UI 占位吧', '#ffd166', 1.6); }
          SG.App.go(go);
        });
      });
      dom.querySelector('#homeSettings').addEventListener('click', (e) => { e.preventDefault(); this.openSettings(); });
      dom.querySelector('#homeRecord').addEventListener('click', (e) => { e.preventDefault(); SG.Store.downloadRecord(); SG.UI.toast('record.txt 已导出', '#8ed44f'); });
    },

    openSettings() {
      const s = SG.Store.settings;
      SG.UI.modal({
        title: '设置',
        subtitle: '存档都在浏览器本地，换电脑请用 record.txt 导出',
        html: `
          <div class="pause-list">
            <label class="switch-row"><span>音乐</span><input type="checkbox" id="optMusic" ${s.music ? 'checked' : ''}></label>
            <label class="switch-row"><span>音效</span><input type="checkbox" id="optSfx" ${s.sfx ? 'checked' : ''}></label>
            <label class="switch-row"><span>关卡机制提示</span><input type="checkbox" id="optGuide" ${s.showGuides ? 'checked' : ''}></label>
          </div>
          <div class="settings-note">提示：直接双击 index.html 时浏览器不允许读取本地文件，<br>修改 opera.dj 后需运行 tools/build_levels.py 重新生成内嵌数据。</div>
        `,
        buttons: [
          { label: '保存', cls: 'primary', close: false, onClick: (api) => {
            s.music = document.getElementById('optMusic').checked;
            s.sfx = document.getElementById('optSfx').checked;
            s.showGuides = document.getElementById('optGuide').checked;
            SG.Store.saveSettings();
            SG.Audio.setSfxEnabled(s.sfx);
            SG.Audio.setMusicEnabled(s.music);
            if (s.music) SG.Audio.music('home'); else SG.Audio.music(null);
            api.close();
          } },
          { label: '清空存档', cls: 'danger', onClick: () => {
            SG.UI.modal({
              title: '确定要清空吗？',
              subtitle: '包括通关进度、排行榜、图鉴、兑换码',
              buttons: [
                { label: '我确定', cls: 'danger', onClick: () => { SG.Store.reset(); SG.UI.toast('已清空', '#ff9b9b'); setTimeout(() => SG.App.go('home'), 300); } },
                { label: '算了', cls: 'ghost' },
              ], width: '380px',
            });
          } },
          { label: '关闭', cls: 'ghost' },
        ],
        width: '460px',
      });
    },

    update(dt) {
      this.time += dt;
    },

    render(ctx) {
      const t = this.time;
      // 天空
      const sky = ctx.createLinearGradient(0, 0, 0, SG.H);
      sky.addColorStop(0, '#bfe8ff');
      sky.addColorStop(.45, '#e8f6d8');
      sky.addColorStop(1, '#fdf3cf');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, SG.W, SG.H);

      // 太阳
      const sun = ctx.createRadialGradient(1050, 120, 20, 1050, 120, 180);
      sun.addColorStop(0, 'rgba(255,240,170,.95)');
      sun.addColorStop(.35, 'rgba(255,220,130,.45)');
      sun.addColorStop(1, 'rgba(255,220,130,0)');
      ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(1050, 120, 180, 0, 7); ctx.fill();

      // 云
      for (let i = 0; i < 6; i++) {
        const x = ((i * 280 + t * 8) % (SG.W + 400)) - 200;
        const y = 60 + (i % 3) * 54;
        ctx.fillStyle = 'rgba(255,255,255,.78)';
        [[0, 0, 40], [40, -10, 30], [-40, 6, 28], [14, 14, 26]].forEach(c => {
          ctx.beginPath(); ctx.arc(x + c[0], y + c[1], c[2], 0, 7); ctx.fill();
        });
      }

      // 远山
      ctx.beginPath(); ctx.moveTo(0, 420);
      for (let x = 0; x <= SG.W; x += 60) ctx.lineTo(x, 400 - Math.sin(x * .003 + 1) * 50);
      ctx.lineTo(SG.W, SG.H); ctx.lineTo(0, SG.H); ctx.closePath();
      ctx.fillStyle = 'rgba(150,200,130,.45)'; ctx.fill();

      // 稻田（透视条带）
      ctx.save();
      for (let r = 0; r < 7; r++) {
        const y = 430 + r * r * 6 + r * 26;
        const h = 18 + r * 6;
        ctx.fillStyle = r % 2 ? 'rgba(124,194,58,.55)' : 'rgba(108,181,47,.6)';
        ctx.fillRect(0, y, SG.W, h);
        // 稻穗
        for (let i = 0; i < 40; i++) {
          const x = i * 34 + (r % 2) * 17 + Math.sin(t + i) * 3;
          ctx.strokeStyle = 'rgba(90,150,40,.5)';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + Math.sin(t * 1.4 + i) * 3, y + h - 12); ctx.stroke();
        }
      }
      ctx.restore();

      // 大地
      const gnd = ctx.createLinearGradient(0, 600, 0, SG.H);
      gnd.addColorStop(0, '#9ed46a'); gnd.addColorStop(1, '#6aa83e');
      ctx.fillStyle = gnd; ctx.fillRect(0, 600, SG.W, SG.H - 600);

      // 中下方：神农的水稻与野猪（避开左侧菜单与右侧排行榜）
      ctx.save();
      ctx.translate(600, 674);
      ctx.scale(1.85, 1.85);
      SG.Art.drawPlant(ctx, 'warrior_rice', 0, 0, t, {});
      ctx.restore();

      // 右侧：野猪
      const boar = SG.Assets && SG.Assets.images && SG.Assets.images.boar;
      if (boar && boar.complete && boar.width) {
        ctx.save();
        ctx.translate(726, 700);
        ctx.rotate(-.04);
        const s = 182 / 512;
        ctx.scale(s, s);
        ctx.globalAlpha = .95;
        ctx.drawImage(boar, -256, -256, 512, 512);
        ctx.restore();
      }

      // 行进的小绿豆
      for (let i = 0; i < 3; i++) {
        const x = 812 + i * 38 + Math.sin(t * 1.5 + i) * 5;
        const y = 706 + (i % 2) * 9;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(.42, .42);
        SG.Art.drawZombie(ctx, 'mung_grunt', 0, 0, t, { walk: t * 4 + i });
        ctx.restore();
      }

      // 漂浮谷粒
      for (let i = 0; i < 26; i++) {
        const x = (i * 173 + t * (14 + i % 5)) % SG.W;
        const y = ((i * 97 + t * 26) % SG.H);
        ctx.save();
        ctx.globalAlpha = .18 + .12 * Math.sin(t + i);
        D.grain(ctx, x, y, 3, 6, Math.PI / 4 + t * .4, '#f7d98a', null);
        ctx.restore();
      }

      // 底部渐暗
      const g = ctx.createLinearGradient(0, SG.H - 160, 0, SG.H);
      g.addColorStop(0, 'rgba(30,20,10,0)'); g.addColorStop(1, 'rgba(30,20,10,.45)');
      ctx.fillStyle = g; ctx.fillRect(0, SG.H - 160, SG.W, 160);
    },
  };

  SG.Scenes.home = Home;
})(window.SG);
