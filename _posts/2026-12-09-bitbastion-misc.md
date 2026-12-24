---
title: "BitBastion CTF — Misc"
image:
  path: /assets/img/bitbastion/misc.png
  alt: "BitBastion CTF — Misc"
date: 2026-12-09 08:00:00 -0300
categories: [CTF, BitBastion]
tags: [ctf, misc, morse, dsp, zip, john, rockyou, qr, brainfuck, esolang, encodings, base64, compresion, gzip, zlib]
description: "Writeup técnico de la categoría Misc del CTF BitBastion (11 retos): decodificar Morse desde la envolvente de un WAV, romper un ZIP con rockyou, leer texto embebido en un QR, escribir un intérprete de Brainfuck desde cero y pelar capas de codificación (base85, base32, base64) y de compresión (zlib, gzip), DTMF, Braille, cifra nula y magic bytes."
---

> Writeups de la categoría **Misc** del **CTF de BitBastion**, el CTF que organicé para el club
> (un post por categoría; están todos en [la categoría BitBastion](/categories/bitbastion/)). Las flags tienen el formato
> `BitBastion{...}` y todo lo que ves aquí está resuelto contra retos que yo mismo construí,
> en un entorno controlado. Donde se pueda, muestro **dos caminos**: la herramienta de
> consola "de toda la vida" y el script propio, porque entender el mecanismo vale más que
> apretar un botón. Misc es el cajón de lo que no cabe en otra parte: señales, contraseñas, QR,
> lenguajes esotéricos y capas de codificación y de compresión.
{: .prompt-info }

