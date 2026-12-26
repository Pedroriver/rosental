// Barra de progreso y botón para volver arriba
var progreso = document.getElementById('progreso');
var arriba = document.getElementById('arriba');
function alDesplazar(){
  var alto = document.documentElement.scrollHeight - window.innerHeight;
  var pct = alto > 0 ? (window.scrollY / alto) * 100 : 0;
  progreso.style.width = pct + '%';
  arriba.classList.toggle('visible', window.scrollY > 600);
}
window.addEventListener('scroll', alDesplazar, {passive:true});
alDesplazar();
arriba.addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });

// Cerrar el menú Temas al elegir una sección
var menu = document.getElementById('menu');
menu.querySelectorAll('a').forEach(function(a){
  a.addEventListener('click', function(){ menu.removeAttribute('open'); });
});

// Modo claro / oscuro
var btnTema = document.getElementById('btn-tema');
function esOscuro(){
  var t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}
function pintarTema(){ btnTema.textContent = esOscuro() ? '☀️ Claro' : '🌙 Oscuro'; }
btnTema.addEventListener('click', function(){
  document.documentElement.setAttribute('data-theme', esOscuro() ? 'light' : 'dark');
  pintarTema();
});
pintarTema();

// Tamaño de la letra
var tam = 1.16;
function aplicarTam(){
  tam = Math.min(1.5, Math.max(0.95, tam));
  document.documentElement.style.setProperty('--fs', tam.toFixed(2) + 'rem');
}
document.getElementById('btn-mas').addEventListener('click', function(){ tam += 0.07; aplicarTam(); });
document.getElementById('btn-menos').addEventListener('click', function(){ tam -= 0.07; aplicarTam(); });

// Copiar la idea central de cada capítulo
document.querySelectorAll('[data-copiar]').forEach(function(btn){
  btn.addEventListener('click', function(){
    var texto = document.getElementById(btn.getAttribute('data-copiar')).innerText.trim();
    var original = btn.textContent; function listo(){ btn.textContent = '¡Copiada!'; setTimeout(function(){ btn.textContent = original; }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(listo).catch(function(){});
    }
  });
});

// Buscador: resalta la palabra en el texto
var buscador = document.getElementById('buscador');
var conteo = document.getElementById('conteo');
var articulo = document.getElementById('texto');
function limpiarMarcas(){
  articulo.querySelectorAll('mark').forEach(function(m){
    m.replaceWith(document.createTextNode(m.textContent));
  });
  articulo.normalize();
}
function buscar(desplazar){
  limpiarMarcas();
  var q = buscador.value.trim();
  if (q.length < 2){ conteo.textContent = ''; return; }
  var qMin = q.toLowerCase();
  var nodos = [];
  var walker = document.createTreeWalker(articulo, NodeFilter.SHOW_TEXT);
  var nodo;
  while ((nodo = walker.nextNode())) {
    if (nodo.nodeValue.toLowerCase().indexOf(qMin) !== -1) nodos.push(nodo);
  }
  var total = 0, primera = null;
  nodos.forEach(function(n){
    var texto = n.nodeValue, min = texto.toLowerCase(), frag = document.createDocumentFragment(), i = 0, pos;
    while ((pos = min.indexOf(qMin, i)) !== -1){
      frag.appendChild(document.createTextNode(texto.slice(i, pos)));
      var m = document.createElement('mark');
      m.textContent = texto.slice(pos, pos + q.length);
      frag.appendChild(m);
      if (!primera) primera = m;
      total++; i = pos + q.length;
    }
    frag.appendChild(document.createTextNode(texto.slice(i)));
    n.parentNode.replaceChild(frag, n);
  });
  conteo.textContent = total ? total + (total === 1 ? ' vez' : ' veces') : 'sin resultados';
  if (primera && desplazar) primera.scrollIntoView({block:'center', behavior:'smooth'});
}
document.getElementById('form-buscar').addEventListener('submit', function(e){ e.preventDefault(); buscar(true); });
buscador.addEventListener('input', function(){ buscar(false); });
