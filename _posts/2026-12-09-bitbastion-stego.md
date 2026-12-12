---
title: "BitBastion CTF — Stego"
image:
  path: /assets/img/bitbastion/stego.png
  alt: "BitBastion CTF — Stego"
date: 2026-12-09 08:05:00 -0300
categories: [CTF, BitBastion]
tags: [ctf, stego, exif, binwalk, lsb, bit-plane, spectrogram, stft, unicode, whitespace]
description: "Writeup técnico de la categoría Stego del CTF BitBastion: metadatos EXIF, texto casi-invisible, archivos concatenados, LSB con numpy, espectrogramas por STFT, selectores de variación Unicode, canal alfa y esteganografía de espacios en blanco, chunks PNG, metadatos WAV y caracteres de ancho cero."
---

> Writeups de la categoría **Stego** del **CTF de BitBastion**. La esteganografía es el arte de
> esconder información *a la vista*: el dato está ahí, solo que en un sitio donde nadie mira.
> Cada reto ataca un "sitio donde nadie mira" distinto — metadatos, bits bajos, el canal
> alfa, el dominio de la frecuencia, Unicode, el espacio en blanco.
{: .prompt-info }

> Los archivos de estos retos están en el repositorio público
> [`b4rp/bitbastionctf`](https://github.com/b4rp/bitbastionctf), carpeta
> `ediciones/2026-2/stego/`. Clónalo para levantarlos en tu propia máquina y resolverlos tú mismo
> (sin flags ni soluciones: esas están aquí, en el writeup).
{: .prompt-tip }

## Índice

| # | Reto | Dificultad | Puntos | Dónde se esconde |
| :-- | :--- | :--- | :-- | :--- |
| 01 | Metadatos | Easy | 50 | EXIF / chunks del PNG |
| 02 | Casi invisible | Easy | 50 | Color casi igual al fondo |
| 03 | Matrioska | Easy | 50 | Archivo concatenado |
| 04 | El bit menos importante | Hard | 150 | LSB de cada píxel |
| 05 | Espectro | Hard | 150 | Espectrograma del audio |
| 06 | Emoji con equipaje | Hard | 150 | Selectores de variación Unicode |
| 07 | Transparencia | Medium | 100 | Canal alfa |
| 08 | Acta en blanco | Hard | 150 | Espacios vs. tabs al final de línea |
| 09 | Capítulo extra | Medium | 100 | Chunk PNG propio |
| 10 | Nota de voz | Medium | 100 | Metadatos en WAV (chunk LIST/INFO) |
| 11 | Chat sospechoso | Easy | 50 | Unicode de ancho cero (zero-width) |

---

## 01 — Metadatos (50 pts)

> *Una foto vale más que mil palabras... y a veces carga con palabras que no se ven.*

Archivo: `castillo.png`. Las imágenes arrastran metadatos (autor, cámara, comentarios, GPS).
La herramienta de cabecera es **exiftool**:

```bash
exiftool castillo.png
```

Entre los campos aparece un comentario con la flag. Si solo quieres el texto embebido:

```bash
# Ver únicamente campos tipo comentario/descripción.
exiftool -Comment -ImageDescription -UserComment castillo.png

# Alternativa sin exiftool: extraer cadenas imprimibles.
strings -n 8 castillo.png | grep -i bitbastion
```

### Flag

```text
BitBastion{m3t4d4t0s_ch1sm0s0s}
```

> **Mitigación:** antes de publicar una imagen, límpiala. `exiftool -all= foto.jpg` borra
> todos los metadatos. Es un clásico de OSINT: fotos con GPS que delatan dónde vive alguien.
{: .prompt-warning }

---

## 02 — Casi invisible (50 pts)

> *Esta imagen parece vacía... pero el diseñador eligió un color un poquito distinto al del
> fondo.*

Archivo: `lienzo.png`. El texto está pintado en un color casi idéntico al fondo (por ejemplo
`#FEFEFE` sobre `#FFFFFF`): una diferencia de 1 sobre 255 que el ojo no distingue pero que
el silicio sí.

### Camino visual

Abrir en GIMP/Photoshop y forzar **niveles/contraste** al máximo, o subirla a
[aperisolve.com](https://www.aperisolve.com) y mirar los *planos de bits*.

### Camino con código

Normalizar: llevar el mínimo a 0 y el máximo a 255. Lo que antes diferían en 1, ahora
diferirá en 255 → el texto salta a la vista.

```python
import numpy as np
from PIL import Image

img = np.array(Image.open("lienzo.png").convert("L")).astype(float)

# Estirar el rango real [min, max] a [0, 255].
img = (img - img.min()) / (img.max() - img.min()) * 255
Image.fromarray(img.astype(np.uint8)).save("revelada.png")
print("Mira revelada.png")
```

### Flag

```text
BitBastion{CASI_INVISIBLE}
```

---

## 03 — Matrioska (50 pts)

> *Esta imagen pesa bastante más de lo que debería...*

Archivo: `matrioska.png`. Un peso anómalo es la señal de un archivo **concatenado**: muchos
parsers leen un PNG hasta su chunk `IEND` e ignoran lo que venga después, así que se puede
"pegar" un ZIP (u otro archivo) al final.

```bash
# 1) binwalk busca firmas de archivos conocidos dentro del binario.
binwalk matrioska.png
# ...  Zip archive data, ...

# 2) Extraer todo lo que encuentre.
binwalk -e matrioska.png
# o, si es un ZIP pegado al final, directamente:
unzip matrioska.png
```

Si `binwalk` no está a mano, `foremost matrioska.png` hace *file carving* por firmas, y en
Windows basta renombrar a `.zip` y abrirlo (el ZIP se indexa por su directorio central, que
va al final del archivo).

### Flag

```text
BitBastion{4rch1v0_d3ntr0_d3_4rch1v0}
```

---

## 04 — El bit menos importante (150 pts)

> *Dos imágenes idénticas a simple vista. Pero cada píxel guarda un secreto en su bit más
> insignificante.*

Archivo: `estandarte.png`. Esto es **LSB (Least Significant Bit)**: cambiar el bit de menor
peso de cada canal de color altera el valor en ±1 — imperceptible — pero permite almacenar
un bit por canal. El mensaje se reconstruye leyendo esos bits en orden.

### Detección rápida

```bash
# zsteg prueba decenas de configuraciones LSB automáticamente (PNG/BMP).
zsteg estandarte.png
zsteg -a estandarte.png   # modo agresivo, todas las combinaciones
```

### Extracción con numpy (entendiendo el bit a bit)

```python
import numpy as np
from PIL import Image

# 1) Cargar la imagen como RGB y aplanar a un vector de componentes [R,G,B,R,G,B,...].
px = np.array(Image.open("estandarte.png").convert("RGB")).reshape(-1)

# 2) Quedarnos con el LSB de cada componente (& 1) de los primeros 4096 componentes.
#    4096 bits / 8 = 512 bytes, suficiente para la flag.
bits_lsb = px[:4096] & 1

# 3) np.packbits junta cada 8 bits en un byte (de izquierda a derecha).
datos = np.packbits(bits_lsb).tobytes()

# 4) El mensaje termina en un byte nulo; nos quedamos con lo anterior.
print(datos.split(b"\x00")[0].decode())
```

```bash
python solve.py
# BitBastion{3l_b1t_m3n0s_s1gn1f1c4t1v0}
```

### Flag

```text
BitBastion{3l_b1t_m3n0s_s1gn1f1c4t1v0}
```

> El orden importa: aquí los bits se leyeron en el orden natural de numpy (fila por fila,
> canal por canal, MSB-first dentro del byte). Si el challenge usara otro orden (por canal,
> o LSB-first), habría que ajustar `packbits`. Por eso `zsteg` prueba tantas variantes.
{: .prompt-tip }

---

## 05 — Espectro (150 pts)

> *El mensaje "se ve" mejor de lo que se oye.*

Archivo: `pista.wav`. La flag está dibujada en el **espectrograma**: un gráfico de
frecuencia (eje Y) contra tiempo (eje X). Si "pintas" letras en el dominio de la frecuencia,
al reproducir el audio solo oyes ruido agudo, pero al verlo como espectrograma aparece el
texto.

### Camino visual (el esperado)

Abrir en **Audacity** (cambiar la vista de la pista a *Spectrogram*) o en **Sonic
Visualiser**. La flag aparece escrita en la zona de agudos.

### Calcular el espectrograma con código (STFT)

La herramienta matemática es la **STFT (Short-Time Fourier Transform)**: trocear la señal en
ventanas, aplicar una ventana de Hanning para reducir fugas espectrales, y hacer la FFT de
cada trozo. El módulo de la FFT es la energía por frecuencia.

```python
"""Calcula el espectrograma y lo guarda como imagen. La flag es VISUAL."""
import wave
import numpy as np
from PIL import Image

# 1) Leer muestras del WAV como enteros de 16 bits (little-endian).
with wave.open("pista.wav") as w:
    rate = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float)

tam_ventana = 1024   # tamaño de la ventana (resolución en frecuencia)
salto = 256          # salto entre ventanas (resolución en tiempo)

# 2) Trocear en ventanas solapadas y aplicar la ventana de Hanning a cada una.
frames = np.stack([x[i:i + tam_ventana] * np.hanning(tam_ventana)
                    for i in range(0, len(x) - tam_ventana, salto)])

# 3) FFT real de cada ventana -> magnitud; .T para poner la frecuencia en el eje vertical,
#    [::-1] para que los agudos queden arriba (como en Audacity).
spec = np.abs(np.fft.rfft(frames, axis=1)).T[::-1]

# 4) Pasar a decibelios y normalizar a [0,1] con 60 dB de rango dinámico.
spec = 20 * np.log10(spec + 1e-6)
spec = np.clip((spec - spec.max() + 60) / 60, 0, 1)

# 5) Guardar como PNG (reescalado para que se lea cómodo).
img = Image.fromarray((spec * 255).astype(np.uint8))
img = img.resize((spec.shape[1] * 2, spec.shape[0] // 2))
img.save("espectrograma.png")
print("Mira espectrograma.png")
```

Abre `espectrograma.png`: la flag está escrita en los agudos.

### Flag

```text
BitBastion{MIRA_EL_SONIDO}
```

> El parámetro clave es el compromiso entre `tam_ventana` (resolución en frecuencia) y `salto`
> (resolución en tiempo): es el principio de incertidumbre tiempo-frecuencia. Ventanas
> grandes → ves bien las frecuencias pero mal cuándo ocurren, y al revés.
{: .prompt-tip }

---

## 06 — Emoji con equipaje (150 pts)

> *Un chat lleno de emojis... salvo que el archivo pesa mucho más de lo que deberían unas
> líneas de texto.*

Archivo: `chat.txt`. El exceso de peso está en caracteres invisibles: los **selectores de
variación (Variation Selectors)** de Unicode. Hay dos rangos:

- `U+FE00`–`U+FE0F` → 16 selectores.
- `U+E0100`–`U+E01EF` → 240 selectores.

Juntos son **256**: exactamente un byte cada uno. Se adjuntan a un emoji "de verdad" sin
cambiar cómo se ve, pero se pueden leer en secuencia como datos ocultos. Es una técnica real
de *smuggling* de datos en texto plano.

### Reconocimiento

```python
# Cada línea "pesa" más caracteres de los que se ven -> hay invisibles.
for i, linea in enumerate(open("chat.txt", encoding="utf-8")):
    print(i, len(linea.rstrip("\n")))
```

### Extracción

```python
"""Junta los selectores de variación de chat.txt, los vuelve bytes y busca la flag."""
import re

texto = open("chat.txt", encoding="utf-8").read()

datos = bytearray()
for ch in texto:
    c = ord(ch)
    if 0xFE00 <= c <= 0xFE0F:            # primer rango -> 0..15
        datos.append(c - 0xFE00)
    elif 0xE0100 <= c <= 0xE01EF:        # segundo rango -> 16..255
        datos.append(c - 0xE0100 + 16)

print(re.search(r"BitBastion\{[^}]+\}", datos.decode("utf-8")).group(0))
```

```bash
python solve.py
# BitBastion{EMOJI_CON_EQUIPAJE}
```

### Flag

```text
BitBastion{EMOJI_CON_EQUIPAJE}
```

> Esta misma familia de caracteres invisibles (selectores de variación, *tags* `U+E0000`,
> *zero-width joiners*) es la que usan hoy algunas marcas de agua de texto generado por IA.
> Saber detectarlos sirve para mucho más que un CTF.
{: .prompt-tip }

---

## 07 — Transparencia (100 pts)

> *El cartel se ve perfectamente normal. Nadie revisa nunca el canal que no se ve.*

Archivo: `cartel.png`. Un PNG RGBA tiene cuatro canales: rojo, verde, azul y **alfa**
(transparencia). Como el alfa no afecta el color visible mientras valga 255 (opaco), se
pueden esconder datos ahí.

```python
import numpy as np
from PIL import Image

# 1) Cargar como RGBA y quedarnos con el canal alfa (índice 3).
arr = np.array(Image.open("cartel.png").convert("RGBA"))
alfa = arr[:, :, 3]

# 2) En la fila 40, los píxeles con alfa != 255 llevan los bytes de la flag.
fila = np.where(alfa[40] != 255)[0]

# 3) Reconstruir los bytes entre el primero y el último píxel "no opaco".
print(bytes(alfa[40, fila[0]:fila[-1] + 1]).decode())
```

```bash
python solve.py
# BitBastion{3l_c4n4l_4lf4_t4mb13n_gu4rd4}
```

Para explorarlo visualmente también sirve separar canales en GIMP (*Colors → Components →
Decompose*) y mirar solo el canal alfa, o usar `aperisolve.com`.

### Flag

```text
BitBastion{3l_c4n4l_4lf4_t4mb13n_gu4rd4}
```

---

## 08 — Acta en blanco (150 pts)

> *El acta de la reunión parece aburrida... a simple vista.*

Archivo: `acta.txt`. El secreto está en el **espacio en blanco al final de cada línea**: una
mezcla de espacios y tabulaciones invisibles. Es la técnica del clásico *snow* (whitespace
steganography). Cada línea codifica un byte: 8 caracteres finales donde **tab = 1** y
**espacio = 0**.

### Reconocimiento

```bash
# cat -A marca los finales de línea ($), las tabs (^I) y hace visible el whitespace.
cat -A acta.txt | head
```

En VS Code: activar *Render Whitespace: all*. Verás que cada renglón termina en un patrón
distinto de puntos (espacios) y flechas (tabs).

### Extracción

```python
# Leemos las líneas (saltando la primera, que es solo decoración).
lineas = open("acta.txt", encoding="utf-8").read().splitlines()[1:]

flag = ""
for linea in lineas:
    relleno = linea[-8:]   # los 8 caracteres finales = 8 bits
    # tab -> '1', espacio -> '0'
    bits = ""
    for c in relleno:
        if c == "\t":
            bits += "1"
        else:
            bits += "0"
    flag += chr(int(bits, 2))   # 8 bits -> un byte -> un carácter ASCII

print(flag)
```

```bash
python solve.py
# BitBastion{3sp4c10s_y_t4bs_t4mb13n_h4bl4n}
```

### Flag

```text
BitBastion{3sp4c10s_y_t4bs_t4mb13n_h4bl4n}
```

> Es difícil no porque la decodificación sea compleja, sino porque **cuesta darse cuenta**:
> el canal es literalmente la nada. La pista decisiva es `cat -A` / *render whitespace*.
{: .prompt-tip }

---

## 09 — Capítulo extra (100 pts)

> *El boletín del club se ve perfectamente normal al abrirlo. Pero el archivo pesa un poquito más de lo que debería, y no por los píxeles: un PNG no es solo lo que se ve, es una lista de bloques (chunks) encadenados, y nada te obliga a mostrarlos todos en pantalla.*

Archivo: `boletin.png`.

Tras la firma de 8 bytes de todo PNG, el archivo es una lista de chunks (`longitud` de 4
bytes, `tipo` de 4 letras, los datos, y un CRC de 4 bytes). Recorriéndolos uno a uno aparece
un chunk de tipo `fLAg` que ningún visor muestra, con la flag como datos crudos:

```python
import struct
data = open("boletin.png", "rb").read()
pos = 8
while pos < len(data):
    longitud, tipo = struct.unpack(">I4s", data[pos:pos + 8])
    datos = data[pos + 8:pos + 8 + longitud]
    if tipo == b"fLAg":
        print(datos.decode())
        break
    pos += 8 + longitud + 4
```

### Flag

```text
BitBastion{un_chunk_que_nadie_pidio}
```

> Un archivo de imagen no es "lo que se ve": es un formato binario con una estructura propia,
> y esa estructura puede traer bloques que ningún programa normal te muestra en pantalla.
{: .prompt-warning }

---

## 10 — Nota de voz (100 pts)

> *Alguien del club grabó una nota de voz corta y la subió "sin revisar los detalles del archivo". Suena a un tono sin gracia. Pero un WAV, como cualquier formato RIFF, puede traer bloques enteros de metadatos que ningún reproductor te muestra mientras escuchas.*

Archivo: `nota.wav`.

Un WAV es un contenedor RIFF: además del chunk `data` con el audio, puede traer un chunk
`LIST` de tipo `INFO` con subchunks de metadatos, igual que el EXIF de una foto pero para
audio. Acá hay uno de tipo `ICMT` (comentario) con la flag:

```python
import struct
data = open("nota.wav", "rb").read()
idx = data.find(b"LIST")
contenido = data[idx + 8:idx + 8 + struct.unpack("<I", data[idx+4:idx+8])[0]]
pos = 4
while pos < len(contenido):
    sub_id = contenido[pos:pos+4]
    sub_len = struct.unpack("<I", contenido[pos+4:pos+8])[0]
    if sub_id == b"ICMT":
        print(contenido[pos+8:pos+8+sub_len].rstrip(b"\x00").decode())
        break
    pos += 8 + sub_len + (sub_len % 2)
```

### Flag

```text
BitBastion{el_wav_tambien_tiene_metadatos}
```

> Los metadatos no son solo cosa de imágenes: cualquier formato contenedor (RIFF, MP4, PDF...)
> puede traer bloques de datos que el programa que lo "reproduce" simplemente ignora.
{: .prompt-warning }

---

## 11 — Chat sospechoso (50 pts)

> *Alguien pegó la captura de un chat del club en el canal. Se ve normal: nombres, mensajes cortos, nada raro. Pero al copiar y pegar un mensaje, algo más se pegó con él. No todo lo que entra a un texto se puede ver.*

Archivo: `chat.txt`.

Entre los caracteres normales viajan `U+200B` (espacio de ancho cero) y `U+200C`
(no-uniones de ancho cero), invisibles en cualquier pantalla. Tomándolos en el orden
en que aparecen como bits (`\u200b`=0, `\u200c`=1) y agrupándolos de 8 en 8 sale la
flag:

```python
texto = open("chat.txt", encoding="utf-8").read()
bits = ""
for caracter in texto:
    if caracter == "\u200b":
        bits += "0"
    elif caracter == "\u200c":
        bits += "1"

datos = bytearray()
for i in range(0, len(bits), 8):
    datos.append(int(bits[i:i + 8], 2))

print(datos.decode())
```

### Flag

```text
BitBastion{invisible_pero_no_indetectable}
```

> El texto plano no es tan "plano" como parece: Unicode tiene caracteres que nunca se
> dibujan en pantalla pero que viajan con el texto igual, y un copiar-pegar los lleva
> sin que nadie lo note.
{: .prompt-warning }

---

## Cierre de la categoría

Stego es un recorrido por "los sitios donde nadie mira":

- **Metadatos** y **Matrioska** — datos pegados fuera de la imagen (cabeceras, cola del
  archivo).
- **Casi invisible** y **El bit menos importante** — datos en los píxeles, a plena vista pero
  bajo el umbral de percepción.
- **Espectro** — datos en el dominio de la frecuencia (STFT).
- **Emoji con equipaje** — datos en caracteres Unicode invisibles.
- **Transparencia** — datos en un canal (alfa) que normalmente se ignora.
- **Acta en blanco** — datos en el espacio en blanco del texto.

La herramienta más poderosa de la categoría no es una herramienta: es **sospechar del peso**
de un archivo y mirar *dónde no mira nadie*.

Más writeups de este CTF: [la categoría BitBastion](/categories/bitbastion/).
