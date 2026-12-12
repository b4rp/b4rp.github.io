---
title: "BitBastion CTF — Forense"
image:
  path: /assets/img/bitbastion/forense.png
  alt: "BitBastion CTF — Forense"
date: 2026-12-09 08:10:00 -0300
categories: [CTF, BitBastion]
tags: [ctf, forense, magic-bytes, pdf, git, pcap, telnet, blind-sqli, logs, memory, mime, carving, sqlite, metadatos]
description: "Writeup técnico de la categoría Forense del CTF BitBastion (10 retos): reparar magic bytes, censura mal hecha y metadatos en PDF, secretos en el historial de git, telnet en texto plano en un pcap, reconstruir una SQLi ciega desde los logs, XOR en un volcado de memoria, un adjunto MIME en base64, carving de un archivo borrado y filas borradas que sobreviven en SQLite."
---

> Writeups de la categoría **Forense** del **CTF de BitBastion**. El análisis forense consiste en
> reconstruir qué pasó a partir de lo que quedó: un archivo roto, un PDF "censurado", un
> historial de git, una captura de red, unos logs, un volcado de RAM, un correo, un pendrive con un archivo «borrado», un PDF con
> metadatos y una base SQLite con una fila fantasma. En varios
> retos muestro el camino con herramienta estándar (Wireshark, exiftool, git) **y** el script
> que hace lo mismo a mano, porque entender el formato por dentro es la mitad del forense.
{: .prompt-info }

