# Cómo funciona Codi

Codi tiene dos piezas separadas a propósito:

```
┌──────────────────────┐        órdenes         ┌──────────────────────┐
│  brain.js (cerebro)  │ ─────────────────────▶ │   codi.js (motor)    │
│  percibe · decide    │  react(cara, texto)    │  dibuja · anima ·    │
│  energía · ánimo     │  playScene / playShow  │  mira · habla        │
└──────────▲───────────┘                        └──────────┬───────────┘
           │ eventos del navegador                          │ SVG en pantalla
     scroll, hover, pestaña, copiar,                  .codi (esquina) o
     escribir, offline, clics…                        escenario grande
```

- El **motor** no toma decisiones. Si solo quieres botones, usas el motor solo.
- El **cerebro** no dibuja nada. Solo decide qué cara poner y qué decir.

---

## 1. El motor (`codi.js`)

### Por qué SVG y no Canvas o 3D

| Opción | Para Codi |
|---|---|
| **SVG** ✅ | Vectorial: nítido desde favicon hasta video 4K. Cada ojo es un elemento que se puede animar. Ligero. |
| Canvas 2D | Mejor para cientos de partículas. Aquí obligaría a redibujar todo a mano en cada cuadro. |
| WebGL / Three.js | Solo si quieres profundidad 3D real. Para un personaje plano es demasiado peso. |

### Cómo está dibujado

Todo vive en un `viewBox="-30 -30 60 60"` con el centro en `0,0`:

```html
<svg viewBox="-30 -30 60 60">
  <g class="codi__face">
    <path class="codi__braces" d="…"/>   ← las llaves { } (nunca cambian)
    <g class="codi__eyes">…</g>          ← los ojos (cambian con cada expresión)
  </g>
</svg>
```

**Regla de diseño:** las llaves nunca cambian, solo los ojos. Por eso cualquier expresión se reconoce como CODE ATD.

### El bucle de animación

`requestAnimationFrame` corre unas 60 veces por segundo y en cada cuadro calcula:

1. **Cambio de expresión estilo EVA**
   - 0 a 90 ms: los ojos se aplastan en vertical (`scale(1, 0.05)`).
   - En ese instante, con los ojos "cerrados", se reemplaza el SVG de los ojos.
   - 90 a 290 ms: se abren con un rebote (`easeOutBack`).
   Así el cambio se siente como un pestañeo, no como un corte.

2. **Parpadeo automático** cada 2,2 a 5,7 s (20 % de las veces es doble). Solo en expresiones con ojos abiertos (`blink: true` en `expressions.js`).

3. **Mirada**: calcula la dirección hacia el puntero (o hacia un elemento) y mueve los ojos hasta 3 unidades en X y 2,2 en Y. El movimiento se suaviza con una interpolación (`x += (objetivo - x) * 0.12`), por eso se ve orgánico. Si nadie mueve el mouse por 2,5 s, mira a lugares al azar.

4. Aplica todo en una sola transformación sobre el grupo de ojos:
   ```
   translate(miradaX miradaY) scale(1 parpadeo)
   ```
   Esas son las "matrices": el navegador convierte ese `translate` + `scale` en una matriz de transformación.

### Animaciones con CSS

Lo que se repite en bucle va en `@keyframes` (más eficiente que JS): flotar, la z de dormido, los puntos de cargando, latido de corazones, destellos, cursor parpadeante, glitch, gota de sudor, salto (`hop`) y temblor (`shake`).

### Hablar

`codi.say(texto)` escribe letra por letra (24 ms por letra) y devuelve una **promesa** que se resuelve cuando el mensaje termina de mostrarse. Eso permite encadenar pasos en una línea de tiempo:

```js
await codi.react('pensando', '¿Y si refactorizo todo?');
await codi.react('nervioso', 'Mejor no. Funciona.');
```

Duración en pantalla: `máx(2,4 s, letras × 55 ms + 1,4 s)`.

### API del motor

| Método | Qué hace |
|---|---|
| `new Codi(opciones)` | Crea a Codi. Opciones: `mount`, `start`, `mode` (`'corner'` / `'stage'`), `followPointer`, `typeSpeed`, `colors`. |
| `setExpression(nombre)` | Cambia de cara con el pestañeo. |
| `say(texto, {duration, instant, sticky})` | Habla. Devuelve promesa. |
| `react(cara, texto)` | Las dos cosas a la vez. |
| `lookAtPoint(x, y, ms)` | Mira a un punto de la pantalla. |
| `lookAtElement(el, ms)` | Mira a un elemento. |
| `blink()` | Parpadea ya. |
| `setMode('corner' / 'stage')` | Esquina o escenario grande. |
| `on('poke' / 'expression' / 'say', fn)` | Escucha eventos. |
| `destroy()` | Lo quita de la página. |

