# Llevar a Codi a tu portfolio

## ¿Hace falta n8n, una API o una IA?

**No.** Todo lo que hace Codi ahora pasa dentro del navegador del visitante: reglas, eventos, temporizadores y un poco de azar. Eso es lo que lo hace parecer consciente, y no cuesta nada ni necesita servidor.

| Nivel | Qué es | Necesita |
|---|---|---|
| **1. Animado** | Solo el motor, controlado por tu código | `codi.js` + `expressions.js` |
| **2. Consciente** ✅ (lo que tienes) | Motor + cerebro con eventos, escenas, ánimo | + `brain.js` + `messages.js` |
| **3. Conversacional** (opcional, futuro) | Que responda preguntas reales del visitante | Un webhook de n8n + un modelo de IA |

Recomendación: publica el nivel 2. Si más adelante quieres que conteste preguntas sobre tus servicios, agrega el nivel 3 (abajo).

---

## Opción A · HTML / WordPress (lo más simple)

Copia `css/codi.css` y los 4 archivos de `js/` (sin `demo.js`) a tu sitio y pega antes de `</body>`:

```html
<link rel="stylesheet" href="/codi/css/codi.css">
<script src="/codi/js/expressions.js"></script>
<script src="/codi/js/messages.js"></script>
<script src="/codi/js/codi.js"></script>
<script src="/codi/js/brain.js"></script>
<script>
  const codi = new Codi({ start: 'neutral' });
  const brain = new CodiBrain(codi);
</script>
```

En WordPress: sube la carpeta a tu tema (o usa un plugin tipo "Insert Headers and Footers") y pega el bloque en el footer.

## Opción B · Astro

1. Copia la carpeta a `public/codi/`.
2. Crea `src/components/Codi.astro`:

```astro
---
// Codi vive solo en el cliente; Astro no lo renderiza en el servidor.
---
<link rel="stylesheet" href="/codi/css/codi.css" />
<script is:inline src="/codi/js/expressions.js"></script>
<script is:inline src="/codi/js/messages.js"></script>
<script is:inline src="/codi/js/codi.js"></script>
<script is:inline src="/codi/js/brain.js"></script>
<script is:inline>
  if (!window.__codi) {
    window.__codi = new Codi({ start: 'neutral' });
    new CodiBrain(window.__codi);
  }
</script>
```

3. Úsalo en tu layout: `<Codi />` justo antes de `</body>`.

Si usas View Transitions, agrega `transition:persist` al componente para que Codi no se reinicie al cambiar de página.

## Opción C · React (Vite / Next)

```jsx
import { useEffect } from 'react';
import './codi.css'; // copia css/codi.css junto a este componente; los .js van en public/codi/js/

export default function CodiAssistant() {
  useEffect(() => {
    const load = (src) => new Promise((res) => {
      const s = document.createElement('script'); s.src = src; s.onload = res; document.body.appendChild(s);
    });
    let codi;
    (async () => {
      for (const f of ['expressions', 'messages', 'codi', 'brain']) await load(`/codi/js/${f}.js`);
      codi = new window.Codi({ start: 'neutral' });
      new window.CodiBrain(codi);
    })();
    return () => codi?.destroy();
  }, []);
  return null;
}
```

En Next.js, móntalo en el layout raíz con `'use client'`.

## Marcar tu contenido

```html
<a data-codi="nav-proyectos" href="#proyectos">Proyectos</a>
<section data-codi-section="proyectos">…</section>
<form data-codi-form>…</form>
```

Y escribe sus frases en `messages.js` (`hover`, `sections`). Los proyectos de la demo (`proyecto-1`, `-2`, `-3`) son de ejemplo: cámbialos por los tuyos.

## Posición y tamaño

En tu CSS:

```css
.codi { --codi-size: 72px; --codi-right: 24px; --codi-bottom: 24px; }
```

Si tu sitio tiene un botón de WhatsApp en la misma esquina, sube a Codi con `--codi-bottom: 96px`.

---

## Nivel 3 (opcional) · Que converse con n8n

Idea: el visitante escribe una pregunta, Codi pone cara de `cargando`, n8n la responde con un modelo de IA y devuelve la cara y el mensaje.

```
Navegador ──POST {pregunta}──▶ Webhook (n8n) ──▶ AI Agent ──▶ Respond to Webhook
   ▲                                                                  │
   └──────────── { "expresion": "feliz", "mensaje": "…" } ◀───────────┘
```

**Flujo en n8n**

1. **Webhook** (POST, ruta `/codi`). Activa CORS solo para tu dominio.
2. **AI Agent** con un prompt de sistema tipo:
   > Eres Codi, el asistente de CODE ATD (Adolfo Torres, desarrollador web y móvil). Respondes en español, en máximo 140 caracteres, con humor de desarrollador. Devuelves JSON: `{"expresion": una de [feliz, guino, pensando, cool, wow, xd, confundido, exito], "mensaje": "..."}`.
3. **Respond to Webhook** con el JSON.

**En el navegador**

```js
async function preguntarACodi(pregunta) {
  codi.react('cargando', 'Pensando…', { sticky: true });
  try {
    const r = await fetch('https://TU-N8N/webhook/codi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pregunta })
    });
    const { expresion, mensaje } = await r.json();
    codi.react(expresion || 'feliz', mensaje);
  } catch {
    codi.react('bug', 'Se me cruzaron los cables. Intenta otra vez.');
  }
}
```

**Cuidados**

- Nunca pongas claves de la IA en el frontend: viven solo en n8n.
- Limita peticiones por IP en n8n (o con Cloudflare) para que nadie te gaste los créditos.
- Valida que `expresion` exista en `CODI_EXPRESSIONS` antes de usarla.
- Mantén el nivel 2 funcionando aunque n8n esté caído: el `catch` lo cubre.
