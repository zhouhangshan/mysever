/* 起源小说网 · 前端交互 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initLibrary();
    initSearch();
    initReaderProgress();
    initDropZone();
    initCheckAll();
    initToast();
  });

  /* ---------- 书库筛选 ---------- */
  function initLibrary() {
    var grid = document.getElementById('novelGrid');
    var chips = document.getElementById('categoryChips');
    var noResult = document.getElementById('noResult');
    if (!grid) return;

    var search = document.getElementById('novelSearch');
    var activeCat = '*';

    function isFallbackCard(card) {
      return card.classList.contains('empty-state');
    }

    function apply() {
      var q = (search && search.value ? search.value : '').trim().toLowerCase();
      var visible = 0;
      var cards = grid.querySelectorAll('.novel-card');
      if (!cards.length) return;

      Array.prototype.forEach.call(cards, function (card) {
        if (isFallbackCard(card)) return;
        var title = (card.getAttribute('data-title') || '').toLowerCase();
        var author = (card.getAttribute('data-author') || '').toLowerCase();
        var cat = card.getAttribute('data-cat') || '';
        var okQ = !q || title.indexOf(q) > -1 || author.indexOf(q) > -1 || cat.toLowerCase().indexOf(q) > -1;
        var okC = activeCat === '*' || cat === activeCat;
        var show = okQ && okC;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });

      if (noResult) noResult.hidden = visible > 0;
    }

    if (search) {
      search.addEventListener('input', apply);
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { search.value = ''; apply(); }
      });
    }

    if (chips) {
      chips.addEventListener('click', function (e) {
        var chip = e.target.closest('.chip');
        if (!chip) return;
        Array.prototype.forEach.call(chips.querySelectorAll('.chip'), function (c) {
          c.classList.remove('is-active');
        });
        chip.classList.add('is-active');
        activeCat = chip.getAttribute('data-cat') || '*';
        apply();
      });
    }
  }

  /* ---------- 顶部锚点平滑（原生足够，略） ---------- */
  function initSearch() {}

  /* ---------- 阅读进度条 ---------- */
  function initReaderProgress() {
    var bar = document.getElementById('readerBar');
    var content = document.getElementById('readerContent');
    if (!bar || !content) return;

    var ticking = false;
    function update() {
      ticking = false;
      var rect = content.getBoundingClientRect();
      var vh = window.innerHeight;
      var total = rect.height + vh * 0.5;
      var passed = Math.min(Math.max(vh * 0.35 - rect.top, 0), total * 0.92);
      var pct = total > 0 ? Math.min(100, (passed / total) * 100) : 0;
      bar.style.width = pct.toFixed(1) + '%';
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- 上传区：文件名回显 + 拖拽 ---------- */
  function initDropZone() {
    Array.prototype.forEach.call(document.querySelectorAll('.file-drop'), function (zone) {
      var input = zone.querySelector('input[type=file]');
      var label = zone.querySelector('.file-chosen');
      if (!input) return;

      zone.addEventListener('click', function (e) {
        if (e.target === input) return;
        input.click();
      });
      ['dragenter', 'dragover'].forEach(function (ev) {
        zone.addEventListener(ev, function (e) {
          e.preventDefault();
          zone.classList.add('is-over');
        });
      });
      ['dragleave', 'drop'].forEach(function (ev) {
        zone.addEventListener(ev, function (e) {
          e.preventDefault();
          zone.classList.remove('is-over');
        });
      });
      zone.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files.length) {
          input.files = e.dataTransfer.files;
          render();
        }
      });
      input.addEventListener('change', render);

      function render() {
        if (!label) return;
        if (!input.files.length) { label.textContent = ''; return; }
        var names = [];
        Array.prototype.forEach.call(input.files, function (f) { names.push(f.name); });
        label.textContent = '已选择 ' + names.length + ' 个文件：' + names.slice(0, 3).join('、') +
          (names.length > 3 ? ' 等' : '');
      }
    });
  }

  /* ---------- 表格全选 ---------- */
  function initCheckAll() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-check-all]'), function (master) {
      var targetName = master.getAttribute('data-check-all');
      master.addEventListener('change', function () {
        Array.prototype.forEach.call(document.querySelectorAll('input[name="' + targetName + '"]'), function (box) {
          box.checked = master.checked;
        });
        updateCount(targetName);
      });
      Array.prototype.forEach.call(document.querySelectorAll('input[name="' + targetName + '"]'), function (box) {
        box.addEventListener('change', function () {
          var all = document.querySelectorAll('input[name="' + targetName + '"]');
          var checked = document.querySelectorAll('input[name="' + targetName + '"]:checked');
          master.checked = all.length > 0 && all.length === checked.length;
          updateCount(targetName);
        });
      });
      updateCount(targetName);
    });
  }

  function updateCount(name) {
    var el = document.querySelector('[data-count-for="' + name + '"]');
    if (!el) return;
    el.textContent = document.querySelectorAll('input[name="' + name + '"]:checked').length;
  }

  /* ---------- 全局删除确认 ---------- */
  document.addEventListener('click', function (e) {
    var target = e.target.closest('[data-confirm]');
    if (target) {
      if (!window.confirm(target.getAttribute('data-confirm'))) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  /* ---------- toast ---------- */
  function initToast() {
    var el = document.getElementById('toast');
    if (!el) return;
    window.showToast = function (msg) {
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(el._t);
      el._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
    };
  }
})();
