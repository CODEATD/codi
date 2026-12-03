/*
 * Codi · expresiones
 * --------------------------------------------------------------
 * Cada expresión es un fragmento SVG dibujado en coordenadas locales
 * (viewBox -30 -30 60 60, centro en 0,0). Las llaves { } NO están aquí:
 * las dibuja el motor y nunca cambian. Solo cambian los ojos.
 *
 * Campos:
 *   label   Nombre visible en botones y bitácora.
 *   group   "base" (las 12 originales) o "dev" (las nuevas de desarrollo).
 *   blink   true si esta expresión parpadea sola (ojos abiertos).
 *   svg     Fragmento SVG. Usa {C} (crema) y {Y} (acento) como colores;
 *           el motor los reemplaza por los tokens de marca.
 *
 * Clases de animación disponibles dentro del svg (definidas en codi.css):
 *   codi-z      la "z" flota      codi-dot    puntos que rebotan
 *   codi-heart  late              codi-spark  destello que gira
 *   codi-caret  cursor parpadea   codi-glitch desfase tipo glitch
 *   codi-sweat  gota que resbala
 */
(function (root) {
  var E = {
    /* ---------- base: las 12 originales ---------- */
    feliz: {
      label: 'feliz', group: 'base', blink: false,
      svg: '<path d="M-11 3 Q-7 -5 -3 3 M3 3 Q7 -5 11 3" fill="none" stroke="{C}" stroke-width="2.4" stroke-linecap="round"/>'
    },
    neutral: {
      label: 'neutral', group: 'base', blink: true,
      svg: '<ellipse cx="-7" cy="0" rx="2.6" ry="4.5" fill="{C}"/><ellipse cx="7" cy="0" rx="2.6" ry="4.5" fill="{C}"/>'
    },
    guino: {
      label: 'guiño', group: 'base', blink: true,
      svg: '<ellipse cx="-7" cy="0" rx="2.6" ry="4.5" fill="{C}"/><path d="M4 5 L10 -5" fill="none" stroke="{C}" stroke-width="2.8" stroke-linecap="round"/>'
    },
    sorpresa: {
      label: 'sorpresa', group: 'base', blink: true,
      svg: '<circle cx="-7" cy="0" r="4.2" fill="{C}"/><circle cx="7" cy="0" r="4.2" fill="{C}"/>'
    },
    pensando: {
      label: 'pensando', group: 'base', blink: true,
      svg: '<circle cx="-4" cy="-4" r="2.8" fill="{C}"/><circle cx="9" cy="-4" r="2.8" fill="{C}"/><path d="M-9 7 L-3 7" fill="none" stroke="{Y}" stroke-width="1.6" stroke-linecap="round"/>'
    },
    enamorado: {
      label: 'enamorado', group: 'base', blink: false,
      svg: '<g transform="translate(-7,0)"><path class="codi-heart" d="M0 4 C-6 -1 -3 -6 0 -2 C3 -6 6 -1 0 4 Z" fill="{C}"/></g><g transform="translate(7,0)"><path class="codi-heart" d="M0 4 C-6 -1 -3 -6 0 -2 C3 -6 6 -1 0 4 Z" fill="{C}"/></g>'
    },
    enojado: {
      label: 'enojado', group: 'base', blink: true,
      svg: '<path d="M-11 -6 L-3 -3 M11 -6 L3 -3" fill="none" stroke="{C}" stroke-width="2" stroke-linecap="round"/><circle cx="-7" cy="3" r="2.6" fill="{C}"/><circle cx="7" cy="3" r="2.6" fill="{C}"/>'
    },
    triste: {
      label: 'triste', group: 'base', blink: true,
      svg: '<path d="M-11 -3 L-3 -6 M11 -3 L3 -6" fill="none" stroke="{C}" stroke-width="2" stroke-linecap="round"/><circle cx="-7" cy="2" r="2.6" fill="{C}"/><circle cx="7" cy="2" r="2.6" fill="{C}"/><ellipse cx="-8" cy="9" rx="1.4" ry="2.2" fill="{Y}"/>'
    },
    dormido: {
      label: 'dormido', group: 'base', blink: false,
      svg: '<path d="M-11 2 L-3 2 M3 2 L11 2" fill="none" stroke="{C}" stroke-width="2.4" stroke-linecap="round"/><path class="codi-z" d="M8 -11 L12 -11 L8 -7 L12 -7" fill="none" stroke="{Y}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>'
    },
    cool: {
      label: 'cool', group: 'base', blink: false,
      svg: '<rect x="-13" y="-4" width="26" height="6" rx="2" fill="{C}"/>'
    },
    cargando: {
      label: 'cargando', group: 'base', blink: false,
      svg: '<circle class="codi-dot" cx="-8" cy="0" r="2.2" fill="{C}"/><circle class="codi-dot" style="animation-delay:.15s" cx="0" cy="0" r="2.2" fill="{Y}"/><circle class="codi-dot" style="animation-delay:.3s" cx="8" cy="0" r="2.2" fill="#ab8612"/>'
    },
    bug: {
      label: 'bug', group: 'base', blink: false,
      svg: '<path d="M-11 -4 L-3 4 M-3 -4 L-11 4 M3 -4 L11 4 M11 -4 L3 4" fill="none" stroke="{C}" stroke-width="2.4" stroke-linecap="round"/>'
    },

    /* ---------- dev: nuevas, del mundo del desarrollo ---------- */
    exito: {
      label: 'tests ok', group: 'dev', blink: false,
      svg: '<path d="M-11 0 L-8 3 L-3 -3 M3 0 L6 3 L11 -3" fill="none" stroke="{C}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
    },
    concentrado: {
      label: 'concentrado', group: 'dev', blink: false,
      svg: '<path d="M-11 -1 L-3 -1 Q-3 4.5 -7 4.5 Q-11 4.5 -11 -1 Z M3 -1 L11 -1 Q11 4.5 7 4.5 Q3 4.5 3 -1 Z" fill="{C}" stroke="{C}" stroke-width="0.8" stroke-linejoin="round"/>'
    },
    sospecha: {
      label: 'sospecha', group: 'dev', blink: false,
      svg: '<path d="M-9 0 L-1 0 Q-1 3.6 -3.6 3.6 Q-6 3.6 -6.4 0 Z M5 0 L13 0 Q13 3.6 10.4 3.6 Q8 3.6 7.6 0 Z" fill="{C}" stroke="{C}" stroke-width="0.8" stroke-linejoin="round"/><path d="M-10 -3 L-2 -3 M4 -3 L12 -3" fill="none" stroke="{C}" stroke-width="1.6" stroke-linecap="round"/>'
    },
    esceptico: {
      label: 'escéptico', group: 'dev', blink: true,
      svg: '<path d="M-11 -4 L-3 -4 M3 -6 Q7 -10 11 -6" fill="none" stroke="{C}" stroke-width="2" stroke-linecap="round"/><circle cx="-7" cy="2" r="2.6" fill="{C}"/><circle cx="7" cy="2" r="2.6" fill="{C}"/>'
    },
    confundido: {
      label: 'confundido', group: 'dev', blink: true,
      svg: '<circle cx="-7" cy="1" r="3.4" fill="{C}"/><circle cx="7" cy="1" r="2" fill="{C}"/><path d="M8.5 -13.5 Q8.5 -15.5 10.5 -15.5 Q12.5 -15.5 12.5 -13.5 Q12.5 -12 10.5 -11.4 L10.5 -10" fill="none" stroke="{Y}" stroke-width="1.2" stroke-linecap="round"/><circle cx="10.5" cy="-7.8" r="0.7" fill="{Y}"/>'
    },
    xd: {
      label: 'xd', group: 'dev', blink: false,
      svg: '<path d="M-11 -4 L-4 0 L-11 4 M11 -4 L4 0 L11 4" fill="none" stroke="{C}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
    },
    wow: {
      label: 'wow', group: 'dev', blink: false,
      svg: '<g transform="translate(-7,0)"><path class="codi-spark" d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z" fill="{C}"/></g><g transform="translate(7,0)"><path class="codi-spark" style="animation-delay:.25s" d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z" fill="{C}"/></g>'
    },
    escribiendo: {
      label: 'escribiendo', group: 'dev', blink: false,
      svg: '<rect x="-8.7" y="-3" width="3.4" height="6" rx="0.6" fill="{C}"/><rect class="codi-caret" x="5.3" y="-3" width="3.4" height="6" rx="0.6" fill="{C}"/>'
    },
    nervioso: {
      label: 'nervioso', group: 'dev', blink: true,
      svg: '<ellipse cx="-7" cy="0" rx="2.6" ry="4.5" fill="{C}"/><ellipse cx="7" cy="0" rx="2.6" ry="4.5" fill="{C}"/><path class="codi-sweat" d="M13.5 -13 C15.5 -10 15.5 -8 13.5 -8 C11.5 -8 11.5 -10 13.5 -13 Z" fill="{Y}"/>'
    },
    glitch: {
      label: 'glitch', group: 'dev', blink: false,
      svg: '<g class="codi-glitch"><ellipse cx="-7" cy="0" rx="2.6" ry="4.5" fill="{Y}"/><ellipse cx="7" cy="0" rx="2.6" ry="4.5" fill="{Y}"/></g><ellipse cx="-7" cy="0" rx="2.6" ry="4.5" fill="{C}"/><ellipse cx="7" cy="0" rx="2.6" ry="4.5" fill="{C}"/>'
    }
  };

  root.CODI_EXPRESSIONS = E;
})(window);
