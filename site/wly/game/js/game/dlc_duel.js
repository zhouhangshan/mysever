/* =========================================================================
 * 神农大战绿豆 · V1.2.0 同屏对掏：拖动底部绿豆卡槽到任意行部署
 * 规则（900s / 每秒 +50 嘉希禾 / 突破底线即绿豆胜）在 engine.js 中实现
 * ========================================================================= */
(function (SG) {
  'use strict';
  const B = SG.Battle.prototype, D = SG.D, G = SG.GRID;
  const X0 = 74, STEP = 70, CW = 66, Y0 = 647, CH = 66;

  function cardAt(game, x, y) {
    const du = game.duel;
    if (!du) return -1;
    if (y < Y0 || y > Y0 + CH) return -1;
    const n = Math.min((du.pool || []).length, 10);
    for (let i = 0; i < n; i++) {
      const cx = X0 + i * STEP;
      if (x >= cx && x <= cx + CW) return i;
    }
    return -1;
  }

  B.duelStartDrag = function (index, x, y) {
    const du = this.duel;
    if (!du || du.over) return;
    const id = du.pool[index];
    const def = SG.ZOMBIES[id] || {};
    const cost = this.duelCost(def);
    du.sel = index;
    if ((du.jx || 0) < cost) {
      this.toast('嘉希禾不够（需要 ' + cost + '）', '#ff9b9b', 1.1);
      this.audio.sfx('error');
      return;
    }
    const cell = this.cellUnder(x, y);
    this.drag = { kind: 'duelZombie', index, id, x, y, sx: x, sy: y, moved: false, row: cell ? cell.row : -1 };
    this.audio.sfx('click');
  };

  const prevDown = B.onPointerDown;
  B.onPointerDown = function (e) {
    if (this.mode === 'duel' && this.state === 'playing' && !this.paused && this.duel && !this.duel.over) {
      const pos = this.pointerPos(e);
      const idx = cardAt(this, pos.x, pos.y);
      if (idx >= 0) { this.duelStartDrag(idx, pos.x, pos.y); return; }
    }
    return prevDown.call(this, e);
  };

  const prevMove = B.onPointerMove;
  B.onPointerMove = function (e) {
    if (this.drag && this.drag.kind === 'duelZombie') {
      const pos = this.pointerPos(e);
      const d = this.drag;
      d.x = pos.x; d.y = pos.y;
      if (Math.hypot(pos.x - d.sx, pos.y - d.sy) > 6) d.moved = true;
      const cell = this.cellUnder(pos.x, pos.y);
      const row = cell ? cell.row : Math.floor((pos.y - G.y) / G.ch);
      d.row = (row >= 0 && row < G.rows) ? row : -1;
      this.pointer = { x: pos.x, y: pos.y };
      return;
    }
    return prevMove.call(this, e);
  };

  const prevUp = B.onPointerUp;
  B.onPointerUp = function (e) {
    if (this.drag && this.drag.kind === 'duelZombie') {
      const pos = this.pointerPos(e);
      const d = this.drag;
      this.drag = null;
      if (!d.moved) return; // 单击只是选中
      const cell = this.cellUnder(pos.x, pos.y);
      const row = cell ? cell.row : Math.floor((pos.y - G.y) / G.ch);
      if (!(row >= 0 && row < G.rows)) { this.toast('把绿豆拖到战场上的任意一行再松手', '#ffd166', 1.2); return; }
      const du = this.duel;
      if (!du || du.over) return;
      const def = SG.ZOMBIES[d.id] || {};
      const cost = this.duelCost(def);
      if ((du.jx || 0) < cost) { this.toast('嘉希禾不够（需要 ' + cost + '）', '#ff9b9b', 1.1); this.audio.sfx('error'); return; }
      du.jx -= cost;
      const z = this.spawnZombie(d.id, row, { x: SG.W + 30 });
      if (z) {
        z.duelSpawnT = 0.35;
        this.fx.dust(SG.W - 30, G.cy(row) + 30, 'rgba(140,120,90,.6)');
        this.fx.text(SG.W - 90, G.cy(row) - 60, (def.short || def.name || '绿豆') + ' 登场', '#ffd166', 16);
        this.audio.sfx('pop');
      }
      return;
    }
    return prevUp.call(this, e);
  };

  const prevDraw = B.drawDrag;
  B.drawDrag = function (ctx) {
    if (this.drag && this.drag.kind === 'duelZombie') {
      const d = this.drag;
      // 目标行高亮
      if (d.row >= 0) {
        const y = G.y + d.row * G.ch;
        ctx.save();
        ctx.fillStyle = 'rgba(255,214,120,.12)'; ctx.fillRect(G.x, y, G.cols * G.cw, G.ch);
        ctx.strokeStyle = 'rgba(255,214,120,.85)'; ctx.lineWidth = 2;
        ctx.setLineDash([10, 7]); ctx.lineDashOffset = -this.realT * 30;
        ctx.strokeRect(G.x + 2, y + 2, G.cols * G.cw - 4, G.ch - 4);
        ctx.setLineDash([]);
        ctx.restore();
      }
      const def = SG.ZOMBIES[d.id] || {};
      ctx.save();
      ctx.globalAlpha = .92;
      try { SG.Art.drawZombie(ctx, d.id, d.x, d.y + 26, this.realT, { scale: Math.min(1, .65 * (def.scale || 1)) }); } catch (err) { }
      ctx.restore();
      D.text(ctx, d.row >= 0 ? ('松手放到第 ' + (d.row + 1) + ' 行') : '拖到战场上任意一行', d.x, d.y - 50, { size: 14, align: 'center', color: d.row >= 0 ? '#ffe6a8' : '#ffb0a0', stroke: 'rgba(0,0,0,.75)', strokeW: 4 });
      return;
    }
    return prevDraw.call(this, ctx);
  };
})(window.SG);