> Los archivos de estos retos están en el repositorio público
> [`b4rp/bitbastionctf`](https://github.com/b4rp/bitbastionctf), carpeta
> `ediciones/2026-2/forense/`. Clónalo para levantarlos en tu propia máquina y resolverlos tú mismo
> (sin flags ni soluciones: esas están aquí, en el writeup).
{: .prompt-tip }

## Índice

| # | Reto | Dificultad | Puntos | Técnica |
| :-- | :--- | :--- | :-- | :--- |
| 01 | Cabecera rota | Easy | 50 | Magic bytes / firma PNG |
| 02 | Censura fallida | Medium | 100 | Texto bajo un rectángulo en PDF |
| 03 | Git olvidadizo | Medium | 100 | Secreto en el historial de git |
| 04 | Captura | Hard | 150 | Telnet en texto plano (pcap) |
| 05 | Rastro en los logs | Hard | 150 | Reconstruir una SQLi ciega |
| 06 | Volcado sospechoso | Hard | 150 | XOR en un volcado de memoria |
| 07 | Factura adjunta | Medium | 100 | Adjunto MIME en base64 |
| 08 | Papelera de reciclaje | Medium | 100 | Carving de archivo borrado |
| 09 | Acta con metadatos | Medium | 100 | Metadatos de PDF (/Keywords) |
| 10 | Fila fantasma | Medium | 100 | Fila borrada que vive en SQLite |

---

## 01 — Cabecera rota (50 pts)

> *Recuperamos este archivo de un disco dañado. El sistema dice que es "data" y ningún
> programa lo quiere abrir.*

Archivo: `recuperado.dat`. Cada formato se identifica por sus **magic bytes**: los primeros
bytes del archivo. Si están corruptos, el sistema no sabe qué es.

### Reconocimiento

```bash
file recuperado.dat
# recuperado.dat: data      <- no reconoce el tipo

xxd recuperado.dat | head -2
# 00000000: 0000 0000 0000 0000 0000 0000 4948 4452   ............IHDR
```

La pista está en el offset 12: aparece `IHDR`, el primer *chunk* de un **PNG**. Es decir,
alguien machacó la firma de 8 bytes del PNG. La firma correcta es fija:

```text
89 50 4E 47 0D 0A 1A 0A      (\x89 P N G \r \n \x1a \n)
```

### Reparación (script completo)

```python
"""Restaura la firma PNG. La flag es VISUAL: se guarda la imagen reparada."""
import pathlib

data = bytearray(pathlib.Path("recuperado.dat").read_bytes())

# Confirmar que detrás hay un PNG: el chunk IHDR va justo después de la firma.
assert data[12:16] == b"IHDR"

# Reescribir los 8 bytes de la firma PNG.
data[0:8] = b"\x89PNG\r\n\x1a\n"

pathlib.Path("reparado.png").write_bytes(bytes(data))
print("Abre reparado.png")
```

Se puede hacer idéntico en un editor hexadecimal (hexed.it, `hexedit`, HxD): sobrescribir
los primeros 8 bytes y guardar como `.png`. Al abrir la imagen, la flag está escrita dentro.

### Flag

```text
BitBastion{MAGIC_BYTES_ARREGLADOS}
```

---

## 02 — Censura fallida (100 pts)

> *El becario tapó la información sensible con rectángulos negros y se fue tranquilo a casa.*

Archivo: `informe_censurado.pdf`. Error clásico: dibujar un rectángulo negro **encima** del
texto no borra el texto; solo lo tapa visualmente. El texto sigue en el stream de contenido
del PDF.

### Camino rápido

```bash
# Extraer todo el texto (ignora los gráficos encima).
pdftotext informe_censurado.pdf - | grep -i bitbastion

# O simplemente: abrir el PDF, seleccionar con el ratón la zona "tachada" y copiar.
```

### Camino con código (entendiendo el PDF)

El contenido de una página va en objetos `stream ... endstream`, normalmente comprimidos con
*Flate* (zlib). Descomprimiéndolos aparece el texto:

```python
"""Descomprime los streams del PDF y busca la flag en el texto."""
import re
import zlib

pdf = open("informe_censurado.pdf", "rb").read()

# Cada stream de contenido va entre "stream\n" y "\nendstream".
for s in re.findall(rb"stream\n(.*?)\nendstream", pdf, re.S):
    try:
        contenido = zlib.decompress(s)   # Flate/zlib
    except zlib.error:
        continue
    m = re.search(rb"BitBastion\{[^}]+\}", contenido)
    if m:
        print(m.group(0).decode())
        break
```

### Flag

```text
BitBastion{r3d4cc10n_m4l_h3ch4}
```

> **Mitigación:** censurar de verdad implica **borrar** el contenido, no taparlo. Herramientas
> de *redaction* reales (Adobe Redact, `qpdf`, aplanar a imagen y re-OCR) eliminan el texto
> subyacente. Este error ha filtrado documentos judiciales reales.
{: .prompt-warning }

---

## 03 — Git olvidadizo (100 pts)

> *Subió una contraseña por error, pero dice que no pasa nada porque "ya la borró en el
> siguiente commit".*

Archivo: `web-del-club.tar.gz`. Git guarda **todo** el historial: borrar un secreto en un
commit posterior no lo elimina, solo deja de mostrarlo en la versión actual. El objeto con el
secreto sigue en `.git`.

```bash
# 1) Descomprimir el repositorio.
tar xzf web-del-club.tar.gz
cd web-del-club

# 2) Ver el historial completo con los diffs (incluye lo que se borró).
git log -p --all | grep -i -C3 bitbastion

# 3) O inspeccionar commit por commit.
git log --oneline --all
git show <hash_del_commit_que_agregó_la_clave>
```

El mismo proceso automatizado:

```python
import re
import subprocess
import tarfile
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    with tarfile.open("web-del-club.tar.gz") as t:
        t.extractall(tmp, filter="data")

    # git log -p --all vuelca TODOS los diffs de TODAS las ramas.
    log = subprocess.run(
        ["git", "-C", f"{tmp}/web-del-club", "log", "-p", "--all"],
        capture_output=True, text=True, check=True,
    ).stdout

print(re.search(r"BitBastion\{[^}]+\}", log).group(0))
```

### Flag

```text
BitBastion{g1t_n0_0lv1d4}
```

> **Mitigación:** si subiste un secreto, considéralo **comprometido**: rótalo. Para limpiar el
> historial, `git filter-repo` (o BFG) reescribe los commits, pero el secreto viejo sigue en
> cualquier clon o fork ya hecho.
{: .prompt-warning }

---

## 04 — Captura (150 pts)

> *Alguien entró a un servidor usando un protocolo de los años 70 que nunca debió seguir
> encendido.*

Archivo: `captura.pcap`. Ese protocolo es **Telnet** (puerto 23), que transmite todo —
incluida la contraseña — en **texto plano**.

### Camino con Wireshark / tshark

```bash
# En Wireshark: Analyze -> Follow -> TCP Stream sobre cualquier paquete telnet.
# En consola, tshark reconstruye el flujo del cliente (lo que se tecleó):
tshark -r captura.pcap -Y telnet -T fields -e telnet.data | tr -d '\n'
```

### Camino con código: parsear el pcap a mano

Esto es lo instructivo. Un pcap es una cabecera global de 24 bytes y luego, por paquete, una
cabecera de 16 bytes seguida del frame crudo. Hay que atravesar las capas:
**Ethernet (14 bytes) → IP → TCP → payload**, quedarse con lo que va al puerto 23 y
reordenarlo por número de secuencia.

```python
"""Reconstruye lo que el cliente envió al puerto 23 y busca la flag."""
import re
import struct

data = open("captura.pcap", "rb").read()

pos = 24          # saltar la cabecera global del pcap
segmentos = {}    # seq -> payload, para reordenar

while pos < len(data):
    # Cabecera de registro por paquete: ts_seg, ts_usec, caplen, origlen.
    _, _, incl, _ = struct.unpack("<IIII", data[pos:pos + 16])
    frame = data[pos + 16:pos + 16 + incl]
    pos += 16 + incl

    # Ethernet: EtherType en 12:14 debe ser 0x0800 (IPv4); protocolo IP (byte 23) == 6 (TCP).
    if frame[12:14] != b"\x08\x00" or frame[23] != 6:
        continue

    ip = frame[14:]
    ihl = (ip[0] & 0x0F) * 4            # longitud de cabecera IP (en palabras de 32 bits)
    total_len = struct.unpack("!H", ip[2:4])[0]
    tcp = ip[ihl:]

    dport = struct.unpack("!H", tcp[2:4])[0]
    seq = struct.unpack("!I", tcp[4:8])[0]
    data_offset = (tcp[12] >> 4) * 4   # longitud de cabecera TCP
    payload = tcp[data_offset:total_len - ihl]

    if dport == 23 and payload:        # tráfico hacia el servidor telnet
        segmentos[seq] = payload

# Reordenar por número de secuencia y concatenar.
flujo = b"".join(segmentos[k] for k in sorted(segmentos))
print(re.search(rb"BitBastion\{[^}]+\}", flujo).group(0).decode())
```

### Flag

```text
BitBastion{t3ln3t_3n_t3xt0_pl4n0}
```

> **Mitigación:** Telnet (y FTP, y HTTP) mandan credenciales en claro. Sustitúyelos por SSH /
> SFTP / HTTPS. Cualquiera en la ruta de red puede leer un flujo telnet con un `tcpdump`.
{: .prompt-warning }

---

## 05 — Rastro en los logs (150 pts)

> *El atacante no subió ningún archivo, pero algo se llevó de la base de datos: lo vimos en
> los logs.*

Archivo: `access.log`. El rastro es una **SQL injection ciega basada en booleanos**. El
atacante no podía ver los datos directamente, así que los extrajo **letra por letra**,
preguntando a la base cosas del tipo *"¿el carácter N del secreto es igual a X?"* y mirando si
la respuesta cambiaba.

### Anatomía del ataque en el log

Cada petición del atacante lleva, ya URL-decodificada, algo como:

```text
... AND ASCII(SUBSTRING((SELECT secreto FROM ...),<posición>,1))=<valor> HTTP/1.1" 200 <tamaño>
```

- `SUBSTRING(secreto, posición, 1)` toma un carácter.
- `ASCII(...) = valor` pregunta por su código.
- La respuesta HTTP es siempre `200`, pero su **tamaño** cambia: una página "verdadero" y una
  "falso" tienen longitudes distintas. Como la mayoría de las conjeturas son falsas, el tamaño
  **verdadero** es el que aparece **menos veces**.

### Reconstrucción (script completo)

```python
"""Filtra las peticiones de la SQLi ciega y reconstruye el dato robado."""
import collections
import re
from urllib.parse import unquote

log = open("access.log").read().splitlines()

peticiones = []   # (posición, valor_ascii, status, tamaño)
for linea in log:
    m = re.search(r"SUBSTRING\(.*?,(\d+),1\)\)=(\d+) HTTP/1.1\" (\d+) (\d+)",
                  unquote(linea))
    if m:
        peticiones.append(tuple(map(int, m.groups())))

# El tamaño de respuesta "verdadero" es el menos frecuente.
tamanos = collections.Counter(p[3] for p in peticiones)
size_true = min(tamanos, key=tamanos.get)

# Para cada posición, el valor ASCII cuya respuesta fue "verdadera" es el carácter correcto.
chars = {pos: chr(val) for pos, val, status, size in peticiones if size == size_true}
print("".join(chars[k] for k in sorted(chars)))
```

```bash
python solve.py
# BitBastion{bl1nd_sql1_3n_l0s_l0gs}
```

### Flag

```text
BitBastion{bl1nd_sql1_3n_l0s_l0gs}
```

> El reto enseña las dos caras: cómo **se ve** una SQLi ciega desde el lado del defensor (un
> pico de peticiones casi idénticas desde una IP, variando un índice) y cómo **reconstruir**
> lo que se filtró. La automatización es obligatoria: a mano serían miles de peticiones.
{: .prompt-tip }

---

## 06 — Volcado sospechoso (150 pts)

> *Capturamos un volcado de memoria antes de que lo apagara. Algunos procesos dejan cosas
> sueltas por ahí.*

Archivo: `volcado.dmp`. La RAM es un pajar: lo primero es buscar cadenas legibles.

### Paso 1 — encontrar la clave

```bash
# Buscar variables de entorno / cadenas con pinta de clave.
strings volcado.dmp | grep -i key
# ... CTF_DEBUG_KEY=0x5a ...
```

### Paso 2 — localizar el bloque cifrado

La segunda pista dice: la flag va entre los marcadores `DE AD BE EF` y `CA FE BA BE`, está
cifrada con **XOR** usando esa clave y, además, **invertida byte a byte**.

```bash
# Ver el bloque entre marcadores en hexadecimal.
grep -aboP "\xde\xad\xbe\xef" volcado.dmp   # offset del marcador inicial
```

### Paso 3 — descifrar (script completo)

```python
import re

datos = open("volcado.dmp", "rb").read()

# 1) Extraer la clave XOR de la variable de entorno (está en hexadecimal).
clave = int(re.search(rb"CTF_DEBUG_KEY=0x([0-9a-f]{2})", datos).group(1), 16)

# 2) Aislar el bloque entre los marcadores DEADBEEF ... CAFEBABE.
i = datos.index(bytes.fromhex("DEADBEEF")) + 4
j = datos.index(bytes.fromhex("CAFEBABE"), i)
bloque = datos[i:j]

# 3) XOR byte a byte con la clave y luego invertir el orden de los bytes.
flag = bytes(b ^ clave for b in bloque)[::-1].decode("latin1")
print(flag)
```

```bash
python solve.py
# BitBastion{m3m0r14_vu3lv3_h4bl4r}
```

### Flag

```text
BitBastion{m3m0r14_vu3lv3_h4bl4r}
```

> Es un volcado "de juguete" (no un dump real para Volatility), pero enseña el flujo real del
> análisis de memoria: `strings` para orientarte, marcadores/estructuras para localizar, y
> transformaciones (XOR, endianness) para recuperar. Las claves viven en RAM en claro.
{: .prompt-tip }

---

## 07 — Factura adjunta (100 pts)

> *Dice que es una factura de camisetas, pero el tesorero jura que no pidió nada.*

Archivo: `aviso.eml`. Un `.eml` es un correo **MIME** en texto plano: cabeceras, un cuerpo y
partes adjuntas, normalmente codificadas en **base64**.

### Camino manual

```bash
# Ver la estructura: cabeceras y límites de las partes (boundary).
head -40 aviso.eml

# El adjunto es un bloque base64 tras su cabecera Content-Transfer-Encoding: base64.
# Copiar ese bloque y decodificarlo:
cat adjunto_base64.txt | base64 -d
```

### Camino con el módulo `email` (robusto)

Dejar que Python parsee el MIME y decodifique cada parte evita errores con los *boundaries*:

```python
from email import message_from_bytes

msg = message_from_bytes(open("aviso.eml", "rb").read())

# Recorrer todas las partes del mensaje.
for parte in msg.walk():
    if parte.get_filename():                       # es un adjunto
        contenido = parte.get_payload(decode=True)  # decodifica base64 automáticamente
        print(contenido.decode())
```

```bash
python solve.py
# BitBastion{3l_4djunt0_3st4b4_c0d1f1c4d0}
```

### Flag

```text
BitBastion{3l_4djunt0_3st4b4_c0d1f1c4d0}
```

> El reto imita el triage de un correo de phishing: nunca abras el adjunto; extráelo y
> analízalo aparte (`base64 -d`, y luego `file`/sandbox). Aquí el "adjunto" es inofensivo,
> pero el procedimiento es el mismo que con malware real.
{: .prompt-tip }

---

## 08 — Papelera de reciclaje (100 pts)

> *Recuperamos este volcado de un pendrive. Alguien borró un archivo con credenciales, pero
> «borrar» no siempre es «desaparecer». El contenido podría seguir ahí.*

Cuando se borra un archivo, el sistema de ficheros marca sus bloques como **libres** pero no
los sobrescribe: los bytes siguen en el espacio no asignado hasta que algo los pise. El
*carving* los recupera buscando directamente sobre el volcado en crudo. Lo más rápido es
pescar cadenas:

```bash
strings volcado.img | grep BitBastion
```

Y lo mismo en Python, buscando el patrón de la flag sobre los bytes del volcado:

```python
import re

datos = open("volcado.img", "rb").read()
print(re.search(rb"BitBastion\{[^}]+\}", datos).group().decode())
```

### Flag

```text
BitBastion{borrar_no_es_lo_mismo_que_destruir}
```

> Lección: borrar ≠ destruir. Para eliminar datos de verdad hay que sobrescribir el espacio
> (`shred`, `wipe`) o, mejor, cifrar el disco entero para que lo borrado sea ilegible sin la
> clave. Es la base de la recuperación forense de archivos.
{: .prompt-warning }

---

## 09 — Acta con metadatos (100 pts)

> *Nos pasaron este PDF con el acta de una reunión. El texto visible no dice nada interesante,
> pero los documentos guardan mucha más información de la que se ve a simple vista.*

El cuerpo de la página es inofensivo a propósito. La flag está en los **metadatos** del
documento, en el diccionario `Info` del PDF, campo `/Keywords`. No hay que leer el PDF
renderizado, sino su estructura:

```bash
exiftool acta.pdf | grep -i keywords
# o
pdfinfo acta.pdf
# y si no tienes herramientas, los metadatos son texto plano dentro del archivo:
strings acta.pdf | grep BitBastion
```

### Flag

```text
BitBastion{metadatos_pdf_en_el_campo_keywords}
```

> Lección: PDF, Office e imágenes arrastran metadatos —autor, software, fechas, palabras
> clave, GPS— que filtran más de lo que el autor cree. Antes de publicar un documento conviene
> limpiarlos (`exiftool -all= archivo`).
{: .prompt-warning }

---

## 10 — Fila fantasma (100 pts)

> *Esta es la base de datos de socios del club. Dicen que había una cuenta de administrador con
> una clave de respaldo, pero alguien la borró. Un SELECT ya no la encuentra… ¿y el archivo?*

Un `SELECT * FROM socios` ya no devuelve la cuenta `admin`: la fila se eliminó con `DELETE`.
Pero SQLite, sin `VACUUM` ni `PRAGMA secure_delete`, solo marca la celda como libre dentro de
su página B-tree; **los bytes de la fila siguen en el archivo**. Se ven leyéndolo en crudo:

```bash
strings club.db | grep BitBastion
```

```python
import re

datos = open("club.db", "rb").read()        # el .db es solo un archivo de bytes
print(re.search(rb"BitBastion\{[^}]+\}", datos).group().decode())
```

La clave de respaldo del admin aparece en el espacio liberado de la página, intacta.

### Flag

```text
BitBastion{fila_borrada_sigue_viva_en_el_sqlite}
```

> Lección: `DELETE` no borra los bytes del fichero `.db`. Para eliminarlos hace falta `VACUUM`
> o `PRAGMA secure_delete=ON`. Es una fuente habitual de datos «borrados» recuperables, igual
> que el *slack space* de un disco.
{: .prompt-warning }

---

## Cierre de la categoría

Forense recorre los lugares donde queda rastro:

- **Cabecera rota** y **Factura adjunta** — formatos de archivo: magic bytes y MIME.
- **Censura fallida** — lo que crees borrado sigue en el stream del PDF.
- **Git olvidadizo** — el historial de git no olvida.
- **Captura** — la red en claro (telnet) lo cuenta todo.
- **Rastro en los logs** — un ataque deja huella; reconstruir una SQLi ciega desde los logs.
- **Volcado sospechoso** — la RAM habla: `strings`, marcadores y XOR.
- **Papelera de reciclaje** — *carving*: un archivo borrado sigue en el espacio libre.
- **Acta con metadatos** — el secreto viaja en `/Keywords`, no en el texto visible.
- **Fila fantasma** — una fila `DELETE`ada sigue viva en el `.db` sin `VACUUM`.

Un patrón se repite: **nada se borra de verdad con taparlo**. Ni un rectángulo en un PDF, ni
un commit posterior, ni apagar el equipo a tiempo.

Más writeups de este CTF: [la categoría BitBastion](/categories/bitbastion/).
