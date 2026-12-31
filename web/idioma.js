/* Idioma ES/EN: diccionario propio, sin servicios externos. Manda el del enlace (?lang=en); después, el guardado; si no hay, el del navegador. */
const TXT = {
  es: {
    'nav.blog': 'Writeups', 'nav.proyectos': 'Proyectos', 'nav.about': 'About', 'menu': 'Menú', 'tema': 'Cambiar tema', 'tema.claro': 'claro', 'tema.oscuro': 'oscuro', 'idioma': 'Cambiar idioma', 'subir': 'Subir',
    'lema': 'Seguridad ofensiva y CTF. Rompo cosas y documento el camino.', 'inicio': 'Inicio', '404': 'Este hilo no llega a ninguna parte.',
    'about.p': 'Me dedico a la seguridad ofensiva, con foco en Red Team. Rompo web, binarios y entornos de Active Directory, y escribo cómo lo hice.',
    'figura': 'Figura hecha con letras: Spider-Man con capucha, que cambia con cada sección', 'logo de': n => `Logo de ${n} hecho con letras`, 'sin writeups': 'Aún no hay writeups aquí.', 'marcas': 'Secciones', 'entrar': 'Entrar', 'ultimo': 'Último writeup', 'ultimo de': n => `Lo último de ${n}`, 'leer': 'Leer', 'todos': 'Todos', 'filtrar': 'Filtrar por plataforma',
    'n.retos': n => `${n} retos`, 'n.writeups': n => `${n} writeup${n === 1 ? '' : 's'}`, 'ini.blog': (r, m) => `${r} retos y ${m} máquinas, resueltos paso a paso.`, 'ini.proyectos': 'BitBastion, un CTF para tu máquina, y retos para probar aquí mismo.', 'ini.about': 'Red Team: rompo web, binarios y Active Directory, y escribo cómo lo hice.',
    'escudo': 'Escudo de BitBastion hecho con letras', 'proy.ctf': n => `Mi CTF: ${n} retos en siete categorías, con el código público para jugarlos en tu máquina.`, 'ver repo': 'Ver el repositorio', 'leer writeups': 'Leer los writeups',
    'este sitio': 'Este sitio', 'proy.sitio': 'Sin frameworks ni plantillas: la figura de letras, las arañas y Zeus se dibujan con código. Arrastra la línea: de noche a día.', 'ver github': 'Ver mi GitHub', 'portada dia': 'La portada de este sitio, de día', 'portada noche': 'La portada de este sitio, de noche', 'comparar': 'Comparar noche y día',
    'hola': 'Hola, soy b4rp', 'certificaciones': 'Certificaciones', 'plataformas': 'Plataformas', 'herramientas': 'Herramientas',
    'hitos': n => [['dic 2026', 'BitBastion CTF', `Escribo los writeups de sus ${n} retos`], ['mar 2026', 'APTLabs', 'Pro Lab de Hack The Box'], ['sep 2024', 'Offshore', 'Red Team Operator II'], ['ago 2024', 'Cybernetics', 'Red Team Operator III'], ['ago 2024', 'RastaLabs', 'Red Team Operator II'], ['ago 2024', 'Dante', 'Red Team Operator I']],
    'stack': [['Lenguajes', 'Python, Go, C, Java, JavaScript, PHP y Bash'], ['Infraestructura', 'Docker, Kubernetes, Jenkins y AWS'], ['Datos', 'MySQL y MongoDB']],
    'legal': 'Todo el contenido tiene fines educativos. Los writeups son solo de máquinas y retos retirados; usa estas técnicas únicamente donde tengas autorización.',
    'buscar': 'Buscar writeup, técnica o reto…', 'vacio': 'Sin resultados.',
    'copiar enlace': 'copiar enlace', 'copiar': 'copiar', 'copiado': 'copiado', 'falla': 'no se pudo', 'indice': 'Índice',
    'buscar todo': 'Buscar en todo el sitio', 'p.pista': 'Busca una técnica, un comando, un reto…', 'p.hallado': 'Resultados', 'p.ir': 'Ir a', 'p.seguir': 'Seguir leyendo', 'p.hacer': 'Acciones', 'p.azar': 'Abrir un reto al azar', 'p.teclas': '<span><kbd>↑</kbd> <kbd>↓</kbd> elegir</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> cerrar</span>',
    'min': n => `${n} min de lectura`, 'leido': 'leído', 'seguir en': s => `seguir en «${s}»`, 'sigue': 'Sigue leyendo',
    'f.plataforma': 'Plataforma', 'f.sistema': 'Sistema', 'f.dificultad': 'Dificultad', 'f.retos': 'Retos', 'f.puntos': 'Puntos', 'ip.usar': 'usar mis IP', 'ip.yo': 'Tu IP', 'ip.ella': 'IP de la máquina', 'ip.nota': 'Los comandos cambian al escribir y se copian ya listos. Las capturas quedan como están.',
    'r.marcar': 'marcar resuelto', 'r.hecho': 'resuelto', 'r.van': (n, de) => `${n} de ${de} retos resueltos`, 'letra': 'tamaño de letra', 'codigo.ver': n => `ver las ${n} líneas`,
    'z.resuelto': n => `¡Guau! +${n} puntos.`, 'z.todos': () => '¡Los resolviste todos! Te presto mi zanahoria.', 'z.flag': '¡La olfateaste! Buen trabajo.',
    'ctf.pista': 'Hay una flag escondida en este sitio: b4rp{...}. Empieza por lo que los buscadores no deben mirar. Cuando la tengas, escríbela en el buscador (Ctrl K).', 'ctf.si': '¡Correcta! Encontraste la flag escondida del sitio.', 'ctf.no': 'Esa no es. Sigue el hilo.',
    'nuevo': 'nuevo', 'atajos': 'Atajos de teclado', 'filtrar nivel': 'Filtrar por dificultad',
    'j.titulo': 'Caza de bugs', 'j.como': 'Tienes 30 segundos. Haz clic en los bugs para atraparlos con una telaraña: si no fallas, valen hasta cuatro veces más.', 'j.jugar': 'Jugar', 'j.otra': 'Otra vez', 'j.record': n => `Tu récord: ${n}`, 'j.nuevo': '¡Nuevo récord!', 'j.fin': n => `${n} puntos`, 'j.cazados': n => `${n} ${n === 1 ? 'bug atrapado' : 'bugs atrapados'}.`,
    'reto.h': 'Prueba aquí mismo', 'reto.p': 'Cuatro retos cortos, uno por nivel. No hay que instalar nada: descifra el texto y escribe la flag.',
    'reto.easy': ['El idioma de Roma', 'Cada letra se corrió la misma cantidad de lugares.', 'Mueve la rueda hasta que se lea algo.'],
    'reto.medium': ['Muñeca rusa', 'Un mensaje dentro de otro, dentro de otro.', 'El signo = del final delata la capa de afuera. La de adentro solo usa números y letras hasta la f.'],
    'reto.hard': ['Un byte de más', 'Está en hexadecimal, y a cada byte le hicieron XOR con el mismo valor.', 'Ya sabes con qué letra empieza la flag. Con eso basta para sacar la clave.'],
    'reto.insane': ['Al revés', 'Clave de cinco letras que se repite, bytes en orden inverso y una capa por fuera.', 'El formato de la flag tiene justo cinco caracteres conocidos: b4rp{'],
    'reto.rueda': 'Correr', 'reto.pista': 'Pista', 'reto.flag': n => `Flag de ${n}`, 'reto.enviar': 'Probar', 'reto.si': '¡Resuelto!', 'reto.no': 'Esa no es.', 'z.uno': '¡Guau! Uno menos.', 'z.mini': '¡Los cuatro! Eres de la manada.',
    'taller.h': 'Taller de letras', 'taller.p': 'La idea de la portada, con tu imagen: elígela, arrástrala o pégala y queda hecha de letras. No sale de tu navegador.', 'taller.lienzo': 'Tu imagen hecha con letras', 'taller.elegir': 'Elegir imagen', 'taller.detalle': 'Detalle', 'taller.color': 'Colores', 'taller.arana': 'Gris y rojo', 'taller.propio': 'Los suyos', 'taller.png': 'Descargar imagen', 'taller.txt': 'Copiar como texto', 'taller.mala': 'Ese archivo no se pudo abrir como imagen.',
    'capturas': 'Capturas', 'ampliar': 'Ampliar captura', 'anterior': 'Anterior', 'siguiente': 'Siguiente', 'cerrar': 'Cerrar',
    'cargando': 'Cargando…', 'texto': 'texto', 'solo es': 'Disponible solo en español.',
    'z.cuerpo': 'Acariciar a Zeus, la mascota', 'z.ocultar': 'Ocultar a Zeus', 'z.menu': 'Menú de Zeus', 'z.acciones': 'Acciones de Zeus', 'z.lanzar': 'Lanzar la zanahoria de Zeus',
    'm.caricia': 'Acariciar', 'm.zanahoria': 'Lanzar zanahoria', 'm.soltar': 'Soltar zanahoria', 'm.tomar': 'Tomar zanahoria', 'm.correr': 'Salir a correr', 'm.siesta': 'A su camita', 'm.despertar': 'Despertar', 'm.ocultar': 'Ocultar',
    'z.voy': '¡Voy, voy!', 'z.tengo': '¡La tengo!', 'z.desperte': '¿Mmm? ¡Ya desperté!', 'z.mia': '¡Mi zanahoria!', 'z.dejo': 'La dejo en mi camita.', 'z.quedo': 'Ahí se queda.', 'z.carrera': '¡Qué carrera!', 'z.correr': '¡A correr!', 'z.camita': 'A mi camita…',
    'z.frases': {
      inicio: ['¡Guau! Soy Zeus. Bienvenido.', '¿Jugamos? Haz clic en mi zanahoria.'],
      blog: ['Yo olfateo, tú busca.', '¿Cuál resolvemos hoy?'],
      post: ['Lee tranquilo, yo vigilo.', 'El código se copia con un clic.'],
      proyectos: ['Todo esto se hizo con siestas mías al lado.'],
      about: ['Mi humano escribe aquí.'],
      mimo: ['Mmm… justo ahí.', 'Tu sentido arácnido sabe dónde rascar.', 'No pares…'],
      clic: ['¡Guau!', '¡Guau, guau!', 'Rascada detrás de la oreja, por favor.', '¿Hay premio?'],
      fin: ['¡Llegaste al final! Premio.']
    }
  },
  en: {
    'nav.blog': 'Writeups', 'nav.proyectos': 'Projects', 'nav.about': 'About', 'menu': 'Menu', 'tema': 'Toggle theme', 'tema.claro': 'light', 'tema.oscuro': 'dark', 'idioma': 'Change language', 'subir': 'Back to top',
    '404': 'This thread leads nowhere.', 'lema': 'Offensive security and CTFs. I break things and write down how.', 'inicio': 'Home',
    'about.p': 'I work in offensive security, with a focus on Red Team. I break web apps, binaries and Active Directory environments, and I write up how I did it.',
    'figura': 'A figure made of letters: hooded Spider-Man, changing with each section', 'logo de': n => `${n} logo made of letters`, 'sin writeups': 'No writeups here yet.', 'marcas': 'Sections', 'entrar': 'Enter', 'ultimo': 'Latest writeup', 'ultimo de': n => `Latest from ${n}`, 'leer': 'Read', 'todos': 'All', 'filtrar': 'Filter by platform',
    'n.retos': n => `${n} challenges`, 'n.writeups': n => `${n} writeup${n === 1 ? '' : 's'}`, 'ini.blog': (r, m) => `${r} challenges and ${m} machines, solved step by step.`, 'ini.proyectos': 'BitBastion, a CTF for your own machine, and challenges to try here.', 'ini.about': 'Red Team: I break web apps, binaries and Active Directory, and write up how I did it.',
    'escudo': 'BitBastion shield made of letters', 'proy.ctf': n => `My CTF: ${n} challenges in seven categories, with public code so you can play them on your own machine.`, 'ver repo': 'See the repository', 'leer writeups': 'Read the writeups',
    'este sitio': 'This site', 'proy.sitio': 'No frameworks, no templates: the letter figure, the spiders and Zeus are all drawn with code. Drag the line to go from night to day.', 'ver github': 'See my GitHub', 'portada dia': 'The home page of this site, by day', 'portada noche': 'The home page of this site, by night', 'comparar': 'Compare night and day',
    'hola': 'Hi, I\'m b4rp', 'certificaciones': 'Certifications', 'plataformas': 'Platforms', 'herramientas': 'Tools',
    'hitos': n => [['Dec 2026', 'BitBastion CTF', `Writing up its ${n} challenges`], ['Mar 2026', 'APTLabs', 'Hack The Box Pro Lab'], ['Sep 2024', 'Offshore', 'Red Team Operator II'], ['Aug 2024', 'Cybernetics', 'Red Team Operator III'], ['Aug 2024', 'RastaLabs', 'Red Team Operator II'], ['Aug 2024', 'Dante', 'Red Team Operator I']],
    'stack': [['Languages', 'Python, Go, C, Java, JavaScript, PHP and Bash'], ['Infrastructure', 'Docker, Kubernetes, Jenkins and AWS'], ['Data', 'MySQL and MongoDB']],
    'legal': 'All content is for educational purposes. The writeups only cover retired machines and challenges; use these techniques only where you have authorization.',
    'buscar': 'Search writeups, techniques, challenges…', 'vacio': 'No results.',
    'copiar enlace': 'copy link', 'copiar': 'copy', 'copiado': 'copied', 'falla': 'failed', 'indice': 'Contents',
    'buscar todo': 'Search the whole site', 'p.pista': 'Search a technique, a command, a challenge…', 'p.hallado': 'Results', 'p.ir': 'Go to', 'p.seguir': 'Keep reading', 'p.hacer': 'Actions', 'p.azar': 'Open a random challenge', 'p.teclas': '<span><kbd>↑</kbd> <kbd>↓</kbd> choose</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span>',
    'min': n => `${n} min read`, 'leido': 'read', 'seguir en': s => `continue at “${s}”`, 'sigue': 'Read next',
    'f.plataforma': 'Platform', 'f.sistema': 'System', 'f.dificultad': 'Difficulty', 'f.retos': 'Challenges', 'f.puntos': 'Points', 'ip.usar': 'use my IPs', 'ip.yo': 'Your IP', 'ip.ella': 'Machine IP', 'ip.nota': 'Commands change as you type and are copied ready to run. Screenshots stay as they are.',
    'r.marcar': 'mark as solved', 'r.hecho': 'solved', 'r.van': (n, de) => `${n} of ${de} challenges solved`, 'letra': 'text size', 'codigo.ver': n => `show all ${n} lines`,
    'z.resuelto': n => `Woof! +${n} points.`, 'z.todos': () => 'You solved them all! You can borrow my carrot.', 'z.flag': 'You sniffed it out! Good job.',
    'ctf.pista': 'There is a flag hidden in this site: b4rp{...}. Start with what search engines should not look at. Once you have it, type it in the search box (Ctrl K).', 'ctf.si': 'Correct! You found the hidden flag of this site.', 'ctf.no': 'Not that one. Follow the thread.',
    'nuevo': 'new', 'atajos': 'Keyboard shortcuts', 'filtrar nivel': 'Filter by difficulty',
    'j.titulo': 'Bug hunt', 'j.como': 'You have 30 seconds. Click the bugs to trap them in a web: keep your streak and they are worth up to four times more.', 'j.jugar': 'Play', 'j.otra': 'Play again', 'j.record': n => `Your best: ${n}`, 'j.nuevo': 'New record!', 'j.fin': n => `${n} points`, 'j.cazados': n => `${n} ${n === 1 ? 'bug' : 'bugs'} trapped.`,
    'reto.h': 'Try it right here', 'reto.p': 'Four short challenges, one per level. Nothing to install: decipher the text and type the flag.',
    'reto.easy': ['The language of Rome', 'Every letter was shifted by the same number of places.', 'Move the wheel until you can read something.'],
    'reto.medium': ['Nesting doll', 'A message inside another, inside another.', 'The = sign at the end gives away the outer layer. The inner one only uses digits and letters up to f.'],
    'reto.hard': ['One byte too many', 'It is in hexadecimal, and every byte was XORed with the same value.', 'You already know the first letter of the flag. That is enough to get the key.'],
    'reto.insane': ['Backwards', 'A repeating five-letter key, bytes in reverse order and one layer on the outside.', 'The flag format has exactly five known characters: b4rp{'],
    'reto.rueda': 'Shift', 'reto.pista': 'Hint', 'reto.flag': n => `Flag for ${n}`, 'reto.enviar': 'Check', 'reto.si': 'Solved!', 'reto.no': 'Not that one.', 'z.uno': 'Woof! One down.', 'z.mini': 'All four! You are one of the pack.',
    'taller.h': 'Letter workshop', 'taller.p': 'The idea behind the home page, with your own image: choose it, drop it or paste it and it turns into letters. It never leaves your browser.', 'taller.lienzo': 'Your image made of letters', 'taller.elegir': 'Choose image', 'taller.detalle': 'Detail', 'taller.color': 'Colors', 'taller.arana': 'Gray and red', 'taller.propio': 'Original', 'taller.png': 'Download image', 'taller.txt': 'Copy as text', 'taller.mala': 'That file could not be opened as an image.',
    'capturas': 'Screenshots', 'ampliar': 'Enlarge screenshot', 'anterior': 'Previous', 'siguiente': 'Next', 'cerrar': 'Close',
    'cargando': 'Loading…', 'texto': 'text', 'solo es': 'This page is only available in Spanish.',
    'z.cuerpo': 'Pet Zeus, the mascot', 'z.ocultar': 'Hide Zeus', 'z.menu': 'Zeus menu', 'z.acciones': 'Zeus actions', 'z.lanzar': 'Throw Zeus\'s carrot',
    'm.caricia': 'Pet him', 'm.zanahoria': 'Throw carrot', 'm.soltar': 'Drop carrot', 'm.tomar': 'Pick up carrot', 'm.correr': 'Go for a run', 'm.siesta': 'Send to bed', 'm.despertar': 'Wake up', 'm.ocultar': 'Hide',
    'z.voy': 'On my way!', 'z.tengo': 'Got it!', 'z.desperte': 'Mmm? I\'m awake!', 'z.mia': 'My carrot!', 'z.dejo': 'I\'ll leave it in my bed.', 'z.quedo': 'It can stay there.', 'z.carrera': 'What a run!', 'z.correr': 'Let\'s run!', 'z.camita': 'To my bed…',
    'z.frases': {
      inicio: ['Woof! I\'m Zeus. Welcome.', 'Wanna play? Click my carrot.'],
      blog: ['I sniff, you search.', 'Which one are we solving today?'],
      post: ['Read in peace, I\'ll keep watch.', 'Code copies with one click.'],
      proyectos: ['All of this was made with my naps nearby.'],
      about: ['My human writes here.'],
      mimo: ['Mmm… right there.', 'Your spider-sense knows where to scratch.', 'Don\'t stop…'],
      clic: ['Woof!', 'Woof, woof!', 'Scratch behind my ear, please.', 'Any treats?'],
      fin: ['You made it to the end! Treat time.']
    }
  }
};
let LANG = 'es';
try { LANG = localStorage.getItem('idioma'); } catch {}
const delEnlace = new URLSearchParams(location.search).get('lang'); if (TXT[delEnlace]) LANG = delEnlace;
if (!TXT[LANG]) LANG = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
const t = (k, ...a) => { const v = TXT[LANG][k] ?? TXT.es[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const enIngles = id => LANG === 'en' && B4.traducidos[id];
const titulo = p => enIngles(p.id)?.t || p.t;
const desc = p => enIngles(p.id)?.d || p.d;
const etiqueta = g => LANG === 'en' && B4.etiquetaEn[g] || g;

/* textos fijos de la página: data-i = texto, data-ia = aria-label */
function traducirFijos() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
  document.querySelectorAll('[data-ia]').forEach(e => e.setAttribute('aria-label', t(e.dataset.ia)));
  document.querySelectorAll('#idioma b').forEach(b => b.classList.toggle('on', b.dataset.l === LANG));
}
function ponerIdioma(l) {
  if (!TXT[l] || l === LANG) return;
  LANG = l; try { localStorage.setItem('idioma', l); } catch {}
  const u = new URL(location); if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); }
  traducirFijos(); dispatchEvent(new Event('idioma'));
}
