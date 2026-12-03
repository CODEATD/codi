/*
 * Codi · cerebro (la "conciencia")
 * --------------------------------------------------------------
 * Ciclo: PERCIBE → DECIDE → ACTÚA.
 *   Percibe   eventos del navegador (scroll, inactividad, pestaña, copiar,
 *             escribir, hover, conexión, clics sobre Codi…).
 *   Decide    según prioridad, enfriamientos, su energía y su ánimo.
 *   Actúa     cambia de cara y habla a través del motor (codi.js).
 *
 * Además tiene un reloj interno (tick cada 1 s) que lo hace pensar solo,
 * aburrirse, dormirse, y una línea de tiempo para escenas y el Modo show.
 *
 * Prioridades: 1 pensamiento propio · 2 reacción a evento · 3 acción directa
 * del usuario (botón, clic). Una prioridad menor nunca interrumpe a una mayor.
 */
(function (root) {
  'use strict';

  var CFG = {
    idleAfter: 12000,       // ms sin actividad → comentario de aburrimiento
    sleepAfter: 38000,      // ms sin actividad → se duerme
    thoughtMin: 16000,      // intervalo mínimo entre pensamientos propios
    thoughtMax: 32000,      // intervalo máximo
    sceneChance: 0.6,       // probabilidad de que un pensamiento sea una escena completa
    pokeWindow: 4000,       // ms para contar clics seguidos sobre Codi
    cooldowns: { scrollFast: 9000, bottom: 30000, copy: 12000, select: 25000, resize: 12000, typing: 15000, hover: 7000, lowEnergy: 60000, happyMood: 90000 }
  };

  function t() { return performance.now(); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function dayPart(h) { return h < 6 ? 'madrugada' : h < 12 ? 'manana' : h < 19 ? 'tarde' : 'noche'; }

  function CodiBrain(codi, opts) {
    opts = opts || {};
    this.codi = codi;
    this.M = opts.messages || root.CODI_MESSAGES;
    this.cfg = Object.assign({}, CFG, opts.config || {});
    this.onLog = opts.onLog || function () {};
    this.onState = opts.onState || function () {};
    this.enabled = opts.enabled !== false;

    var part = dayPart(new Date().getHours());
    this.state = {
      energy: { madrugada: 45, manana: 92, tarde: 78, noche: 62 }[part],
      mood: 70,
      sleeping: false,
      showing: false,
      scene: null
    };
    this._last = t();
    this._busyUntil = 0;
    this._busyPrio = 0;
    this._cool = {};
    this._lastPick = {};
    this._runId = 0;
    this._pokes = [];
    this._idleSaid = false;
    this._seen = {};
    this._nextThought = t() + 9000;
    this._konami = [];

    this._bind();
    this._timer = setInterval(this._tick.bind(this), 1000);

    var greet = this.M.events.greet[part];
    var self = this;
    setTimeout(function () {
      self.log('percibe', 'carga de página · ' + part.replace('manana', 'mañana'));
      self.speak(self.pick('greet-' + part, greet), 2);
    }, 600);
  }

  /* ---------- utilidades ---------- */
  CodiBrain.prototype.log = function (kind, text) {
    this.onLog({ time: new Date(), kind: kind, text: text });
  };

  CodiBrain.prototype.pick = function (key, list) {
    if (!list || !list.length) return null;
    if (list.length === 1) return list[0];
    var i, tries = 0;
    do { i = Math.floor(Math.random() * list.length); tries++; } while (i === this._lastPick[key] && tries < 5);
    this._lastPick[key] = i;
    return list[i];
  };

  CodiBrain.prototype.ready = function (key) {
    var cd = this.cfg.cooldowns[key] || 0;
    if (this._cool[key] && t() - this._cool[key] < cd) return false;
    this._cool[key] = t();
    return true;
  };

  CodiBrain.prototype.isBusy = function (prio) {
    return t() < this._busyUntil && prio < this._busyPrio;
  };

  CodiBrain.prototype.bump = function (k, v) {
    this.state[k] = Math.max(0, Math.min(100, this.state[k] + v));
  };

  /* Habla con prioridad. pair = [expresión, texto] */
  CodiBrain.prototype.speak = function (pair, prio, opts) {
    if (!pair || this.state.showing) return false;
    if (this.isBusy(prio)) return false;
    this._runId++; // interrumpe escenas en curso
    this.state.scene = null;
    var text = pair[1];
    var dur = Math.max(2400, (text || '').length * 55 + 1400);
    this._busyUntil = t() + dur + 400;
    this._busyPrio = prio;
    this.log('decide', pair[0] + (text ? ' · "' + text + '"' : ''));
    this.codi.react(pair[0], text, opts);
    return true;
  };

  /* ---------- línea de tiempo: escenas ---------- */
  CodiBrain.prototype.playScene = function (key, prio) {
    var scene = this.M.scenes[key];
    if (!scene || this.state.showing) return Promise.resolve();
    prio = prio || 1;
    if (this.isBusy(prio)) return Promise.resolve();
    var id = ++this._runId, self = this;
    this.state.scene = scene.title;
    this._busyPrio = prio;
    this._busyUntil = t() + 60000;
    this.log('decide', 'escena · ' + scene.title);
    var chain = Promise.resolve();
    scene.steps.forEach(function (s) {
      chain = chain.then(function () {
        if (id !== self._runId) return;
        return self.codi.react(s[0], s[1]).then(function () { return wait(s[2] || 0); });
      });
    });
    return chain.then(function () {
      if (id === self._runId) { self._busyUntil = 0; self.state.scene = null; self.codi.hideBubble(); }
    });
  };

  /* ---------- Modo show (para grabar) ---------- */
  CodiBrain.prototype.playShow = function () {
    var self = this, list = this.M.show, id = ++this._runId;
    this.state.showing = true;
    this._prevMode = this.codi.el.dataset.mode;
    this.codi.setMode('stage');
    this.log('decide', 'modo show · inicio');
    this._showTimers = list.map(function (step, i) {
      return setTimeout(function () {
        if (id !== self._runId) return;
        var next = list[i + 1];
        var dur = next ? Math.max(600, next[0] - step[0] - 250) : 1500;
        self.codi.setExpression(step[1]);
        if (step[2]) self.codi.say(step[2], { duration: dur, instant: step[2] === step[1] });
        else self.codi.hideBubble();
        if (i === list.length - 1) setTimeout(function () { self.stopShow(); }, 1800);
      }, step[0]);
    });
  };

  CodiBrain.prototype.stopShow = function () {
    (this._showTimers || []).forEach(clearTimeout);
    if (!this.state.showing) return;
    this.state.showing = false;
    this._runId++;
    this.codi.setMode(this._prevMode || 'corner');
    this.codi.hideBubble();
    this._last = t();
    this.log('decide', 'modo show · fin');
    this.onState(this.snapshot());
  };

  /* ---------- acción directa del usuario (botones) ---------- */
  CodiBrain.prototype.userExpression = function (name) {
    this.touch();
    var list = this.M.byExpression[name];
    var text = list ? this.pick('expr-' + name, list) : '';
    this.log('percibe', 'botón · ' + name);
    this.speak([name, text], 3);
  };

  /* ---------- actividad ---------- */
  CodiBrain.prototype.touch = function () {
    var was = t() - this._last;
    this._last = t();
    this._idleSaid = false;
    this.bump('energy', 0.4);
    if (this.state.sleeping && !this.state.showing) {
      this.state.sleeping = false;
      this.bump('energy', 15);
      this.log('percibe', 'actividad tras ' + Math.round(was / 1000) + ' s dormido');
      this.speak(this.pick('wake', this.M.events.wake), 2);
    }
  };

  /* ---------- reloj interno ---------- */
  CodiBrain.prototype._tick = function () {
    var S = this.state, idle = t() - this._last;
    if (S.showing) return;

    // metabolismo: la energía baja si nadie interactúa, el ánimo vuelve a 60
    if (idle > 10000) this.bump('energy', -0.35);
    S.mood += (60 - S.mood) * 0.004;

    if (this.enabled) {
      if (!S.sleeping && (idle > this.cfg.sleepAfter || S.energy < 6)) {
        S.sleeping = true;
        this.log('percibe', 'inactividad ' + Math.round(idle / 1000) + ' s');
        this.speak(this.pick('sleep', this.M.events.sleep), 2);
        var c = this.codi;
        setTimeout(function () { if (S.sleeping) c.setExpression('dormido'); }, 3500);
      } else if (!S.sleeping && !this._idleSaid && idle > this.cfg.idleAfter) {
        this._idleSaid = true;
        this.log('percibe', 'inactividad ' + Math.round(idle / 1000) + ' s');
        this.speak(this.pick('idle', this.M.events.idle), 1);
      } else if (!S.sleeping && S.energy < 20 && this.ready('lowEnergy')) {
        this.log('percibe', 'energía baja (' + Math.round(S.energy) + ')');
        this.speak(this.pick('low', this.M.events.lowEnergy), 1);
      } else if (!S.sleeping && S.mood > 88 && this.ready('happyMood')) {
        this.log('percibe', 'ánimo alto (' + Math.round(S.mood) + ')');
        this.speak(this.pick('happy', this.M.events.happyMood), 1);
      } else if (!S.sleeping && t() > this._nextThought) {
        this._think();
      }
    }
    this.onState(this.snapshot());
  };

  CodiBrain.prototype._think = function () {
    this._nextThought = t() + this.cfg.thoughtMin + Math.random() * (this.cfg.thoughtMax - this.cfg.thoughtMin);
    if (this.isBusy(1) || t() < this._busyUntil) return;
    var r = Math.random();
    if (r < this.cfg.sceneChance) {
      var keys = Object.keys(this.M.scenes);
      this.playScene(this.pick('scene', keys), 1);
    } else if (r < 0.85) {
      var part = dayPart(new Date().getHours());
      this.log('decide', 'pensamiento según la hora');
      this.speak(this.pick('hour', this.M.thoughtsByHour[part]), 1);
    } else {
      // pensamiento según el ánimo, solo cara (sin texto)
      var m = this.state.mood;
      var face = m > 70 ? this.pick('mf', ['feliz', 'guino', 'cool']) : m < 40 ? this.pick('mb', ['esceptico', 'triste', 'nervioso']) : this.pick('mn', ['neutral', 'pensando', 'concentrado']);
      this.log('decide', 'cara según ánimo (' + Math.round(m) + ') · ' + face);
      this.codi.setExpression(face);
    }
  };

  CodiBrain.prototype.snapshot = function () {
    return {
      energy: this.state.energy, mood: this.state.mood, sleeping: this.state.sleeping,
      showing: this.state.showing, scene: this.state.scene, expression: this.codi.current,
      idle: Math.round((t() - this._last) / 1000), enabled: this.enabled
    };
  };

  CodiBrain.prototype.setEnabled = function (on) {
    this.enabled = on;
    this.log('estado', on ? 'conciencia activada' : 'conciencia en pausa (solo botones)');
    if (!on) { this._runId++; this.state.scene = null; }
  };

  /* ---------- percepción: eventos del navegador ---------- */
  CodiBrain.prototype._bind = function () {
    var self = this, E = this.M.events, lastMove = 0;
    var on = function (target, ev, fn, opt) { target.addEventListener(ev, fn, opt || { passive: true }); };
    var react = function (key, list, prio, why) {
      if (!self.enabled || self.state.showing) return;
      if (key && !self.ready(key)) return;
      self.log('percibe', why);
      self.speak(self.pick(key || why, list), prio || 2);
    };

    on(root, 'pointermove', function () { if (t() - lastMove > 400) { lastMove = t(); self.touch(); } });
    on(root, 'pointerdown', function () { self.touch(); });
    on(root, 'keydown', function (e) { self.touch(); self._checkKonami(e.key); });

    // clics sobre Codi: escalan de amable a molesto
    this.codi.on('poke', function () {
      self.touch();
      var now = t();
      self._pokes = self._pokes.filter(function (p) { return now - p < self.cfg.pokeWindow; });
      self._pokes.push(now);
      var n = self._pokes.length, list = E.pokes;
      if (n >= 4) self.bump('mood', -6); else self.bump('mood', 2);
      self.log('percibe', 'clic sobre Codi ×' + n);
      self.speak(list[Math.min(n - 1, list.length - 1)], 3);
    });

    // scroll: velocidad y final de página
    var lastY = root.scrollY, lastT = t();
    on(root, 'scroll', function () {
      self.touch();
      var now = t(), dy = Math.abs(root.scrollY - lastY), dt = now - lastT;
      if (dt > 80) {
        var speed = dy / dt * 1000;
        if (speed > 2600) react('scrollFast', E.scrollFast, 2, 'scroll rápido (' + Math.round(speed) + ' px/s)');
        lastY = root.scrollY; lastT = now;
      }
      var doc = document.documentElement;
      if (root.innerHeight + root.scrollY >= doc.scrollHeight - 8) react('bottom', E.bottom, 2, 'llegó al final de la página');
    });

    // pestaña
    var hiddenAt = 0;
    on(document, 'visibilitychange', function () {
      if (document.hidden) { hiddenAt = t(); }
      else if (hiddenAt && t() - hiddenAt > 3000) { self.touch(); react(null, E.tabBack, 2, 'volvió a la pestaña tras ' + Math.round((t() - hiddenAt) / 1000) + ' s'); }
    });

    on(document, 'copy', function () { react('copy', E.copy, 2, 'copió texto'); });
    var selT;
    on(document, 'selectionchange', function () {
      clearTimeout(selT);
      selT = setTimeout(function () {
        var s = String(root.getSelection ? root.getSelection() : '');
        if (s.trim().length > 14) react('select', E.select, 1, 'seleccionó texto');
      }, 700);
    });

    var rzT;
    on(root, 'resize', function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () { if (!self.state.showing) react('resize', E.resize, 2, 'cambió el tamaño de la ventana (' + root.innerWidth + ' px)'); }, 450);
    });

    on(root, 'offline', function () { self.bump('mood', -15); react(null, E.offline, 2, 'se perdió la conexión'); });
    on(root, 'online', function () { self.bump('mood', 10); react(null, E.online, 2, 'volvió la conexión'); });

    // formularios: escribir, enviar
    on(document, 'focusin', function (e) {
      if (e.target.matches && e.target.matches('input, textarea')) self.codi.lookAtElement(e.target, 2500);
    });
    on(document, 'input', function (e) {
      if (e.target.matches && e.target.matches('input, textarea')) { self.codi.lookAtElement(e.target, 1500); react('typing', E.typing, 2, 'está escribiendo en un campo'); }
    });
    document.addEventListener('submit', function (e) {
      if (e.target.matches && e.target.matches('[data-codi-form]')) { e.preventDefault(); self.bump('mood', 8); react(null, E.formSent, 3, 'envió el formulario'); }
    });

    // hover sobre elementos con data-codi="clave"
    var lastHover = null;
    on(document, 'pointerover', function (e) {
      var el = e.target.closest && e.target.closest('[data-codi]');
      if (!el || el === lastHover) return;
      lastHover = el;
      var key = el.getAttribute('data-codi'), list = self.M.hover[key];
      if (!list) return;
      self.codi.lookAtElement(el, 1800);
      if (self._cool['h-' + key] && t() - self._cool['h-' + key] < self.cfg.cooldowns.hover) return;
      self._cool['h-' + key] = t();
      self.bump('mood', 1);
      react(null, list, 2, 'hover · ' + key);
    });
    on(document, 'pointerout', function (e) {
      if (lastHover && !lastHover.contains(e.relatedTarget)) lastHover = null;
    });

    // secciones vistas (sirve en móvil, donde no hay hover)
    if ('IntersectionObserver' in root) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var key = en.target.getAttribute('data-codi-section');
          if (self._seen[key]) return;
          self._seen[key] = true;
          self.codi.lookAtElement(en.target, 1400);
          react(null, self.M.sections[key], 1, 'sección visible · ' + key);
        });
      }, { threshold: 0.55 });
      setTimeout(function () {
        document.querySelectorAll('[data-codi-section]').forEach(function (s) { io.observe(s); });
      }, 3500);
    }
  };

  CodiBrain.prototype._checkKonami = function (key) {
    var code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    this._konami.push(key);
    this._konami = this._konami.slice(-code.length);
    if (this._konami.join() === code.join()) {
      this.bump('mood', 10);
      this.log('percibe', 'código Konami');
      this.speak(this.M.events.konami[0], 3);
      document.documentElement.classList.toggle('codi-devmode');
    }
  };

  root.CodiBrain = CodiBrain;
})(window);
