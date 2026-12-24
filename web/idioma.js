/* Idioma ES/EN: diccionario propio, sin servicios externos. Manda el del enlace (?lang=en); después, el guardado; si no hay, el del navegador. */
const TXT = {
  es: {
    'nav.blog': 'Writeups', 'nav.proyectos': 'Proyectos', 'nav.about': 'About', 'menu': 'Menú', 'tema': 'Cambiar tema', 'tema.claro': 'claro', 'tema.oscuro': 'oscuro', 'idioma': 'Cambiar idioma', 'subir': 'Subir',
    'voz': ['Ah. Eres tú otra vez.', 'No voy a preguntar quién te mandó.', 'Aquí guardo lo que aprendí rompiendo cosas.', 'Baja. Mira. Pero no toques nada.'],
    'lema': 'Seguridad ofensiva y CTF. Rompo cosas y documento el camino.', 'inicio': 'Inicio', 'ver todos': 'Ver todos', 
    'about.p': 'Me dedico a la seguridad ofensiva, con foco en Red Team. Rompo web, binarios y entornos de Active Directory, y escribo cómo lo hice.',
    'figura': 'Figura hecha con letras: Spider-Man con capucha, que cambia al bajar', 'figura.blog': 'Figura hecha con letras, distinta para cada writeup', 'marcas': 'Partes de la página', 'entrar': 'Entrar', 'leer': 'Leer', 'buscar todos': 'Buscar en todos', 'todos writeups': 'Todos los writeups',
    'n.retos': n => `${n} retos`, 'ini.blog': (r, m) => `${r} retos y ${m} máquinas, resueltos paso a paso.`, 'ini.proyectos': 'BitBastion, un CTF que puedes levantar en tu máquina.', 'ini.about': 'Quién soy, y quién duerme al lado mientras escribo.',
    'escudo': 'Escudo de BitBastion hecho con letras', 'proy.ctf': n => `Mi CTF: ${n} retos en siete categorías, con el código público para jugarlos en tu máquina.`, 'ver repo': 'Ver el repositorio', 'leer writeups': 'Leer los writeups',
    'este sitio': 'Este sitio', 'proy.sitio': 'Sin frameworks ni plantillas: la figura de letras, las arañas y Zeus se dibujan con código. Arrastra la línea: de noche a día.', 'ver github': 'Ver mi GitHub', 'portada dia': 'La portada de este sitio, de día', 'portada noche': 'La portada de este sitio, de noche', 'comparar': 'Comparar noche y día',
    'hola': 'Hola, soy b4rp', 'certificaciones': 'Certificaciones', 'plataformas': 'Plataformas', 'herramientas': 'Herramientas',
    'hitos': n => [['dic 2026', 'BitBastion CTF', `Escribo los writeups de sus ${n} retos`], ['mar 2026', 'APTLabs', 'Pro Lab de Hack The Box'], ['sep 2024', 'Offshore', 'Red Team Operator II'], ['ago 2024', 'Cybernetics', 'Red Team Operator III'], ['ago 2024', 'RastaLabs', 'Red Team Operator II'], ['ago 2024', 'Dante', 'Red Team Operator I']],
    'stack': [['Lenguajes', 'Python, Go, C, Java, JavaScript, PHP y Bash'], ['Infraestructura', 'Docker, Kubernetes, Jenkins y AWS'], ['Datos', 'MySQL y MongoDB']],
    'legal': 'Todo el contenido tiene fines educativos. Los writeups son solo de máquinas y retos retirados; usa estas técnicas únicamente donde tengas autorización.',
    'buscar': 'buscar una técnica: jwt, xor, ntlm…', 'vacio': 'Sin resultados.',
    'copiar enlace': 'copiar enlace', 'copiar': 'copiar', 'copiado': 'copiado', 'falla': 'no se pudo', 'indice': 'Índice', 'ir': 'Ir a',
    'cargando': 'Cargando…', 'texto': 'texto', 'solo es': 'Disponible solo en español.',
    'z.cuerpo': 'Acariciar a Zeus, la mascota', 'z.ocultar': 'Ocultar a Zeus', 'z.menu': 'Menú de Zeus', 'z.acciones': 'Acciones de Zeus', 'z.lanzar': 'Lanzar la zanahoria de Zeus',
    'm.caricia': 'Acariciar', 'm.zanahoria': 'Lanzar zanahoria', 'm.soltar': 'Soltar zanahoria', 'm.tomar': 'Tomar zanahoria', 'm.correr': 'Salir a correr', 'm.siesta': 'A su camita', 'm.despertar': 'Despertar', 'm.ocultar': 'Ocultar',
    'z.voy': '¡Voy, voy!', 'z.tengo': '¡La tengo!', 'z.desperte': '¿Mmm? ¡Ya desperté!', 'z.mia': '¡Mi zanahoria!', 'z.dejo': 'La dejo en mi camita.', 'z.quedo': 'Ahí se queda.', 'z.carrera': '¡Qué carrera!', 'z.correr': '¡A correr!', 'z.camita': 'A mi camita…',
    'z.frases': {
      inicio: ['¡Guau! Soy Zeus. Bienvenido.', '¿Jugamos? Haz clic en mi zanahoria.'],
      blog: ['Yo olfateo, tú busca.', 'Baja: cada uno tiene su figura.'],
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
    'voz': ['Ah. It\'s you again.', 'I won\'t ask who sent you.', 'This is where I keep what I learned breaking things.', 'Scroll down. Look around. But don\'t touch anything.'],
    'lema': 'Offensive security and CTFs. I break things and write down how.', 'inicio': 'Home', 'ver todos': 'See all', 
    'about.p': 'I work in offensive security, with a focus on Red Team. I break web apps, binaries and Active Directory environments, and I write up how I did it.',
    'figura': 'A figure made of letters: hooded Spider-Man, changing as you scroll', 'figura.blog': 'A figure made of letters, different for each writeup', 'marcas': 'Page sections', 'entrar': 'Enter', 'leer': 'Read', 'buscar todos': 'Search them all', 'todos writeups': 'All writeups',
    'n.retos': n => `${n} challenges`, 'ini.blog': (r, m) => `${r} challenges and ${m} machines, solved step by step.`, 'ini.proyectos': 'BitBastion, a CTF you can run on your own machine.', 'ini.about': 'Who I am, and who sleeps next to me while I write.',
    'escudo': 'BitBastion shield made of letters', 'proy.ctf': n => `My CTF: ${n} challenges in seven categories, with public code so you can play them on your own machine.`, 'ver repo': 'See the repository', 'leer writeups': 'Read the writeups',
    'este sitio': 'This site', 'proy.sitio': 'No frameworks, no templates: the letter figure, the spiders and Zeus are all drawn with code. Drag the line to go from night to day.', 'ver github': 'See my GitHub', 'portada dia': 'The home page of this site, by day', 'portada noche': 'The home page of this site, by night', 'comparar': 'Compare night and day',
    'hola': 'Hi, I\'m b4rp', 'certificaciones': 'Certifications', 'plataformas': 'Platforms', 'herramientas': 'Tools',
    'hitos': n => [['Dec 2026', 'BitBastion CTF', `Writing up its ${n} challenges`], ['Mar 2026', 'APTLabs', 'Hack The Box Pro Lab'], ['Sep 2024', 'Offshore', 'Red Team Operator II'], ['Aug 2024', 'Cybernetics', 'Red Team Operator III'], ['Aug 2024', 'RastaLabs', 'Red Team Operator II'], ['Aug 2024', 'Dante', 'Red Team Operator I']],
    'stack': [['Languages', 'Python, Go, C, Java, JavaScript, PHP and Bash'], ['Infrastructure', 'Docker, Kubernetes, Jenkins and AWS'], ['Data', 'MySQL and MongoDB']],
    'legal': 'All content is for educational purposes. The writeups only cover retired machines and challenges; use these techniques only where you have authorization.',
    'buscar': 'search for a technique: jwt, xor, ntlm…', 'vacio': 'No results.',
    'copiar enlace': 'copy link', 'copiar': 'copy', 'copiado': 'copied', 'falla': 'failed', 'indice': 'Contents', 'ir': 'Go to',
    'cargando': 'Loading…', 'texto': 'text', 'solo es': 'This page is only available in Spanish.',
    'z.cuerpo': 'Pet Zeus, the mascot', 'z.ocultar': 'Hide Zeus', 'z.menu': 'Zeus menu', 'z.acciones': 'Zeus actions', 'z.lanzar': 'Throw Zeus\'s carrot',
    'm.caricia': 'Pet him', 'm.zanahoria': 'Throw carrot', 'm.soltar': 'Drop carrot', 'm.tomar': 'Pick up carrot', 'm.correr': 'Go for a run', 'm.siesta': 'Send to bed', 'm.despertar': 'Wake up', 'm.ocultar': 'Hide',
    'z.voy': 'On my way!', 'z.tengo': 'Got it!', 'z.desperte': 'Mmm? I\'m awake!', 'z.mia': 'My carrot!', 'z.dejo': 'I\'ll leave it in my bed.', 'z.quedo': 'It can stay there.', 'z.carrera': 'What a run!', 'z.correr': 'Let\'s run!', 'z.camita': 'To my bed…',
    'z.frases': {
      inicio: ['Woof! I\'m Zeus. Welcome.', 'Wanna play? Click my carrot.'],
      blog: ['I sniff, you search.', 'Scroll down: each one has its own figure.'],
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
const desc = p => enIngles(p.id)?.d || LANG === 'en' && B4.linea.en[p.id] || p.d;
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
