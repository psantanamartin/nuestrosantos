/* Mapas con Leaflet. El fondo son los límites de países y provincias guardados en la web: no se piden mapas a terceros. */
{
  const COLOR = { nacimiento: ['#f4cf8b', '#f4cf8b'], muerte: ['#1f5f66', '#86cbd0'], sepulcro: ['#2f2622', '#f3ebe4'] }, NOMBRE = { nacimiento: 'Nacimiento', muerte: 'Muerte', sepulcro: 'Sepulcro' };
  const ESPANA = [[35.8, -9.6], [43.9, 4.5]];
  const crear = e => { const m = L.map(e, { scrollWheelZoom: false, zoomSnap: .25, minZoom: 1, maxZoom: 11, worldCopyJump: true, attributionControl: false }); m.on('click', () => m.scrollWheelZoom.enable()); m.on('mouseout', () => m.scrollWheelZoom.disable());
    // Con el dedo, la página se desliza y el mapa se mueve con dos: si no, atrapa a quien solo quiere bajar
    if (matchMedia('(pointer: coarse)').matches) {
      m.dragging.disable(); let reloj;
      const nota = Web.hacer('div', { className: 'dos-dedos', textContent: 'Usa dos dedos para mover el mapa', hidden: true }); e.append(nota);
      e.addEventListener('touchmove', t => { if (t.touches.length > 1) return nota.hidden = true; nota.hidden = false; clearTimeout(reloj); reloj = setTimeout(() => { nota.hidden = true }, 1200) }, { passive: true });
    }
    L.control.attribution({ prefix: 'Leaflet' }).addAttribution('IGN, Natural Earth').addTo(m); return m };
  const c = t => COLOR[t][+Web.oscuro()];
  async function fondo(m, tonos) {
    const [paises, provincias, cuenta] = await Promise.all([Web.datos('paises.json'), Web.datos('limites.json'), Web.datos('provincias.json')]);
    const css = v => { const s = document.createElement('i'); s.style.color = `var(${v})`; document.body.append(s); const r = getComputedStyle(s).color; s.remove(); return r };
    const tierra = css('--fondo'), linea = css('--linea'), T = [0, 1, 2, 3, 4].map(i => css('--t' + i));
    if (!m.getPane('fondo')) m.createPane('fondo').style.zIndex = 250;
    const a = L.geoJSON(paises, { pane: 'fondo', interactive: false, style: { color: linea, weight: 1, fillColor: tierra, fillOpacity: 1 } }).addTo(m);
    const b = L.geoJSON(provincias, {
      pane: 'fondo', interactive: !!tonos,
      style: f => { const n = cuenta[f.properties.c][2]; return { color: tonos ? tierra : linea, weight: 1, fillOpacity: 1, fillColor: tonos ? T[!n ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3] : T[0] } },
      onEachFeature: (f, l) => { if (tonos) { const [n, , k] = cuenta[f.properties.c]; l.bindTooltip(`${n}: ${Web.plural(k)}`, { sticky: true }) } }
    }).addTo(m);
    return [a, b];
  }
  const punto = (g, t, r) => L.circleMarker(g, { radius: r, color: Web.oscuro() ? '#1a1411' : '#7c321b', weight: 1.5, fillColor: c(t), fillOpacity: .94 });

  Web.alCargar.push(() => {
    const { $, $$, hacer } = Web;
    /* Mapa de una ficha */
    const e = $('.mapa-ficha');
    if (e) {
      const poner = async () => {
        const P = JSON.parse(e.dataset.puntos), m = crear(e), sitios = new Map;
        for (const [a, o, t, l] of P) { const k = a.toFixed(2) + ',' + o.toFixed(2); if (!sitios.has(k)) sitios.set(k, { g: [a, o], x: [] }); sitios.get(k).x.push([t, l]) }
        const g = [...sitios.values()].map(s => s.g);
        if (g.length > 1) m.fitBounds(g, { padding: [56, 56], maxZoom: 8 }); else m.setView(g[0], 7);
        await fondo(m).catch(() => { });
        const rotulos = [];
        for (const s of sitios.values()) {
          const caja = hacer('div', {}, ...s.x.map(([t, l]) => hacer('div', { textContent: `${NOMBRE[t]}: ${l}` })));
          const p = punto(s.g, s.x[0][0], 9).addTo(m).bindPopup(caja).bindTooltip(s.x.map(x => NOMBRE[x[0]]).filter((x, i, l) => l.indexOf(x) == i).join(', '), { permanent: sitios.size < 5, direction: 'top', offset: [0, -8] });
          if (sitios.size < 5) rotulos.push(p.getTooltip());
        }
        // Cada rótulo va encima, debajo o a un lado del punto: gana la combinación en que ninguno se sale, tapa a otro ni tapa un punto
        const LADOS = { top: [0, -8], bottom: [0, 8], left: [-8, 0], right: [8, 0] };
        const colocar = () => {
          if (!e.isConnected || !rotulos.length) return;
          const caja = e.getBoundingClientRect(), poner = (r, lado) => { Object.assign(r.options, { direction: lado, offset: L.point(LADOS[lado]) }); r.update() };
          const pisa = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
          const puntos = g.map(x => { const q = m.latLngToContainerPoint(x); return { left: caja.left + q.x - 9, right: caja.left + q.x + 9, top: caja.top + q.y - 9, bottom: caja.top + q.y + 9 } });
          const sitio = rotulos.map((r, i) => Object.keys(LADOS).map((lado, n) => {
            poner(r, lado); const t = r.getElement().getBoundingClientRect();
            const fuera = t.width * t.height - pisa(t, { left: caja.left + 2, right: caja.right - 2, top: caja.top + 2, bottom: caja.bottom - 2 });
            return { lado, t, coste: n + fuera * 3 + puntos.reduce((s, q, k) => s + (k == i ? 0 : pisa(t, q) * 2), 0) };
          }));
          const mejor = sitio.reduce((lista, lados) => lista.flatMap(([c, l]) => lados.map(x => [c + x.coste + l.reduce((s, y) => s + pisa(x.t, y.t), 0), [...l, x]])), [[0, []]]).sort((a, b) => a[0] - b[0])[0][1];
          rotulos.forEach((r, i) => poner(r, mejor[i].lado));
        };
        colocar(); m.on('zoomend', colocar); document.fonts?.ready.then(colocar); Web.recolocarMapa = () => { if (e.isConnected) { m.invalidateSize(); colocar() } };
      };
      // Se dibuja cuando se acerca a la pantalla: los datos del fondo pesan
      new IntersectionObserver((l, v) => { if (l.some(x => x.isIntersecting)) { v.disconnect(); poner() } }, { rootMargin: '400px' }).observe(e);
    }
    /* Mapa general */
    const G = $('#mapa-general');
    if (!G) return;
    const m = crear(G); m.fitBounds(ESPANA);
    const pedidas = (Web.consulta().get('capas') || 'nacimiento').split(','), capas = {};
    let capasFondo = [];
    const boton = t => $(`[data-capa=${t}]`);
    Web.datos('mapa.json').then(async d => {
      capasFondo = await fondo(m, true).catch(() => []);
      const pintar = () => {
        for (const t in COLOR) {
          capas[t]?.remove(); capas[t] = L.layerGroup();
          const sitios = d.filter(x => x.tipo == t).sort((a, b) => b.s.length - a.s.length), lejos = innerWidth < 700 ? 36 : 28, juntos = [];
          for (const p of sitios) {
            p.xy = m.latLngToLayerPoint([p.lat, p.lon]);
            p.caja = () => hacer('div', {}, hacer('b', { textContent: p.n }), hacer('div', { textContent: `${NOMBRE[t]}, ${Web.plural(p.s.length)}` }), hacer('ul', {}, ...p.s.map(([u, n]) => hacer('li', {}, hacer('a', { href: Web.url(`/santo/${u}.html`), textContent: n })))));
            const g = m.getZoom() < 9.5 && juntos.find(g => g[0].xy.distanceTo(p.xy) < lejos);
            if (g) g.push(p); else juntos.push([p]);
          }
          for (const g of juntos) {
            const p = g[0], n = new Set(g.flatMap(x => x.s.map(y => y[0]))).size;
            if (g.length == 1 && n == 1) { punto([p.lat, p.lon], t, 8).bindPopup(p.caja).bindTooltip(`${p.n}: 1`).addTo(capas[t]); continue }
            const lado = 24 + Math.min(14, Math.sqrt(n) * 2), texto = g.length == 1 ? `${p.n}: ${Web.plural(n)}` : `${p.n} y ${g.length - 1} ${g.length == 2 ? 'lugar' : 'lugares'} más: ${Web.plural(n)}`;
            const k = L.marker([p.lat, p.lon], { icon: L.divIcon({ className: 'cuenta', html: n, iconSize: [lado, lado] }), alt: texto, title: texto, keyboard: true }).addTo(capas[t]);
            k.on('add', () => { const x = k.getElement(); x.style.background = c(t); x.style.color = t == 'nacimiento' || Web.oscuro() ? '#2f2622' : '#fff'; x.setAttribute('aria-label', texto) });
            if (g.length == 1) k.bindPopup(p.caja); else k.on('click', () => m.fitBounds(L.latLngBounds(g.map(x => [x.lat, x.lon])).pad(.25), { maxZoom: Math.max(m.getZoom() + 1.5, 9.5) }));
          }
          boton(t).style.boxShadow = `inset 0 -5px ${c(t)}`;
          if (boton(t).getAttribute('aria-pressed') == 'true') capas[t].addTo(m);
        }
      };
      for (const t in COLOR) { boton(t).setAttribute('aria-pressed', String(pedidas.includes(t))); boton(t).onclick = () => { const si = boton(t).getAttribute('aria-pressed') != 'true'; boton(t).setAttribute('aria-pressed', String(si)); if (si) capas[t].addTo(m); else capas[t].remove(); Web.poner('capas=' + Object.keys(COLOR).filter(x => boton(x).getAttribute('aria-pressed') == 'true').join(',')) } }
      pintar(); m.on('zoomend', pintar);
      Web.repintarMapa = async () => { if (!G.isConnected) return; capasFondo.forEach(x => x.remove()); capasFondo = await fondo(m, true); pintar() };
      $('#lugares').append(...[...new Set(d.map(p => p.n))].sort((a, b) => a.localeCompare(b, 'es')).map(n => hacer('option', { value: n })));
      const buscar = () => {
        const q = Web.norma($('#lugar').value.trim()); if (q.length < 3) return;
        const p = d.filter(x => Web.norma(x.n).startsWith(q)).sort((a, b) => (boton(b.tipo).getAttribute('aria-pressed') == 'true') - (boton(a.tipo).getAttribute('aria-pressed') == 'true'))[0];
        if (!p) return $('#lugar').setCustomValidity('No hay ningún santo en ese lugar'), $('#lugar').reportValidity();
        if (boton(p.tipo).getAttribute('aria-pressed') != 'true') boton(p.tipo).click();
        m.setView([p.lat, p.lon], 8.5); L.popup().setLatLng([p.lat, p.lon]).setContent(p.caja()).openOn(m);
      };
      $('#lugar').addEventListener('input', e => { e.target.setCustomValidity(''); if (d.some(p => p.n == e.target.value)) buscar() });
      $('#ir-a').addEventListener('submit', e => { e.preventDefault(); buscar() });
      $$('[data-vista-mapa]').forEach(b => b.addEventListener('click', () => b.dataset.vistaMapa == 'mundo' ? m.fitBounds([[-35, -125], [58, 142]]) : m.fitBounds(ESPANA)));
    }).catch(() => { G.textContent = 'No se ha podido cargar el mapa. Vuelve a abrir la página.' });
  });
}
