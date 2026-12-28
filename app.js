/* Este archivo arma el sitio con lo que hay en contenido.js. Normalmente no necesitas tocarlo. */
(() => {
  let C = window.CONTENIDO;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const e = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const url = u => /^\s*(javascript|data):/i.test(u || '') ? '#' : e(encodeURI(decodeURI(u || '')));
  const flor = '<svg class="flor" aria-hidden="true"><use href="#flor"/></svg>';
  const color = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#FFFFFF';
  const oscuro = c => { const n = parseInt(color(c).slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 120 ? 'oscuro' : ''; };
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = x => (x = lim(x)) * x * (3 - 2 * x), tramo = (p, a, b) => suave((p - a) / (b - a));

  const wa = txt => `https://api.whatsapp.com/send?phone=${e(C.persona.whatsapp)}&text=${encodeURIComponent(txt || C.persona.mensajeWhatsapp)}`;
  const botonWa = (t = 'Escribir por WhatsApp', msg) => `<a class="boton" href="${wa(msg)}" target="_blank" rel="noopener" aria-label="${e(t)}"><svg aria-hidden="true"><use href="#wa"/></svg><span>${e(t)}</span></a>`;
  const externo = u => /^https?:/.test(u);
  const cvWeb = externo(C.persona.cv) ? C.persona.cv : 'https://ferhuarte.github.io/portafolio/' + C.persona.cv; // el botón CV del menú abre el PDF en línea
  const botonCv = `<a class="boton linea" href="${url(C.persona.cv)}" ${externo(C.persona.cv) ? '' : 'download'} target="_blank" rel="noopener">Descargar CV</a>`;

  const dato = r => { if (!r || !r.despues) return ''; const larga = (r.antes + r.despues).length > 6;
    return `<p class="dato"><b class="${larga ? 'larga' : ''}">${r.antes ? `<s>${e(r.antes)}</s><i>a</i>` : ''}${e(r.despues)}</b><small>${e(r.texto)}</small></p>`; };
  // pegatina redonda con el puesto alrededor de la flor
  const sello = P => `<svg class="sello" viewBox="0 0 200 200" aria-hidden="true"><path id="aro" d="M100 100m-71 0a71 71 0 1 1 142 0a71 71 0 1 1-142 0" fill="none"/><circle cx="100" cy="100" r="98"/><text><textPath href="#aro" textLength="436" lengthAdjust="spacing">${e(P.sello)} ✦ </textPath></text><use href="#flor" x="62" y="62" width="76" height="76"/></svg>`;
  const jardin = (es, fin) => `<div class="jardin" role="img" aria-label="Pasó de ${es.antes}% a ${es.despues}%: ${e(es.texto)}">${Array.from({length: 100}, (_, i) => `<svg class="${orden[i] < (fin ? es.despues : es.antes) ? 'va' : ''}"><use href="#flor"/></svg>`).join('')}</div>`;
  // orden repartido (no aleatorio) en que se apagan las flores
  const orden = Array.from({length: 100}, (_, i) => (i * 37 + 11) % 100);
  const piezas = es => `<ul class="piezas">${es.piezas.map(p => `<li>${e(p)}</li>`).join('')}</ul>`;

  // logo según el fondo; si no hay, se muestra el nombre
  const marca = p => { const l = oscuro(p.color) ? p.logoNegro || p.logo : p.logo || p.logoNegro;
    return l ? `<img class="logo" src="${url(l)}" alt="${e(p.nombre)}">` : `<p class="empresa">${e(p.nombre)}</p>`; };
  // los logos anchos se ven más bajos y los compactos más altos, para que pesen parecido
  const mideLogos = () => $$('.logo,.rotulo', app).forEach(l => { const f = () => l.style.setProperty('--h', Math.round(56 * Math.pow(l.naturalWidth / l.naturalHeight || 4, -.33))); l.complete && l.naturalWidth ? f() : l.onload = f; });

  function set(p) {
    const s = p.escena || {};
    if (s.tipo === 'flores') return jardin(s) + `<p class="nota">${e(s.nota)}</p>`;
    if (s.tipo === 'piezas') return piezas(s);
    const n = s.pantallas || [];
    const pasos = () => `<div class="paso"><ol aria-hidden="true">${n.map(() => '<li><svg><use href="#flor"/></svg></li>').join('')}</ol><span>${e(n[0]?.paso)}</span></div>`;
    if (s.tipo === 'telefonos') return `<div class="duo">${n.slice(0, 2).map(x => `<div class="tel"><img src="${url(x.img)}" alt="${e(x.paso)}"></div>`).join('')}</div>${pasos()}`;
    if (s.tipo === 'recorrido') return `<div class="marco"><img class="recorrido" src="${url(n[0]?.img)}" alt="${e(n[0]?.paso)}"></div><p class="paso"><span>${e(n[0]?.paso)}</span></p>`;
    return `<div class="marco"><div class="tira">${n.map(x => `<img src="${url(x.img)}" alt="${e(x.paso)}">`).join('')}</div></div>
      ${pasos()}`;
  }

  // cada tarjeta de la portada lleva al caso que tiene su mismo nombre
  const casoDe = t => { const p = C.proyectos.find(p => p.nombre.toLowerCase() === t.nombre.toLowerCase()); return p ? `href="#${e(p.id)}" aria-label="Ver el caso ${e(p.nombre)}. ${e(t.texto)}"` : ''; };
  // las tarjetas se inclinan siguiendo el cursor
  function sigueCursor() {
    const zona = $('.portada'), collage = $('.collage'); if (quieto || !zona || !matchMedia('(hover:hover)').matches) return;
    let x = 0, y = 0, X = 0, Y = 0, vivo = 0;
    const paso = () => {
      x += (X - x) * .1; y += (Y - y) * .1; const sigue = Math.abs(X - x) + Math.abs(Y - y) > .002;
      collage.style.setProperty('--mx', x.toFixed(3)); collage.style.setProperty('--my', y.toFixed(3));
      vivo = sigue && collage.isConnected ? requestAnimationFrame(paso) : 0;
    };
    const va = (a, b) => { X = a; Y = b; vivo ||= requestAnimationFrame(paso); };
    zona.addEventListener('pointermove', v => va(v.clientX / innerWidth * 2 - 1, v.clientY / innerHeight * 2 - 1), {passive: true});
    zona.addEventListener('pointerleave', () => va(0, 0));
  }
  function inicio() {
    const P = C.persona;
    app.innerHTML = `
    <section class="portada oscuro" id="inicio"><div class="cuadro">
      <div class="collage">${C.portada.slice(0, 3).map(t => `<a class="naipe" ${casoDe(t)}><div class="cara"><img src="${url(t.img)}" alt=""><p>${t.logo ? `<img class="rotulo" src="${url(t.logo)}" alt="${e(t.nombre)}">` : `<b>${e(t.nombre)}</b>`}<span>${e(t.texto)}</span></p><em>Ver caso</em></div></a>`).join('')}${sello(P)}</div>${P.ilustracion ? `<img class="fer" src="${url(P.ilustracion)}" alt="">` : ''}
      <div class="texto"><h1>${e(P.titular)}<span class="punto">${flor}</span></h1><p>${e(P.intro)}</p><div class="acciones">${botonWa()}${botonCv}</div></div>
    </div></section>
    ${C.proyectos.map((p, i) => { const n = p.escena?.pantallas?.length || 1, alto = p.escena?.tipo === 'pantallas' ? 100 + n * 42 : 230;
      return `<section class="escena ${oscuro(p.color)}" ${i ? '' : 'id="proyectos"'} data-i="${i}" style="--c:${color(p.color)};height:${quieto ? 'auto' : alto + 'svh'}"><div class="cuadro">
        <div>${marca(p)}<h2>${e(p.titulo)}</h2>${dato(p.resultado)}<a class="boton" href="#${e(p.id)}">Ver el caso ${e(p.nombre)}</a></div>
        <div class="set">${set(p)}</div></div></section>`; }).join('')}
    <section class="equipo"><h2>${e(C.equipo.titulo)}</h2><img class="toma" src="${url(C.equipo.img)}" alt="${e(C.equipo.descripcion)}" loading="lazy" width="1588" height="996">
      ${C.habilidades.map(h => `<div class="saber"><h3>${e(h.titulo)}</h3><ul>${h.lista.map(l => `<li>${e(l)}</li>`).join('')}</ul></div>`).join('')}
    </section>
    <section class="sobre oscuro" id="experiencia">
      <div class="alto"><h2>Experiencia</h2>${botonCv}</div>
      <ul class="puestos">${C.experiencia.map(x => `<li><h3>${e(x.empresa)}</h3><div><b>${e(x.puesto)}</b>${e(x.fechas)}</div><p>${e(x.texto)}</p></li>`).join('')}</ul>
    </section>
    <section class="sobre aprendido">
      <h3 class="sub">Estudios y certificaciones</h3>
      <ul class="estudios">${C.estudios.map(x => `<li><span><b>${e(x.nombre)}</b>${e(x.lugar)}</span><time>${e(x.fecha)}</time></li>`).join('')}</ul>
    </section>
    <section class="cierre oscuro" id="contacto"><div class="texto"><h2>${e(C.contacto.titulo)}</h2><p>${e(C.contacto.texto)}</p><div class="acciones">${botonWa()}<a class="boton linea" href="${url(P.linkedin)}" target="_blank" rel="noopener">Ver LinkedIn</a>${botonCv}</div></div>
      ${C.contacto.ilustracion ? `<img class="fer" src="${url(C.contacto.ilustracion)}" alt="Ilustración de ${e(P.nombre)}" loading="lazy">` : ''}</section>`;
    document.title = `${P.nombre}, Product & Strategic Designer`;
  }

  function caso(p) {
    const i = C.proyectos.indexOf(p), s = C.proyectos[(i + 1) % C.proyectos.length], g = p.galeria || [];
    app.innerHTML = `<article class="caso" style="--c:${color(p.color)}">
      <header class="cabeza ${oscuro(p.color)}"><a class="volver" href="#proyectos">Todos los proyectos</a>${p.logo || p.logoNegro ? marca(p) : ''}<h1>${e(p.titulo)}</h1>
        <div class="ficha"><div><p>${e(p.resumen)}</p><dl><div><dt>Empresa o producto</dt><dd>${e(p.nombre)}</dd></div><div><dt>Mi rol</dt><dd>${e(p.rol)}</dd></div><div><dt>Fechas</dt><dd>${e(p.fechas)}</dd></div></dl>
        ${p.video ? `<a class="boton" href="${url(p.video)}" target="_blank" rel="noopener">Ver el prototipo en video</a>` : ''}</div>${dato(p.resultado)}</div></header>
      <div class="cuerpo">${g.length ? `<div class="galeria ${p.escena?.tipo === 'telefonos' ? 'telefonos' : ''}"><div class="carril" tabindex="0" role="region" aria-label="Pantallas del proyecto">${g.map(x => `<figure><div class="marco"><button aria-label="Ampliar: ${e(x.paso)}"><img src="${url(x.img)}" alt="${e(x.paso)}"></button></div><figcaption>${e(x.paso)}</figcaption></figure>`).join('')}</div>
        <div class="mover"><button class="boton linea" data-v="-1">Anterior</button><button class="boton linea" data-v="1">Siguiente</button></div></div>`
        : ''}${g.length && !p.escena?.nota ? '' : `<div class="solo pared ${oscuro(p.color)}">${p.escena?.nota ? jardin(p.escena, 1) + `<p class="nota">${e(p.escena.nota)}</p>` : p.escena?.tipo === 'piezas' ? piezas(p.escena) : ''}</div>`}
        <div class="bloques">${p.secciones.map(b => `<section><h2>${e(b.titulo)}</h2><div>${b.texto ? `<p>${e(b.texto)}</p>` : ''}${b.puntos?.length ? `<ul>${b.puntos.map(t => `<li>${flor}${e(t)}</li>`).join('')}</ul>` : ''}</div></section>`).join('')}</div></div>
      <div class="hablar ${oscuro(s.color) ? '' : 'oscuro'}" style="--c:${oscuro(s.color) ? '#FFFFFF' : '#000000'}"><h2>¿Quieres saber más de este proyecto?</h2>${botonWa('Preguntar por WhatsApp', `Hola Fer, vi tu proyecto ${p.nombre} y me gustaría saber más.`)}</div>
      <a class="siguiente ${oscuro(s.color)}" style="--c:${color(s.color)}" href="#${e(s.id)}">Siguiente proyecto<strong>${e(s.nombre)}</strong></a></article>`;
    document.title = `${p.nombre}, ${C.persona.nombre}`;
    const carril = $('.carril');
    if (carril) {
      const mover = d => carril.scrollBy({left: d * ($('figure', carril).offsetWidth + 24), behavior: quieto ? 'auto' : 'smooth'});
      $$('.mover button').forEach(b => b.onclick = () => mover(+b.dataset.v));
      carril.onkeydown = k => { if (k.key === 'ArrowRight' || k.key === 'ArrowLeft') { k.preventDefault(); mover(k.key === 'ArrowRight' ? 1 : -1); } };
      $$('img', carril).forEach(im => { const f = () => { if (im.naturalWidth < 500 || im.closest('.telefonos')) im.closest('figure').classList.add('movil'); }; im.complete ? f() : im.onload = f;
        im.parentNode.onclick = () => { const z = $('#zoom'); $('img', z).src = im.src; $('img', z).alt = im.alt; z.showModal(); }; });
    }
  }

  /* ---------- Movimiento con el scroll ---------- */
  let escenas = [], vivo = 0;
  const avance = (el) => { const r = el.getBoundingClientRect(); return lim(-r.top / Math.max(1, r.height - innerHeight)); };

  // en celular las tarjetas de la portada empiezan justo debajo del texto
  function acomoda() { const c = $('.collage'), x = $('.portada .texto'); if (c && innerWidth <= 820) c.style.setProperty('--y', x.offsetTop + x.offsetHeight + 24 + 'px'); }
  function preparar() {
    escenas = [];
    acomoda();
    $$('.escena').forEach(el => {
      const pr = C.proyectos[el.dataset.i], s = pr.escena || {}, marco = $('.marco', el), tira = $('.tira', el), tels = $$('.tel', el), pasos = $$('.paso li', el), rot = $('.paso span', el), n = s.pantallas?.length || 0, largo = $('.recorrido', el), flores = $$('.jardin svg', el), piez = $$('.piezas li', el);
      let ult = -1;
      const pinta = p => {
        if (marco) { const g = 1 - tramo(p, 0, .3); marco.style.transform = `rotateY(${-26 * g}deg) rotateX(${9 * g}deg) scale(${1 - .1 * g})`; }
        // teléfonos: el primero espera al centro y el segundo llega a su lado
        if (tels.length) { const a = 1 - tramo(p, 0, .2), b = tels[1] ? 1 - tramo(p, .26, .6) : 1;
          tels[0].style.transform = `translate(${tels[1] ? b * 54 : 0}%,${a * 14}%) rotate(${-2.5 * (1 - b)}deg)`;
          if (tels[1]) { tels[1].style.transform = `translate(${b * 70}%,${b * 40 + 2}%) rotate(${2.5 + b * 16}deg)`; tels[1].style.opacity = lim((1 - b) * 2.2); }
          const q = b < .5 ? 1 : 0; if (q !== ult) { ult = q; rot.textContent = s.pantallas[q].paso; pasos.forEach((l, i) => l.classList.toggle('ya', i <= q)); } }
        if (tira && n) { const q = lim((p - .1) / .82) * (n - 1), f = Math.floor(q), x = f + tramo(q - f, .3, .8); tira.style.transform = `translateX(${-x * 100}%)`;
          const a = Math.round(x); if (a !== ult) { ult = a; rot.textContent = s.pantallas[a].paso; pasos.forEach((l, i) => l.classList.toggle('ya', i <= a)); } }
        if (largo) { const h = largo.offsetHeight - marco.clientHeight; largo.style.transform = `translateY(${-Math.max(0, h) * lim((p - .1) / .85)}px)`; }
        if (flores.length) { const v = s.antes + (s.despues - s.antes) * tramo(p, .15, .75); flores.forEach((f, i) => f.classList.toggle('va', orden[i] < Math.round(v))); }
        piez.forEach((li, i) => { const a = 1 - tramo(p, .02 + i * .07, .32 + i * .07), sg = i % 2 ? 1 : -1; li.style.transform = `translate(${sg * a * 30}%,${a * (70 - i * 8)}%) rotate(${sg * a * 22 + sg * 1.5}deg)`; });
      };
      if (quieto) { if (flores.length) flores.forEach((f, i) => f.classList.toggle('va', orden[i] < Math.round(s.despues))); }
      else escenas.push({el, p: -1, pinta});
    });
    mueve();
  }
  function cuadro() {
    vivo = 0; let sigue = false;
    for (const s of escenas) {
      const r = s.el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight * 1.3) { if (s.p >= 0) { const f = avance(s.el); if (f !== s.p) s.pinta(s.p = f); continue; } }
      const m = avance(s.el), antes = s.p; s.p = s.p < 0 ? m : s.p + (m - s.p) * .14; if (Math.abs(m - s.p) < .0006) s.p = m; else sigue = true;
      if (s.p !== antes) s.pinta(s.p);
    }
    if (sigue) mueve();
  }
  const mueve = () => { if (!vivo) vivo = requestAnimationFrame(cuadro); };
  addEventListener('scroll', mueve, {passive: true});
  addEventListener('resize', () => { acomoda(); escenas.forEach(s => s.p = -1); mueve(); });

  /* ---------- Títulos que entran palabra por palabra ---------- */
  let sinAnimar = quieto, ojo;
  function titulos() {
    ojo?.disconnect(); app.classList.toggle('animado', !sinAnimar); if (sinAnimar) return;
    ojo = new IntersectionObserver(v => v.forEach(x => { if (x.isIntersecting) { x.target.classList.add('entra'); ojo.unobserve(x.target); } }), {rootMargin: '0px 0px -12% 0px', threshold: .2});
    const lista = $$('h1,h2,h3,.siguiente strong', app);
    lista.forEach(t => {
      const punto = $('.punto', t), palabras = t.textContent.trim().split(/\s+/); let n = 0;
      t.textContent = '';
      palabras.forEach((p, i) => {
        const caja = document.createElement('span'), dentro = document.createElement('span');
        caja.className = 'pal'; caja.style.setProperty('--n', n++); dentro.textContent = p; caja.append(dentro);
        if (i === palabras.length - 1 && punto) { const j = document.createElement('span'); j.className = 'junto'; j.append(caja, punto); t.append(j); }
        else t.append(caja, i < palabras.length - 1 ? ' ' : '');
      });
    });
    const empieza = () => lista.forEach(t => t.isConnected && ojo.observe(t));
    document.fonts ? document.fonts.ready.then(empieza) : empieza();
  }

  /* ---------- Barra: negra sobre negro, blanca sobre blanco ---------- */
  function tinteBarra() {
    const b = $('#barra'), r = $$('.portada,.oscuro', app).filter(s => /portada|escena|cabeza|pared|hablar|siguiente|cierre|sobre/.test(s.className))
      .map(s => ({s, q: s.getBoundingClientRect()})).findLast(({q}) => q.top <= 12 && q.bottom >= 56);
    const libre = !!r;
    b.classList.toggle('libre', libre);
  }
  addEventListener('scroll', tinteBarra, {passive: true}); addEventListener('resize', tinteBarra);

  /* ---------- Navegación ---------- */
  let vista = null, guardado = 0;
  function ruta() {
    const h = decodeURIComponent(location.hash.slice(1)), p = C.proyectos.find(x => x.id === h);
    if (p) { if (vista === 'inicio') guardado = scrollY; caso(p); titulos(); mideLogos(); escenas = []; vista = 'caso'; scrollTo({top: 0, behavior: 'instant'}); return; }
    const nuevo = vista !== 'inicio';
    if (nuevo) { inicio(); titulos(); mideLogos(); preparar(); sigueCursor(); }
    const el = h && document.getElementById(h);
    if (vista === 'caso' && h === 'proyectos' && guardado) scrollTo({top: guardado, behavior: 'instant'});
    else if (el && nuevo) el.scrollIntoView({behavior: 'instant'});
    vista = 'inicio'; mueve();
  }
  function barra() {
    $('#barra').innerHTML = `<a class="marca" href="#inicio">${e(C.persona.nombre)}</a><nav aria-label="Principal"><a href="#proyectos">Proyectos</a><a href="#experiencia">Experiencia</a><a class="cv" href="${url(cvWeb)}" target="_blank" rel="noopener">CV</a>${botonWa('WhatsApp')}</nav>`;
  }
  barra(); ruta(); tinteBarra();
  addEventListener('hashchange', () => { ruta(); tinteBarra(); });
  document.fonts?.ready.then(() => { acomoda(); escenas.forEach(s => s.p = -1); mueve(); });
  $('#zoom').addEventListener('click', v => { if (v.target.tagName !== 'IMG') $('#zoom').close(); });

  // Vista previa del editor (solo cuando editar.html abre esta página)
  if (parent !== self) addEventListener('message', v => { if (v.source !== parent || !v.data?.contenidoFer || (location.protocol !== 'file:' && v.origin !== location.origin)) return;
    C = v.data.contenidoFer; const y = scrollY; vista = null; sinAnimar = true; barra(); ruta(); scrollTo({top: y, behavior: 'instant'}); tinteBarra(); });
})();
