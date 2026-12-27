/* Formularios de aportar.html y contacto.html. Los recibe herramientas/apps-script/aportaciones.gs, que los manda por correo. */
Web.alCargar.push(() => {
  const { $, hacer } = Web, forma = $('#aportacion');
  if (!forma) return;
  const MAX = 3, PESO = 5 * 1024 * 1024, inicio = Date.now(), porTitulo = {};
  const campo = n => forma.elements[n], valor = n => campo(n)?.value.trim() || '', marcada = n => !!campo(n)?.checked, enlace = (u, t) => hacer('a', { href: Web.url(`/santo/${u}.html`), textContent: t });
  if (campo('ficha')) Web.santos().then(d => {
    const elegido = Web.consulta().get('f');
    for (const s of [...d].sort((a, b) => a.n < b.n ? -1 : 1)) {
      porTitulo[s.t] = s.u; $('#lista-fichas').append(hacer('option', { value: s.t }));
      if (s.u == elegido) { if (!campo('ficha').value) campo('ficha').value = s.t; $('#de-ficha').replaceChildren('Ficha: ', enlace(s.u, s.t)) }
    }
  }).catch(() => { });

  const error = (texto, donde) => { $('#error').textContent = texto; $('#error').hidden = !texto; if (texto) (donde || $('#enviar')).focus() };
  const leer = a => new Promise((bien, mal) => { const r = new FileReader(); r.onload = () => bien({ nombre: a.name, tipo: a.type, datos: r.result.split(',')[1] }); r.onerror = mal; r.readAsDataURL(a) });
  campo('adjuntos')?.addEventListener('change', e => { $('#caja-autorizo').hidden = !e.target.files.length });

  forma.addEventListener('submit', async e => {
    e.preventDefault(); e.stopPropagation(); error('');
    const archivos = [...campo('adjuntos')?.files || []], correo = campo('correo');
    if (!valor('texto')) return error('Escribe tu mensaje.', campo('texto'));
    if (archivos.length > MAX) return error(`Puedes adjuntar como máximo ${MAX} archivos.`, campo('adjuntos'));
    if (archivos.some(a => a.size > PESO || !/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(a.type))) return error('Los archivos deben ser JPG, PNG, WebP o PDF, de 5 MB como máximo cada uno.', campo('adjuntos'));
    if (!correo.checkValidity()) return error('El correo electrónico no está bien escrito.', correo);
    if (archivos.length && !valor('correo')) return error('Para enviar archivos necesitamos tu correo electrónico.', correo);
    if (!marcada('privacidad')) return error('Marca la casilla de protección de datos.', campo('privacidad'));
    const boton = $('#enviar'), ficha = valor('ficha'); boton.disabled = true; boton.textContent = 'Enviando…';
    try {
      const cuerpo = { ficha, slug: porTitulo[ficha] || '', tipo: valor('tipo') || 'Contacto', aportacion: valor('texto'), fuente: valor('fuente'), nombre: valor('nombre'), correo: valor('correo'),
        citar: marcada('citar'), privacidad: true, autorizo: marcada('autorizo'), web: valor('web'), t: Date.now() - inicio, adjuntos: await Promise.all(archivos.map(leer)) };
      // text/plain evita la comprobación previa del navegador, que Apps Script no admite
      const r = await (await fetch(forma.dataset.destino, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(cuerpo) })).json();
      if (!r.ok) throw Object.assign(Error(r.error), { propio: true });
      forma.hidden = true; $('#gracias').hidden = false; $('#gracias').focus();
      if (cuerpo.slug) $('#gracias').append(hacer('p', {}, enlace(cuerpo.slug, 'Volver a la ficha')));
    } catch (x) {
      error(x.propio && x.message || 'No se ha podido enviar. Revisa la conexión e inténtalo de nuevo.');
    } finally { boton.disabled = false; boton.textContent = 'Enviar' }
  });
});
