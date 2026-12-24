---
title: "BitBastion CTF — Reversing"
image:
  path: /assets/img/bitbastion/reversing.png
  alt: "BitBastion CTF — Reversing"
date: 2026-12-09 08:20:00 -0300
categories: [CTF, BitBastion]
tags: [ctf, reversing, strings, elf, python, ghidra, crackme, pyc, marshal, dis, oracle, vm, keygen]
description: "Writeup técnico de la categoría Reversing del CTF BitBastion (7 retos): strings sobre un ELF, invertir un verificador en Python, un crackme con tabla XOR en Ghidra, leer un .pyc con marshal y dis, deshacer una máquina virtual reversible, fabricar un keygen y un ataque de oráculo byte a byte automatizado."
math: true
---

> Writeups de la categoría **Reversing** del **CTF de BitBastion**. Reversing es leer un programa al
> revés: entender qué comprueba para darle lo que quiere. La escalera va de `strings` (nivel
> 0) a invertir transformaciones, leer ensamblador en Ghidra, desarmar bytecode de Python,
> invertir una máquina virtual, fabricar un *keygen* y terminar con un **ataque de oráculo** que hay que automatizar sí o sí.
{: .prompt-info }

> Los archivos de estos retos están en el repositorio público
> [`b4rp/bitbastionctf`](https://github.com/b4rp/bitbastionctf), carpeta
> `ediciones/2026-2/reversing/`. Clónalo para levantarlos en tu propia máquina y resolverlos tú mismo
> (sin flags ni soluciones: esas están aquí, en el writeup).
{: .prompt-tip }

## Índice

| # | Reto | Dificultad | Puntos | Técnica |
| :-- | :--- | :--- | :-- | :--- |
| 01 | Bóveda | Easy | 50 | `strings` sobre un ELF |
| 02 | Serpiente | Easy | 50 | Invertir un verificador en Python |
| 03 | Crackme | Hard | 150 | Ghidra + tabla XOR |
| 04 | Solo el .pyc | Medium | 100 | `marshal` + `dis` sobre bytecode |
| 05 | El oráculo | Insane | 300 | Ataque byte a byte automatizado |
| 06 | La máquina | Hard | 150 | VM reversible: invertir add/xor/rol |
| 07 | Activa tu licencia | Medium | 100 | Keygen: serial a partir del usuario |

---

## 01 — Bóveda (50 pts)

> *Este programa guarda la flag en una bóveda protegida por contraseña. No tenemos la
> contraseña... pero sí el programa.* (ELF de Linux x86-64.)

El reto base de reversing. Las cadenas de texto que usa un programa suelen quedar incrustadas
en el binario tal cual. La herramienta se llama, literalmente, `strings`.

```bash
chmod +x boveda

# Ver todas las cadenas imprimibles de 8+ caracteres.
strings -n 8 boveda

# Buscar directamente la flag o la contraseña.
strings boveda | grep -i bitbastion
strings boveda | grep -i -A1 -B1 contrase
```

Si la flag no está en claro pero sí la **contraseña**, se la damos al programa:

```bash
./boveda
# Contraseña: <la que sacamos con strings>
# BitBastion{...}
```

### Automatización (probar cada cadena como contraseña)

Cuando no está claro cuál de las cadenas es la contraseña, se prueban todas:

```python
"""Saca las cadenas imprimibles del binario y prueba cada una como contraseña."""
import re
import subprocess

binario = "./boveda"
data = open(binario, "rb").read()

# Toda secuencia de 8+ bytes imprimibles ASCII.
for candidata in re.findall(rb"[\x21-\x7e]{8,}", data):
    salida = subprocess.run([binario], input=candidata + b"\n",
                            capture_output=True).stdout
    m = re.search(rb"BitBastion\{[^}]+\}", salida)
    if m:
        print("Contraseña:", candidata.decode())
        print(m.group(0).decode())
        break
```

### Flag

```text
BitBastion{str1ngs_l0_r3v3l4_t0d0}
```

---

## 02 — Serpiente (50 pts)

> *Un verificador de flags en Python. Solo dice "correcto" o "incorrecto". Lee el código,
> piensa al revés.*

El código entregado:

```python
SECRETO = [87, 27, 90, 98, 81, 30, 95, 124, 97, 34, 127, 37, 80, 130, 82,
           41, 82, 46, 101, 109, 101, 89, 91, 90, 118, 114, 101, 131, 122, 96, 134]

def transformar(texto):
    al_reves = texto[::-1]
    return [(ord(c) ^ 0x2A) + i for i, c in enumerate(al_reves)]

def verificar(flag):
    if len(flag) != len(SECRETO):
        return False
    return transformar(flag) == SECRETO
```

### Pensar al revés

No se adivina la flag: se **invierte** la transformación, paso a paso y en orden contrario.
`transformar` hace tres cosas: (1) invierte el texto, (2) XOR con `0x2A`, (3) suma el índice
`i`. Para deshacerlo, por cada valor `v` en la posición `i`:

$$ c = (v - i) \oplus \mathtt{0x2A} $$

y al final se vuelve a invertir la cadena.

```python
secreto = [87, 27, 90, 98, 81, 30, 95, 124, 97, 34, 127, 37, 80, 130, 82,
           41, 82, 46, 101, 109, 101, 89, 91, 90, 118, 114, 101, 131, 122, 96, 134]

# Deshacer "suma i" (restar i) y "XOR 0x2A" para cada posición.
al_reves = ""
for i, v in enumerate(secreto):
    al_reves += chr((v - i) ^ 0x2A)

# Deshacer la inversión inicial.
flag = al_reves[::-1]
print(flag)
```

```bash
python solve.py
# BitBastion{py7h0n_n0_3s_s3gur0}
```

### Flag

```text
BitBastion{py7h0n_n0_3s_s3gur0}
```

> Ojo con la trampa: el código tiene un `if flag == "BitBastion{n0_t4n_f4c1l}"` que imprime
> *"buen intento :)"*. Es una flag falsa plantada para quien intente leer la cadena a ojo en
> vez de invertir la lógica.
{: .prompt-warning }

---

## 03 — Crackme (150 pts)

> *El clásico crackme: introduce la flag correcta y el programa te felicita. Esta vez
> `strings` no te va a salvar.* (ELF de Linux x86-64.)

Aquí la flag no está en claro: el programa aplica una transformación a lo que escribes y lo
compara con una tabla incrustada. Toca **leer el ensamblador**.

### Reconocimiento estático

```bash
file crackme
chmod +x crackme

# Inspección rápida de símbolos y secciones.
nm crackme | grep -i verificar
objdump -d crackme | less      # desensamblado
```

Lo cómodo es **Ghidra** (gratis, con decompilador): abrir el binario, ir a la función
`verificar` y leer el pseudo-C. En este crackme la lógica es:

```c
// Pseudocódigo recuperado de Ghidra:
for (i = 0; i < len; i++)
    tabla[i] = (flag[i] ^ clave[i % 4]) + i;   // clave = {0x13, 0x37, 0xBE, 0xEF}
// y compara tabla[] con una tabla constante incrustada en el binario.
```

### Invertir la transformación

Si `tabla[i] = (flag[i] ^ clave[i%4]) + i`, despejar da:

$$ \mathtt{flag}[i] = \big((\mathtt{tabla}[i] - i)\ \&\ \mathtt{0xFF}\big) \oplus \mathtt{clave}[i \bmod 4] $$

No hace falta ni ejecutar el binario: localizo la tabla dentro del archivo usando el prefijo
conocido (`BitBastion{` ya transformado) y la invierto.

```python
"""Tras leer 'verificar' en Ghidra: tabla[i] = (flag[i] ^ clave[i%4]) + i."""
data = open("crackme", "rb").read()
clave = [0x13, 0x37, 0xBE, 0xEF]

# 1) Transformar el prefijo conocido para localizar la tabla dentro del binario.
prefijo = bytearray()
for i, b in enumerate(b"BitBastion{"):
    prefijo.append(((b ^ clave[i % 4]) + i) & 0xFF)
pos = data.index(prefijo)

# 2) Invertir byte a byte desde esa posición hasta la llave de cierre '}'.
flag = ""
for i in range(128):
    c = chr(((data[pos + i] - i) & 0xFF) ^ clave[i % 4])
    flag += c
    if c == "}":
        break
print(flag)
```

```bash
python solve.py
# BitBastion{r3v3rs1ng_p4s0_4_p4s0}
# (Para verificar, se ejecuta el ELF en Linux/WSL: echo "$FLAG" | ./crackme)
```

### Flag

```text
BitBastion{r3v3rs1ng_p4s0_4_p4s0}
```

---

## 04 — Solo el .pyc (100 pts)

> *Encontramos este archivo compilado en un servidor, sin el código fuente. Es Python, pero
> no se puede abrir con un editor de texto.*

Un `.pyc` es bytecode de Python serializado. Su estructura (en Python 3.7+) es: **16 bytes de
cabecera** (número mágico de versión, flags de bits, fecha/tamaño) y luego un **objeto código
serializado con `marshal`**.

### Leerlo con `marshal` y `dis`

```python
import dis
import marshal

datos = open("verificador.pyc", "rb").read()

# Saltar la cabecera de 16 bytes y deserializar el objeto código.
codigo = marshal.loads(datos[16:])

# Ver las instrucciones (el "desensamblado" del bytecode).
dis.dis(codigo)

# Las constantes del módulo: aquí vive el bloque de bytes cifrado.
for const in codigo.co_consts:
    print(repr(const))
```

En el `dis.dis` se ve un `BINARY_XOR` precedido por la constante `0x2A`: la flag está XOR-eada
byte a byte con `0x2A`.

### Descifrar

```python
import marshal

datos = open("verificador.pyc", "rb").read()
codigo = marshal.loads(datos[16:])

# La única constante de tipo bytes es el bloque cifrado.
cifrado = None
for c in codigo.co_consts:
    if isinstance(c, bytes):
        cifrado = c
        break

clave = 0x2A   # leída en el disassembly, justo antes del BINARY_XOR
descifrado = bytes(b ^ clave for b in cifrado)
print(descifrado.decode())
```

```bash
python solve.py
# BitBastion{3l_byt3c0d3_t4mb13n_s3_l33}
```

> Alternativa con herramientas: `pip install decompyle3` o `uncompyle6` recuperan el código
> fuente aproximado de un `.pyc` (según la versión de Python). Pero leer el bytecode con
> `dis` siempre funciona y enseña cómo ejecuta Python por dentro.
{: .prompt-tip }

### Flag

```text
BitBastion{3l_byt3c0d3_t4mb13n_s3_l33}
```

---

## 05 — El oráculo (300 pts)

> *Este script dice, para cada intento, cuántos caracteres iniciales acertaste antes del
> primer error. A mano te tomaría toda la noche. ¿Se te ocurre automatizarlo?*

El código entregado:

```python
TABLA = [19, 55, 190, 239, 66, 153, 7, 90]
OBJETIVO = [81, 94, 202, 173, 35, 234, 115, 51, ...]   # 44 valores

def transformar(texto):
    return [ord(c) ^ TABLA[i % len(TABLA)] for i, c in enumerate(texto)]

# Compara transformar(intento) con OBJETIVO y dice cuántos coinciden ANTES del primer fallo.
```

### El ataque de oráculo byte a byte

La idea clave es la misma que en un *padding oracle* o un ataque de tiempo: el programa filtra
información parcial (cuántos caracteres llevas bien). Eso **colapsa la fuerza bruta**: en vez
de probar todas las flags posibles ($N^{44}$), fijo **un carácter a la vez**. Para la posición
actual pruebo cada carácter del alfabeto pegado al prefijo confirmado; el que haga **crecer el
contador** es el correcto. Así el coste pasa de exponencial a $44 \times N$ pruebas.

Lo resuelvo tratando el oráculo como **caja negra** (vía `subprocess`), que es la técnica
transferible:

```python
"""Ataque de oráculo: fija un carácter por vez según cuántos aciertos reporta."""
import string
import subprocess
import sys

alfabeto = string.ascii_letters + string.digits + "_{}"

def aciertos(intento):
    """Devuelve el nº de caracteres iniciales correctos, o None si es la flag completa."""
    salida = subprocess.run([sys.executable, "oraculo.py", intento],
                            capture_output=True, text=True).stdout
    if "CORRECTO" in salida:
        return None
    # "coinciden N caracteres iniciales"
    return int(salida.split()[1])

flag = ""
while True:
    objetivo = len(flag) + 1       # queremos subir el contador en 1
    for c in alfabeto:
        intento = flag + c
        n = aciertos(intento)
        if n is None:              # completó la flag
            flag = intento
            print(flag)
            raise SystemExit
        if n >= objetivo:          # este carácter encaja en la posición actual
            flag = intento
            break
    else:
        raise SystemExit(f"atascado tras: {flag!r}")
```

```bash
python solve.py
# BitBastion{0r4culo_byt3_4_byt3_4ut0m4t1z4d0}
```

### Flag

```text
BitBastion{0r4culo_byt3_4_byt3_4ut0m4t1z4d0}
```

> Como `transformar` es un XOR por posición, aquí también valdría invertir directamente
> (`chr(OBJETIVO[i] ^ TABLA[i % 8])`). Pero el valor del reto es la **técnica del oráculo**:
> funciona aunque no puedas leer la transformación (una web que responde distinto, un tiempo
> de respuesta, un error de padding). Esa es la lección que vale para el mundo real.
{: .prompt-tip }

---

## 06 — La máquina (150 pts)

> *Encontramos este validador de acceso. Acepta una clave, la pasa por una pequeña «máquina» de
> operaciones y la compara con un objetivo guardado. Si descubres qué clave la satisface, esa es
> la bandera.*

El programa pasa **cada byte** de la clave por una lista fija de operaciones (`PROGRAMA`) y lo
compara con `OBJETIVO`:

```python
PROGRAMA = [('add', 7), ('xor', 60), ('rol', 3), ('add', 17)]
# OBJETIVO = [188, 115, 75, ...]
```

La clave está en que **las cuatro operaciones son biyectivas**, así que la máquina se invierte:
se recorre `PROGRAMA` al revés deshaciendo cada paso (`add`→restar, `xor`→el mismo `xor`,
`rol`→`ror`) y se aplica a cada byte de `OBJETIVO`. Como el módulo solo pide la clave dentro de
`if __name__ == "__main__"`, se puede importar sin que pregunte nada:

```python
from maquina import PROGRAMA, OBJETIVO       # importar NO lanza el input()

def inverso(b):
    for op, k in reversed(PROGRAMA):          # deshacer en orden inverso
        if op == "add":
            b = (b - k) & 0xFF                # add⁻¹ = restar
        elif op == "xor":
            b ^= k                            # xor⁻¹ = el mismo xor
        elif op == "rol":
            b = ((b >> k) | (b << (8 - k))) & 0xFF   # rol⁻¹ = ror (rotar a la derecha)
    return b

print(bytes(inverso(o) for o in OBJETIVO).decode())
```

### Flag

```text
BitBastion{maquina_virtual_reversible_byte_a_byte}
```

> Lección: una comprobación hecha de operaciones reversibles (sumas, XOR, rotaciones) no
> protege nada: se deshace paso a paso. Una validación segura compara contra un **hash** (SHA-256 + sal),
> que no se puede invertir.
{: .prompt-warning }

---

## 07 — Activa tu licencia (100 pts)

> *Este programa activa la licencia del club: pide un usuario y su número de serie. Si el serial
> es el correcto para ese usuario, te muestra la bandera. ¿Sabrás generar el serial válido?*

Un *keygenme* clásico. El binario trae **todo el algoritmo en claro**: `serial(usuario)` deriva
el número de serie con un hash rodante, y `activar()` usa ese mismo serial como clave para
descifrar (XOR) la flag embebida en `FLAG_CIFRADA`. No hay que invertir nada: basta **reutilizar
las propias funciones** del programa con el usuario que ya viene fijado (`USUARIO = "club2026"`).

```python
from licencia import USUARIO, serial, activar

sr = serial(USUARIO)                 # el keygen: el serial se deduce del usuario
print("serial válido:", sr)
print("bandera:", activar(USUARIO, sr))
```

El `serial()` es `s = (s*31 + ord(c)*(i+1)) & 0xFFFFFFFF` por carácter, formateado como
`XXXX-XXXX` en hexadecimal; con él, `activar()` hace `flag = FLAG_CIFRADA ⊕ serial` y devuelve
la bandera.

### Flag

```text
BitBastion{keygen_del_serial_a_partir_del_usuario}
```

> Lección: si la lógica de validación vive en el lado del cliente, se puede reproducir para
> fabricar seriales válidos (un *keygen*). Y guardar en el binario la clave que descifra el
> premio nunca protege: la licencia debe verificarla un servidor, no el propio programa.
{: .prompt-warning }

---

## Cierre de la categoría

Reversing escala limpio:

- **Bóveda** — `strings`: lo primero, siempre.
- **Serpiente** — invertir una transformación leída en el fuente.
- **Crackme** — el mismo principio, pero el fuente es ensamblador (Ghidra).
- **Solo el .pyc** — bytecode de Python con `marshal` + `dis`.
- **El oráculo** — cuando el programa filtra información parcial, automatizas un ataque byte a
  byte y el espacio de búsqueda colapsa.
- **La máquina** — una VM de operaciones reversibles se deshace paso a paso.
- **Activa tu licencia** — *keygen*: si la validación está en el cliente, la reproduces.

El patrón mental de toda la categoría: **no adivines la entrada, entiende la comprobación y
deshazla**.

Más writeups de este CTF: [la categoría BitBastion](/categories/bitbastion/).
