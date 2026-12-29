# b4rp.github.io

Mi web de seguridad ofensiva: writeups de CTF y de Hack The Box, en español y en inglés.

**[b4rp.github.io](https://b4rp.github.io)**

[![Portada de la web](web/og.jpg)](https://b4rp.github.io)

## Writeups

| Writeup | De qué trata |
| --- | --- |
| [Zero](https://b4rp.github.io/posts/zero/) | Hack The Box, Linux, dificultad Insane |
| [BitBastion · Web](https://b4rp.github.io/posts/bitbastion-web/) | 24 retos: SQLi, JWT, SSRF, SSTI y la cadena completa de La Fortaleza |
| [BitBastion · OSINT](https://b4rp.github.io/posts/bitbastion-osint/) | 4 retos: perfiles, geolocalización y coartadas |
| [BitBastion · Reversing](https://b4rp.github.io/posts/bitbastion-reversing/) | 7 retos: Ghidra, bytecode de Python, una máquina virtual y un keygen |
| [BitBastion · Crypto](https://b4rp.github.io/posts/bitbastion-crypto/) | 10 retos: cifrados clásicos, XOR y RSA |
| [BitBastion · Forense](https://b4rp.github.io/posts/bitbastion-forense/) | 10 retos: git, pcap y SQLite |
| [BitBastion · Stego](https://b4rp.github.io/posts/bitbastion-stego/) | 11 retos: LSB, espectrogramas y texto invisible |
| [BitBastion · Misc](https://b4rp.github.io/posts/bitbastion-misc/) | 11 retos: Morse, ZIP, QR y Brainfuck |
| [Mailing](https://b4rp.github.io/posts/mailing/) | Hack The Box, Windows |
| [Manage](https://b4rp.github.io/posts/manage/) | Hack The Box, Linux |

Los 77 retos de BitBastion se pueden jugar en local: [b4rp/bitbastionctf](https://github.com/b4rp/bitbastionctf).

## Cómo está hecha

HTML, CSS y JavaScript, sin frameworks ni dependencias.

- Las figuras son letras: las de Spider-Man se desarman y forman otra en cada escena del inicio (`web/formas.js` y `web/figuras.js`).
- La lista de writeups se filtra por plataforma y se busca por nombre, técnica o reto (`web/paginas.js`).
- Un buscador de todo el sitio (`Ctrl K`), retos para resolver ahí mismo y un minijuego (`web/extras.js`, `web/taller.js` y `web/juego.js`).
- En los writeups, los comandos se copian con tus IP, el índice acompaña la lectura y las capturas se amplían (`web/lectura.js`).
- Las telarañas y las arañas del fondo se dibujan en un canvas (`web/fondo.js` y `web/arana.js`).
- Zeus, mi perro, corre por el borde, busca su zanahoria y duerme en su camita (`web/mascota.js`).
- Modo noche y día, español e inglés, y pensada también para el celular.

## Verla en tu equipo

```bash
git clone https://github.com/b4rp/b4rp.github.io.git
cd b4rp.github.io/web
python -m http.server 8000
```

Después abre <http://localhost:8000>.

## Qué hay en cada carpeta

| Carpeta | Contenido |
| --- | --- |
| `web/` | La web tal como se publica |
| `_posts/` | Los writeups en Markdown |
| `_drafts/` | Plantilla para escribir uno nuevo |
| `assets/` | Imágenes de los writeups |

Cada cambio en `web/` que llega a `main` se publica solo con GitHub Actions. El blog anterior, hecho con Jekyll, sigue en la rama [`blog-anterior`](https://github.com/b4rp/b4rp.github.io/tree/blog-anterior).
