/* =========================================================================
 * 神农大战绿豆 · 程序化人物立绘（没有照片的角色）
 * 统一 256x256 内绘制，原点左上角
 * ========================================================================= */
(function (SG) {
  'use strict';
  const D = SG.D, U = SG.U;
  const INK = '#2c2118';
  const Art = SG.Art = SG.Art || {};

  /* ------------------------------ 发型 ------------------------------ */
  function hair(ctx, style, color, cx, cy, r, t) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = 2;
    const dark = U.mix(color, '#000000', .3);
    if (style === 'short') {
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.02, cy - r * .1);
      ctx.quadraticCurveTo(cx - r * .9, cy - r * 1.15, cx, cy - r * 1.12);
      ctx.quadraticCurveTo(cx + r * .95, cy - r * 1.1, cx + r * 1.02, cy - r * .05);
      ctx.quadraticCurveTo(cx + r * .6, cy - r * .55, cx + r * .2, cy - r * .62);
      ctx.quadraticCurveTo(cx - r * .3, cy - r * .45, cx - r * 1.02, cy - r * .1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (style === 'wild') {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI + i * Math.PI / 10;
        const rr = r * (1.12 + Math.sin(i * 2.7) * .18);
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 1.05;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.quadraticCurveTo(cx + r * 1.1, cy - r * .2, cx + r * .9, cy - r * .55);
      ctx.quadraticCurveTo(cx, cy - r * .95, cx - r * .9, cy - r * .55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (style === 'spiky') {
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.05, cy - r * .15);
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i + .5) * Math.PI / 7;
        const bx = cx + Math.cos(a) * r * 1.02, by = cy + Math.sin(a) * r * 1.02;
        const tx = cx + Math.cos(a - .1) * r * 1.42, ty = cy + Math.sin(a - .1) * r * 1.42;
        ctx.lineTo(bx, by); ctx.lineTo(tx, ty);
      }
      ctx.lineTo(cx + r * 1.05, cy - r * .15);
      ctx.quadraticCurveTo(cx, cy - r * .75, cx - r * 1.05, cy - r * .15);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (style === 'slick') {
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.02, cy - r * .15);
      ctx.quadraticCurveTo(cx - r * .7, cy - r * 1.15, cx + r * .1, cy - r * 1.1);
      ctx.quadraticCurveTo(cx + r * .95, cy - r * 1.05, cx + r * 1.0, cy - r * .3);
      ctx.quadraticCurveTo(cx + r * .5, cy - r * .62, cx + r * .1, cy - r * .55);
      ctx.quadraticCurveTo(cx - r * .35, cy - r * .6, cx - r * 1.02, cy - r * .15);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // 分缝高光
      ctx.beginPath();
      ctx.moveTo(cx - r * .5, cy - r * .9);
      ctx.quadraticCurveTo(cx - r * .1, cy - r * 1.02, cx + r * .45, cy - r * .85);
      ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 3; ctx.stroke();
    } else if (style === 'bean') {
      // 绿豆头（杰合鸟）
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * .18, r * 1.08, r * 1.18, 0, 0, 7);
      ctx.fillStyle = '#7bbf4a'; ctx.fill();
      ctx.strokeStyle = 'rgba(40,70,20,.6)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r * .25, cy - r * 1.28);
      ctx.quadraticCurveTo(cx + r * .45, cy - r * .4, cx - r * .2, cy + r * .75);
      ctx.strokeStyle = 'rgba(40,70,20,.35)'; ctx.lineWidth = 2.5; ctx.stroke();
    } else if (style === 'cat') {
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * .3, r * 1.05, r * .9, 0, Math.PI, 0);
      ctx.fillStyle = color; ctx.fill();
      // 猫耳
      [-1, 1].forEach(s => {
        ctx.beginPath();
        ctx.moveTo(cx + s * r * .55, cy - r * .85);
        ctx.lineTo(cx + s * r * .95, cy - r * 1.55);
        ctx.lineTo(cx + s * r * .15, cy - r * 1.05);
        ctx.closePath();
        ctx.fillStyle = color; ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + s * r * .55, cy - r * .95);
        ctx.lineTo(cx + s * r * .8, cy - r * 1.32);
        ctx.lineTo(cx + s * r * .3, cy - r * 1.03);
        ctx.closePath();
        ctx.fillStyle = '#f0a3b0'; ctx.fill();
      });
    } else if (style === 'buzz') {
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * .32, r * 1.02, r * .82, 0, Math.PI, 0);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.stroke();
    } else if (style === 'bun') {
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * .35, r * 1.05, r * .85, 0, Math.PI, 0);
      ctx.fillStyle = color; ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - r * 1.25, r * .38, 0, 7);
      ctx.fill(); ctx.stroke();
    }
    // 暗部
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * .2, r * 1.0, r * .9, 0, Math.PI * 1.05, Math.PI * 1.6);
    ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------ 配饰 ------------------------------ */
  function accessory(ctx, acc, cx, cy, r, t) {
    if (acc === 'glasses') {
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        D.rr(ctx, cx + s * r * .42 - r * .34, cy - r * .3, r * .68, r * .5, 6);
        ctx.fillStyle = 'rgba(220,240,255,.35)'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        // 反光
        ctx.beginPath();
        ctx.moveTo(cx + s * r * .42 - r * .2, cy - r * .18);
        ctx.lineTo(cx + s * r * .42 + r * .06, cy - r * .06);
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - r * .1, cy - r * .06); ctx.lineTo(cx + r * .1, cy - r * .06);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    } else if (acc === 'monocle') {
      ctx.beginPath(); ctx.arc(cx + r * .4, cy - r * .06, r * .3, 0, 7);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + r * .62, cy + r * .14); ctx.lineTo(cx + r * .8, cy + r * .5);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
    } else if (acc === 'crown') {
      ctx.save();
      ctx.translate(cx, cy - r * 1.15);
      ctx.beginPath();
      ctx.moveTo(-r * .7, 0); ctx.lineTo(-r * .55, -r * .5); ctx.lineTo(-r * .2, -r * .12);
      ctx.lineTo(0, -r * .62); ctx.lineTo(r * .2, -r * .12); ctx.lineTo(r * .55, -r * .5);
      ctx.lineTo(r * .7, 0); ctx.closePath();
      ctx.fillStyle = '#ffd166'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -r * .22, 4, 0, 7); ctx.fillStyle = '#e74c3c'; ctx.fill();
      ctx.restore();
    } else if (acc === 'chain') {
      ctx.save();
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * .18 + i * (Math.PI * .64 / 6);
        const x = cx + Math.cos(a) * r * .82, y = cy + r * 1.5 + Math.sin(a) * r * .5;
        ctx.beginPath(); ctx.arc(x, y, r * .09, 0, 7);
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
      }
      // 金链坠
      ctx.beginPath();
      ctx.moveTo(cx, cy + r * 1.75);
      ctx.lineTo(cx - r * .18, cy + r * 2.05);
      ctx.lineTo(cx + r * .18, cy + r * 2.05);
      ctx.closePath();
      ctx.fillStyle = '#ffd166'; ctx.fill();
      ctx.strokeStyle = '#8a6320'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    } else if (acc === 'coke') {
      ctx.save();
      ctx.translate(cx + r * 1.25, cy + r * 1.3);
      ctx.rotate(.2);
      D.rr(ctx, -r * .22, -r * .55, r * .44, r * 1.0, 8);
      ctx.fillStyle = '#c0392b'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillRect(-r * .22, -r * .18, r * .44, r * .18);
      D.text(ctx, 'coke', 0, r * .28, { size: 11, align: 'center', color: '#fff' });
      ctx.restore();
    } else if (acc === 'whistle') {
      ctx.save();
      ctx.translate(cx + r * .6, cy + r * 1.45);
      ctx.beginPath(); ctx.arc(0, 0, r * .14, 0, 7);
      ctx.fillStyle = '#c9c9d4'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -r * .14); ctx.lineTo(r * .3, -r * .3);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    } else if (acc === 'ladle') {
      ctx.save();
      ctx.translate(cx + r * 1.05, cy + r * .7);
      ctx.rotate(-.3 + Math.sin(t * 3) * .12);
      ctx.beginPath(); ctx.moveTo(0, r * .6); ctx.lineTo(0, -r * .3);
      ctx.strokeStyle = '#8a8a99'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -r * .34, r * .22, r * .16, 0, 0, 7);
      ctx.fillStyle = '#c9c9d4'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  }

  /* ------------------------------ 立绘 ------------------------------ */
  Art.drawPortrait = function (ctx, id, size, t) {
    const ch = SG.CHARS[id];
    if (!ch || !ch.proc) return;
    const p = ch.proc;
    const r = size * .17;
    const cx = size * .5, cy = size * .44;
    const bob = Math.sin(t * 1.4) * size * .006;

    ctx.save();
    ctx.translate(0, bob);

    // 背景
    const bg = ctx.createRadialGradient(size * .35, size * .3, size * .1, size * .5, size * .5, size * .8);
    bg.addColorStop(0, U.mix(ch.color, '#ffffff', .72));
    bg.addColorStop(1, U.mix(ch.color, '#1a1a1a', .28));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    // 点纹
    ctx.save();
    ctx.globalAlpha = .1;
    ctx.fillStyle = '#fff';
    for (let y = 0; y < size; y += size * .09) {
      for (let x = (y / (size * .09) % 2) * size * .045; x < size; x += size * .09) {
        ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill();
      }
    }
    ctx.restore();

    // 肩膀
    ctx.beginPath();
    ctx.moveTo(cx - r * 2.2, size);
    ctx.quadraticCurveTo(cx - r * 1.85, cy + r * 1.05, cx - r * .8, cy + r * .82);
    ctx.lineTo(cx + r * .8, cy + r * .82);
    ctx.quadraticCurveTo(cx + r * 1.85, cy + r * 1.05, cx + r * 2.2, size);
    ctx.closePath();
    const cg = ctx.createLinearGradient(0, cy + r, 0, size);
    cg.addColorStop(0, U.mix(p.cloth, '#ffffff', .25));
    cg.addColorStop(1, U.mix(p.cloth, '#000000', .25));
    ctx.fillStyle = cg; ctx.fill();
    ctx.lineWidth = size * .016; ctx.strokeStyle = INK; ctx.stroke();
    // 领口
    ctx.beginPath();
    ctx.moveTo(cx - r * .55, cy + r * .84);
    ctx.lineTo(cx, cy + r * 1.35);
    ctx.lineTo(cx + r * .55, cy + r * .84);
    ctx.strokeStyle = U.mix(p.cloth, '#000000', .45);
    ctx.lineWidth = size * .012; ctx.stroke();

    // 脖子
    ctx.beginPath();
    D.rr(ctx, cx - r * .3, cy + r * .5, r * .6, r * .55, r * .16);
    ctx.fillStyle = U.mix(p.skin, '#000000', .12); ctx.fill();
    ctx.lineWidth = size * .012; ctx.strokeStyle = INK; ctx.stroke();

    // 耳朵
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.ellipse(cx + s * r * .99, cy + r * .06, r * .16, r * .24, 0, 0, 7);
      ctx.fillStyle = U.mix(p.skin, '#000000', .08); ctx.fill();
      ctx.lineWidth = size * .012; ctx.strokeStyle = INK; ctx.stroke();
    }

    // 头
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * .93, r * 1.02, 0, 0, 7);
    const fg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    fg.addColorStop(0, U.mix(p.skin, '#ffffff', .22));
    fg.addColorStop(1, U.mix(p.skin, '#000000', .12));
    ctx.fillStyle = fg; ctx.fill();
    ctx.lineWidth = size * .016; ctx.strokeStyle = INK; ctx.stroke();

    // 头发
    hair(ctx, p.style, p.hair, cx, cy, r, t);

    // 眼睛
    const expr = p.expression || 'smile';
    const blink = Math.sin(t * 1.1 + 2) > .97 ? .1 : 1;
    for (let s = -1; s <= 1; s += 2) {
      const ex = cx + s * r * .38, ey = cy + r * .02;
      ctx.beginPath();
      ctx.ellipse(ex, ey, r * .16, r * .19 * blink, 0, 0, 7);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = size * .008; ctx.stroke();
      if (blink > .5) {
        ctx.beginPath();
        ctx.arc(ex + (expr === 'serious' ? 0 : r * .03), ey + r * .02, r * .09, 0, 7);
        ctx.fillStyle = '#2c2118'; ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + r * .01, ey - r * .04, r * .03, 0, 7);
        ctx.fillStyle = '#fff'; ctx.fill();
      }
      // 眉毛
      ctx.beginPath();
      if (expr === 'serious' || expr === 'smug') {
        ctx.moveTo(ex - s * r * .18, ey - r * .36);
        ctx.lineTo(ex + s * r * .16, ey - r * .26);
      } else if (expr === 'sleepy') {
        ctx.moveTo(ex - r * .17, ey - r * .28);
        ctx.quadraticCurveTo(ex, ey - r * .22, ex + r * .17, ey - r * .28);
      } else {
        ctx.moveTo(ex - r * .18, ey - r * .3);
        ctx.quadraticCurveTo(ex, ey - r * .4, ex + r * .18, ey - r * .3);
      }
      ctx.strokeStyle = U.mix(p.hair, '#000000', .2);
      ctx.lineWidth = size * .016 * (expr === 'serious' ? 1.5 : 1);
      ctx.lineCap = 'round'; ctx.stroke();
    }

    // 鼻子
    ctx.beginPath();
    ctx.moveTo(cx, cy + r * .18);
    ctx.quadraticCurveTo(cx + r * .06, cy + r * .3, cx - r * .03, cy + r * .32);
    ctx.strokeStyle = 'rgba(120,70,40,.6)'; ctx.lineWidth = size * .01; ctx.stroke();

    // 嘴
    ctx.beginPath();
    if (expr === 'grin') {
      ctx.moveTo(cx - r * .3, cy + r * .48);
      ctx.quadraticCurveTo(cx, cy + r * .78, cx + r * .3, cy + r * .48);
      ctx.closePath();
      ctx.fillStyle = '#8a3b2e'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = size * .01; ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillRect(cx - r * .24, cy + r * .48, r * .48, r * .1);
    } else if (expr === 'serious') {
      ctx.moveTo(cx - r * .24, cy + r * .56);
      ctx.lineTo(cx + r * .24, cy + r * .52);
      ctx.strokeStyle = INK; ctx.lineWidth = size * .014; ctx.stroke();
    } else if (expr === 'sleepy') {
      ctx.moveTo(cx - r * .16, cy + r * .54);
      ctx.quadraticCurveTo(cx, cy + r * .58, cx + r * .16, cy + r * .52);
      ctx.strokeStyle = INK; ctx.lineWidth = size * .012; ctx.stroke();
      // zzz
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.font = `700 ${size * .08}px "Microsoft YaHei",sans-serif`;
      ctx.fillText('z', cx + r * .75, cy - r * .55 - Math.sin(t * 2) * 4);
      ctx.fillText('z', cx + r * .95, cy - r * .8 - Math.sin(t * 2 + 1) * 4);
    } else {
      ctx.moveTo(cx - r * .22, cy + r * .5);
      ctx.quadraticCurveTo(cx, cy + r * .66, cx + r * .22, cy + r * .5);
      ctx.strokeStyle = INK; ctx.lineWidth = size * .012; ctx.stroke();
    }

    // 腮红
    if (expr !== 'serious') {
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.ellipse(cx + s * r * .62, cy + r * .34, r * .17, r * .1, 0, 0, 7);
        ctx.fillStyle = 'rgba(235,120,120,.35)'; ctx.fill();
      }
    }

    // 配饰
    accessory(ctx, p.accessory, cx, cy, r, t);

    // 边框内阴影
    ctx.save();
    const vg = ctx.createRadialGradient(size * .5, size * .45, size * .25, size * .5, size * .5, size * .72);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,12,4,.35)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, size, size);
    ctx.restore();

    ctx.restore();
  };

  /* 生成 dataURL（用于 <img> 显示） */
  Art.portraitDataURL = function (id, size) {
    size = size || 256;
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    const ctx = cv.getContext('2d');
    Art.drawPortrait(ctx, id, size, 0);
    return cv.toDataURL('image/png');
  };
})(window.SG);
