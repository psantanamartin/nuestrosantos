/* Nuestros Santos: lo común a todas las páginas.
   Cada función de Web.alCargar se ejecuta al abrir una página. La vista previa (web/vista.py) las repite
   al cambiar de página y sustituye Web.url, Web.ir, Web.consulta y Web.poner. */
window.Web = Object.assign({
  url: u => u,
  ir: u => { location.href = u },
  consulta: () => new URLSearchParams(location.search),
  poner: q => history.replaceState(null, '', location.pathname + (q ? '?' + q : '')),
  ruta: () => location.pathname,
  alCargar: []
}, window.Web);

{
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
  const guardado = (c, v) => { try { if (v === undefined) return localStorage.getItem(c); if (v === null) localStorage.removeItem(c); else localStorage.setItem(c, v) } catch (e) { return null } };
  const hacer = (etiqueta, props = {}, ...hijos) => { const e = Object.assign(document.createElement(etiqueta), props); e.append(...hijos); return e };
  const cache = {};
  const datos = n => cache[n] ??= fetch(Web.url('/datos/' + n)).then(r => { if (!r.ok) throw Error(n); return r.json() }).catch(e => { delete cache[n]; throw e });
  const guion = u => cache[u] ??= new Promise((bien, mal) => document.head.append(hacer('script', { src: Web.url(u), onload: bien, onerror: mal })));
  const norma = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Iguala lo que suena igual: Jimena y Gimena, Vallester y Ballester, Ignacio e Ignasio, Javier y Xavier
  const sonido = t => norma(t).replace(/ll|y/g, 'i').replace(/ch/g, '#').replace(/h/g, '').replace(/v/g, 'b').replace(/[jx]/g, 'g').replace(/c(?=[ei])|z/g, 's').replace(/qu|k/g, 'c').replace(/(.)\1/g, '$1');
  const palabras = t => { const p = norma(t).split(/[^a-z0-9ñ]+/).filter(Boolean), u = p.filter(x => !/^(de|del|el|la|las|los|y|e|san|santa|santo|santos|santas|patron|patrona|patrono|patrones|patronos|fiesta)$/.test(x)); return u.length ? u : p };
  const dia = f => `${f[1]} de ${MESES[f[0] - 1]}`;
  const mini = (s, clase = 'mini') => s.i ? hacer('img', { className: clase, src: Web.url(s.i), alt: '', loading: 'lazy' }) : hacer('span', { className: clase + ' hueco' });
  const plural = n => `${n} ${n == 1 ? 'santo' : 'santos'}`;
  const santos = () => datos('indice.json').then(d => { for (const s of d) if (!s.z) { s.z = norma([s.t, s.l, s.p, (s.o || []).join(' '), s.e].join(' | ')); s.w = sonido(s.z); s.zt = norma(s.t) } return d });
  // Nombres en otras lenguas y regiones, que en las fichas figuran por su nombre en castellano o por sus provincias
  const OTROS = { lleida: 'lerida', girona: 'gerona', ourense: 'orense', bizkaia: 'vizcaya', gipuzkoa: 'guipuzcoa', araba: 'alava', nafarroa: 'navarra', iruna: 'pamplona', gasteiz: 'vitoria', donostia: 'san sebastian', alacant: 'alicante', castello: 'castellon', elx: 'elche', xativa: 'jativa', sagunt: 'sagunto', oviedo: 'asturias', santander: 'cantabria', vitoria: 'alava', pamplona: 'navarra', logrono: 'rioja', mallorca: 'baleares', menorca: 'baleares',
    josep: 'jose', joan: 'juan', lluis: 'luis', pere: 'pedro', pau: 'pablo', miquel: 'miguel', francesc: 'francisco', antoni: 'antonio', vicent: 'vicente', ramon: 'raimundo', jaume: 'jaime', eularia: 'eulalia', beltran: 'bertran', borgia: 'borja', loiola: 'loyola',
    galicia: 'coruna lugo orense pontevedra', cataluna: 'barcelona gerona lerida tarragona', catalunya: 'barcelona gerona lerida tarragona', aragon: 'huesca teruel zaragoza', euskadi: 'alava guipuzcoa vizcaya', vasco: 'alava guipuzcoa vizcaya', andalucia: 'almeria cadiz cordoba granada huelva jaen malaga sevilla', extremadura: 'badajoz caceres', canarias: 'palmas tenerife' };
  const formas = x => [x, ...(OTROS[x] ? OTROS[x] == 'san sebastian' ? [OTROS[x]] : OTROS[x].split(' ') : [])];
  const casa = (s, p) => p.every(x => formas(x).some(y => s.z.includes(y) || (y.length > 3 && s.w.includes(sonido(y)))));
  // Sin plural ni género: labradores, franciscana. Solo se usa si la búsqueda tal cual no da nada
  const raiz = x => { const r = x.length > 5 ? x.replace(/(?<=[rnldz])es$|s$/, '').replace(/[aeo]$/, '') : x; return r.length > 3 ? r : x };
  const fechaDe = t => { const m = norma(t).match(/^\s*(\d{1,2})\s*(?:de\s+|\/|-|\s)\s*([a-z]+|\d{1,2})\s*$/); if (!m) return null; const mes = /\d/.test(m[2]) ? +m[2] : MESES.findIndex(x => x == m[2] || (m[2].length == 3 && x.startsWith(m[2]))) + 1; return mes > 0 && mes < 13 ? [mes, +m[1]] : null };
  const hallar = (d, texto) => {
    const f = fechaDe(texto); if (f) return d.filter(s => s.f && s.f[0] == f[0] && s.f[1] == f[1]);
    const p = palabras(texto), r = d.filter(s => casa(s, p));
    return r.length ? r : d.filter(s => casa(s, p.map(raiz)));
  };
  const distancia = (a, b) => { let f = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(g[j - 1] + 1, f[j] + 1, f[j - 1] + (a[i - 1] != b[j - 1])); f = g } return f[b.length] };
  /* Nombres parecidos a lo escrito, para cuando no hay resultados */
  const parecidos = (d, texto) => {
    const p = palabras(texto).filter(x => x.length > 3).map(sonido); if (!p.length || fechaDe(texto)) return [];
    return d.map(s => { const n = palabras(s.t).map(sonido); return [p.reduce((a, x) => a + Math.min(...n.map(y => distancia(x, y) / Math.max(x.length, y.length))), 0) / p.length, s] })
      .filter(x => x[0] <= .34).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
  };
  const parecido = (s, p) => p.every(x => s.zt.split(' ').some(t => t.startsWith(x))) ? 0 : p.every(x => s.zt.includes(x) || formas(x).some(y => sonido(s.t).includes(sonido(y)))) ? 1 : p.every(x => norma(s.l).includes(x)) ? 2 : 3;
  Object.assign(Web, { $, $$, hacer, datos, guion, norma, palabras, dia, mini, plural, santos, hallar, parecidos, parecido, guardado, MESES });

  const mis = () => { try { return JSON.parse(guardado('mis-santos')) || [] } catch (e) { return [] } };
  const aviso = (boton, texto) => { const s = $('span', boton), t = s.textContent; s.textContent = texto; setTimeout(() => { s.textContent = t }, 2000) };
  const copiar = (texto, boton, hecho) => navigator.clipboard?.writeText(texto).then(() => aviso(boton, hecho), () => visor(hacer('p', { textContent: texto })));

  function visor(...contenido) {
    const antes = document.activeElement, cerrar = hacer('button', { type: 'button', className: 'cerrar', textContent: '×', ariaLabel: 'Cerrar' });
    const caja = hacer('div', { className: 'visor' }, ...contenido, cerrar);
    caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true');
    const fin = () => { caja.remove(); removeEventListener('keydown', tecla); antes?.focus?.() };
    const tecla = e => { if (e.key == 'Escape') fin(); if (e.key == 'Tab') { const f = $$('a,button', caja), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus() } };
    caja.addEventListener('click', e => { if (e.target == caja || e.target == cerrar) fin() });
    addEventListener('keydown', tecla); document.body.append(caja); cerrar.focus();
  }
  Web.visor = visor;

  /* Sugerencias al escribir */
  function sugerir(campo) {
    const caja = hacer('ul', { className: 'sugerencias', id: 'sugerencias-' + campo.id, hidden: true });
    let activa = -1;
    caja.setAttribute('role', 'listbox'); campo.setAttribute('role', 'combobox'); campo.setAttribute('aria-controls', caja.id); campo.setAttribute('aria-expanded', 'false');
    campo.parentNode.append(caja);
    const cerrar = () => { caja.hidden = true; activa = -1; campo.setAttribute('aria-expanded', 'false'); campo.removeAttribute('aria-activedescendant') };
    const poner = async () => {
      const texto = campo.value, p = palabras(texto);
      if (p.join('').length < 2) return cerrar();
      const sin = p.flatMap(x => formas(x).length == 2 ? [formas(x)[1]] : [x]);
      const [d, a] = await Promise.all([santos(), datos('atajos.json')]);
      if (campo.value != texto) return;
      const suyos = hallar(d, texto).sort((x, y) => parecido(x, p) - parecido(y, p) || (x.n < y.n ? -1 : 1));
      const sitios = a.filter(x => [p, sin].some(l => l.every(w => norma(x.n).includes(w)))).sort((x, y) => norma(y.n).startsWith(p[0]) - norma(x.n).startsWith(p[0]) || y.c - x.c).slice(0, 3);
      const filas = [...suyos.slice(0, 6).map(s => [`/santo/${s.u}.html`, s.t, [s.v && 'Vinculado a España', s.f && dia(s.f), s.l].filter(Boolean).join(' · '), mini(s)]),
        ...sitios.map(x => [x.u, x.n, `${x.t}${x.d && x.d != x.n ? ' de ' + x.d : ''}, ${plural(x.c)}`])];
      if (suyos.length > 6) filas.push(['/santos.html?q=' + encodeURIComponent(texto), `Ver los ${suyos.length} santos`, '']);
      caja.replaceChildren(...filas.map(([u, t, det, im], i) => { const li = hacer('li', { id: caja.id + i }, hacer('a', { href: Web.url(u), tabIndex: -1 }, ...(im ? [im] : []), hacer('span', {}, t, hacer('small', { textContent: det })))); li.firstChild.dataset.ruta = u; li.setAttribute('role', 'option'); return li }));
      caja.hidden = !filas.length; activa = -1; campo.setAttribute('aria-expanded', String(!!filas.length));
    };
    campo.addEventListener('input', () => poner().catch(cerrar));
    campo.addEventListener('focus', () => { santos().catch(() => { }) }, { once: true });
    campo.addEventListener('blur', () => setTimeout(cerrar, 200));
    campo.addEventListener('keydown', e => {
      const f = [...caja.children];
      if (caja.hidden || !f.length) return;
      if (e.key == 'Escape') return cerrar();
      if (e.key == 'Enter' && activa >= 0) { e.preventDefault(); return Web.ir(f[activa].firstChild.dataset.ruta) }
      if (e.key != 'ArrowDown' && e.key != 'ArrowUp') return;
      e.preventDefault(); activa = (activa + (e.key == 'ArrowDown' ? 1 : -1) + f.length) % f.length;
      f.forEach((li, i) => li.setAttribute('aria-selected', String(i == activa))); f[activa].scrollIntoView({ block: 'nearest' }); campo.setAttribute('aria-activedescendant', f[activa].id);
    });
  }

  // Una imagen que no llega (Wikimedia caída o bloqueada) deja su hueco con la figura del logo
  const falta = im => {
    if (im.hasAttribute('data-ampliar')) { im.parentNode.classList.add('sin'); im.replaceWith(hacer('img', { src: Web.url('/marca/simbolo-color.svg'), alt: '', width: 216, height: 232 })) }
    else if (/mini|media|nicho/.test(im.className)) im.replaceWith(hacer('span', { className: im.className + ' hueco' }));
  };
  document.addEventListener('error', e => { if (e.target.tagName == 'IMG') falta(e.target) }, true);

  /* Lo que se escucha una sola vez, aunque cambie la página */
  document.addEventListener('click', e => {
    const en = s => e.target.closest?.(s);
    let b;
    const globo = $('#globo');
    if (globo) { globo.remove(); if (en('.glosa')?.dataset.abierta) { delete en('.glosa').dataset.abierta; return } }
    if (b = en('.glosa')) {
      const r = b.getBoundingClientRect(), g = hacer('div', { id: 'globo', textContent: b.dataset.glosa, role: 'status' });
      b.dataset.abierta = 1; document.body.append(g);
      g.style.left = Math.max(12, Math.min(r.left, innerWidth - g.offsetWidth - 12)) + scrollX + 'px'; g.style.top = r.bottom + scrollY + 8 + 'px';
    } else if (en('[data-azar]')) { e.preventDefault(); santos().then(t => { const d = t.filter(s => !s.v); Web.ir(`/santo/${d[Math.floor(Math.random() * d.length)].u}.html`) }) }
    else if (b = en('[data-compartir]')) {
      if (navigator.share) navigator.share({ title: b.dataset.titulo, url: b.dataset.compartir }).catch(x => { if (x.name != 'AbortError') copiar(b.dataset.compartir, b, 'Enlace copiado') });
      else copiar(b.dataset.compartir, b, 'Enlace copiado');
    } else if (b = en('[data-citar]')) {
      const h = new Date;
      copiar(`«${b.dataset.citar}», Nuestros Santos, ${b.dataset.url} (consulta: ${h.getDate()} de ${MESES[h.getMonth()]} de ${h.getFullYear()}).`, b, 'Cita copiada');
    } else if (b = en('[data-guardar]')) {
      const l = mis(), i = l.indexOf(b.dataset.guardar);
      if (i < 0) l.push(b.dataset.guardar); else l.splice(i, 1);
      guardado('mis-santos', JSON.stringify(l)); rotular();
    } else if (b = en('[data-estampa]')) guion('/js/estampa.js').then(() => Web.estampa(b)).catch(() => aviso(b, 'No se ha podido'));
    else if (b = en('[data-ampliar]')) visor(hacer('img', { src: b.src, alt: b.alt }), hacer('p', { textContent: $('figcaption', b.parentNode)?.textContent || '' }));
    else if (b = en('button[data-letra]')) {
      const n = Math.max(0, Math.min(2, (+document.documentElement.dataset.letra || 0) + +b.dataset.letra));
      if (n) document.documentElement.dataset.letra = n; else delete document.documentElement.dataset.letra;
      guardado('letra', n || null); letra();
    } else if (en('#tema')) { const t = oscuro() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; guardado('tema', t); tema(); Web.repintarMapa?.() }
    else if (b = en('.letra')) {
      const n = ((+document.documentElement.dataset.letra || 0) + 1) % 3;
      if (n) document.documentElement.dataset.letra = n; else delete document.documentElement.dataset.letra;
      guardado('letra', n || null); letra();
    } else if (en('#arriba')) scrollTo({ top: 0, behavior: 'smooth' });
    else if (b = en('.lupa')) {
      e.preventDefault();
      const propio = $('main #q');
      if (propio) { propio.scrollIntoView({ block: 'center' }); return propio.focus({ preventScroll: true }) }
      if ($('#panel')) return $('#panel').remove();
      const campo = hacer('input', { type: 'search', id: 'q-panel', name: 'q', autocomplete: 'off', ariaLabel: 'Buscar un santo, un pueblo o una orden', placeholder: 'Santo, pueblo u oficio' });
      const f = hacer('form', { className: 'ancho', action: Web.url('/santos.html') }, hacer('div', {}, campo, hacer('button', { className: 'boton', textContent: 'Buscar' })));
      f.setAttribute('role', 'search'); $('.cabecera').append(hacer('div', { id: 'panel' }, f)); sugerir(campo); campo.focus();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key == 'Escape') $('#globo')?.remove(), $('#panel')?.remove();
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || $('.visor') || e.target.closest?.('input,select,textarea,.mapa,.rostros')) return;
    const a = e.key == 'ArrowLeft' ? $('.vecinos [rel=prev]') : e.key == 'ArrowRight' ? $('.vecinos [rel=next]') : null;
    if (a) a.click();
  });
  /* En el móvil la cabecera se esconde al bajar y vuelve al subir */
  let y0 = 0;
  addEventListener('scroll', () => {
    const y = scrollY, d = y - y0;
    if (Math.abs(d) < 10) return;
    const b = $('#arriba'); if (b) b.hidden = y < 1200 || d > 0;  // solo al subir: al leer taparía el texto
    document.body.classList.toggle('escondida', d > 0 && y > 220 && innerWidth <= 760 && !$('#panel')); y0 = y;
  }, { passive: true });

  const oscuro = () => { const t = document.documentElement.dataset.theme; return t ? t == 'dark' : matchMedia('(prefers-color-scheme: dark)').matches };
  Web.oscuro = oscuro;
  const tema = () => { const b = $('#tema'); if (b) b.textContent = oscuro() ? 'Modo claro' : 'Modo oscuro' };
  const letra = () => { const b = $('.letra'); if (b) b.textContent = document.documentElement.dataset.letra == 2 ? 'Letra normal' : 'Letra +'; Web.recolocarMapa?.() };
  const rotular = () => { const l = mis(); for (const b of $$('[data-guardar]')) { const si = l.includes(b.dataset.guardar); b.setAttribute('aria-pressed', String(si)); $('span', b).textContent = si ? 'Guardado' : 'Guardar' } };

  Web.alCargar.push(() => {
    tema(); letra(); rotular();
    if (!$('#arriba')) document.body.append(hacer('button', { type: 'button', id: 'arriba', textContent: '↑', ariaLabel: 'Volver arriba', hidden: true }));
    $$('input[data-sugerir]').forEach(sugerir);
    for (const im of $$('main img')) if (im.complete && !im.naturalWidth && im.currentSrc) falta(im);
    // Filtro de las páginas con listas largas
    const filtro = $('#filtro');
    if (filtro) filtro.addEventListener('input', () => {
      const p = norma(filtro.value).split(/\s+/).filter(Boolean); let n = 0;
      for (const li of $$(filtro.dataset.filtra)) { li.hidden = !p.every(x => norma(li.textContent).includes(x)); n += !li.hidden }
      for (const s of $$('.alfabeto')) { s.hidden = !$('li:not([hidden])', s); if (s.tagName == 'DETAILS') s.open = p.length > 0 && !s.hidden }
      const otros = $('#extranjero'); if (otros) otros.hidden = !$('details.alfabeto:not([hidden])');
      $('#sin-filtro').hidden = n > 0;
    });
    // Un enlace a un apartado plegado lo abre
    const abrir = () => { const e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e && e.tagName == 'DETAILS') { e.open = true; e.scrollIntoView() } };
    abrir(); addEventListener('hashchange', abrir);
    // Índice de la ficha: marca el apartado que se está leyendo
    const enlaces = $$('.indice a');
    if (enlaces.length && 'IntersectionObserver' in window) {
      const vigia = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) enlaces.forEach(a => a.classList.toggle('aqui', a.hash == '#' + x.target.id)) }, { rootMargin: '-15% 0px -70%' });
      $$('.lectura h2[id]').forEach(h => vigia.observe(h));
    }
    // Calendario: hoy
    const h = new Date, hoy = [h.getMonth() + 1, h.getDate()], celda = $(`[data-dia="${hoy.join('-')}"]`);
    if (celda) { celda.classList.add('hoy-dia'); celda.setAttribute('aria-current', 'date'); $('[data-hoy]')?.addEventListener('click', e => { e.preventDefault(); celda.scrollIntoView({ block: 'center', behavior: 'smooth' }) }) }
    // Añadir el calendario: Android no entiende webcal, y la aplicación de Google solo admite suscribirse desde un ordenador
    const cal = $('#al-calendario');
    if (cal) {
      const modo = /Android/.test(navigator.userAgent) ? 'android' : /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? 'apple' : 'google';
      if (modo == 'android') { cal.href = Web.url('/santoral.ics'); cal.download = 'santoral.ics' }
      if (modo == 'google') { cal.href = cal.dataset.google; cal.textContent = 'Añadir a Google Calendar' }
      for (const n of $$('[data-calendario]')) n.hidden = n.dataset.calendario != modo;
    }
    if ($('#proximos')) portada(hoy);
    if ($('#mis')) santos().then(d => {
      const l = mis(), s = l.map(u => d.find(x => x.u == u)).filter(Boolean);
      $('#mis').replaceChildren(...s.map(Web.fila)); $('#mis-nada').hidden = s.length > 0;
    });
  });

  Web.fila = s => hacer('li', {}, hacer('a', { href: Web.url(`/santo/${s.u}.html`) }, mini(s), hacer('span', {}, hacer('b', { textContent: s.t }), hacer('small', { textContent: [s.v && 'Vinculado a España', s.f && dia(s.f), s.l, 'siglo ' + 'I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ')[s.s - 1]].filter(Boolean).join(' · ') }))));

  /* Portada: el santo de hoy (o la próxima fiesta) en el arco y las siguientes en la lista */
  function portada(hoy) {
    santos().then(d => {
      const n = f => f[0] * 31 + f[1], de = hoy[0] * 31 + hoy[1], por = {};
      for (const s of d) if (s.f && !s.v) (por[n(s.f)] ??= []).push(s);
      const orden = Object.keys(por).map(Number).sort((a, b) => (a - de + 403) % 403 - (b - de + 403) % 403);
      const [k, ...resto] = orden, L = por[k], s = L.find(x => x.i) || L[0], es = k == de, r = `/dia/${String(s.f[0]).padStart(2, 0)}-${String(s.f[1]).padStart(2, 0)}.html`;
      $('#hoy-imagen').setAttribute('href', Web.url(s.i ? s.i.replace('/img/mini/', '/img/santos/').replace('?width=250', '?width=500') : '/marca/figura.svg'));
      const vacia = $('#hoy-imagen'); vacia.addEventListener('error', () => simbolo(vacia), { once: true }); if (!s.i) simbolo(vacia);
      $('#hoy-enlace').href = Web.url(L.length > 1 ? r : `/santo/${s.u}.html`);
      $('#hoy-pie').replaceChildren(hacer('small', { textContent: es ? `Hoy, ${dia(s.f)}` : `Próxima fiesta, ${dia(s.f)}` }), s.t + (L.length > 1 ? ` y ${L.length - 1} más` : ''));
      $('#proximos').replaceChildren(...resto.slice(0, 4).map(k => { const l = por[k], f = l[0].f; return hacer('li', {}, hacer('a', { href: Web.url(l.length > 1 ? `/dia/${String(f[0]).padStart(2, 0)}-${String(f[1]).padStart(2, 0)}.html` : `/santo/${l[0].u}.html`) }, hacer('time', { textContent: dia(f) }), hacer('b', { textContent: l.length > 2 ? `${l[0].t} y ${l.length - 1} más` : l.map(x => x.t).join(' y ') }))) }));
    }).catch(() => { });
  }
  const simbolo = im => { im.setAttribute('href', Web.url('/marca/figura.svg')); for (const [a, v] of Object.entries({ x: 40, y: 72, width: 120, height: 180, preserveAspectRatio: 'xMidYMax meet' })) im.setAttribute(a, v) };

  if (!Web.vista) { const ya = () => Web.alCargar.forEach(f => f()); if (document.readyState == 'complete') ya(); else addEventListener('DOMContentLoaded', ya) }
}
