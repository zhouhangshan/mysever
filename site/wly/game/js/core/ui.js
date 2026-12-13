/* =========================================================================
 * 神农大战绿豆 · 通用 UI（模态框 / 提示 / 加载）
 * ========================================================================= */
(function (SG) {
  'use strict';

  const UI = {
    root: null,
    _modalStack: [],

    ensureRoot() {
      if (!this.root) {
        this.root = SG.el('div', 'ui-root');
        this.root.id = 'ui-root';
        (document.getElementById('stage') || document.getElementById('app')).appendChild(this.root);
      }
      return this.root;
    },

    /* ------------------------------ Toast ------------------------------ */
    toast(text, color, dur) {
      const root = this.ensureRoot();
      const t = SG.el('div', 'ui-toast', text);
      if (color) t.style.color = color;
      root.appendChild(t);
      setTimeout(() => t.classList.add('out'), (dur || 1.8) * 1000 - 300);
      setTimeout(() => t.remove(), (dur || 1.8) * 1000);
    },

    /* ------------------------------ 模态框 ------------------------------ */
    /**
     * @param {Object} o
     *  title, subtitle, html, buttons:[{label,cls,onClick,close}], width, closable, onClose, icon
     */
    modal(o) {
      o = o || {};
      const root = this.ensureRoot();
      const wrap = SG.el('div', 'ui-modal-wrap');
      const panel = SG.el('div', 'ui-modal' + (o.cls ? ' ' + o.cls : ''));
      if (o.width) panel.style.width = o.width;

      if (o.ribbon) {
        const rb = SG.el('div', 'ui-ribbon', o.ribbon);
        panel.appendChild(rb);
      }
      if (o.icon) {
        const ic = SG.el('div', 'ui-modal-icon', o.icon);
        panel.appendChild(ic);
      }
      if (o.title) {
        const h = SG.el('h2', 'ui-modal-title', o.title);
        panel.appendChild(h);
      }
      if (o.subtitle) {
        const s = SG.el('div', 'ui-modal-sub', o.subtitle);
        panel.appendChild(s);
      }
      if (o.html) {
        const b = SG.el('div', 'ui-modal-body');
        b.innerHTML = o.html;
        panel.appendChild(b);
      }
      if (o.footerHtml) {
        const f = SG.el('div', 'ui-modal-footer');
        f.innerHTML = o.footerHtml;
        panel.appendChild(f);
      }

      const btnRow = SG.el('div', 'ui-modal-btns');
      (o.buttons || []).forEach(b => {
        const btn = SG.el('button', 'ui-btn ' + (b.cls || 'ghost'), b.label);
        btn.addEventListener('click', () => {
          SG.Audio.init();
          SG.Audio.sfx('click');
          let keep = false;
          if (b.onClick) keep = b.onClick(api) === false;
          if (b.close !== false && !keep) api.close();
        });
        btnRow.appendChild(btn);
      });
      if (btnRow.children.length) panel.appendChild(btnRow);

      wrap.appendChild(panel);
      root.appendChild(wrap);
      requestAnimationFrame(() => wrap.classList.add('show'));

      const api = {
        el: panel,
        wrap,
        close() {
          wrap.classList.remove('show');
          const i = UI._modalStack.indexOf(api);
          if (i >= 0) UI._modalStack.splice(i, 1);
          setTimeout(() => wrap.remove(), 240);
          if (o.onClose) o.onClose();
        },
      };
      UI._modalStack.push(api);

      if (o.closable !== false) {
        wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) api.close(); });
      }
      return api;
    },

    closeAll() {
      this._modalStack.slice().forEach(m => m.close());
    },

    /* ------------------------------ 提示条 ------------------------------ */
    banner(text, sub) {
      const root = this.ensureRoot();
      const b = SG.el('div', 'ui-banner');
      b.innerHTML = `<div class="ui-banner-title">${text}</div>` + (sub ? `<div class="ui-banner-sub">${sub}</div>` : '');
      root.appendChild(b);
      setTimeout(() => b.classList.add('out'), 2200);
      setTimeout(() => b.remove(), 2800);
      return b;
    },

    /* ------------------------------ 浮动文字 ------------------------------ */
    float(text, x, y, color) {
      const root = this.ensureRoot();
      const f = SG.el('div', 'ui-float', text);
      f.style.left = x + 'px';
      f.style.top = y + 'px';
      if (color) f.style.color = color;
      root.appendChild(f);
      setTimeout(() => f.remove(), 1200);
    },
  };

  SG.UI = UI;
})(window.SG);
