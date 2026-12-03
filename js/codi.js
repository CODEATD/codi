/*
 * Codi · motor
 * --------------------------------------------------------------
 * Dibuja a Codi en SVG, cambia sus expresiones con el "pestañeo" estilo EVA,
 * parpadea solo, mira hacia el puntero o hacia un elemento, y habla con
 * efecto máquina de escribir. No decide nada por sí mismo: eso lo hace
 * brain.js. Así puedes usar el motor solo (controlado por botones) o con
 * conciencia.
 *
 * Uso mínimo:
 *   var codi = new Codi({ expressions: CODI_EXPRESSIONS });
 *   codi.react('feliz', '¡Hola!');
 */
(function (root) {
  'use strict';

  var BRACES = 'M-14 -15 Q-18 -15 -18 -11 L-18 -4 Q-18 0 -22 0 Q-18 0 -18 4 L-18 11 Q-18 15 -14 15 ' +
               'M14 -15 Q18 -15 18 -11 L18 -4 Q18 0 22 0 Q18 0 18 4 L18 11 Q18 15 14 15';

  var DEFAULTS = {
    mount: null,                 // dónde insertarlo (por defecto document.body)
    name: 'Codi',
    expressions: null,           // CODI_EXPRESSIONS
    start: 'feliz',
    colors: { eye: '#fef8e8', accent: '#f6d365' },
    typeSpeed: 24,               // ms por letra
    followPointer: true,         // mirar al puntero
    mode: 'corner'               // 'corner' (esquina) | 'stage' (escenario grande)
  };

  function now() { return performance.now(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeOutBack(k) { var c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }

  function Codi(opts) {
    this.o = Object.assign({}, DEFAULTS, opts || {});
    this.o.colors = Object.assign({}, DEFAULTS.colors, (opts && opts.colors) || {});
    this.E = this.o.expressions || root.CODI_EXPRESSIONS;
    this.reduced = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.listeners = {};
    this.current = null;
    this._pending = null;
    this._phase = 0;         // 0 quieto · 1 cambiando de expresión
    this._phaseStart = 0;
    this._swapped = false;
    this._sy = 1;            // escala vertical de los ojos (parpadeo)
    this._look = { x: 0, y: 0, tx: 0, ty: 0, holdUntil: 0 };
    this._lastPointer = -1e9;
    this._nextGlance = 0;
    this._nextBlink = now() + 1800;
    this._blinkStart = -1e9;
    this._typing = null;
    this._hideTimer = null;
    this._build();
    this.setExpression(this.o.start, { instant: true });
    this._loop = this._loop.bind(this);
    this._raf = requestAnimationFrame(this._loop);
  }

  Codi.prototype._build = function () {
    var el = document.createElement('div');
    el.className = 'codi';
    el.dataset.mode = this.o.mode;
    el.innerHTML =
      '<div class="codi__bubble" role="status" aria-live="polite" hidden><span class="codi__text"></span></div>' +
      '<button class="codi__avatar" type="button" aria-label="' + this.o.name + ', asistente de CODE ATD">' +
        '<svg viewBox="-30 -30 60 60" aria-hidden="true"><g class="codi__face">' +
          '<path class="codi__braces" d="' + BRACES + '"/>' +
          '<g class="codi__eyes"></g>' +
        '</g></svg>' +
      '</button>';
    (this.o.mount || document.body).appendChild(el);
    this.el = el;
    this.bubble = el.querySelector('.codi__bubble');
    this.textEl = el.querySelector('.codi__text');
    this.avatar = el.querySelector('.codi__avatar');
    this.face = el.querySelector('.codi__face');
    this.eyes = el.querySelector('.codi__eyes');

    var self = this;
    this.avatar.addEventListener('click', function () { self.emit('poke'); });
    if (this.o.followPointer) {
      this._onMove = function (e) { self.lookAtPoint(e.clientX, e.clientY); self._lastPointer = now(); };
      root.addEventListener('pointermove', this._onMove, { passive: true });
      root.addEventListener('pointerdown', this._onMove, { passive: true });
    }
  };

  /* ---------- eventos simples ---------- */
  Codi.prototype.on = function (ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); return this; };
  Codi.prototype.emit = function (ev, data) { (this.listeners[ev] || []).forEach(function (fn) { fn(data); }); };

  /* ---------- expresiones ---------- */
  Codi.prototype.svgFor = function (name) {
    var e = this.E[name];
    if (!e) return '';
    return e.svg.split('{C}').join(this.o.colors.eye).split('{Y}').join(this.o.colors.accent);
  };

  Codi.prototype.setExpression = function (name, opts) {
    opts = opts || {};
    if (!this.E[name]) { console.warn('[Codi] expresión desconocida:', name); return; }
    if (name === this.current && !this._phase) return;
    this._pending = name;
    if (opts.instant || this.reduced) {
      this._apply(name);
      this._phase = 0; this._sy = 1;
    } else {
      this._phase = 1; this._phaseStart = now(); this._swapped = false;
    }
    this.emit('expression', name);
  };

  Codi.prototype._apply = function (name) {
    var prev = this.current;
    this.eyes.innerHTML = this.svgFor(name);
    this.current = name;
    if (prev) this.el.classList.remove('codi--' + prev);
    this.el.classList.add('codi--' + name);
    if (name === 'bug' || name === 'glitch') this.pulse('codi--shake');
    if (name === 'sorpresa' || name === 'wow' || name === 'exito') this.pulse('codi--hop');
  };

  Codi.prototype.pulse = function (cls) {
    var a = this.avatar;
    a.classList.remove(cls); void a.offsetWidth; a.classList.add(cls);
    setTimeout(function () { a.classList.remove(cls); }, 700);
  };

  Codi.prototype.blink = function () { this._blinkStart = now(); };

  /* ---------- mirada ---------- */
  Codi.prototype.lookAtPoint = function (x, y, holdMs) {
    var r = this.avatar.getBoundingClientRect();
    var dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    var m = Math.hypot(dx, dy) || 1, f = Math.min(1, m / 260);
    this._look.tx = dx / m * 3 * f;
    this._look.ty = dy / m * 2.2 * f;
    if (holdMs) this._look.holdUntil = now() + holdMs;
  };
  Codi.prototype.lookAtElement = function (el, holdMs) {
    if (!el || !el.getBoundingClientRect) return;
    var r = el.getBoundingClientRect();
    this.lookAtPoint(r.left + r.width / 2, r.top + r.height / 2, holdMs || 1600);
  };
  Codi.prototype.lookCenter = function () { this._look.tx = 0; this._look.ty = 0; };

  /* ---------- hablar ---------- */
  // Devuelve una promesa que se resuelve cuando termina de mostrarse el mensaje.
  Codi.prototype.say = function (text, opts) {
    opts = opts || {};
    var self = this;
    clearInterval(this._typing); clearTimeout(this._hideTimer);
    if (this._sayResolve) { this._sayResolve(); this._sayResolve = null; }
    if (!text) { this.hideBubble(); return Promise.resolve(); }
    var dur = opts.duration || Math.max(2400, text.length * 55 + 1400);
    this.bubble.hidden = false;
    this.bubble.classList.remove('codi__bubble--in'); void this.bubble.offsetWidth;
    this.bubble.classList.add('codi__bubble--in');
    this.emit('say', text);
    return new Promise(function (resolve) {
      self._sayResolve = resolve;
      var finish = function () {
        self._hideTimer = setTimeout(function () {
          if (!opts.sticky) self.hideBubble();
          if (self._sayResolve === resolve) { self._sayResolve = null; resolve(); }
        }, dur);
      };
      if (self.reduced || opts.instant) { self.textEl.textContent = text; finish(); return; }
      var i = 0; self.textEl.textContent = '';
      self.el.classList.add('codi--talking');
      self._typing = setInterval(function () {
        i++; self.textEl.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(self._typing); self.el.classList.remove('codi--talking'); finish(); }
      }, self.o.typeSpeed);
    });
  };

  Codi.prototype.hideBubble = function () {
    this.bubble.classList.remove('codi__bubble--in');
    this.bubble.hidden = true;
  };

  // Atajo: cambia expresión y habla a la vez.
  Codi.prototype.react = function (expr, text, opts) {
    if (expr) this.setExpression(expr);
    return this.say(text, opts);
  };

  Codi.prototype.setMode = function (mode) { this.el.dataset.mode = mode; this.lookCenter(); };

  /* ---------- bucle de animación (60 fps) ---------- */
  Codi.prototype._loop = function (t) {
    // 1) cambio de expresión: cerrar ojos 90 ms → cambiar → abrir con rebote 200 ms
    if (this._phase) {
      var d = t - this._phaseStart;
      if (d < 90) { this._sy = 1 - 0.95 * d / 90; }
      else {
        if (!this._swapped) { this._apply(this._pending); this._swapped = true; }
        var k = Math.min(1, (d - 90) / 200);
        this._sy = 0.05 + 0.95 * easeOutBack(k);
        if (k >= 1) { this._phase = 0; this._sy = 1; }
      }
    } else {
      // 2) parpadeo automático cada 2–5,7 s (a veces doble)
      var e = this.E[this.current];
      if (e && e.blink && t > this._nextBlink && !this.reduced) {
        this._blinkStart = t;
        this._nextBlink = t + 2200 + Math.random() * 3500;
        if (Math.random() < 0.2) this._nextBlink = t + 260;
      }
      var b = (t - this._blinkStart) / 150;
      this._sy = (b >= 0 && b < 1) ? 1 - Math.sin(Math.PI * b) * 0.92 : 1;
    }

    // 3) miradas al azar cuando nadie mueve el puntero
    var L = this._look;
    if (t - this._lastPointer > 2500 && t > L.holdUntil && t > this._nextGlance) {
      var r = Math.random();
      L.tx = r < 0.45 ? 0 : (Math.random() * 5 - 2.5);
      L.ty = r < 0.45 ? 0 : (Math.random() * 3 - 1.5);
      this._nextGlance = t + 1400 + Math.random() * 2600;
    }
    L.x += (L.tx - L.x) * 0.12;
    L.y += (L.ty - L.y) * 0.12;

    this.eyes.setAttribute('transform',
      'translate(' + L.x.toFixed(2) + ' ' + L.y.toFixed(2) + ') scale(1 ' + this._sy.toFixed(3) + ')');
    this._raf = requestAnimationFrame(this._loop);
  };

  Codi.prototype.destroy = function () {
    cancelAnimationFrame(this._raf);
    if (this._onMove) { root.removeEventListener('pointermove', this._onMove); root.removeEventListener('pointerdown', this._onMove); }
    this.el.remove();
  };

  root.Codi = Codi;
})(window);
