# Expresiones de Codi

22 caras en total: las 12 originales y 10 nuevas del mundo del desarrollo. La clave es el nombre que usas en código (`codi.setExpression('guino')`).

## Originales

| Clave | Cara | Parpadea | Cuándo la usa el cerebro |
|---|---|---|---|
| `feliz` | `{ ^ ^ }` | no | Saludos, despertar, volver la conexión, ánimo alto |
| `neutral` | `{ ● ● }` ovalados | sí | Estado de reposo, resolver un merge |
| `guino` | `{ ● / }` (tu `/` del logo) | sí | Avatar principal; invitar a ver proyectos, copiar |
| `sorpresa` | `{ ● ● }` redondos grandes | sí | Scroll rápido, volver a la pestaña, despertar |
| `pensando` | ojos arriba + boca de lado | sí | Aburrimiento, escenas que empiezan con una duda |
| `enamorado` | corazones que laten | no | Hover sobre "Contacto", diseño bonito, ánimo alto |
| `enojado` | cejas hacia abajo | sí | Merge conflict, demasiados clics |
| `triste` | cejas hacia arriba + lágrima | sí | Build fallido, sin internet, cuando te vas |
| `dormido` | `{ – – }` + z flotando | no | Inactividad larga, energía baja |
| `cool` | barra de lentes | no | Deploy exitoso, formulario enviado |
| `cargando` | `{ • • • }` que rebotan | no | npm install, recargando energía |
| `bug` | `{ × × }` + temblor | no | Errores, 404, "Era yo" |

## Nuevas (dev)

| Clave | Cara | Parpadea | Idea |
|---|---|---|---|
| `exito` | `{ ✓ ✓ }` + salto | no | Tests en verde, pipeline aprobado |
| `concentrado` | párpados a media asta | no | Modo foco, centrar un div, leer docs |
| `sospecha` | ojos entrecerrados de lado | no | "¿Seguro que no es un bug?" |
| `esceptico` | una ceja levantada | sí | "Funciona en mi máquina… ajá" |
| `confundido` | un ojo grande, otro chico + `?` | sí | "¿Objeto o array?" |
| `xd` | `{ > < }` | no | Risa, commits malos, console.log |
| `wow` | destellos que giran + salto | no | Animación brutal, cero bugs |
| `escribiendo` | dos cursores de terminal (uno parpadea) | no | Cuando escribes en un formulario, git commit |
| `nervioso` | ojos normales + gota de sudor | sí | push --force, deploy en viernes |
| `glitch` | ojos con desfase amarillo + temblor | no | Error inesperado, código Konami |

## Crear una expresión nueva

1. Abre `js/expressions.js` y agrega una entrada:

```js
lentes: {
  label: 'lentes', group: 'dev', blink: false,
  svg: '<circle cx="-7" cy="0" r="4.5" fill="none" stroke="{C}" stroke-width="1.6"/>' +
       '<circle cx="7" cy="0" r="4.5" fill="none" stroke="{C}" stroke-width="1.6"/>' +
       '<path d="M-2.5 0 L2.5 0" stroke="{C}" stroke-width="1.6"/>'
}
```

2. Reglas para que se vea de la familia:
   - Dibuja solo **dentro de las llaves**: X entre −13 y 13, Y entre −15 y 15.
   - Ojos centrados en `x = −7` y `x = 7`.
   - Usa `{C}` (crema `#fef8e8`) para los ojos y `{Y}` (dorado `#f6d365`) para detalles.
   - Grosor de trazo entre 2 y 2,8 para líneas principales.
   - `blink: true` solo si tiene ojos abiertos.
3. Agrega sus frases en `js/messages.js → byExpression.lentes`.
4. Recarga: el botón aparece solo en el panel.

## Usarla sin el cerebro

```js
codi.setExpression('lentes');           // solo cara
codi.react('lentes', 'Leyendo el PR…'); // cara + mensaje
```
