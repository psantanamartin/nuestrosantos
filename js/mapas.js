/* Mapas con Leaflet. El fondo son los límites de países y provincias guardados en la web: no se piden mapas a terceros. */
{
  const COLOR = { nacimiento: ['#f4cf8b', '#f4cf8b'], muerte: ['#1f5f66', '#86cbd0'], sepulcro: ['#2f2622', '#f3ebe4'] }, NOMBRE = { nacimiento: 'Nacimiento', muerte: 'Muerte', sepulcro: 'Sepulcro' };
  const ESPANA = [[35.8, -9.6], [43.9, 4.5]];
  const crear = e => { const m = L.map(e, { scrollWheelZoom: false, zoomSnap: .25, minZoom: 1, maxZoom: 11, worldCopyJump: true, attributionControl: false }); m.on('click', () => m.scrollWheelZoom.enable()); m.on('mouseout', () => m.scrollWheelZoom.disable()); L.control.attribution({ prefix: 'Leaflet' }).addAttribution('IGN, Natural Earth').addTo(m); return m };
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
        for (const s of sitios.values()) {
          const caja = hacer('div', {}, ...s.x.map(([t, l]) => hacer('div', { textContent: `${NOMBRE[t]}: ${l}` })));
          punto(s.g, s.x[0][0], 9).addTo(m).bindPopup(caja).bindTooltip(s.x.map(x => NOMBRE[x[0]]).filter((x, i, l) => l.indexOf(x) == i).join(', '), { permanent: sitios.size < 5, direction: 'top', offset: [0, -8] });
        }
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
          for (const p of d.filter(x => x.tipo == t).sort((a, b) => b.s.length - a.s.length)) {
            const caja = hacer('div', {}, hacer('b', { textContent: p.n }), hacer('div', { textContent: `${NOMBRE[t]}, ${Web.plural(p.s.length)}` }), hacer('ul', {}, ...p.s.map(([u, n]) => hacer('li', {}, hacer('a', { href: Web.url(`/santo/${u}.html`), textContent: n })))));
            p.marca = punto([p.lat, p.lon], t, (5 + Math.sqrt(p.s.length) * 3) * (innerWidth < 700 ? .6 : 1)).bindPopup(caja).bindTooltip(`${p.n}: ${p.s.length}`).addTo(capas[t]);
          }
          boton(t).style.boxShadow = `inset 0 -5px ${c(t)}`;
          if (boton(t).getAttribute('aria-pressed') == 'true') capas[t].addTo(m);
        }
      };
      for (const t in COLOR) { boton(t).setAttribute('aria-pressed', String(pedidas.includes(t))); boton(t).onclick = () => { const si = boton(t).getAttribute('aria-pressed') != 'true'; boton(t).setAttribute('aria-pressed', String(si)); if (si) capas[t].addTo(m); else capas[t].remove(); Web.poner('capas=' + Object.keys(COLOR).filter(x => boton(x).getAttribute('aria-pressed') == 'true').join(',')) } }
      pintar();
      Web.repintarMapa = async () => { if (!G.isConnected) return; capasFondo.forEach(x => x.remove()); capasFondo = await fondo(m, true); pintar() };
      $('#lugares').append(...[...new Set(d.map(p => p.n))].sort((a, b) => a.localeCompare(b, 'es')).map(n => hacer('option', { value: n })));
      const buscar = () => {
        const q = Web.norma($('#lugar').value.trim()); if (q.length < 3) return;
        const p = d.filter(x => Web.norma(x.n).startsWith(q)).sort((a, b) => (boton(b.tipo).getAttribute('aria-pressed') == 'true') - (boton(a.tipo).getAttribute('aria-pressed') == 'true'))[0];
        if (!p) return $('#lugar').setCustomValidity('No hay ningún santo en ese lugar'), $('#lugar').reportValidity();
        if (boton(p.tipo).getAttribute('aria-pressed') != 'true') boton(p.tipo).click();
        m.setView([p.lat, p.lon], 8.5); p.marca.openPopup();
      };
      $('#lugar').addEventListener('input', e => { e.target.setCustomValidity(''); if (d.some(p => p.n == e.target.value)) buscar() });
      $('#ir-a').addEventListener('submit', e => { e.preventDefault(); buscar() });
      $$('[data-vista-mapa]').forEach(b => b.addEventListener('click', () => b.dataset.vistaMapa == 'mundo' ? m.fitBounds([[-35, -125], [58, 142]]) : m.fitBounds(ESPANA)));
    }).catch(() => { G.textContent = 'No se ha podido cargar el mapa. Vuelve a abrir la página.' });
  });
}
