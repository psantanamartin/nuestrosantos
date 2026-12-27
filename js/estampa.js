/* Estampa del santo: PNG A5 (148 × 210 mm a 300 ppp) dibujado en el navegador, con el arco de herradura del logo. */
Web.estampa = async boton => {
  const { hacer } = Web, d = JSON.parse(document.getElementById('estampa').textContent), rotulo = boton.querySelector('span');
  const W = 874, H = 1240, C = { papel: '#fff', campo: '#a8482a', ocre: '#a3722f', oro: '#f4cf8b', tinta: '#2f2622', suave: '#6b5d55', crema: '#faf3e7' };
  rotulo.textContent = 'Preparando…';
  const cargar = u => new Promise(b => { if (!u) return b(null); const i = new Image; if (/^http/.test(u)) i.crossOrigin = 'anonymous'; i.onload = () => b(i); i.onerror = () => b(null); i.src = Web.url(u) });
  const [foto, simbolo] = await Promise.all([cargar(d.foto), cargar('/marca/figura.svg'), Web.guion('/vendor/qrcode/qrcode.js').catch(() => { }), document.fonts?.load('40px Gelasio', 'Áñ'), document.fonts?.load('italic 26px Gelasio', 'Áñ')]);
  const cv = hacer('canvas', { width: W * 2, height: H * 2 }), x = cv.getContext('2d'); x.scale(2, 2); x.textAlign = 'center';
  const letra = (t, n = '') => { x.font = `${n} ${t}px Gelasio, Georgia, serif` };
  const partir = (t, ancho) => { const L = []; let l = ''; for (const p of t.split(' ')) { if (l && x.measureText(l + ' ' + p).width > ancho) { L.push(l); l = p } else l = l ? l + ' ' + p : p } return [...L, l] };
  const escribir = (t, y, alto, ancho) => { for (const l of partir(t, ancho)) { x.fillText(l, W / 2, y); y += alto } return y };

  x.fillStyle = C.papel; x.fillRect(0, 0, W, H); x.fillStyle = C.campo; x.fillRect(0, 0, W, 560);
  // Arco
  const cx = W / 2, cy = 268, ri = 176, ro = 226, yl = 74, base = 560, ai = Math.asin(yl / ri), ao = Math.asin(yl / ro), N = 13, xi = Math.sqrt(ri * ri - yl * yl), xo = Math.sqrt(ro * ro - yl * yl);
  const luz = () => { x.beginPath(); x.moveTo(cx - xi, base); x.lineTo(cx - xi, cy + yl); x.arc(cx, cy, ri, Math.PI - ai, 2 * Math.PI + ai); x.lineTo(cx + xi, base); x.closePath() };
  luz(); x.fillStyle = foto ? '#7c321b' : C.crema; x.fill(); x.save(); luz(); x.clip();
  if (foto) { const w = 2 * ri, h = base - (cy - ri), k = Math.max(w / foto.naturalWidth, h / foto.naturalHeight), a = foto.naturalWidth * k, b = foto.naturalHeight * k; x.drawImage(foto, cx - a / 2, cy - ri - Math.max(0, b - h) * .12, a, b) }
  else if (simbolo) x.drawImage(simbolo, cx - 115, base - 359, 230, 359);
  x.restore();
  for (let i = 0; i < N; i++) {
    const g = 2.6, A = (r, a, j, s) => -(-a + (i + j) * (Math.PI + 2 * a) / N + s * g / r);
    x.beginPath(); x.arc(cx, cy, ro, A(ro, ao, 0, 1), A(ro, ao, 1, -1), true); x.arc(cx, cy, ri, A(ri, ai, 1, -1), A(ri, ai, 0, 1)); x.closePath(); x.fillStyle = i % 2 ? C.oro : C.crema; x.fill();
  }
  for (const s of [-1, 1]) { const a = s < 0 ? cx - xo - 6 : cx + xi - 6, w = xo - xi + 12; x.fillStyle = C.oro; x.fillRect(a, cy + yl + 5, w, 18); x.fillStyle = C.crema; x.fillRect(a + 6, cy + yl + 28, w - 12, base - cy - yl - 28) }
  // Texto
  let t = 60; do { letra(t, '500'); t -= 4 } while (partir(d.titulo, W - 130).length > 2 && t > 34);
  x.fillStyle = C.campo; let y = escribir(d.titulo, 650, (t + 4) * 1.1, W - 130);
  x.fillStyle = C.suave; letra(25); y = escribir(d.sub, y - 8, 33, W - 150);
  letra(25); x.fillStyle = C.tinta; const linea = [d.lugar, d.vida].filter(Boolean).join(', '); if (linea) y = escribir(linea, y + 4, 33, W - 150);
  if (d.fiesta) y = escribir('Fiesta: ' + d.fiesta, y, 33, W - 150);
  x.fillStyle = C.ocre; x.fillRect(cx - 40, y, 80, 3); y += 50;
  let o = 29; do { letra(o, 'italic'); o-- } while (y + partir(d.oracion, W - 170).length * (o + 1) * 1.42 > H - 160 && o > 18);
  x.fillStyle = C.tinta; escribir(d.oracion, y, (o + 1) * 1.42, W - 170);
  x.fillStyle = C.crema; x.fillRect(0, H - 118, W, 118); x.fillStyle = C.campo; x.textAlign = 'left'; letra(27, '500'); x.fillText('Nuestros Santos', 60, H - 66); x.fillStyle = C.suave; letra(d.url.length > 55 ? 16 : 19); x.fillText(d.url, 60, H - 36);
  if (window.qrcode) { const q = qrcode(0, 'M'); q.addData('https://' + d.url); q.make(); const n = q.getModuleCount(), m = 92 / n; x.fillStyle = C.tinta; for (let i = 0; i < n; i++)for (let j = 0; j < n; j++)if (q.isDark(i, j)) x.fillRect(W - 60 - 92 + j * m, H - 105 + i * m, m + .1, m + .1) }

  const pieza = await new Promise(b => cv.toBlob(b, 'image/png')), dir = URL.createObjectURL(pieza), fichero = new File([pieza], d.archivo, { type: 'image/png' });
  rotulo.textContent = 'Estampa';
  const botones = hacer('div', { className: 'botones' }, hacer('a', { className: 'boton', href: dir, download: d.archivo, textContent: 'Descargar' }));
  if (navigator.canShare?.({ files: [fichero] })) { const b = hacer('button', { type: 'button', className: 'boton', textContent: 'Compartir' }); b.onclick = () => navigator.share({ files: [fichero], title: d.titulo }).catch(() => { }); botones.append(b) }
  Web.visor(hacer('img', { src: dir, alt: 'Estampa de ' + d.titulo }), botones);
};
