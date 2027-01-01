/* Buscador: palabras, filtros, orden y vista quedan en la dirección, para poder compartir una búsqueda. */
Web.alCargar.push(() => {
  const { $, $$, hacer } = Web;
  if (!$('#buscador')) return;
  const FILTROS = {
    vinc: s => s.v,
    prov: (s, v) => s.p == v, siglo: (s, v) => s.s == v, orden: (s, v) => s.o?.includes(v), estado: (s, v) => s.c?.includes(v), sexo: (s, v) => s.x == v,
    martir: (s, v) => s.k == v, persec: (s, v) => s.g == v, culto: (s, v) => s.r == v, mes: (s, v) => s.f?.[0] == v
  };
  const claves = Object.keys(FILTROS), PASO = 60;
  let todos = [], hallados = [], puestos = 0, vista = 'lista', elegido = false;

  const pedido = Web.consulta();
  $('#q').value = pedido.get('q') || '';
  for (const c of claves) $('#' + c).value = pedido.get(c) || '';
  if (/^[as]$/.test(pedido.get('por'))) { $('#por').value = pedido.get('por'); elegido = true }
  if (pedido.get('vista') == 'galeria') vista = 'galeria';
  if (claves.some(c => $('#' + c).value) || innerWidth > 1000) $('#filtros').open = true;

  const marcar = (e, texto, p) => {
    const n = Web.norma(texto), t = p.flatMap(x => { const i = n.indexOf(x); return i < 0 ? [] : [[i, i + x.length]] }).sort((a, b) => a[0] - b[0]);
    if (n.length != texto.length || !t.length) return e.textContent = texto;
    let y = 0; e.textContent = '';
    for (const [a, b] of t) if (a >= y) { e.append(texto.slice(y, a), hacer('mark', { textContent: texto.slice(a, b) })); y = b }
    e.append(texto.slice(y));
  };
  const mas = () => {
    const p = Web.claves($('#q').value);
    $('#resultados').append(...hallados.slice(puestos, puestos + PASO).map(s => { const li = Web.fila(s); marcar($('b', li), s.t, p); return li }));
    puestos = Math.min(puestos + PASO, hallados.length); $('#mas').hidden = puestos >= hallados.length;
  };
  const pintar = () => {
    const p = Web.claves($('#q').value), v = claves.map(c => [c, $('#' + c).value]).filter(x => x[1]), por = $('#por').value;
    const dia = s => s.f ? s.f[0] * 31 + s.f[1] : 999, epoca = s => s.m ? s.m.padStart(4, '0') : String(s.s * 100 - 50).padStart(4, '0');
    const largo = s => p.length && !elegido && Web.parecido(s, p) < 2 ? Web.palabras(s.t).length : 0;  // «Teresa»: antes Teresa de Jesús que Teresa de Jesús Jornet
    const clave = { f: (a, b) => dia(a) - dia(b), a: () => 0, s: (a, b) => epoca(a) < epoca(b) ? -1 : epoca(a) > epoca(b) ? 1 : 0 }[por];
    const casan = $('#q').value.trim() ? Web.hallar(todos, $('#q').value) : todos;
    // Los vinculados a España solo salen si se piden con el filtro o se busca una palabra: no se mezclan en la lista general
    const base = $('#q').value.trim() || $('#vinc').value || $('#persec').value ? todos : todos.filter(s => !s.v);
    hallados = casan.filter(s => (s.v ? base == todos : true) && v.every(([c, x]) => FILTROS[c](s, x)));
    hallados.sort((a, b) => (p.length && !elegido ? Web.parecido(a, p) - Web.parecido(b, p) : 0) || largo(a) - largo(b) || clave(a, b) || (a.n < b.n ? -1 : 1));
    puestos = 0; $('#resultados').replaceChildren(); $('#resultados').className = 'lista' + (vista == 'galeria' ? ' galeria' : ''); mas();
    $('#recuento').textContent = Web.plural(hallados.length) + (hallados.length < base.length ? ` de ${base.length}` : ''); $('#nada').hidden = hallados.length > 0;
    $('#ver-hallados').textContent = hallados.length == 1 ? 'Ver el santo' : hallados.length ? `Ver los ${hallados.length} santos` : 'Ningún santo coincide';
    const buscado = $('#q').value, otros = hallados.length ? [] : casan.length ? null : Web.parecidos(todos, $('#q').value);
    $('#parecidos').replaceChildren(...(otros ? otros.flatMap((s, i) => [i ? ', ' : '¿Buscabas a ', hacer('a', { href: Web.url(`/santo/${s.u}.html`), textContent: s.t })]).concat(otros.length ? '?' : []) : [`Con esos filtros no queda ninguno; sin ellos hay ${casan.length}.`]));
    if (otros) Web.datos('atajos.json').then(a => {
      const l = $('#q').value == buscado ? Web.lugares(a, buscado) : [];
      if (l.length) $('#parecidos').prepend('¿Buscabas ', ...l.flatMap((x, i) => [i ? ', ' : '', hacer('a', { href: Web.url(x.u), textContent: x.n })]), '? ');
    }).catch(() => { });
    $('#nada p:last-child').hidden = !otros;
    // «Moros» o «comunistas» llevan a los grupos de mártires, donde se explica quién los mató
    const pe = Web.perseguidor(buscado), grupos = pe?.g || ($('#persec').value ? [$('#persec').value] : []), aviso = $('#perseguidor'); aviso.hidden = true;
    if (grupos.length && hallados.length) Web.datos('atajos.json').then(a => {
      if ($('#q').value != buscado) return;
      aviso.replaceChildren('Mártires por perseguidor: ', ...a.filter(x => grupos.includes(x.g)).flatMap((x, i) => [i ? ', ' : '', hacer('a', { href: Web.url(x.u), textContent: x.n })]), '.'); aviso.hidden = false;
    }).catch(() => { });
    // Si buscan a un santo que no está en la colección, se dice por qué
    const hueco = $('#ausentes'); hueco.replaceChildren();
    if (p.length && !todos.some(s => p.every(x => s.zt.split(' ').some(t => t.startsWith(x))))) Web.datos('ausentes.json').then(d => {
      if ($('#q').value != buscado) return;
      const son = d.filter(a => { const w = Web.norma(a.t + ' ' + (a.a || '')).split(/[^a-z0-9ñ]+/); return p.every(x => w.some(y => x.length > 3 ? y.startsWith(x) : y == x)) }).slice(0, 4);
      hueco.replaceChildren(...son.flatMap((a, i) => [i ? hacer('br') : '', hacer('a', { href: Web.url(a.u), textContent: a.t }), ` no tiene ficha: ${a.m.replace(/\.$/, '')}.`]));
      if (son.length) $('#parecidos').replaceChildren();
    }).catch(() => { });
    $$('[data-vista]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vista == vista)));
    $('#activos').replaceChildren(...v.map(([c]) => { const s = $('#' + c), t = s.selectedOptions[0]?.textContent || s.value, b = hacer('button', { type: 'button', textContent: t + ' ×', ariaLabel: 'Quitar filtro ' + t }); b.onclick = () => { s.value = ''; pintar() }; return b }));
    if (v.length > 1) { const b = hacer('button', { type: 'button', textContent: 'Quitar todos' }); b.onclick = () => { claves.forEach(c => { $('#' + c).value = '' }); pintar() }; $('#activos').append(b) }
    const q = new URLSearchParams(v); if ($('#q').value.trim()) q.set('q', $('#q').value.trim()); if (elegido) q.set('por', por); if (vista == 'galeria') q.set('vista', vista);
    Web.poner(q.toString());
  };
  Web.santos().then(d => {
    todos = d; pintar();
    let espera; $('#q').addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(pintar, 120) });
    $('#buscador').addEventListener('submit', e => { e.preventDefault(); $('#q').blur() });
    $('#filtros').addEventListener('change', pintar); $('#por').addEventListener('change', () => { elegido = true; pintar() }); $('#mas').addEventListener('click', mas); $('#ver-hallados').addEventListener('click', () => $('.barra').scrollIntoView({ behavior: 'smooth' }));
    $$('[data-vista]').forEach(b => b.addEventListener('click', () => { vista = b.dataset.vista; pintar() }));
    // Al volver de una ficha, la lista reaparece por donde iba
    const sitio = 'buscador:' + Web.consulta(); let antes = null;
    try { antes = JSON.parse(sessionStorage.getItem(sitio)) } catch (e) { }
    if (antes && performance.getEntriesByType('navigation')[0]?.type == 'back_forward') { while (puestos < antes[0] && puestos < hallados.length) mas(); scrollTo(0, antes[1]) }
    addEventListener('pagehide', () => { try { sessionStorage.setItem('buscador:' + Web.consulta(), JSON.stringify([puestos, scrollY])) } catch (e) { } });
  }).catch(() => { $('#resultados').className = 'lista'; $('#recuento').textContent = 'No se han podido cargar los santos. Vuelve a abrir la página.' });
});
