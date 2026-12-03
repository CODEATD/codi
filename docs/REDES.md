# Grabar a Codi para redes

## Video automático (Modo show)

El Modo show es una línea de tiempo de unos 55 segundos: Codi despierta, se presenta, recorre las 22 caras y cierra con tu frase de marca.

1. Abre `index.html?show=1` en Chrome (o pulsa `S` dentro de la demo).
2. El panel se oculta solo. Si lo quieres ver, `H`.
3. Graba la ventana.

### Formato vertical 9:16 (TikTok, Reels, Shorts)

1. `F12` → icono de dispositivo (`Ctrl + Shift + M`).
2. Dimensiones: **Responsive**, `540 × 960` (o `1080 × 1920` con zoom 50 %).
3. Recarga con `?show=1`.
4. Graba con OBS (fuente "Captura de ventana" recortada al área del dispositivo) o con la grabadora de pantalla del sistema.

### Ajustar la línea de tiempo

En `js/messages.js → show`, cada paso es `[ms desde el inicio, cara, texto]`:

```js
[4200, 'feliz', 'Hola, soy Codi.'],
[6600, 'guino', 'Nací del logo de CODE ATD: { / }'],
```

Para sincronizar con una canción, pon los cambios de cara en los golpes del beat (por ejemplo cada 500 ms a 120 BPM).

## Ideas de contenido

| Video | Cómo grabarlo |
|---|---|
| "Nació de mi logo" | Logo estático → los bocetos → Modo show |
| "Le di conciencia a mi asistente" | Vista esquina, deja que se aburra y se duerma, luego mueve el mouse y se sobresalta |
| "Codi reacciona a mi stack" | Pasa el mouse por WordPress, React, Astro, n8n… |
| "Codi vs. merge conflict" | Escena "Merge conflict" desde el panel |
| "¿Cómo funciona por dentro?" | Abre la bitácora del panel y explica percibe → decide → actúa |
| Serie de stickers | Vista escenario, una cara por captura (`Win + Shift + S`) |

## Exportar caras como imágenes

En modo escenario, cada cara es SVG: haz captura de pantalla o, en DevTools, clic derecho sobre el `<svg>` del avatar → "Capture node screenshot" para un PNG limpio.
