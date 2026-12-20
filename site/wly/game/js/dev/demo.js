/* =========================================================================
 * 开发用：演示填充（只通过 URL 参数触发，不影响正常游戏）
 *  ?level=L01&demo=1   → 进入关卡并自动摆好阵型，方便截图/调试
 * ========================================================================= */
(function (SG) {
  'use strict';

  SG.Demo = {
    fill(scene) {
      const b = scene && scene.battle;
      if (!b) return;
      if (b.state !== 'playing') b.start();
      b.paused = false;
      b.sun = 325;
      b.tea = 2;
      const put = (id, col, row) => b.placePlant(id, col, row, { free: true });
      put('rice_altar', 0, 1);
      put('rice_altar', 0, 2);
      put('rice_shooter', 2, 1);
      put('rice_shooter', 2, 2);
      put('rice_shooter', 2, 3);
      put('rice_cannon', 3, 1);
      put('rice_spear', 3, 3);
      put('ice_tea_vine', 4, 2);
      put('rice_wall', 6, 1);
      put('rice_wall', 6, 3);
      put('rice_wave', 5, 4);
      put('rice_sun', 1, 0);
      put('warrior_rice', 4, 3);
      put('rice_base', 2, 2);
      put('rende_shield', 3, 1);
      put('rice_sky', 5, 2);
      put('rice_energy', 1, 4);
      put('rice_big', 7, 4, 1);
      const zs = [
        ['mung_grunt', 0, 780], ['mung_pot', 1, 690], ['mung_ghost', 2, 900],
        ['mung_runner', 3, 840], ['mung_grunt', 4, 720], ['mung_pot', 2, 560],
        ['mung_shenwei', 2, 980],
      ];
      zs.forEach(([id, row, x]) => {
        const z = b.spawnZombie(id, row, { x });
        if (z && id === 'mung_pot') z.hp *= .6;
      });
      // 让子弹、粒子、绿豆都动起来，并清掉演示提示
      b.announce = null; b.toasts.length = 0;
      for (let i = 0; i < 300 && b.state === 'playing'; i++) b.update(1 / 60);
      b.announce = null; b.toasts.length = 0;
    },
  };

  /* ------------------------------ 素材总览（?screen=sprites） ------------------------------ */
  SG.Scenes.sprites = {
    name: 'sprites',
    time: 0,
    enter() { this.time = 0; SG.App.showScreen(null); },
    exit() { },
    update(dt) { this.time += dt; },
    render(ctx) {
      const t = this.time;
      ctx.fillStyle = '#20241f'; ctx.fillRect(0, 0, SG.W, SG.H);
      const D = SG.D;
      const plantIds = SG.PLANT_LIST.concat(['warrior_rice']);
      // 第一行：水稻（每格 118x150）
      D.text(ctx, 'PLANTS', 12, 18, { size: 14, color: '#8ed44f' });
      plantIds.forEach((id, i) => {
        const col = i % 10, row = Math.floor(i / 10);
        const x = 36 + col * 124, y = 90 + row * 168;
        ctx.save();
        ctx.beginPath(); ctx.rect(x - 56, y - 76, 112, 152); ctx.clip();
        SG.Art.drawPlant(ctx, id, x, y, t, {});
        ctx.restore();
        D.text(ctx, id, x, y + 56, { size: 9, align: 'center', color: '#bfb' });
      });
      // 僵尸
      const zy0 = 430;
      D.text(ctx, 'ZOMBIES', 12, zy0 - 20, { size: 14, color: '#8ed44f' });
      SG.ZOMBIE_ORDER.forEach((id, i) => {
        const col = i % 8, row = Math.floor(i / 8);
        const x = 60 + col * 152, y = zy0 + 120 + row * 150;
        SG.Art.drawZombie(ctx, id, x, y, t, { walk: t * 4, scale: SG.ZOMBIES[id].scale });
        D.text(ctx, id, x, y + 26, { size: 9, align: 'center', color: '#bfb' });
      });
      // 立绘
      const chars = ['fenglan', 'huohua', 'wangda', 'jieheniao', 'shengmiao', 'haoyan', 'doushao', 'doctor'];
      chars.forEach((id, i) => {
        const x = 60 + i * 150, y = 690;
        ctx.save();
        ctx.beginPath(); ctx.arc(x, y - 40, 46, 0, 7); ctx.clip();
        SG.Art.drawPortrait(ctx, id, 92, t);
        ctx.restore();
        D.text(ctx, id, x, y + 10, { size: 9, align: 'center', color: '#bfb' });
      });
      // 烤鸡 / 冰红茶
      D.drumstick(ctx, 1200, 40, 2.4, t);
      D.teaBottle(ctx, 1200, 130, 1.6, t, 1);
      D.text(ctx, 'icon', 1200, 180, { size: 10, align: 'center', color: '#bfb' });
    },
    onPointerDown() { }, onPointerMove() { }, onPointerUp() { },
  };
})(window.SG);