Respeta `prefers-reduced-motion`: si el usuario lo tiene activado, no hay animaciones ni máquina de escribir.

---

## 2. El cerebro (`brain.js`)

### Ciclo percibe → decide → actúa

```
PERCIBE                      DECIDE                           ACTÚA
evento del navegador   →   ¿está en enfriamiento?        →  codi.react(cara, texto)
reloj interno (1 s)        ¿hay algo más importante?         escena (varios pasos)
                           ¿cómo está su energía/ánimo?      solo cambiar de cara
```

Todo lo que percibe y decide se escribe en la **bitácora** del panel y en la terminal del hero, para que se vea que "piensa".

### Prioridades

| Nivel | Origen | Ejemplo |
|---|---|---|
| 1 | Pensamiento propio | Escena autónoma, pensamiento por la hora, comentario de aburrimiento |
| 2 | Reacción a un evento | Scroll rápido, volver a la pestaña, hover |
| 3 | Acción directa del usuario | Botón del panel, clic sobre Codi, enviar formulario |

Una prioridad menor nunca interrumpe a una mayor mientras esté hablando. Una mayor sí corta escenas en curso.

### Enfriamientos (para que no sea pesado)

| Evento | Espera mínima |
|---|---|
| Scroll rápido | 9 s |
| Llegar al final | 30 s |
| Copiar | 12 s |
| Seleccionar texto | 25 s |
| Cambiar tamaño | 12 s |
| Escribir | 15 s |
| Hover (por elemento) | 7 s |
| Energía baja | 60 s |
| Ánimo alto | 90 s |

Se cambian en `CFG` al inicio de `brain.js`.

### Energía y ánimo

- **Energía** (0–100): empieza según la hora (madrugada 45, mañana 92, tarde 78, noche 62). Baja 0,35 por segundo si llevas más de 10 s sin interactuar, sube con cada interacción y +15 al despertar. Si baja de 20 se queja; si llega a 6 se duerme.
- **Ánimo** (0–100): empieza en 70 y tiende a 60. Sube con hover, formularios, el código Konami y cuando vuelve el internet. Baja si lo clickeas 4+ veces seguidas o si se cae la conexión. Por encima de 88 dice algo cariñoso. También decide qué cara pone cuando piensa sin hablar: alto → feliz/guiño/cool; bajo → escéptico/triste/nervioso.

### Reloj interno (cada 1 segundo)

1. Actualiza energía y ánimo.
2. Si llevas 38 s inactivo (o la energía llegó a 6) → se duerme.
3. Si llevas 12 s inactivo → comenta que está aburrido (una vez).
4. Si la energía < 20 → se queja de cansancio.
5. Si el ánimo > 88 → dice algo cariñoso.
6. Si ya pasó su intervalo (16–32 s) → **piensa**:
   - 60 %: interpreta una **escena** completa.
   - 25 %: un pensamiento según la hora.
   - 15 %: solo cambia de cara según su ánimo.

### Líneas de tiempo

- **Escenas** (`messages.js → scenes`): lista de pasos `[cara, texto, pausa]`. Cada paso espera a que termine el anterior (promesas encadenadas).
- **Modo show** (`messages.js → show`): línea de tiempo con tiempos absolutos en milisegundos `[ms, cara, texto]`. Pone a Codi en modo escenario y recorre las 22 caras en unos 55 s. Pensado para grabar.

### API del cerebro

| Método | Qué hace |
|---|---|
| `new CodiBrain(codi, {messages, onLog, onState, enabled, config})` | Le da conciencia a un Codi. |
| `userExpression(nombre)` | Lo que hace un botón: cara + frase al azar. |
| `playScene(clave, prioridad)` | Reproduce una escena. |
| `playShow()` / `stopShow()` | Modo show. |
| `setEnabled(true/false)` | Activa o pausa la conciencia. |
| `snapshot()` | Estado actual (energía, ánimo, cara, si duerme…). |

### Marcar elementos de tu página

```html
<a href="#proyectos" data-codi="nav-proyectos">Proyectos</a>   ← reacciona al hover
<section data-codi-section="contacto">…</section>               ← reacciona al verla (sirve en móvil)
<form data-codi-form>…</form>                                    ← reacciona al enviarla
```

La frase de cada clave se define en `messages.js` (`hover` y `sections`).