> Los archivos de estos retos están en el repositorio público
> [`b4rp/bitbastionctf`](https://github.com/b4rp/bitbastionctf), carpeta
> `ediciones/2026-2/misc/`. Clónalo para levantarlos en tu propia máquina y resolverlos tú mismo
> (sin flags ni soluciones: esas están aquí, en el writeup).
{: .prompt-tip }

## Índice

| # | Reto | Dificultad | Puntos | Técnica |
| :-- | :--- | :--- | :-- | :--- |
| 00 | Bienvenida | Easy | 50 | Lectura atenta |
| 01 | Señales | Easy | 50 | DSP / Morse sobre audio |
| 02 | Caja fuerte | Easy | 50 | Fuerza bruta de ZIP (`john` + `rockyou`) |
| 03 | Escanéame | Easy | 50 | QR con texto plano |
| 04 | Firmware fosilizado | Medium | 100 | Intérprete de Brainfuck |
| 05 | Capa sobre capa | Easy | 50 | Codificaciones encadenadas (85/32/64) |
| 06 | Compresión rusa | Medium | 100 | Capas zlib/gzip/base64 anidadas |
| 07 | Marcando a ciegas | Medium | 100 | Tonos DTMF decodificados por FFT |
| 08 | Mensaje en relieve | Easy | 50 | Alfabeto Braille Unicode |
| 09 | Aviso del club | Easy | 50 | Cifra nula / acróstico |
| 10 | Falsa alarma | Easy | 50 | Tipo real por magic bytes |

---

## 00 — Bienvenida (50 pts)

El reto de calentamiento. La propia descripción trae la flag en claro:

```text
BitBastion{b13nv3n1d0_4l_ctf}
```

No hay nada que "hackear": sirve para que cada equipo verifique que entiende el formato
(`BitBastion{...}`) y que el envío de flags funciona antes de empezar en serio.

> Detalle de diseño: varios retos esconden **flags-trampa** en la descripción. Son flags con
> aspecto válido pero falsas; si un equipo las envía, la plataforma deduce que copió texto
> sin resolver el reto. Moraleja desde el primer minuto: **leer, no copiar**.
{: .prompt-warning }

---

## 01 — Señales (50 pts)

> *Interceptamos una transmisión de radio que salió del bastión a medianoche. Solo son
> pitidos... ¿o no?*

Archivo: `transmision.wav`. La pista lo delata — *"un tal Samuel inventó esto en 1837"*,
es decir **Samuel Morse**. El WAV es código Morse en forma de tonos: pitidos cortos
(punto `.`) y largos (raya `-`).

### Reconocimiento

Lo primero, mirar el contenedor antes que la señal:

```bash
file transmision.wav
# transmision.wav: RIFF (little-endian) data, WAVE audio, Microsoft PCM, 16 bit, mono 8000 Hz

soxi transmision.wav      # metadatos: duración, sample rate, canales
```

Si lo abres en **Audacity** verás a simple vista la estructura de puntos y rayas: ráfagas
de tono separadas por silencios. Se puede transcribir a mano, pero es lento y propenso a
error con los silencios. Mejor automatizarlo.

### El problema técnico: de amplitud a símbolos

Un WAV PCM es una lista de muestras (amplitud instantánea). El Morse no está en la
amplitud puntual sino en **cuánto tiempo** el tono está encendido o apagado. El plan:

1. Calcular la **envolvente** de la señal (cuánta energía hay en cada ventana corta de
   tiempo). Un tono suena → energía alta; silencio → energía baja.
2. Binarizar con un umbral: cada ventana es `on` u `off`.
3. Agrupar ventanas consecutivas iguales en *runs* (duraciones).
4. La **unidad base** del Morse es la duración del run encendido más corto (un punto).
   Con eso: punto `≈1u`, raya `≈3u`, hueco entre letras `≈3u`, hueco entre palabras `≈7u`.

### Solución (script completo)

```python
"""Decodifica el Morse de un WAV detectando la envolvente de la señal."""
import pathlib
import struct
import wave

letra_a_codigo = {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.", "G": "--.",
    "H": "....", "I": "..", "J": ".---", "K": "-.-", "L": ".-..", "M": "--", "N": "-.",
    "O": "---", "P": ".--.", "Q": "--.-", "R": ".-.", "S": "...", "T": "-", "U": "..-",
    "V": "...-", "W": ".--", "X": "-..-", "Y": "-.--", "Z": "--..", "0": "-----",
    "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....",
    "7": "--...", "8": "---..", "9": "----.",
}
# Tabla inversa: de secuencia de puntos/rayas a letra.
codigo_a_letra = {}
for letra, codigo in letra_a_codigo.items():
    codigo_a_letra[codigo] = letra

# 1) Leer todas las muestras del WAV como enteros de 16 bits con signo ("<...h").
with wave.open("transmision.wav") as w:
    rate = w.getframerate()
    data = struct.unpack(f"<{w.getnframes()}h", w.readframes(w.getnframes()))

# 2) Envolvente: energía media (|muestra|) en ventanas de 10 ms.
win = rate // 100
env = []
for i in range(0, len(data), win):
    ventana = data[i:i + win]
    total = 0
    for x in ventana:
        total += abs(x)
    env.append(total / win)

# 3) Binarizar con umbral = un tercio del pico.
umbral = max(env) / 3
on = []
for e in env:
    on.append(e > umbral)

# 4) Comprimir en runs: (encendido?, cuántas ventanas dura).
runs = []
for v in on:
    if runs and runs[-1][0] == v:
        runs[-1][1] += 1
    else:
        runs.append([v, 1])

# 5) La unidad = el run ENCENDIDO más corto (un punto).
unit = None
for v, n in runs:
    if v and (unit is None or n < unit):
        unit = n

# 6) Reconstruir el mensaje midiendo cada run en unidades.
mensaje, letra = "", ""
for v, n in runs:
    u = n / unit
    if v:                       # tono: punto (<2u) o raya (>=2u)
        if u < 2:
            letra += "."
        else:
            letra += "-"
    elif u >= 2:                # silencio largo: fin de letra
        if letra:
            mensaje += codigo_a_letra[letra]
            letra = ""
        if u >= 5 and mensaje:  # silencio muy largo: espacio entre palabras
            mensaje += " "
mensaje += codigo_a_letra.get(letra, "")  # última letra pendiente

flag = "BitBastion{" + mensaje.strip().lower().replace(" ", "_") + "}"
print(flag)
```

```bash
python solve.py
# BitBastion{sos_desde_el_bastion}
```

### Flag

```text
BitBastion{sos_desde_el_bastion}
```

> Lo bonito del reto es que no necesitas ninguna librería de audio pesada: `wave` y
> `struct` de la stdlib bastan. El truco es pensar en **duraciones**, no en amplitudes.
{: .prompt-tip }

---

## 02 — Caja fuerte (50 pts)

> *Un miembro del club guardó sus notas en un ZIP con contraseña. Jura que es "imposible de
> adivinar"... Spoiler: está en la lista de contraseñas filtradas más famosa de internet.*

Esa lista es **`rockyou.txt`** (los ~14 millones de contraseñas filtradas de RockYou en
2009). El reto es un ataque de diccionario clásico contra el cifrado de un ZIP.

### Camino 1 — `zip2john` + `john` (el que pide la pista)

El cifrado ZipCrypto/AES del ZIP guarda material suficiente para verificar una contraseña
sin descomprimir todo. `zip2john` extrae ese "hash" al formato que entiende John the
Ripper:

```bash
# 1) Extraer el hash del ZIP a un archivo.
zip2john notas_secretas.zip > hash.txt

# 2) Atacarlo con el diccionario rockyou.
john --wordlist=/usr/share/wordlists/rockyou.txt hash.txt

# 3) Ver la contraseña encontrada.
john --show hash.txt
```

Con la contraseña ya se abre el ZIP y se lee la flag:

```bash
unzip -P <contraseña_encontrada> notas_secretas.zip
cat flag.txt
```

> También sirve `fcrackzip -u -D -p /usr/share/wordlists/rockyou.txt notas_secretas.zip`,
> más directo pero solo para ZipCrypto.
{: .prompt-tip }

### Camino 2 — script propio en Python

Para entender qué hace `john` por dentro: probar cada palabra del diccionario como
contraseña e intentar descifrar `flag.txt`. Si la contraseña es incorrecta, el módulo
`zipfile` lanza una excepción; si es correcta, obtenemos los bytes y buscamos la flag con
una expresión regular.

```python
"""Ataque de diccionario contra el ZIP (usa rockyou.txt si existe)."""
import pathlib
import re
import zipfile

z = zipfile.ZipFile("notas_secretas.zip")

# Lista de palabras: rockyou si está instalada; si no, un top de las más comunes.
rockyou = pathlib.Path("/usr/share/wordlists/rockyou.txt")
if rockyou.exists():
    words = rockyou.read_bytes().splitlines()
else:
    words = (b"123456 password iloveyou princess rockyou abc123 nicole daniel babygirl "
             b"monkey lovely jessica 654321 michael ashley qwerty 111111 iloveu 000000 "
             b"michelle tigger sunshine chocolate password1 soccer anthony").split()

for pw in words:
    try:
        data = z.read("flag.txt", pwd=pw)   # lanza excepción si la clave es mala
    except Exception:
        continue
    m = re.search(rb"BitBastion\{[^}]+\}", data)
    if m:
        print("Contraseña:", pw.decode(errors="replace"))
        print("Flag:", m.group(0).decode())
        break
```

```bash
python solve.py
# Flag: BitBastion{c0ntr4s3n4s_d3b1l3s}
```

### Flag

```text
BitBastion{c0ntr4s3n4s_d3b1l3s}
```

> **Mitigación:** una contraseña de diccionario cae en segundos contra `rockyou`. Para
> proteger un archivo de verdad: passphrase larga y aleatoria + AES-256, o mejor, una
> herramienta de cifrado dedicada (`gpg -c` con buena clave, o `age`). La flag lo dice: *contraseñas
> débiles*.
{: .prompt-warning }

---

## 03 — Escanéame (50 pts)

> *Encontramos este cartel pegado en la puerta del laboratorio... pero el código QR no lleva
> a ningún enlace.*

Archivo: `codigo.png`. El malentendido habitual es creer que un QR siempre contiene una
URL. Un QR es solo un **contenedor de bytes**; puede guardar texto plano, y aquí guarda
directamente la flag.

### Camino 1 — herramientas de consola

```bash
# zbar: el lector de QR/códigos de barras de línea de comandos.
zbarimg codigo.png
# QR-Code:BitBastion{un_qr_tambi3n_guard4_t3xt0}
```

Sin instalar nada, también desde el celular con cualquier app de cámara (muestra el texto,
no abre ningún enlace), o con un lector online.

### Camino 2 — script con OpenCV

`zbar` no siempre está disponible en Windows; OpenCV trae su propio detector y no necesita
`zbar`:

```python
import pathlib

import cv2

# Cargar la imagen y pasarla por el detector de QR de OpenCV.
img = cv2.imread("codigo.png")
texto, puntos, qr_binario = cv2.QRCodeDetector().detectAndDecode(img)
print(texto)
```

```bash
pip install opencv-python-headless
python solve.py
# BitBastion{un_qr_tambi3n_guard4_t3xt0}
```

### Flag

```text
BitBastion{un_qr_tambi3n_guard4_t3xt0}
```

---

## 04 — Firmware fosilizado (100 pts)

> *En el cartel digital de la entrada encontramos este archivo de texto. Nadie sabe qué
> lenguaje es, pero alguien jura que, si lo ejecutas, imprime algo interesante.*

Archivo: `programa.bf`. La extensión `.bf` y la pista (*"solo ocho símbolos: `+ - . , < > [ ]`"*)
apuntan a **Brainfuck**, un lenguaje esotérico minimalista pero Turing-completo.

### Cómo funciona Brainfuck

La máquina es una cinta de celdas (bytes) con un puntero. Solo hay ocho instrucciones:

| Símbolo | Significado |
| :-- | :--- |
| `+` / `-` | Incrementa / decrementa la celda actual (módulo 256) |
| `>` / `<` | Mueve el puntero a la derecha / izquierda |
| `.` | Imprime la celda actual como carácter ASCII |
| `,` | Lee un byte de entrada |
| `[` | Si la celda actual es 0, salta al `]` emparejado |
| `]` | Si la celda actual **no** es 0, vuelve al `[` emparejado |

Los `[ ]` son bucles. El patrón típico para imprimir texto es poner un número grande en una
celda con un bucle (`+++[>++++<-]` multiplica), y luego ajustar con `+`/`-` hasta el código
ASCII de cada letra antes de cada `.`.

### Camino 1 — intérpretes públicos

Como no lleva entrada (`,`), basta pegar el contenido en cualquier intérprete online de
Brainfuck, o usar uno de consola:

```bash
# En Debian/Ubuntu: paquete "bf".
sudo apt install bf
bf programa.bf
# BitBastion{8r41nfuck_un4_c3ld4_b4st4}
```

### Camino 2 — escribir el intérprete (lo interesante)

Escribir el intérprete es el verdadero aprendizaje. La clave está en **precalcular los
saltos de los corchetes** con una pila, para que `[` y `]` sean O(1) en ejecución en vez de
buscar el corchete pareja cada vez.

```python
import pathlib


def ejecutar(codigo):
    # Nos quedamos solo con los 8 símbolos válidos (ignora comentarios/espacios).
    codigo = [c for c in codigo if c in "+-.<>[]"]

    # Precalcular pares de corchetes: saltos[posición_de_[] = posición_de_] y viceversa.
    saltos = {}
    pila = []
    for i, c in enumerate(codigo):
        if c == "[":
            pila.append(i)
        elif c == "]":
            j = pila.pop()
            saltos[i], saltos[j] = j, i

    cinta = [0] * 30000   # la cinta de celdas
    puntero = 0           # celda actual
    i = 0                 # instrucción actual
    salida = []

    while i < len(codigo):
        c = codigo[i]
        if c == "+":
            cinta[puntero] = (cinta[puntero] + 1) % 256
        elif c == "-":
            cinta[puntero] = (cinta[puntero] - 1) % 256
        elif c == ">":
            puntero += 1
        elif c == "<":
            puntero -= 1
        elif c == ".":
            salida.append(chr(cinta[puntero]))
        elif c == "[" and cinta[puntero] == 0:
            i = saltos[i]     # celda en 0: saltar el bucle
        elif c == "]" and cinta[puntero] != 0:
            i = saltos[i]     # celda != 0: repetir el bucle
        i += 1

    return "".join(salida)


programa = pathlib.Path("programa.bf").read_text()
print(ejecutar(programa))
```

```bash
python solve.py
# BitBastion{8r41nfuck_un4_c3ld4_b4st4}
```

### Flag

```text
BitBastion{8r41nfuck_un4_c3ld4_b4st4}
```

> Nota de implementación: la cinta es de 30 000 celdas (el tamaño "clásico" de Brainfuck) y
> la aritmética es módulo 256 porque cada celda es un byte. Si tu intérprete no hace el
> módulo, las celdas se desbordan y el texto sale corrupto.
{: .prompt-tip }

---

## 05 — Capa sobre capa (50 pts)

> *Guardamos el secreto pasándolo por varias codificaciones, una encima de otra. No es cifrado:
> solo hay que ir deshaciendo las capas en el orden correcto.*

Tres **codificaciones** apiladas (no cifrado: sin clave no hay secreto). El truco es
reconocer cada capa por su alfabeto: la externa es **ASCII85/base85** (símbolos como `<~ ~>`,
`!"#` …), debajo **base32** (mayúsculas + `2-7`) y al fondo **base64**. Se deshacen de fuera
hacia dentro, en orden inverso al que se aplicaron:

```python
import base64

lineas = open("cadena.txt", encoding="utf-8").read().split("\n")
cadena = [l for l in lineas if l.strip()][-1].encode()   # la última línea es la cadena codificada
x = base64.a85decode(cadena)   # capa 1 (externa): ASCII85
x = base64.b32decode(x)        # capa 2: base32
x = base64.b64decode(x)        # capa 3 (interna): base64
print(x.decode())
```

En **CyberChef**, la varita *Magic* detecta las tres capas sola.

### Flag

```text
BitBastion{capas_base64_base32_y_base85}
```

> Lección: base64/base32/base85 son **representaciones**, no cifrado. Encadenarlas no añade
> seguridad; solo cuesta identificar cada alfabeto y deshacerlo.
{: .prompt-warning }

---

## 06 — Compresión rusa (100 pts)

> *Metimos el secreto dentro de una caja, dentro de otra caja, dentro de otra… Cada capa es una
> compresión o una codificación distinta. Ve abriendo de fuera hacia dentro.*

Como una matrioska: la flag se comprimió y recodificó varias veces alternando **zlib**,
**gzip** y **base64**. No hace falta saber el orden de antemano: cada capa se identifica por
sus *magic bytes* y se abre hasta que aparezca la flag.

- base64 → solo caracteres ASCII imprimibles.
- gzip → empieza por `1f 8b`.
- zlib → empieza por `78` (`78 9c`, `78 01`, `78 da`).

```python
import base64, gzip, zlib

data = open("anidado.txt", "rb").read().strip()

def imprimible(b):
    if not b:
        return False
    for c in b[:64]:
        if not (32 <= c < 127):
            return False
    return True

while b"BitBastion{" not in data:
    if imprimible(data):                 # capa base64
        data = base64.b64decode(data)
    elif data[:2] == b"\x1f\x8b":        # capa gzip
        data = gzip.decompress(data)
    else:                                # capa zlib
        data = zlib.decompress(data)

print(data.decode())
```

### Flag

```text
BitBastion{compresion_anidada_zlib_gzip_base64}
```

> Lección: encadenar compresiones no oculta nada —los *magic bytes* delatan cada formato—, y
> además es contraproducente: comprimir algo ya comprimido no reduce tamaño. Es un ejercicio de
> reconocer formatos por su cabecera, igual que hace `file` o `binwalk`.
{: .prompt-warning }

---

## 07 — Marcando a ciegas (100 pts)

> *Un audio de alguien "marcando un número" en el teléfono del club. No llama a nadie: son solo los tonos del teclado. Cada tono del teclado telefónico es en realidad dos frecuencias sonando a la vez (DTMF). Si sabes cuáles, sabes qué tecla fue.*

Archivo: `marcando.wav`.

Cada tecla DTMF es la suma de una frecuencia "de fila" (697-941 Hz) y una "de columna"
(1209-1477 Hz). El audio tiene tonos de duración fija separados por silencios de
duración fija, así que se puede recortar en tramos regulares, sacarle la FFT a cada uno,
quedarse con el pico en cada rango y buscar la pareja en la tabla DTMF:

```python
import pathlib
import wave

import numpy as np

tasa_muestreo = 8000
duracion_tono = 0.2
duracion_silencio = 0.1

frecuencias_por_simbolo = {
    "1": (697, 1209), "2": (697, 1336), "3": (697, 1477),
    "4": (770, 1209), "5": (770, 1336), "6": (770, 1477),
    "7": (852, 1209), "8": (852, 1336), "9": (852, 1477),
    "*": (941, 1209), "0": (941, 1336), "#": (941, 1477),
}
filas, cols = set(), set()
for fr, fc in frecuencias_por_simbolo.values():
    filas.add(fr)
    cols.add(fc)
frecuencias_fila = sorted(filas)
frecuencias_col = sorted(cols)

with wave.open("marcando.wav") as w:
    audio = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float)

paso = int(tasa_muestreo * (duracion_tono + duracion_silencio))
n_tono = int(tasa_muestreo * duracion_tono)
simbolos = []
for i in range(0, len(audio), paso):
    tramo = audio[i:i + n_tono]
    if len(tramo) < n_tono:
        break
    espectro = np.abs(np.fft.rfft(tramo))
    freqs = np.fft.rfftfreq(len(tramo), d=1 / tasa_muestreo)
    pico_fila = freqs[np.argmax(espectro * (freqs < 1000))]
    pico_col = freqs[np.argmax(espectro * (freqs >= 1000))]

    f_fila = None
    for f in frecuencias_fila:
        if f_fila is None or abs(f - pico_fila) < abs(f_fila - pico_fila):
            f_fila = f

    f_col = None
    for f in frecuencias_col:
        if f_col is None or abs(f - pico_col) < abs(f_col - pico_col):
            f_col = f

    for simbolo, (fr, fc) in frecuencias_por_simbolo.items():
        if (fr, fc) == (f_fila, f_col):
            simbolos.append(simbolo)
            break

grupos = "".join(simbolos).split("*")
numeros = bytearray()
for g in grupos:
    if g:
        numeros.append(int(g))
print(numeros.decode())
```

Los símbolos decodificados forman grupos de 3 dígitos separados por `*`; cada grupo es
el código ASCII decimal de un carácter de la flag.

### Flag

```text
BitBastion{tonos_que_marcan_el_camino}
```

> DTMF es la codificación detrás de cualquier teclado telefónico: dos tonos simultáneos,
> no uno. Reconocerlos es un ejercicio clásico de análisis de espectro (FFT), la misma
> herramienta que un espectrograma.
{: .prompt-warning }

---

## 08 — Mensaje en relieve (50 pts)

> *Una placa del club escrita "para gente que lee con los dedos", y nadie del equipo sabe leerla. El prefijo `BitBastion{` y el cierre `}` se mantienen normales; lo que está entre medio está en alfabeto Braille Unicode.*

Archivo: `mensaje.txt`.

El bloque Unicode de Braille (`U+2800`-`U+28FF`) tiene una celda por letra del
alfabeto inglés/español estándar. Con el diccionario letra→celda armado, se invierte
y se traduce cada carácter del interior:

```python
import pathlib

letra_a_braille = {
    "a": "⠁", "b": "⠃", "c": "⠉", "d": "⠙", "e": "⠑",
    "f": "⠋", "g": "⠛", "h": "⠓", "i": "⠊", "j": "⠚",
    "k": "⠅", "l": "⠇", "m": "⠍", "n": "⠝", "o": "⠕",
    "p": "⠏", "q": "⠟", "r": "⠗", "s": "⠎", "t": "⠞",
    "u": "⠥", "v": "⠧", "w": "⠺", "x": "⠭", "y": "⠽",
    "z": "⠵", "_": "⣿",
}
braille_a_letra = {}
for letra, braille in letra_a_braille.items():
    braille_a_letra[braille] = letra

texto = pathlib.Path("mensaje.txt").read_text(encoding="utf-8")
interior = texto[len("BitBastion{"):-1]
decodificado = ""
for c in interior:
    decodificado += braille_a_letra[c]
print("BitBastion{" + decodificado + "}")
```

### Flag

```text
BitBastion{puntos_que_se_leen_con_los_dedos}
```

> El braille es, ante todo, otro alfabeto: una vez que se tiene la tabla de
> equivalencias, traducirlo es tan mecánico como traducir morse o un código César.
{: .prompt-warning }

---

## 09 — Aviso del club (50 pts)

> *Un aviso largo y aburrido en el canal del club. Nadie lo leyó completo. Pero la primera letra de cada línea dice algo que las demás no.*

Archivo: `aviso.txt`.

Cada línea del aviso es una frase normal de club, pero su primera letra deletrea
la flag en orden:

```python
texto = open("aviso.txt", encoding="utf-8").read()
letras = [linea.strip()[0].lower() for linea in texto.splitlines() if linea.strip()]
print("BitBastion{" + "".join(letras) + "}")
```

### Flag

```text
BitBastion{laprimeraletracuenta}
```

> Una cifra nula no transforma el mensaje: lo esconde dentro de otro texto
> perfectamente normal, usando una regla de lectura que el autor y el receptor
> acuerdan de antemano (aquí, "primera letra de cada línea").
{: .prompt-warning }

---

## 10 — Falsa alarma (50 pts)

> *Alguien subió "la foto del evento" y nadie puede abrirla con un visor de imágenes. El nombre dice `.jpg`. Los bytes dicen otra cosa.*

Archivo: `foto_del_evento.jpg`.

El archivo empieza con `PK\x03\x04`, la firma de un ZIP, no de un JPEG. El módulo
`zipfile` de Python identifica el formato por su contenido, no por el nombre, así
que lo abre sin problema aunque se llame `.jpg`:

```python
import zipfile
with zipfile.ZipFile("foto_del_evento.jpg") as z:
    print(z.read("flag.txt").decode())
```

### Flag

```text
BitBastion{la_extension_no_es_el_tipo}
```

> La extensión de un archivo es solo una convención de nombre; el sistema operativo
> y la mayoría de los programas confían en ella, pero el tipo real lo definen los
> primeros bytes del archivo (sus *magic bytes*), no el texto después del punto.
{: .prompt-warning }

---

## Cierre de la categoría

Misc es el "aperitivo" del CTF, pero cada reto esconde una idea transferible:

- **Señales** — procesar una señal cruda (envolvente + umbral + runs) es el mismo esquema
  que usa cualquier demodulador.
- **Caja fuerte** — por qué `rockyou.txt` sigue ganando y por qué una passphrase aleatoria
  lo cambia todo.
- **Escanéame** — un QR es un contenedor de bytes, no una URL.
- **Firmware fosilizado** — escribir un intérprete pequeño te enseña cómo funciona
  *cualquier* máquina de ejecución: cinta/estado, puntero de instrucción y saltos.
- **Capa sobre capa** / **Compresión rusa** — reconocer formatos por su alfabeto o sus
  *magic bytes* y deshacerlos de fuera hacia dentro.

Más writeups de este CTF: [la categoría BitBastion](/categories/bitbastion/).
