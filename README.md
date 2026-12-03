# Codi · el asistente de CODE ATD

```
{ ^ ^ }   Hola, soy Codi. Nací del logo { / } de CODE ATD.
```

Codi es un personaje animado que vive en la esquina de la web. Cambia de cara como EVA (WALL·E), parpadea solo, sigue el cursor con la mirada, habla con efecto de máquina de escribir y tiene un "cerebro" que percibe lo que haces en la página y decide qué hacer: comentar, aburrirse, pensar en voz alta o dormirse.

Está hecho con **SVG + JavaScript puro**. Sin librerías, sin build, sin servidor.

---

## Abrirlo

1. Descomprime la carpeta `codi/`.
2. Doble clic en **`index.html`**. Listo, funciona sin internet (las fuentes caen a las del sistema si no hay conexión).

Atajos dentro de la demo:

| Tecla | Acción |
|---|---|
| `H` | Mostrar u ocultar el panel |
| `S` | Reproducir / detener el Modo show |
| `Esc` | Volver a la vista de esquina |

También puedes abrir `index.html?show=1` (o `index.html#show`) para que arranque directo el Modo show, ideal para grabar.

Desde la consola del navegador puedes controlarlo a mano:

```js
codi.react('wow', '¡Hola desde la consola!');
codiBrain.playScene('viernes');
codiBrain.playShow();
```

---

## Estructura

```
codi/
├── index.html          Demo: portfolio de ejemplo + panel de control
├── css/
│   ├── codi.css        Estilos del personaje (lo que te llevas al portfolio)
│   └── demo.css        Estilos solo de la demo y el panel
├── js/
│   ├── expressions.js  Las 22 caras (SVG)
│   ├── messages.js     Todo lo que dice: frases, eventos, escenas, Modo show
│   ├── codi.js         Motor: dibuja, anima, mira, habla
│   ├── brain.js        Cerebro: percibe → decide → actúa
│   └── demo.js         Conecta el panel con Codi (no va al portfolio)
├── docs/
│   ├── COMO-FUNCIONA.md   Arquitectura del motor y del cerebro
│   ├── EXPRESIONES.md     Catálogo de caras y cómo crear nuevas
│   ├── MENSAJES.md        Catálogo completo de frases (generado)
│   ├── INTEGRACION.md     Llevarlo al portfolio (HTML, Astro, React) + n8n
│   └── REDES.md           Cómo grabarlo para TikTok / Reels
├── build.py            Genera dist/codi-demo.html (python3 build.py)
└── dist/
    └── codi-demo.html  Todo en un solo archivo (para compartir o subir)
```

---

## Qué hace Codi solo

- **Saluda según la hora** (madrugada, mañana, tarde, noche).
- **Parpadea** cada 2 a 6 segundos, a veces doble.
- **Mira** al cursor, al campo donde escribes y al elemento que comenta.
- **Reacciona** a scroll rápido, llegar al final, volver a la pestaña, copiar texto, cambiar el tamaño de la ventana, perder el internet, escribir en el formulario y enviarlo.
- **Comenta** el stack y los proyectos al pasar el mouse (o al verlos en móvil).
- **Piensa en voz alta**: cada 16 a 32 segundos interpreta una escena (merge conflict, deploy en viernes, centrar un div…) o un pensamiento según la hora.
- **Se aburre** a los 12 s sin actividad y **se duerme** a los 38 s. Se despierta sobresaltado cuando vuelves.
- **Tiene energía y ánimo**: la energía baja si nadie interactúa; el ánimo sube con buenos gestos y baja si lo clickeas sin parar.
- **Easter eggs**: código Konami (↑ ↑ ↓ ↓ ← → ← → B A) y un mensaje en la consola para los devs curiosos.

El interruptor **Conciencia** del panel apaga todo esto y lo deja solo con los botones.

Más detalles en [`docs/COMO-FUNCIONA.md`](docs/COMO-FUNCIONA.md).

---

## Colores de marca usados

| Token | Valor | Uso |
|---|---|---|
| primary-500 | `#f1bd19` | Llaves, anillo, botones |
| primary-300 | `#f6d365` | Detalles (z, lágrima, gota, signo ?) |
| primary-700 | `#ab8612` | Tercer punto de "cargando" |
| primary-50 | `#fef8e8` | Ojos y globo de texto |
| surface-dark | `#070707` | Fondo de Codi |
| neutral-500 | `#111111` | Texto del globo, superficies |
