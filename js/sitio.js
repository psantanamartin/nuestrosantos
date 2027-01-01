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
  // Palabras corrientes para oficios que en los patronazgos figuran con otro nombre
  const OFICIOS = [['labrador', 'labriego', 'campesino', 'agricultor'], ['matrona', 'partera', 'comadrona'], ['abogado', 'letrado', 'jurista'], ['marinero', 'marino', 'navegante'], ['anciano', 'jubilado', 'mayores'], ['militar', 'soldado'], ['enfermera', 'enfermero'], ['vinatero', 'bodeguero', 'viticultor'], ['cocinera', 'cocinero'], ['ganadero', 'pastor'], ['torero', 'taurino'], ['cantero', 'albanil'], ['escritor', 'periodista']];
  const igual = x => { const r = x.replace(/e?s$/, ''), g = r.length > 4 && OFICIOS.find(l => l.some(y => y.startsWith(r) || r.startsWith(y))); return g ? [x, ...g] : [x] };
  const guardado = (c, v) => { try { if (v === undefined) return localStorage.getItem(c); if (v === null) localStorage.removeItem(c); else localStorage.setItem(c, v) } catch (e) { return null } };
  const hacer = (etiqueta, props = {}, ...hijos) => { const e = Object.assign(document.createElement(etiqueta), props); e.append(...hijos); return e };
  const cache = {};
  const datos = n => cache[n] ??= fetch(Web.url('/datos/' + n)).then(r => { if (!r.ok) throw Error(n); return r.json() }).catch(e => { delete cache[n]; throw e });
  const guion = u => cache[u] ??= new Promise((bien, mal) => document.head.append(hacer('script', { src: Web.url(u), onload: bien, onerror: mal })));
  const norma = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Iguala lo que suena igual: Jimena y Gimena, Vallester y Ballester, Ignacio e Ignasio, Javier y Xavier
  const sonido = t => norma(t).replace(/ll|y/g, 'i').replace(/ch/g, '#').replace(/h/g, '').replace(/v/g, 'b').replace(/[jx]/g, 'g').replace(/c(?=[ei])|z/g, 's').replace(/qu|k/g, 'c').replace(/(.)\1/g, '$1');
  const palabras = t => { const p = norma(t).split(/[^a-z0-9ñ]+/).filter(Boolean), u = p.filter(x => !/^(de|del|el|la|las|los|y|e|san|santa|santo|sto|sta|santos|santas|patron|patrona|patrono|patrones|patronos|fiesta)$/.test(x)); return u.length ? u : p };
  const dia = f => `${f[1]} de ${MESES[f[0] - 1]}`;
  const mini = (s, clase = 'mini') => s.i ? hacer('img', { className: clase, src: Web.url(s.i), alt: '', loading: 'lazy' }) : hacer('span', { className: clase + ' hueco' });
  const plural = n => `${n} ${n == 1 ? 'santo' : 'santos'}`;
  const santos = () => datos('indice.json').then(d => { for (const s of d) if (!s.z) { s.z = norma([s.t, s.l, s.p, (s.o || []).join(' '), s.e].join(' | ')).replace(/[^a-z0-9ñ]+/g, ' '); s.z = ' ' + s.z; s.w = sonido(s.z); s.zt = norma(s.t) } return d });
  // Nombres en otras lenguas y regiones, que en las fichas figuran por su nombre en castellano o por sus provincias
  const OTROS = { lleida: 'lerida', girona: 'gerona', ourense: 'orense', bizkaia: 'vizcaya', gipuzkoa: 'guipuzcoa', araba: 'alava', nafarroa: 'navarra', iruna: 'pamplona', gasteiz: 'vitoria', donostia: 'san sebastian', alacant: 'alicante', castello: 'castellon', elx: 'elche', xativa: 'jativa', sagunt: 'sagunto', oviedo: 'asturias', santander: 'cantabria', vitoria: 'alava', pamplona: 'navarra', logrono: 'rioja', mallorca: 'baleares', menorca: 'baleares',
    josep: 'jose', joan: 'juan', lluis: 'luis', pere: 'pedro', pau: 'pablo', miquel: 'miguel', francesc: 'francisco', antoni: 'antonio', vicent: 'vicente', ramon: 'raimundo', jaume: 'jaime', eularia: 'eulalia', beltran: 'bertran', borgia: 'borja', loiola: 'loyola',
    galicia: 'coruna lugo orense pontevedra', cataluna: 'barcelona gerona lerida tarragona', catalunya: 'barcelona gerona lerida tarragona', aragon: 'huesca teruel zaragoza', euskadi: 'alava guipuzcoa vizcaya', vasco: 'alava guipuzcoa vizcaya', andalucia: 'almeria cadiz cordoba granada huelva jaen malaga sevilla', extremadura: 'badajoz caceres', canarias: 'palmas tenerife' };
  const formas = x => [x, ...(OTROS[x] ? OTROS[x] == 'san sebastian' ? [OTROS[x]] : OTROS[x].split(' ') : [])];
  // Desde el comienzo de la palabra («rita» no es Margarita); por dentro, solo si lo escrito es largo
  const casa = (s, p) => p.every(x => formas(x).some(y => { const b = y.length > 4 ? '' : ' '; return s.z.includes(b + y) || (y.length > 3 && s.w.includes(b + sonido(y))) }));
  // Sin plural ni género: labradores, franciscana. Solo se usa si la búsqueda tal cual no da nada
  const raiz = x => { const r = x.length > 5 ? x.replace(/(?<=[rnldz])es$|s$/, '').replace(/[aeo]$/, '') : x; return r.length > 3 ? r : x };
  const fechaDe = t => { const m = norma(t).match(/^\s*(\d{1,2})\s*(?:de\s+|\/|-|\s)\s*([a-z]+|\d{1,2})\s*$/); if (!m) return null; const mes = /\d/.test(m[2]) ? +m[2] : MESES.findIndex(x => x == m[2] || (m[2].length == 3 && x.startsWith(m[2]))) + 1; return mes > 0 && mes < 13 ? [mes, +m[1]] : null };
  // Lo que sobra cuando se pregunta con una frase: «cuándo es san Isidro», «nacidos en Ávila»
  const RELLENO = /^(a|al|en|mi|tu|su|sus|un|una|que|quien|quienes|cual|cuales|cuando|donde|como|es|era|fue|son|se|hay|con|por|para|dia|fecha|cae|celebra|celebran|fiestas|nacio|nacieron|nacido|nacida|nacidos|nacidas|pueblo|ciudad|provincia|vida|historia|biografia|padre|madre|sor|fray|hermano|hermana|don)$/;
  const jugo = t => palabras(t).filter(x => !RELLENO.test(x) && !/^(de|del|el|la|las|los|y|e|san|santa|santo|santos|santas|sto|sta|patron|patrona|patrono|patrones|patronos|fiesta)$/.test(x));
  const claves = t => { const p = jugo(t); return p.length ? p : palabras(t) };
  const preguntar = (d, texto) => {
    let t = norma(texto), cumple = null;
    const quitar = (re, f) => { const m = t.match(re), g = m && f(m); if (g) { t = t.replace(m[0], ' '); cumple = g } };
    const enDia = (mes, n) => s => s.f && s.f[0] == mes && (!n || s.f[1] == n), hoy = new Date();
    quitar(/\bhoy\b/, () => enDia(hoy.getMonth() + 1, hoy.getDate()));
    quitar(/\bguerra civil( espanola)?\b/, () => s => s.k && s.m >= '1936' && s.m < '1940');
    quitar(new RegExp(`\\b(?:(\\d{1,2}) (?:de )?)?(${MESES.join('|')})\\b`), m => enDia(MESES.indexOf(m[2]) + 1, +m[1]));
    const p = jugo(t), r = cumple ? d.filter(cumple) : d;
    if (!p.length) return cumple ? r : [];
    for (const l of [r, d]) for (const q of [p, p.map(raiz)]) { const h = l.filter(s => casa(s, q)); if (h.length) return h }
    return [];
  };
  /* Mártires por perseguidor, con las palabras corrientes: «mártires romanos», «moros», «comunistas». Las claves son las de PERSECUCIONES (web/lectura.py).
     Los nombres de país solo valen junto a «mártires» o «perseguidos»: a solas, «Japón» busca el lugar */
  const PERSEGUIDORES = [
    [/\b(imperio romano|romanos|roman[oa]s? paganos|emperadores( romanos)?)\b/, ['romano']],
    [/\barrianos\b/, ['arrianos']],
    [/\b(musulmanes|mahometanos|islam)\b/, ['al-andalus', 'damasco']],
    [/\b(moros|sarracenos|arabes|andalusies|al[- ]andalus|califas|emires)\b/, ['al-andalus']],
    [/\b(turcos|otomanos|drusos)\b/, ['damasco']],
    [/\b(japoneses|nipones|samurais)\b/, ['japon']], [/\bchinos\b/, ['china']], [/\b(vietnamitas|annamitas|tonkineses)\b/, ['vietnam']],
    [/\b(comunistas|rojos|marxistas|socialistas|anarquistas|milicianos|republicanos)\b/, ['asturias', 'guerra-civil']],
    [/\b(revolucionarios|revolucion( de)?( asturias| octubre)?( de)?( 1934)?)\b/, ['asturias']]
  ], CON_MARTIR = [[/\broma\b/, ['romano']], [/\bjapon\b/, ['japon']], [/\bchina\b/, ['china']], [/\b(vietnam|tonkin)\b/, ['vietnam']], [/\bamerica\b/, ['america']], [/\bguerra civil( espanola)?\b/, ['guerra-civil']]];
  /* { g: grupos, resto: lo demás que se ha escrito }, o null si no se pregunta por un perseguidor */
  const perseguidor = texto => {
    const MARTIR = /\b(martir(es)?|martirizad[oa]s?|martirio|persegui(dor|dores|d[oa]s?)|persecucion(es)?|matad[oa]s|asesinad[oa]s|muert[oa]s|mataron|victimas)\b/g;
    const t = norma(texto), es = [...PERSEGUIDORES, ...(t.match(MARTIR) ? CON_MARTIR : [])].find(([re]) => re.test(t));
    return es ? { g: es[1], resto: jugo(t.replace(es[0], ' ').replace(MARTIR, ' ')) } : null;
  };
  const hallar = (d, texto) => {
    const pe = perseguidor(texto);
    if (pe) for (const q of [pe.resto, pe.resto.map(raiz)]) { const r = d.filter(s => pe.g.includes(s.g) && casa(s, q)); if (r.length) return r }
    if (/^\s*(los |santos )*martires\s*$/.test(norma(texto))) return d.filter(s => s.k);
    const f = fechaDe(texto); if (f) return d.filter(s => s.f && s.f[0] == f[0] && s.f[1] == f[1]);
    const sg = norma(texto).match(/\bsiglo ([ivx]+|\d{1,2})\b/);
    if (sg) {
      const V = { i: 1, v: 5, x: 10 }, n = +sg[1] || [...sg[1]].reduce((a, x, i, l) => a + (V[l[i + 1]] > V[x] ? -V[x] : V[x]), 0), p = jugo(norma(texto).replace(sg[0], ' '));
      return d.filter(s => s.s == n && (casa(s, p) || casa(s, p.map(raiz))));
    }
    const p = claves(texto);
    for (const q of [p, p.map(raiz)]) { const r = d.filter(s => casa(s, q)); if (r.length) return r }
    const r = preguntar(d, texto);
    return r.length || !pe ? r : d.filter(s => pe.g.includes(s.g));
  };
  const distancia = (a, b) => { let f = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(g[j - 1] + 1, f[j] + 1, f[j - 1] + (a[i - 1] != b[j - 1])); f = g } return f[b.length] };
  /* Nombres parecidos a lo escrito, para cuando no hay resultados */
  const parecidos = (d, texto) => {
    const p = jugo(texto).filter(x => x.length > 3).map(sonido); if (!p.length || fechaDe(texto)) return [];
    // Con acertar una palabra del nombre basta para proponerlo: «Escrivá de Balaguer»
    return d.map(s => { const n = palabras(s.t).map(sonido); return [p.length > 1 && p.some(x => n.includes(x)) ? .3 : p.reduce((a, x) => a + Math.min(...n.map(y => distancia(x, y) / Math.max(x.length, y.length))), 0) / p.length, s] })
      .filter(x => x[0] <= .34).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
  };
  /* Pueblos y provincias que se escriben casi igual, para una letra de más o de menos */
  const lugares = (a, texto) => {
    const p = jugo(texto).map(sonido).join(''); if (p.length < 4) return [];
    return a.map(x => { const n = palabras(x.n).map(sonido).join(''); return [distancia(p, n) / Math.max(p.length, n.length), x] })
      .sort((x, y) => x[0] - y[0] || y[1].c - x[1].c).filter((x, i, l) => x[0] <= .26 && x[0] < l[0][0] + .08 && l.findIndex(y => y[1].n == x[1].n) == i).slice(0, 3).map(x => x[1]);
  };
  const parecido = (s, p) => p.every(x => s.zt.split(' ').includes(x)) ? 0 : p.every(x => s.zt.split(' ').some(t => t.startsWith(x))) ? .5 : p.every(x => s.zt.includes(x) || formas(x).some(y => sonido(s.t).includes(sonido(y)))) ? 1 : p.every(x => norma(s.l).includes(x)) ? 2 : 3;
  Object.assign(Web, { $, $$, hacer, datos, guion, norma, palabras, claves, dia, mini, plural, santos, hallar, perseguidor, parecidos, lugares, parecido, guardado, MESES });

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
    if (campo.getAttribute('role') == 'combobox') return;  // el de la cabecera ya está puesto al cambiar de página en la vista previa
    const caja = hacer('ul', { className: 'sugerencias', id: 'sugerencias-' + campo.id, hidden: true });
    let activa = -1;
    caja.setAttribute('role', 'listbox'); campo.setAttribute('role', 'combobox'); campo.setAttribute('aria-controls', caja.id); campo.setAttribute('aria-expanded', 'false');
    campo.parentNode.append(caja);
    const cerrar = () => { caja.hidden = true; activa = -1; campo.setAttribute('aria-expanded', 'false'); campo.removeAttribute('aria-activedescendant') };
    const poner = async () => {
      const texto = campo.value, p = claves(texto);
      if (p.join('').length < 2) return cerrar();
      const sin = p.flatMap(x => formas(x).length == 2 ? [formas(x)[1]] : [x]);
      const [d, a] = await Promise.all([santos(), datos('atajos.json')]);
      if (campo.value != texto) return;
      let suyos = hallar(d, texto).sort((x, y) => parecido(x, p) - parecido(y, p) || (x.n < y.n ? -1 : 1));
      const pe = perseguidor(texto);
      let sitios = a.filter(x => pe?.g.includes(x.g) || [p, sin].some(l => l.every(w => norma(x.n).includes(w)))).sort((x, y) => (pe ? pe.g.includes(y.g) - pe.g.includes(x.g) : 0) || norma(y.n).startsWith(p[0]) - norma(x.n).startsWith(p[0]) || y.c - x.c).slice(0, 3);
      if (!suyos.length && !sitios.length) { sitios = lugares(a, texto); suyos = parecidos(d, texto) }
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
  });
  document.addEventListener('keydown', e => {
    if (e.key == 'Escape') $('#globo')?.remove();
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
    document.body.classList.toggle('escondida', d > 0 && y > 220 && innerWidth <= 760 && !$('.cabecera .busca :focus')); y0 = y;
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
      const p = norma(filtro.value).split(/\s+/).filter(Boolean).map(x => $('#oficios') ? igual(x) : [x]); let n = 0;
      for (const li of $$(filtro.dataset.filtra)) { const t = norma(li.textContent); li.hidden = !p.every(x => x.some(y => t.includes(y))); n += !li.hidden }
      for (const s of $$('.alfabeto')) { s.hidden = !$('li:not([hidden])', s); if (s.tagName == 'DETAILS') s.open = p.length > 0 && !s.hidden }
      const otros = $('#extranjero'); if (otros) otros.hidden = !$('details.alfabeto:not([hidden])');
      $('#sin-filtro').hidden = n > 0;
    });
    // Un enlace a un apartado plegado lo abre
    const abrir = () => { const e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e && e.tagName == 'DETAILS') { e.open = true; e.scrollIntoView() } };
    abrir(); addEventListener('hashchange', abrir);
    // Menús que se deslizan de lado: se ve la sección actual y se difumina el borde por donde siguen
    for (const m of $$('.subnav,.indice div')) {
      const borde = () => { m.classList.toggle('sigue', m.scrollLeft + m.clientWidth < m.scrollWidth - 4); m.classList.toggle('viene', m.scrollLeft > 4) };
      const a = $('[aria-current]', m); if (a) m.scrollLeft = a.offsetLeft - m.offsetLeft - (m.clientWidth - a.offsetWidth) / 2;
      borde(); m.addEventListener('scroll', borde, { passive: true }); addEventListener('resize', borde); document.fonts?.ready.then(borde);
    }
    // Índice de la ficha: marca el apartado que se está leyendo
    const enlaces = $$('.indice a');
    if (enlaces.length && 'IntersectionObserver' in window) {
      const vigia = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) enlaces.forEach(a => a.classList.toggle('aqui', a.hash == '#' + x.target.id)) }, { rootMargin: '-15% 0px -70%' });
      $$('.lectura h2[id]').forEach(h => vigia.observe(h));
    }
    // Calendario: hoy
    const h = new Date, hoy = [h.getMonth() + 1, h.getDate()], celda = $(`[data-dia="${hoy.join('-')}"]`);
    if (celda) { celda.classList.add('hoy-dia'); celda.setAttribute('aria-current', 'date') }
    const ver = $('[data-hoy]');
    if (celda && ver) {
      const todas = $$('[data-dia]'), i = todas.indexOf(celda), sig = [...todas.slice(i), ...todas.slice(0, i)].find(x => x.href), f = sig.dataset.dia.split('-').map(Number);
      ver.href = sig.href;
      if (sig != celda) { ver.textContent = `Ver la próxima, el ${dia(f)}`; $('#hoy-dice').textContent = `Hoy, ${dia(hoy)}, no hay fiesta de ningún santo de esta colección.`; $('#hoy-dice').hidden = false }
    }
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
      $('#proximos').replaceChildren(...resto.slice(0, 4).map(k => { const l = por[k], f = l[0].f; return hacer('li', {}, hacer('a', { href: Web.url(l.length > 1 ? `/dia/${String(f[0]).padStart(2, 0)}-${String(f[1]).padStart(2, 0)}.html` : `/santo/${l[0].u}.html`) }, hacer('time', {}, hacer('i', { textContent: f[1] }), ' de ' + MESES[f[0] - 1]), hacer('b', { textContent: l.length > 2 ? `${l[0].t} y ${l.length - 1} más` : l.map(x => x.t).join(' y ') }))) }));
    }).catch(() => { });
  }
  const simbolo = im => { im.setAttribute('href', Web.url('/marca/figura.svg')); for (const [a, v] of Object.entries({ x: 40, y: 72, width: 120, height: 180, preserveAspectRatio: 'xMidYMax meet' })) im.setAttribute(a, v) };

  if (!Web.vista) { const ya = () => Web.alCargar.forEach(f => f()); if (document.readyState == 'complete') ya(); else addEventListener('DOMContentLoaded', ya) }
}
