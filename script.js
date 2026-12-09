// Miss Express · script.js
// El sitio es HTML + CSS: casi todo funciona sin JavaScript.
// La CSP no permite JavaScript dentro del HTML (onclick, oninput): lo que haga falta va aquí.

// Direcciones limpias: /empresas.html se muestra como /empresas en la barra (sin recargar)
if (/\.html$/.test(location.pathname)) {
  history.replaceState(null, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);
}

// Comunidad: buscador y filtros (Todos / Productos / Servicios) del directorio
(function () {
  var dir = document.getElementById('directorio');
  var buscar = document.getElementById('dir-buscar');
  if (!dir || !buscar) return;
  var chips = document.querySelectorAll('.dir-chip');
  var filtrar = function () {
    var q = buscar.value.toLowerCase();
    var f = dir.getAttribute('data-f') || 'Todos';
    document.querySelectorAll('.dir-card').forEach(function (c) {
      var ok = (f === 'Todos' || c.getAttribute('data-tipo') === f) && c.getAttribute('data-txt').indexOf(q) > -1;
      c.style.display = ok ? 'flex' : 'none';
    });
  };
  buscar.addEventListener('input', filtrar);
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      dir.setAttribute('data-f', b.textContent);
      chips.forEach(function (x) {
        x.style.background = x === b ? '#111111' : '#FFFFFF';
        x.style.color = x === b ? '#F7C31A' : '#111111';
      });
      filtrar();
    });
  });
})();
