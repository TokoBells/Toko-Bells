/**
 * Generate a high-DPI transparent PNG data URL for the official Toko Bells
 * round rubber stamp ("DISAHKAN").
 */
export function createOfficialStampDataUrl(storeName = 'Toko Bells'): string {
  const size = 360;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const cx = size / 2;
  const cy = size / 2;
  const ink = '#1e40af';

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-11 * Math.PI) / 180);
  ctx.globalAlpha = 0.78;
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;

  // Outer thick circle
  ctx.beginPath();
  ctx.arc(0, 0, 148, 0, Math.PI * 2);
  ctx.lineWidth = 8;
  ctx.stroke();

  // Outer thin inner ring
  ctx.beginPath();
  ctx.arc(0, 0, 134, 0, Math.PI * 2);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner circle
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Helper to draw text along a circular arc
  const drawArcText = (text: string, radius: number, startAngle: number, step: number, flipBottom: boolean) => {
    ctx.save();
    ctx.font = '700 23px "Helvetica", "Arial", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = text.split('');
    const total = (chars.length - 1) * step;
    chars.forEach((ch, idx) => {
      const angle = startAngle - total / 2 + idx * step;
      ctx.save();
      if (flipBottom) {
        ctx.rotate(angle - Math.PI / 2);
        ctx.translate(0, radius);
        ctx.rotate(Math.PI);
        ctx.fillText(ch, 0, 0);
      } else {
        ctx.rotate(angle + Math.PI / 2);
        ctx.translate(0, -radius);
        ctx.fillText(ch, 0, 0);
      }
      ctx.restore();
    });
    ctx.restore();
  };

  const upperStore = (storeName || 'Toko Bells').toUpperCase().slice(0, 18);
  const topStep = Math.min(0.16, 1.8 / Math.max(upperStore.length, 6));
  drawArcText(upperStore, 113, -Math.PI / 2, topStep, false);

  const bottomText = 'DIVISI PURCHASING';
  drawArcText(bottomText, 113, Math.PI / 2, -0.115, true);

  // Side stars at 9 o'clock and 3 o'clock
  ctx.font = '700 20px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', -113, 2);
  ctx.fillText('★', 113, 2);

  // Center banner lines
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-88, -26);
  ctx.lineTo(88, -26);
  ctx.moveTo(-88, 26);
  ctx.lineTo(88, 26);
  ctx.stroke();

  // Center text
  ctx.font = '800 30px "Helvetica", "Arial", sans-serif';
  ctx.fillText('DISAHKAN', 0, 2);

  ctx.font = '700 13px "Helvetica", "Arial", sans-serif';
  ctx.fillText('PEMILIK TOKO', 0, -45);
  ctx.fillText('★  OFFICIAL  ★', 0, 47);

  ctx.restore();
  return canvas.toDataURL('image/png');
}

/**
 * Generate a high-DPI transparent PNG data URL for the owner's automatic
 * handwritten cursive signature ("Aulia Miftah Az-Zahra").
 */
export function createOwnerSignatureDataUrl(): string {
  const w = 480;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.strokeStyle = '#0f172a';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Stylized capital "A" loop
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(58, 126);
  ctx.bezierCurveTo(68, 88, 92, 34, 118, 24);
  ctx.bezierCurveTo(132, 18, 134, 48, 126, 98);
  ctx.bezierCurveTo(123, 114, 132, 114, 146, 96);
  ctx.stroke();

  // Crossbar swooping smoothly into "u-l-i-a"
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(64, 88);
  ctx.bezierCurveTo(92, 74, 128, 72, 152, 82);
  ctx.bezierCurveTo(160, 86, 156, 108, 168, 106);
  ctx.bezierCurveTo(180, 104, 184, 78, 190, 74);
  // "l" tall loop
  ctx.bezierCurveTo(196, 68, 208, 30, 218, 28);
  ctx.bezierCurveTo(228, 26, 218, 66, 210, 96);
  ctx.bezierCurveTo(205, 112, 222, 112, 238, 92);
  // "i" + "a" flowing cursive
  ctx.bezierCurveTo(246, 82, 250, 76, 252, 84);
  ctx.bezierCurveTo(254, 96, 252, 108, 264, 106);
  ctx.bezierCurveTo(278, 104, 288, 76, 304, 78);
  ctx.bezierCurveTo(318, 80, 312, 108, 294, 108);
  ctx.bezierCurveTo(278, 108, 286, 78, 304, 78);
  ctx.bezierCurveTo(318, 78, 322, 102, 336, 104);
  // Trailing flourish for "M. A."
  ctx.bezierCurveTo(356, 106, 378, 66, 396, 54);
  ctx.bezierCurveTo(408, 46, 404, 74, 392, 92);
  ctx.bezierCurveTo(386, 100, 412, 94, 434, 80);
  ctx.stroke();

  // Subtle dot over "i"
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(255, 62, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Confident calligraphic underline swash
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(86, 128);
  ctx.bezierCurveTo(185, 118, 315, 115, 424, 119);
  ctx.stroke();

  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(156, 137);
  ctx.bezierCurveTo(232, 131, 316, 129, 386, 131);
  ctx.stroke();

  return canvas.toDataURL('image/png');
}
