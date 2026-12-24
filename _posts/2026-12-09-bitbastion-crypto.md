---
title: "BitBastion CTF — Crypto"
image:
  path: /assets/img/bitbastion/crypto.png
  alt: "BitBastion CTF — Crypto"
date: 2026-12-09 08:15:00 -0300
categories: [CTF, BitBastion]
tags: [ctf, crypto, cesar, rot13, vigenere, xor, known-plaintext, rsa, cube-root, hashes, gcd, afin, repeating-key-xor]
description: "Writeup técnico de la categoría Crypto del CTF BitBastion (10 retos): César y cifrado afín por fuerza bruta, capas de encoding, Vigenère, XOR con texto plano conocido y de clave repetida, RSA con exponente 3 y raíz cúbica, crackeo de hashes por longitud y el ataque de primo compartido (gcd) contra RSA de 2048 bits."
math: true
---

> Writeups de la categoría **Crypto** del **CTF de BitBastion**, la más matemática. Crypto va de
> entender *por qué* algo es débil, no de adivinar. Cada reto muestra un error concreto:
> un espacio de claves minúsculo (César, afín), encadenar encodings creyéndolos cifrado, reutilizar la
> clave, un exponente demasiado pequeño, hashes sin sal o primos generados con poca entropía.
> Expando el código a versiones legibles (nada de one-liners) e incluyo la derivación.
{: .prompt-info }

