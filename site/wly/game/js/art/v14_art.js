/* =========================================================================
 * 神农大战绿豆 · V1.4.0 素材立绘
 * 新素材：白蛋 / 紫黑蛋 / 野猪王 / 烤鸡；在原程序化立绘上以透明 PNG 覆盖，
 * 尚未加载成功时自动退回 V1.3 的程序化绘制。
 * ========================================================================= */
(function (SG) {
  'use strict';
  const Art = SG.Art, D = SG.D;

  const oldProtein = Art.protein_egg;
  const oldViolet = Art.violet_egg;
  const oldBoarKing = Art.boar_king;
  // 供图鉴自动缩放使用：这些单位在立绘函数内的实际高度（美术坐标）。
  Art._v14ArtHeights = { protein_egg: 92, violet_egg: 124, boar_king: 176 };

  function ready(key) {
    const im = SG.Assets && SG.Assets.images && SG.Assets.images[key];
    return im && im.complete && im.width ? im : null;
  }

  /* 烤鸡：素材用于祭坛 / 烤鸡货币 / 卡牌价格 / HUD / 抽卡界面。 */
  Art.drawChicken = function (ctx, x, y, size, t, fallbackScale) {
    const img = ready('chicken');
    if (!img) {
      D.drumstick(ctx, x, y, fallbackScale || (size / 56), t);
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin((t || 0) * 1.8) * .035);
    D.imgFit(ctx, img, -size / 2, -size / 2, size, size);
    ctx.restore();
  };

  /* 白蛋：保留蓄力膨胀与蛋白护盾光晕。 */
  Art.protein_egg = function (ctx, t, o) {
    o = o || {};
    const img = ready('protein_egg');
    if (!img) { oldProtein(ctx, t, o); return; }
    const ch = o.charging ? (1 + Math.min(.28, Math.max(0, 1 - (o.chargeLeft || 0) / 3) * .28)) : 1;
    ctx.save();
    ctx.scale(ch, ch);
    const g0 = ctx.createRadialGradient(0, -48, 3, 0, -48, 64);
    g0.addColorStop(0, 'rgba(255,240,245,.34)');
    g0.addColorStop(1, 'rgba(255,220,230,0)');
    ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, -48, 64, 0, 7); ctx.fill();
    if (o.charging) {
      ctx.save();
      ctx.globalAlpha = .35 + .18 * Math.sin(t * 16);
      ctx.strokeStyle = '#ffd5df'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -48, 52, 0, 7); ctx.stroke();
      ctx.restore();
    }
    // 图片保持脚底 y=0；与旧立绘的实际屏幕尺寸大致一致。
    const w = 92 * img.width / img.height;
    ctx.drawImage(img, -w / 2, -92, w, 92);
    ctx.restore();
  };

  /* 紫黑蛋：保留低空悬浮淡紫光晕与礼帽瞬移后的视觉层次。 */
  Art.violet_egg = function (ctx, t, o) {
    o = o || {};
    const img = ready('violet_egg');
    if (!img) { oldViolet(ctx, t, o); return; }
    const g0 = ctx.createRadialGradient(0, -58, 2, 0, -58, 72);
    g0.addColorStop(0, 'rgba(152,104,255,.26)');
    g0.addColorStop(1, 'rgba(95,40,180,0)');
    ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, -58, 72, 0, 7); ctx.fill();
    // 低空时轻微浮动；被控落地后关闭浮动。
    const bob = o.air === false ? 0 : Math.sin(t * 2.1) * 3;
    const w = 124 * img.width / img.height;
    ctx.save();
    ctx.translate(0, bob);
    ctx.drawImage(img, -w / 2, -124, w, 124);
    ctx.restore();
  };

  /* 野猪王：肌肉金冠素材；保留阶段气焰与健美展示。 */
  Art.boar_king = function (ctx, t, o) {
    o = o || {};
    const img = ready('boar_king');
    if (!img) { oldBoarKing(ctx, t, o); return; }
    const paw = Math.sin(t * 2.4) * 1.6;
    ctx.save();
    ctx.translate(0, paw * .4);
    const g0 = ctx.createRadialGradient(0, -76, 8, 0, -76, 124);
    g0.addColorStop(0, 'rgba(255,214,120,.20)');
    g0.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, -76, 124, 0, 7); ctx.fill();
    if (o.phase >= 3 || o.invuln) {
      ctx.save();
      ctx.globalAlpha = .42 + .18 * Math.sin(t * 8);
      ctx.strokeStyle = '#ff6a4a'; ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const a = t * 1.6 + i * .9;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 72, -82 + Math.sin(a) * 64);
        ctx.lineTo(Math.cos(a) * 88, -82 + Math.sin(a) * 82);
        ctx.stroke();
      }
      ctx.restore();
    }
    // 素材自带金冠、红宝石与肌肉，不再另画程序化王冠。
    const h = 176, w = h * img.width / img.height;
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  };

})(window.SG);
