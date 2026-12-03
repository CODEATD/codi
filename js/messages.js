/*
 * Codi · mensajes
 * --------------------------------------------------------------
 * Todo lo que Codi dice vive aquí. Edita, agrega o borra frases sin tocar
 * el motor. Formato de cada frase: [expresión, "texto"].
 *
 *   byExpression  Frases al pulsar un botón de expresión (elige una al azar).
 *   events        Reacciones a lo que hace el visitante.
 *   hover         Reacciones al pasar sobre elementos con data-codi="clave".
 *   sections      Reacciones al ver una sección con data-codi-section="clave".
 *   scenes        Monólogos de varios pasos: [expresión, texto, ms de pausa].
 *   show          Línea de tiempo fija del "Modo show" para grabar videos.
 */
(function (root) {
  var M = {};

  /* ---------- Frases por expresión (botones) ---------- */
  M.byExpression = {
    feliz: ['¡Hola! Soy Codi. ¿Construimos algo?', 'Todo compila. Día perfecto.', 'Me alegra verte por aquí.'],
    neutral: ['Aquí estoy, por si me necesitas.', 'Escuchando… en modo standby.', 'Sin errores en consola. Por ahora.'],
    guino: ['Psst… mira los proyectos.', 'Entre tú y yo: el código está limpio.', 'Tranqui, no le cuento a nadie tu historial.'],
    sorpresa: ['¿¡Ya hiciste deploy!?', '¿Eso funcionó a la primera?', '¿Cero warnings? ¿En serio?'],
    pensando: ['Hmm… déjame compilar eso.', '¿Flexbox o Grid? Gran pregunta.', '¿Y si lo hago con un hook?'],
    enamorado: ['Me encanta este diseño.', 'Amarillo y negro. Combinación ganadora.', 'Ese componente reutilizable… precioso.'],
    enojado: ['¿Quién borró el .env?', '¿Otra vez un merge conflict?', 'Alguien subió node_modules al repo.'],
    triste: ['El build falló…', 'Se cayó el servidor de desarrollo.', 'Se me olvidó guardar. Otra vez.'],
    dormido: ['Modo ahorro de energía.', 'Zzz… soñando con producción estable.', 'Hibernando hasta el próximo commit.'],
    cool: ['Deploy exitoso. Todo en producción.', 'Lighthouse 100. De nada.', 'Si funciona, no se toca.'],
    cargando: ['Cargando ideas…', 'npm install… esto va para rato.', 'Esperando la respuesta de la API.'],
    bug: ['Error 404: no encontrado.', 'undefined is not a function.', 'Cannot read properties of null.'],
    exito: ['Todos los tests en verde.', 'Pipeline aprobado. A producción.', 'Pull request aprobado sin comentarios.'],
    concentrado: ['Modo foco. No molestar.', 'Centrando un div… paciencia.', 'Leyendo la documentación. Sí, de verdad.'],
    sospecha: ['¿Seguro que eso no es un bug?', 'Ese código huele a "lo arreglo después".', 'Hmm, ¿quién escribió esto? Ah, fui yo.'],
    esceptico: ['¿Funciona en mi máquina? Ajá.', '¿Un fix rápido de 5 minutos? Claro…', '¿Sin tests? Interesante decisión.'],
    confundido: ['¿Por qué funciona? No sé, pero no lo toco.', '¿Esto es un objeto o un array?', '¿Ese error viene del frontend o del backend?'],
    xd: ['Jajaja, commit: "arreglos varios".', 'Me reí en binario: 01101010.', 'console.log("aquí 2") jajaja'],
    wow: ['¡Esa animación está brutal!', 'Cero bugs en producción. Histórico.', '¿Ese diseño lo hizo Adolfo? Wow.'],
    escribiendo: ['git commit -m "ahora sí"', 'Escribiendo código limpio… intentando.', 'TODO: refactorizar esto (algún día).'],
    nervioso: ['git push --force… ojalá nadie vea.', 'Es viernes y hay deploy pendiente…', 'El cliente dijo "un cambio pequeñito".'],
    glitch: ['Er-r-ror inesp-perado…', 'Reiniciando sistema…', 'Memoria llena de pestañas abiertas.']
  };

  /* ---------- Eventos (percepción) ---------- */
  M.events = {
    greet: {
      madrugada: [['sorpresa', '¿Programando a esta hora? Te respeto.'], ['dormido', 'Son altas horas… pero yo también sigo despierto.']],
      manana: [['feliz', '¡Buenos días! Café en mano y a programar.'], ['feliz', '¡Buen día! Soy Codi, el asistente de CODE ATD.']],
      tarde: [['feliz', '¡Buenas tardes! Soy Codi. ¿Qué construimos hoy?'], ['guino', 'Buenas tardes. Hora perfecta para un deploy.']],
      noche: [['feliz', '¡Buenas noches! El mejor código sale de noche.'], ['cool', 'Buenas noches. Modo oscuro activado.']]
    },
    idle: [['pensando', '¿Sigues ahí?'], ['esceptico', 'Hmm, mucho silencio por aquí.'], ['concentrado', 'Aprovecho y reviso unos logs.']],
    sleep: [['dormido', 'Me voy a dormir un ratito…'], ['dormido', 'Activando modo ahorro de energía…']],
    wake: [['sorpresa', '¡Ah! Me despertaste.'], ['sorpresa', '¡Estoy despierto! No estaba durmiendo.']],
    scrollFast: [['sorpresa', '¡Wow, qué rápido scrolleas!'], ['wow', 'Scroll a 60 fps. Bien optimizado.']],
    bottom: [['feliz', '¿Llegaste al footer? Eso es dedicación.'], ['guino', 'Fin de la página. ¿Hablamos?']],
    tabBack: [['sorpresa', '¡Volviste! Pensé que te habías ido a Stack Overflow.'], ['feliz', 'Bienvenido de vuelta. Te guardé el lugar.']],
    copy: [['guino', '¿Copiando? Ctrl+C, Ctrl+V, el clásico.'], ['xd', 'Copiar y pegar: el patrón de diseño más usado.']],
    select: [['pensando', '¿Te interesa ese texto?'], ['sospecha', 'Te vi seleccionando…']],
    resize: [['wow', '¿Probando el responsive? Yo también me adapto.'], ['concentrado', 'Recalculando el layout…']],
    offline: [['triste', 'Se fue el internet…'], ['bug', 'Sin conexión. ¿Se fue la luz?']],
    online: [['feliz', '¡Volvió la conexión!'], ['exito', 'Online otra vez. Todo en orden.']],
    typing: [['escribiendo', '¿Me escribes a mí o a Adolfo?'], ['escribiendo', 'Escribiendo… te leo.']],
    formSent: [['cool', 'Enviado… bueno, es una demo.'], ['exito', 'Mensaje listo. Adolfo lo verá pronto.']],
    pokes: [
      ['feliz', '¡Hola! Ese soy yo.'],
      ['guino', 'Sí, sí, sigo aquí.'],
      ['confundido', '¿Me estás debuggeando?'],
      ['esceptico', 'Eso ya son muchos clics…'],
      ['enojado', 'Oye, no soy un botón… bueno, técnicamente sí.'],
      ['glitch', 'Demasiados clics. Stack overflow.']
    ],
    konami: [['glitch', 'Código Konami detectado. Modo dev desbloqueado.']],
    lowEnergy: [['cargando', 'Me estoy quedando sin batería…'], ['dormido', 'Necesito un café… o un reinicio.']],
    happyMood: [['enamorado', 'Me caes bien. Mucho.'], ['feliz', 'Hoy es un buen día para programar.']]
  };

  /* ---------- Hover sobre elementos con data-codi="clave" ---------- */
  M.hover = {
    'nav-proyectos': [['guino', 'Ahí está lo bueno.']],
    'nav-stack': [['concentrado', 'Mis herramientas favoritas.']],
    'nav-contacto': [['feliz', '¿Hablamos? Adolfo responde rápido.']],
    'cta-proyectos': [['wow', 'Dale, no te vas a arrepentir.']],
    'cta-contacto': [['enamorado', '¿Trabajamos juntos?']],
    'stack-wordpress': [['xd', 'WordPress: el abuelo que todavía corre maratones.']],
    'stack-vue': [['feliz', 'Vue: reactivo y sin drama.']],
    'stack-react': [['pensando', 'useEffect con dependencias vacías… clásico.']],
    'stack-astro': [['cool', 'Astro: islas de JavaScript, como Margarita.']],
    'stack-flutter': [['wow', 'Flutter: un código, todas las pantallas.']],
    'stack-n8n': [['guino', 'n8n: automatizo hasta mis saludos.']],
    'proyecto-1': [['sorpresa', 'Este quedó brutal.']],
    'proyecto-2': [['enamorado', 'Este es mi favorito. No le digas a los otros.']],
    'proyecto-3': [['concentrado', 'Aquí hay mucha lógica detrás.']],
    'footer': [['feliz', 'Gracias por pasar por aquí.']]
  };

  /* ---------- Secciones vistas (data-codi-section="clave"), una vez por visita ---------- */
  M.sections = {
    stack: [['concentrado', 'Este es mi stack. Pasa el mouse por cada uno.']],
    proyectos: [['guino', 'Aquí empieza lo interesante.']],
    contacto: [['feliz', '¿Me escribes? Prometo no responder con un 404.']]
  };

  /* ---------- Escenas: monólogos autónomos ---------- */
  M.scenes = {
    refactor: { title: 'El refactor', steps: [['pensando', '¿Y si refactorizo todo?', 900], ['nervioso', 'Mejor no. Funciona.', 700], ['cool', 'Si funciona, no se toca.', 0]] },
    viernes: { title: 'Deploy en viernes', steps: [['pensando', 'Hoy es viernes…', 600], ['sorpresa', '¿Deploy un viernes?', 600], ['xd', 'Ni loco.', 0]] },
    puntoycoma: { title: 'Cazando el bug', steps: [['concentrado', 'Buscando un punto y coma perdido…', 700], ['bug', 'Lo encontré.', 600], ['xd', 'Era yo. Siempre soy yo.', 0]] },
    cafe: { title: 'Recargando', steps: [['dormido', 'Necesito café…', 700], ['cargando', 'Recargando energía…', 900], ['feliz', 'Listo. 100% compilado.', 0]] },
    merge: { title: 'Merge conflict', steps: [['confundido', '¿Conflicto en el merge?', 600], ['enojado', '¿Quién tocó mi rama?', 700], ['neutral', 'Ok, ok. Lo resuelvo.', 0]] },
    stackoverflow: { title: 'Stack Overflow', steps: [['pensando', 'Esto ya lo resolvió alguien…', 700], ['escribiendo', 'Buscando en Stack Overflow…', 800], ['exito', 'Copiado, pegado y funcionando.', 0]] },
    consolelog: { title: 'Debugging pro', steps: [['escribiendo', 'console.log("aquí")', 500], ['escribiendo', 'console.log("aquí 2")', 500], ['cool', 'Debugging profesional.', 0]] },
    centrar: { title: 'Centrar un div', steps: [['concentrado', 'Centrando un div…', 700], ['glitch', 'Error inesperado.', 600], ['exito', '¡Centrado! Momento histórico.', 0]] },
    observado: { title: 'Me observan', steps: [['sospecha', '¿Me estás mirando?', 700], ['esceptico', 'Sé que estás ahí.', 600], ['guino', 'Tranqui, no muerdo.', 0]] },
    existencial: { title: 'Crisis existencial', steps: [['pensando', '¿Soy un componente o un estado?', 900], ['confundido', '¿Tengo props?', 700], ['feliz', 'Mejor sigo siendo lindo.', 0]] },
    docs: { title: 'Leer la documentación', steps: [['esceptico', '¿Leer la documentación?', 700], ['concentrado', 'Bueno, un ratito…', 800], ['wow', 'Oye, sí servía.', 0]] },
    force: { title: 'Push --force', steps: [['nervioso', 'git push --force…', 600], ['glitch', '…', 500], ['nervioso', 'Nadie vio nada.', 0]] }
  };

  /* Pensamientos sueltos según la hora (se mezclan con las escenas) */
  M.thoughtsByHour = {
    madrugada: [['dormido', 'Son altas horas y sigo compilando.'], ['nervioso', '¿Ese deploy a las 3am era necesario?']],
    manana: [['cargando', 'Primer café del día cargando…'], ['feliz', 'Mañana productiva a la vista.']],
    tarde: [['concentrado', 'Tarde de puro código.'], ['pensando', '¿Almorzamos o un commit más?']],
    noche: [['cool', 'De noche el código fluye mejor.'], ['dormido', 'Ya casi es hora de apagar… casi.']]
  };

  /* ---------- Modo show: línea de tiempo para grabar (≈ 55 s) ----------
   * [ms desde el inicio, expresión, texto]  (texto vacío = solo cara)
   */
  M.show = [
    [0, 'dormido', ''],
    [1800, 'sorpresa', '¡Oh! ¿Me estás grabando?'],
    [4200, 'feliz', 'Hola, soy Codi.'],
    [6600, 'guino', 'Nací del logo de CODE ATD: { / }'],
    [10000, 'pensando', 'Tengo muchas caras. Mira…'],
    [12800, 'neutral', 'neutral'],
    [14200, 'feliz', 'feliz'],
    [15600, 'sorpresa', 'sorpresa'],
    [17000, 'enamorado', 'enamorado'],
    [18400, 'enojado', 'enojado'],
    [19800, 'triste', 'triste'],
    [21200, 'cool', 'cool'],
    [22600, 'concentrado', 'concentrado'],
    [24000, 'sospecha', 'sospecha'],
    [25400, 'confundido', 'confundido'],
    [26800, 'wow', 'wow'],
    [28200, 'xd', 'xd'],
    [29600, 'nervioso', 'nervioso'],
    [31000, 'glitch', 'glitch'],
    [32400, 'bug', 'bug'],
    [34200, 'escribiendo', 'git commit -m "nuevo asistente"'],
    [37400, 'cargando', 'Haciendo deploy…'],
    [40400, 'exito', 'Tests en verde.'],
    [43000, 'cool', 'Y ahora vivo en un portfolio.'],
    [46400, 'guino', 'codeatd · Construyo software que se ve tan bien como funciona.'],
    [53000, 'dormido', '']
  ];

  root.CODI_MESSAGES = M;
})(window);