> Los archivos de estos retos están en el repositorio público
> [`b4rp/bitbastionctf`](https://github.com/b4rp/bitbastionctf), carpeta
> `ediciones/2026-2/crypto/`. Clónalo para levantarlos en tu propia máquina y resolverlos tú mismo
> (sin flags ni soluciones: esas están aquí, en el writeup).
{: .prompt-tip }

## Índice

| # | Reto | Dificultad | Puntos | Error criptográfico |
| :-- | :--- | :--- | :-- | :--- |
| 01 | Ave, César | Easy | 50 | Espacio de claves de 25 |
| 02 | Cebolla | Easy | 50 | Encoding confundido con cifrado |
| 03 | Le Chiffre | Medium | 100 | Vigenère con clave adivinable |
| 04 | Exclusivo | Hard | 150 | XOR + texto plano conocido |
| 05 | Tres es multitud | Hard | 150 | RSA con e=3 y mensaje pequeño |
| 06 | Tres candados | Medium | 100 | Hashes sin sal |
| 07 | Primos clonados | Insane | 300 | RSA con primo compartido (gcd) |
| 08 | Transformación afín | Easy | 50 | Afín: espacio de claves de 312 |
| 09 | Exponente pequeño | Medium | 100 | RSA con e=3 sin padding (raíz cúbica) |
| 10 | La clave se repite | Medium | 100 | XOR de clave repetida (crib conocido) |

---

## 01 — Ave, César (50 pts)

> *Un emperador romano usaba este truco para hablar con sus generales.*

El **cifrado César**: desplazar cada letra un número fijo de posiciones. Solo hay 25 claves
posibles, así que se prueban todas (ataque de fuerza bruta).

```python
"""Fuerza bruta de los 25 desplazamientos posibles del cifrado César."""
import re

texto = open("pergamino.txt").read()

for k in range(1, 26):
    descifrado = ""
    for c in texto:
        if c.isascii() and c.isalpha():
            if c.islower():
                base = ord("a")
            else:
                base = ord("A")
            # Restar el desplazamiento k, módulo 26.
            descifrado += chr((ord(c) - base - k) % 26 + base)
        else:
            descifrado += c
    m = re.search(r"BitBastion\{[^}]+\}", descifrado)
    if m:
        print(f"desplazamiento {k}: {m.group(0)}")
        break
```

```bash
# En consola, ROT13 (desplazamiento 13) de un tirón:
echo "<texto>" | tr 'A-Za-z' 'N-ZA-Mn-za-m'
```

### Flag

```text
BitBastion{julio_cesar_estaria_orgulloso}
```

---

## 02 — Cebolla (50 pts)

> *Como las cebollas, esta flag tiene capas. Pela una por una hasta llegar al centro.*

Varias **codificaciones** anidadas, no cifrado. La pista avisa que una capa es ROT13. El
truco es identificar cada capa por su alfabeto: base64 (`A-Za-z0-9+/`, `=` de relleno),
base32 (mayúsculas + `2-7`), hex (`0-9a-f`), ROT13 (texto legible pero "rotado").

```python
import base64
import codecs

s = open("cebolla.txt").read().strip()

s = base64.b64decode(s).decode()   # capa 1: base64
s = codecs.decode(s, "rot13")      # capa 2: ROT13 (no es encoding, es sustitución)
s = base64.b32decode(s).decode()   # capa 3: base32
s = bytes.fromhex(s).decode()      # capa 4: hexadecimal
s = base64.b64decode(s).decode()   # capa 5: base64

print(s)
```

En **CyberChef** se resuelve arrastrando operaciones *From Base64 / ROT13 / From Base32 /
From Hex*; la "varita mágica" (Magic) detecta varias capas sola.

### Flag

```text
BitBastion{c4p4s_y_m4s_c4p4s}
```

> Lección: base64/base32/hex **no cifran nada**, solo cambian la representación. Si no hay
> clave, no hay secreto.
{: .prompt-warning }

---

## 03 — Le Chiffre (100 pts)

> *Un diplomático francés del siglo XVI creyó haber inventado el cifrado indescifrable.*
> Pista: *"la clave es lo que defiende al club, pero sin los bits"*.

El **cifrado de Vigenère**: un César cuyo desplazamiento cambia letra a letra según una clave
que se repite. La pista resuelve la clave: lo que defiende un castillo es un **bastión**, y
"sin los bits" apunta a quitar `BIT` de `BITBASTION` → la clave es **`BASTION`**.

Vigenère es vulnerable porque la clave se **repite**: con texto suficiente, análisis de
Kasiski + frecuencias la recuperan. Aquí ni hace falta, porque es adivinable.

```python
"""Descifra Vigenère con las palabras candidatas de la pista."""
import re

texto = open("carta.txt").read()

def descifrar(t, clave):
    salida = ""
    i = 0
    for c in t:
        if c.isascii() and c.isalpha():
            if c.islower():
                base = ord("a")
            else:
                base = ord("A")
            desplazamiento = ord(clave[i % len(clave)]) - ord("A")
            salida += chr((ord(c) - base - desplazamiento) % 26 + base)
            i += 1   # el índice de la clave solo avanza con letras
        else:
            salida += c
    return salida

for clave in ["BASTION", "BIT", "BITBASTION", "CLUB", "BITS"]:
    m = re.search(r"BitBastion\{[^}]+\}", descifrar(texto, clave))
    if m:
        print(f"clave {clave}: {m.group(0)}")
        break
```

### Flag

```text
BitBastion{v1g3n3r3_n0_3s_t4n_s3gur0}
```

---

## 04 — Exclusivo (150 pts)

> *Ciframos la flag con XOR y una clave secreta de 5 bytes. Te damos el script (sin la clave)
> y el resultado. XOR es irrompible, ¿verdad?*

El material entregado:

```python
# cifrar.py  (la clave viene censurada)
clave = b"?????"  # 5 bytes. ¡Secreta!

def xor(data: bytes, key: bytes) -> bytes:
    return bytes(b ^ key[i % len(key)] for i, b in enumerate(data))

flag = open("flag.txt", "rb").read().strip()
print(xor(flag, clave).hex())
```

### El ataque: texto plano conocido

XOR con clave de un solo uso (*one-time pad*) sí es irrompible, pero aquí la clave es **corta
y se repite** cada 5 bytes. Y conocemos el principio del texto plano: **toda** flag empieza
por `BitBastion{` (11 bytes). Como `cifrado = plano ⊕ clave`, entonces
`clave = cifrado ⊕ plano`. Con 11 bytes conocidos recuperamos de sobra los 5 de la clave (y
hasta la verificamos, porque los 5 primeros y los 5 siguientes deben coincidir).

```python
"""Ataque de texto plano conocido contra XOR de clave repetida."""
import re

texto = open("cifrado.txt", encoding="utf-8").read()
hexa = re.search(r"[0-9a-f]{16,}", texto).group(0)   # el archivo trae una línea de texto antes del hex
cifrado = bytes.fromhex(hexa)

conocido = b"BitBastion{"   # sabemos cómo empieza la flag

# clave[i] = cifrado[i] XOR plano[i]; con 11 bytes sacamos los 5 de la clave.
clave_larga = bytes(c ^ p for c, p in zip(cifrado, conocido))
clave = clave_larga[:5]

# Desciframos todo repitiendo la clave de 5 bytes.
flag = bytes(b ^ clave[i % 5] for i, b in enumerate(cifrado))
print("Clave:", clave)
print("Flag:", flag.decode())
```

```bash
python solve.py
# Flag: BitBastion{x0r_t13n3_m3m0r14}
```

### Flag

```text
BitBastion{x0r_t13n3_m3m0r14}
```

> El nombre lo resume: *XOR tiene memoria*. La clave que se repite deja su huella. Un
> one-time pad real exige clave **tan larga como el mensaje**, aleatoria y de un solo uso.
{: .prompt-warning }

---

## 05 — Tres es multitud (150 pts)

> *Implementamos RSA con una clave de 2048 bits, imposible de factorizar. Para que fuera más
> rápido elegimos un exponente público pequeñito.*

El script que generó la salida:

```python
# rsa.py
from Crypto.Util.number import getPrime, bytes_to_long

e = 3                               # <- el error
p, q = getPrime(1024), getPrime(1024)
n = p * q                           # módulo de 2048 bits

m = bytes_to_long(open("flag.txt", "rb").read().strip())
c = pow(m, e, n)                    # c = m^3 mod n
print(f"n = {n}")
print(f"e = {e}")
print(f"c = {c}")
```

### Por qué e=3 rompe esto

RSA cifra con `c = m^e mod n`. Si `e = 3` y el mensaje `m` es **corto** (la flag es pequeña
comparada con un módulo de 2048 bits), entonces `m^3 < n` y el `mod n` **no hace nada**: `c`
es literalmente `m^3` sin reducir. Recuperar `m` es sacar la **raíz cúbica entera** de `c`;
no hay que factorizar `n` ni conocer la clave privada.

### Raíz cúbica entera por búsqueda binaria

`c` tiene cientos de dígitos, así que `c ** (1/3)` en coma flotante pierde precisión. La
forma exacta es una búsqueda binaria sobre los enteros:

```python
"""Como m^3 < n, c = m^3 exacto: basta la raíz cúbica entera."""
import re

texto = open("salida.txt").read()
c = int(re.search(r"c = (\d+)", texto).group(1))

# Buscar el mayor m tal que m^3 <= c (búsqueda binaria entera).
lo, hi = 0, 1 << (c.bit_length() // 3 + 2)
while lo < hi:
    mid = (lo + hi) // 2
    if mid ** 3 < c:
        lo = mid + 1
    else:
        hi = mid
m = lo

assert m ** 3 == c, "la raíz no es exacta: m^3 no era menor que n"

# Convertir el entero de vuelta a bytes.
flag = m.to_bytes((m.bit_length() + 7) // 8, "big")
print(flag.decode())
```

```bash
python solve.py
# BitBastion{3_3s_un_3xp0n3nt3_p3l1gr0s0}
```

### Flag

```text
BitBastion{3_3s_un_3xp0n3nt3_p3l1gr0s0}
```

> **Mitigación:** usar `e = 65537` (grande) **y** padding (OAEP). El padding aleatoriza el
> mensaje para que `m` siempre sea grande y `m^e` siempre desborde el módulo. "RSA a mano"
> sin padding es una mina.
{: .prompt-warning }

---

## 06 — Tres candados, tres algoritmos (100 pts)

> *Tres hashes de una base filtrada, sin decir qué algoritmo es cada uno. Más una lista de
> contraseñas candidatas.*

La **longitud del hash en hexadecimal** identifica el algoritmo:

| Longitud (hex) | Bits | Algoritmo |
| :-- | :-- | :--- |
| 32 | 128 | MD5 |
| 40 | 160 | SHA-1 |
| 64 | 256 | SHA-256 |

Como no hay **sal**, un hash de una contraseña del diccionario se rompe comparando: hasheo
cada candidato con el algoritmo correcto y busco la coincidencia.

```python
import hashlib

hashes = open("hashes.txt").read().split()
candidatos = open("diccionario.txt").read().split()

# La longitud del hash hex elige la función.
algoritmo_por_longitud = {32: hashlib.md5, 40: hashlib.sha1, 64: hashlib.sha256}

claves = []
for h in hashes:
    algo = algoritmo_por_longitud[len(h)]
    # Primer candidato cuyo hash coincide.
    clave = None
    for c in candidatos:
        if algo(c.encode()).hexdigest() == h:
            clave = c
            break
    claves.append(clave)

print("BitBastion{" + "_".join(claves) + "}")
```

```bash
# Equivalente con hashcat, indicando el algoritmo con -m y usando el diccionario:
hashcat -m 0    md5.txt    diccionario.txt   # MD5
hashcat -m 100  sha1.txt   diccionario.txt   # SHA-1
hashcat -m 1400 sha256.txt diccionario.txt   # SHA-256
```

### Flag

```text
BitBastion{estrella7_chocolate99_verano2026}
```

> **Mitigación:** nunca guardes contraseñas con MD5/SHA "a secas". Usa un KDF lento y con sal:
> **bcrypt**, **scrypt** o **Argon2**. La sal impide las tablas precomputadas; el coste alto
> hace inviable probar millones por segundo.
{: .prompt-warning }

---

## 07 — Primos clonados (300 pts)

> *Dos servidores generan sus llaves RSA al primer arranque, clonados de la misma imagen de
> VM. Te filtramos el texto cifrado y las dos llaves públicas.*

El script delata la causa raíz:

```python
# rsa.py
from Crypto.PublicKey import RSA
# Ambos servidores arrancan de la misma imagen de VM y generan sus llaves al primer
# arranque, cuando el pool de entropía casi no tiene datos.
clave = RSA.generate(2048, e=65537)
print(f"n = {clave.n}")
print(f"e = {clave.e}")
```

### El ataque del máximo común divisor

Factorizar un módulo RSA de 2048 bits es inviable. Pero si dos servidores arrancan con el
**mismo estado de entropía**, su generador de números aleatorios produce la **misma secuencia**
de primos candidatos, y es probable que **compartan un primo**:

$$ n_1 = p \cdot q_1 \qquad n_2 = p \cdot q_2 $$

Ese `p` común es el **único** factor que comparten, así que `gcd(n1, n2) = p`. Y el algoritmo
de Euclides calcula un gcd de números enormes en milisegundos. Con `p` ya tenemos todo:

1. `p = gcd(n1, n2)`
2. `q1 = n1 / p`
3. `phi = (p-1)(q1-1)` (función de Euler de `n1`)
4. `d = e⁻¹ mod phi` (clave privada)
5. `m = c^d mod n1` (descifrar)

```python
"""Ataque de primo compartido: gcd(n1, n2) revela un factor común."""
import math
import re

texto = open("salida.txt").read()
n1, e, c, n2 = (int(re.search(rf"{k} = (\d+)", texto).group(1))
                for k in ("n1", "e", "c", "n2"))

# 1) El primo compartido es el máximo común divisor de los dos módulos.
p = math.gcd(n1, n2)
assert p != 1, "no comparten factor; el ataque no aplica"

# 2) El otro primo de la primera clave.
q1 = n1 // p

# 3) Función de Euler de n1 y clave privada d = inverso de e módulo phi.
phi = (p - 1) * (q1 - 1)
d = pow(e, -1, phi)          # inverso modular (Python 3.8+)

# 4) Descifrar: m = c^d mod n1.
m = pow(c, d, n1)

flag = m.to_bytes((m.bit_length() + 7) // 8, "big")
print(flag.decode())
```

```bash
python solve.py
# BitBastion{pr1m0_c0mp4rt1d0_gcd_r0mp3_rs4}
```

### Flag

```text
BitBastion{pr1m0_c0mp4rt1d0_gcd_r0mp3_rs4}
```

> Esto **ha pasado de verdad**: en 2012, el estudio *"Mining your Ps and Qs"* calculó gcd por
> pares sobre millones de claves TLS/SSH públicas y factorizó decenas de miles por compartir
> primos, casi todas de dispositivos que generaban llaves al arrancar sin entropía. La
> mitigación es sembrar bien el RNG (`/dev/urandom` con suficiente entropía) antes de generar
> claves, nunca en el primer arranque de una imagen clonada.
{: .prompt-warning }

---

## 08 — Transformación afín (50 pts)

> *El escriba del club cifró este pergamino. No es un simple desplazamiento como el de
> César: cada letra se multiplica y luego se suma, siempre con los mismos dos números.*

El **cifrado afín** manda cada letra `x` (A=0, …, Z=25) a `E(x) = (a·x + b) mod 26`. Es
una generalización de César (César es el caso `a=1`). Para descifrar hace falta el inverso
modular de `a`, que **solo existe si `gcd(a, 26) = 1`** — eso deja apenas **12** valores de
`a` válidos y 26 de `b`: 312 combinaciones. Un espacio de claves así se recorre entero antes
de terminar de leer el enunciado.

```python
from math import gcd

texto = open("mensaje.txt", encoding="utf-8").read()

def descifrar(a, b):
    a_inv = pow(a, -1, 26)              # inverso modular de a (Python 3.8+)
    fuera = []
    for ch in texto:
        if ch.isascii() and ch.isalpha():
            if ch.isupper():
                base = ord("A")
            else:
                base = ord("a")
            x = ord(ch) - base
            fuera.append(chr((a_inv * (x - b)) % 26 + base))
        else:
            fuera.append(ch)
    return "".join(fuera)

for a in range(1, 26):
    if gcd(a, 26) != 1:                 # solo 'a' coprimos con 26 son invertibles
        continue
    for b in range(26):
        claro = descifrar(a, b)
        if "BitBastion{" in claro:
            print(f"a={a} b={b}:", claro)
```

### Flag

```text
BitBastion{cifrado_afin_multiplica_y_suma}
```

> Lección: sumar una clave variable a un César no lo salva. Cualquier cifrado monoalfabético
> con un espacio de claves de tres cifras cae por fuerza bruta instantánea; y aunque fueran
> billones, el análisis de frecuencias lo rompería igual.
{: .prompt-warning }

---

## 09 — Exponente pequeño (100 pts)

> *Interceptamos un mensaje cifrado con RSA. Quien lo cifró usó un exponente público muy
> pequeño y no rellenó el mensaje. La clave privada es enorme… pero quizá no la necesites.*

RSA cifra `c = m^e mod n`. Con `e = 3` y un mensaje **corto** (sin padding), `m^3` resulta
**menor que `n`**, así que el `mod n` nunca llega a actuar y `c = m^3` como entero puro.
Entonces no hay que factorizar `n` ni conocer la clave privada: basta la **raíz cúbica
entera** de `c`. Es el mismo defecto que *Tres es multitud* (reto 05), aquí aislado.

La raíz cúbica de un entero de cientos de dígitos no cabe en coma flotante, así que se calcula
con búsqueda binaria (o `gmpy2.iroot(c, 3)`):

```python
datos = {}
for linea in open("valores.txt"):
    clave, _, valor = linea.partition("=")
    if valor.strip():
        datos[clave.strip()] = int(valor.strip())
c = datos["c"]

# menor r con r^3 >= c; como m^3 == c exacto, r == m
lo, hi = 0, 1 << ((c.bit_length() // 3) + 2)
while lo < hi:
    mid = (lo + hi) // 2
    if mid ** 3 < c:
        lo = mid + 1
    else:
        hi = mid
m = lo
print(m.to_bytes((m.bit_length() + 7) // 8, "big").decode())
```

### Flag

```text
BitBastion{rsa_con_e_igual_3_raiz_cubica}
```

> Lección: RSA «de libro» (textbook) es determinista y, con `e` pequeño y mensajes cortos, ni
> siquiera cifra. El padding **OAEP** no es opcional: aleatoriza el mensaje hasta ocupar todo
> el módulo, de modo que `m` sea enorme y el `mod n` sí intervenga.
{: .prompt-warning }

---

## 10 — La clave se repite (100 pts)

> *Este mensaje se cifró haciendo XOR con una clave corta que se repite una y otra vez. Una
> pista: sabes cómo empiezan todas nuestras banderas.*

XOR de clave repetida (un Vigenère sobre bytes): `cifrado[i] = claro[i] ⊕ clave[i mod L]`.
Como XOR es su propio inverso, **conocer un trozo del texto plano revela la clave en esa
posición**. Y conocemos el principio del claro: toda flag empieza por `BitBastion{`. Haciendo
XOR de ese *crib* con el inicio del cifrado salen los primeros `L` bytes de la clave; se prueba
cada longitud hasta que todo el descifrado sea imprimible.

```python
import re

texto = open("cifrado.txt", encoding="utf-8").read()
hexa = re.search(r"[0-9a-f]{16,}", texto).group(0)   # el archivo trae una línea de texto antes del hex
cifrado = bytes.fromhex(hexa)
crib = b"BitBastion{"

for L in range(1, len(crib) + 1):                 # longitud de clave candidata
    clave = bytearray()
    for i in range(L):
        clave.append(cifrado[i] ^ crib[i])

    claro = bytearray()
    for i in range(len(cifrado)):
        claro.append(cifrado[i] ^ clave[i % L])

    imprimible = True
    for b in claro:
        if not (32 <= b < 127 or b in (9, 10, 13)):
            imprimible = False
            break

    if claro.startswith(crib) and imprimible:
        print(f"clave de {L} bytes: {clave!r}")
        print(claro.decode())
        break
```

### Flag

```text
BitBastion{xor_de_clave_repetida_estilo_vigenere}
```

> Lección: reutilizar la clave es el pecado capital de XOR. Con texto plano conocido (o incluso
> sin él, por análisis de frecuencias en cada posición `i mod L`) la clave corta se recupera
> sola. Un *one-time pad* solo es seguro si la clave es tan larga como el mensaje y se usa una
> única vez.
{: .prompt-warning }

---

## Cierre de la categoría

Crypto es un catálogo de formas de equivocarse:

- **Ave, César** / **Le Chiffre** — cifrados clásicos con espacios de clave diminutos o
  claves adivinables.
- **Cebolla** — confundir encoding con cifrado.
- **Exclusivo** — XOR con clave repetida + texto plano conocido.
- **Tres es multitud** — RSA con `e=3` sin padding: el `mod n` nunca actúa.
- **Tres candados** — hashes sin sal contra un diccionario.
- **Primos clonados** — RSA roto no por fuerza bruta sino por mala entropía (`gcd`).
- **Transformación afín** — generaliza a César; 312 claves, fuerza bruta inmediata.
- **Exponente pequeño** — otra vez `e=3` sin padding: raíz cúbica entera.
- **La clave se repite** — XOR de clave repetida roto con un *crib* (`BitBastion{`).

El hilo conductor: la matemática de RSA es sólida; lo que falla es *cómo se implementa* —
exponente, padding, entropía. Casi todo el crypto roto del mundo real es un error de
implementación, no de las matemáticas.

Más writeups de este CTF: [la categoría BitBastion](/categories/bitbastion/).
