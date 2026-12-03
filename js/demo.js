/*
 * Demo · conecta el panel de control con Codi y su cerebro.
 * En tu portfolio real no necesitas este archivo: basta con codi.js + brain.js.
 */
(function () {
  'use strict';
  var E = window.CODI_EXPRESSIONS, M = window.CODI_MESSAGES;
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body;

  if (window.innerWidth >= 1024) body.classList.add('panel-open');
  $('panelToggle').setAttribute('aria-expanded', body.classList.contains('panel-open'));

  var codi = new Codi({ expressions: E, start: 'neutral' });

  /* ---------- bitácora + terminal del hero ---------- */
  var logEl = $('log'), termEl = $('term'), termLines = [];
  var KIND = { percibe: 'percibe', decide: 'decide', estado: 'estado' };
  function pad(n) { return String(n).padStart(2, '0'); }
  function onLog(entry) {
    var d = entry.time, ts = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    var li = document.createElement('li');
    li.className = 'k-' + entry.kind;
    var tm = document.createElement('time'); tm.textContent = ts;
    var b = document.createElement('b'); b.textContent = KIND[entry.kind] || entry.kind;
    var sp = document.createElement('span'); sp.textContent = entry.text;
    li.append(tm, b, sp);
    logEl.prepend(li);
    while (logEl.children.length > 40) logEl.lastChild.remove();

    termLines.push(entry);
    termLines = termLines.slice(-6);
    termEl.innerHTML = '';
    termLines.forEach(function (e) {
      var div = document.createElement('div'); div.className = 'term__line';
      var p = document.createElement('b'); p.textContent = e.kind === 'decide' ? '→ ' : '· ';
      div.append(p, document.createTextNode(e.kind + ' ' + e.text));
      termEl.appendChild(div);
    });
  }

  /* ---------- estado ---------- */
  function onState(s) {
    $('stEnergy').style.width = Math.round(s.energy) + '%';
    $('stMood').style.width = Math.round(s.mood) + '%';
    $('stNow').textContent = !s.enabled ? 'solo botones' : s.showing ? 'modo show' : s.sleeping ? 'durmiendo' : s.scene ? 'escena: ' + s.scene : s.idle > 5 ? 'inactivo ' + s.idle + ' s' : 'atento';
    var stage = codi.el.dataset.mode === 'stage';
    body.classList.toggle('is-stage', stage);
    body.classList.toggle('is-showing', s.showing);
    $('vStage').setAttribute('aria-pressed', stage);
    $('vCorner').setAttribute('aria-pressed', !stage);
  }

  var brain = new CodiBrain(codi, { messages: M, onLog: onLog, onState: onState });

  /* ---------- botones de expresiones (con mini cara) ---------- */
  var BR = 'M-14 -15 Q-18 -15 -18 -11 L-18 -4 Q-18 0 -22 0 Q-18 0 -18 4 L-18 11 Q-18 15 -14 15 M14 -15 Q18 -15 18 -11 L18 -4 Q18 0 22 0 Q18 0 18 4 L18 11 Q18 15 14 15';
  Object.keys(E).forEach(function (key) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'face-btn'; b.dataset.expr = key;
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<svg viewBox="-25 -20 50 40" aria-hidden="true"><path d="' + BR + '" fill="none" stroke="#f1bd19" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' + codi.svgFor(key) + '</svg>';
    var s = document.createElement('span'); s.textContent = E[key].label; b.appendChild(s);
    b.addEventListener('click', function () { if (brain.state.showing) brain.stopShow(); brain.userExpression(key); });
    $(E[key].group === 'dev' ? 'facesDev' : 'facesBase').appendChild(b);
  });
  codi.on('expression', function (key) {
    $('stExpr').textContent = E[key].label;
    document.querySelectorAll('.face-btn').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.expr === key); });
  });

  /* ---------- escenas ---------- */
  Object.keys(M.scenes).forEach(function (key) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'scene-btn'; b.textContent = M.scenes[key].title;
    b.addEventListener('click', function () { if (brain.state.showing) brain.stopShow(); brain.touch(); brain.playScene(key, 3); });
    $('scenes').appendChild(b);
  });

  /* ---------- controles ---------- */
  function setMode(mode) {
    if (brain.state.showing) brain.stopShow();
    codi.setMode(mode);
    onState(brain.snapshot());
  }
  function startShow() {
    if (brain.state.showing) { brain.stopShow(); return; }
    brain.playShow();
    onState(brain.snapshot());
  }
  function togglePanel(force) {
    var open = typeof force === 'boolean' ? force : !body.classList.contains('panel-open');
    body.classList.toggle('panel-open', open);
    $('panelToggle').setAttribute('aria-expanded', open);
  }

  $('vCorner').addEventListener('click', function () { setMode('corner'); });
  $('vStage').addEventListener('click', function () { setMode('stage'); });
  $('stageExit').addEventListener('click', function () { setMode('corner'); });
  $('showBtn').addEventListener('click', startShow);
  $('conciencia').addEventListener('change', function (e) { brain.setEnabled(e.target.checked); });
  $('panelToggle').addEventListener('click', function () { togglePanel(); });
  $('panelClose').addEventListener('click', function () { togglePanel(false); });

  document.addEventListener('keydown', function (e) {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'h' || e.key === 'H') togglePanel();
    else if (e.key === 's' || e.key === 'S') startShow();
    else if (e.key === 'Escape') setMode('corner');
  });

  // Abrir con ?show=1 o #show arranca el modo show directo (útil para grabar)
  if (/[?&]show=1/.test(location.search) || location.hash === '#show') {
    setTimeout(function () { togglePanel(false); startShow(); }, 1200);
  }

  /* ---------- para los curiosos que abren la consola ---------- */
  console.log('%c{ ^ ^ }  Hola, dev.', 'color:#f1bd19;font:600 16px monospace');
  console.log('%cSi estás leyendo esto, nos vamos a llevar bien. → @codeatd', 'color:#fef8e8;font:13px monospace');

  window.codi = codi;    // para jugar desde la consola: codi.react('wow', 'hola')
  window.codiBrain = brain;
})();
