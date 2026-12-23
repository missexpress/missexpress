// Miss Express · buses.js
// Muestra un solo destino a la vez y calcula la próxima salida con la hora de Costa Rica.
(function () {
  // Feriados en los que el horario cambia (año-mes-día). Agregá aquí los que falten.
  var FERIADOS = ['2026-12-25', '2027-01-01'];
  // Cuando la app reciba encomiendas, pegá aquí el enlace entre las comillas.
  // Vacío = los botones abren WhatsApp. Ejemplo: 'https://app.missexpress.net/encomiendas'
  var APP_ENCOMIENDAS = '';
  var zona = document.getElementById('horario');
  if (!zona) return;
  var chips = document.querySelectorAll('.pop button');

  function ahora() {
    var p = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Costa_Rica', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { f: Date.UTC(+p.year, p.month - 1, +p.day), m: +p.hour * 60 + +p.minute };
  }
  // Devuelve las salidas de un día en minutos, o null si hay que confirmar
  function salidas(r, f) {
    var d = new Date(f);
    if (FERIADOS.indexOf(d.toISOString().slice(0, 10)) > -1) return null;
    var k = { 0: 'd', 5: 'v', 6: 's' }[d.getUTCDay()] || 'l';
    var t = r.getAttribute('data-' + k);
    if (t === '?') return null;
    return t ? t.split(' ').map(min) : [];
  }
  function min(t) { t = t.split(':'); return +t[0] * 60 + +t[1]; }
  // Formato de 24 horas
  function h24(m) {
    var n = m % 60;
    return Math.floor(m / 60) + ':' + (n < 10 ? '0' : '') + n;
  }
  function pintar(r) {
    var a = ahora(), hoy = salidas(r, a.f), sig = null, txt = '';
    if (hoy) for (var i = 0; i < hoy.length; i++) if (hoy[i] >= a.m) { sig = hoy[i]; break; }
    r.querySelectorAll('.horas time').forEach(function (t) {
      var m = min(t.getAttribute('datetime'));
      t.className = !hoy ? '' : m === sig ? 'sig' : (m < a.m || hoy.indexOf(m) < 0) ? 'ya' : '';
    });
    var cont = r.querySelector('.prox'), hora = sig;
    if (!hoy) txt = 'Hoy puede cambiar: confirme con la empresa';
    else if (sig !== null) txt = 'Próxima salida';
    else {
      var man = salidas(r, a.f + 864e5);
      if (man && man.length) { txt = (hoy.length ? 'Hoy ya no hay más' : 'Hoy no hay bus') + '. Mañana, el primero:'; hora = man[0]; }
      else txt = hoy.length ? 'Hoy ya no hay más salidas' : 'Hoy no hay bus directo';
    }
    cont.textContent = txt + ' ';
    if (hora !== null) { var b = document.createElement('b'); b.textContent = h24(hora); cont.appendChild(b); }
  }
  function ir(el) {
    var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
  }
  function ver(id, n, mover) {
    var r = document.getElementById(id);
    if (!r || !r.classList.contains('ruta')) return;
    zona.querySelectorAll('.ruta').forEach(function (x) { x.classList.toggle('ver', x === r); });
    var p = r.querySelector('[data-pueblo]');
    if (p) p.textContent = n;
    chips.forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-n') === n); });
    if (id !== 'el-gallo') r.querySelector('[data-wa]').href = APP_ENCOMIENDAS ? APP_ENCOMIENDAS + '?destino=' + encodeURIComponent(n) : 'https://wa.me/50661949102?text=' + encodeURIComponent('Hola, quiero mandar una encomienda a ' + n + '.');
    pintar(r);
    if (mover) {
      // Baja sola hasta las horas y las hace aparecer, para que se note el cambio
      r.classList.remove('llega');
      void r.offsetWidth;
      r.classList.add('llega');
      ir(zona);
      var t = r.querySelector('h2');
      t.setAttribute('tabindex', '-1');
      t.focus({ preventScroll: true });
    }
  }
  zona.classList.add('js');
  chips.forEach(function (c) {
    c.addEventListener('click', function () { ver(c.getAttribute('data-id'), c.getAttribute('data-n'), true); });
  });
  function desdeEnlace() {
    var id = decodeURIComponent(location.hash.slice(1)), n = null, ruta = null;
    // Sirve el nombre del pueblo (#santa-cruz) o el de la ruta (#nicoya). El nombre exacto gana.
    if (id) chips.forEach(function (c) {
      var t = c.getAttribute('data-n'), r = c.getAttribute('data-id');
      var s = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '-');
      if (s === id) { n = t; ruta = r; }
      else if (!n && r === id) { n = t; ruta = r; }
    });
    if (n) {
      ver(ruta, n, true);
      // Deja la dirección limpia, sin el # del destino
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    } else ver('nicoya', 'Nicoya', false);
  }
  zona.querySelector('.volver').addEventListener('click', function () { ir(document.querySelector('.b-hero')); });
  if (APP_ENCOMIENDAS) document.querySelector('[data-enc]').href = APP_ENCOMIENDAS;
  addEventListener('hashchange', desdeEnlace);

  // Fichas con QR: si la persona entró por ?utm_campaign=..., el WhatsApp dice de qué ficha viene
  var lugares = { 'parada-bk': 'Parada BK', 'terminal-municipal': 'Terminal Municipal', 'pulmitan': 'Terminal Pulmitan', 'rosmon': 'Rosmon' };
  var lugar = lugares[new URLSearchParams(location.search).get('utm_campaign')];
  if (lugar) {
    document.addEventListener('click', function (e) {
      var boton = e.target.closest('a[href*="wa.me"]');
      if (!boton || boton.href.indexOf('Ficha') !== -1) return;
      var url = new URL(boton.href);
      var texto = url.searchParams.get('text') || 'Hola, vi su ficha.';
      // %20 y no +, que WhatsApp no siempre lee como espacio
      boton.href = 'https://wa.me' + url.pathname + '?text=' + encodeURIComponent(texto + ' (Ficha: ' + lugar + ')');
    }, true);
  }

  desdeEnlace();
  setInterval(function () { var r = zona.querySelector('.ruta.ver'); if (r) pintar(r); }, 30000);
})();
