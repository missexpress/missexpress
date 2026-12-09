// Microsoft Clarity (estadísticas). Se carga después de que la página terminó de cargar
// (o al primer toque/scroll), para no trabar el celular mientras se muestra la página.
(function (c, l, a, r, i) {
  c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
  var cargado = false;
  var cargar = function () {
    if (cargado) return;
    cargado = true;
    var t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
    var y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  };
  ['pointerdown', 'keydown', 'scroll'].forEach(function (e) { c.addEventListener(e, cargar, { once: true, passive: true }); });
  var despues = function () { setTimeout(cargar, 3500); };
  if (l.readyState === 'complete') despues(); else c.addEventListener('load', despues);
})(window, document, "clarity", "script", "zij81ekdu4");
