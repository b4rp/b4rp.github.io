---
title: "BitBastion CTF — OSINT"
image:
  path: /assets/img/bitbastion/osint.png
  alt: "BitBastion CTF — OSINT"
date: 2026-12-09 08:25:00 -0300
categories: [CTF, BitBastion]
tags: [ctf, osint, pivoting, geolocalizacion, reverse-image-search, exif, husos-horarios, timezones]
description: "Writeup técnico de la categoría OSINT del CTF BitBastion: pivotar entre perfiles de un volcado offline, geolocalizar una foto por búsqueda inversa y detalles arquitectónicos, delatar al autor real por EXIF y resolver coartadas con husos horarios."
math: true
---

> Writeups de la categoría **OSINT** del **CTF de BitBastion**. OSINT (inteligencia de fuentes
> abiertas) es correlacionar datos públicos hasta que apuntan a algo concreto. Todas las
> personas y redes sociales de estos retos son **inventadas** para el CTF; lo que se entrena
> es el *método*: pivotar entre identidades, geolocalizar por detalles, leer metadatos y
> razonar con husos horarios.
{: .prompt-info }

> Los archivos de estos retos están en el repositorio público
> [`b4rp/bitbastionctf`](https://github.com/b4rp/bitbastionctf), carpeta
> `ediciones/2026-2/osint/`. Clónalo para levantarlos en tu propia máquina y resolverlos tú mismo
> (sin flags ni soluciones: esas están aquí, en el writeup).
{: .prompt-tip }

## Índice

| # | Reto | Dificultad | Puntos | Técnica |
| :-- | :--- | :--- | :-- | :--- |
| 01 | El rastro de @n0ctav3la | Medium | 100 | Pivoting entre perfiles |
| 02 | ¿Dónde estoy? | Hard | 150 | Geolocalización de imagen |
| 03 | Créditos de la foto | Easy | 50 | EXIF (autor real) |
| 04 | Coartadas con husos horarios | Hard | 150 | Conversión de zonas horarias |

---

## 01 — El rastro de @n0ctav3la (100 pts)

> *Una cuenta de la red Pío presumió haber filtrado el examen. Tenemos una captura y un
> volcado offline de los sitios donde se mueve la gente del curso.*

Formato pedido: `BitBastion{usuario-en-CodeNido_nombre-de-su-mascota_año-en-que-llegó}`.
Archivos: `publicacion.png` (la captura) y `fuentes.zip` (un volcado de tres sitios ficticios:
ForoBits, CodeNido y PegaTexto).

### El método: pivoting

OSINT real es **saltar de una identidad a otra** siguiendo los datos que cada perfil deja al
descubierto. La cadena aquí:

1. La captura muestra el nick **`n0ctav3la`**. Lo busco en el volcado.
2. Su perfil en **ForoBits** enlaza a su cuenta de **CodeNido** (el usuario es distinto:
   `ovela`).
3. El perfil de CodeNido dice *"Dedicado a Mostaza"* → la mascota.
4. En los hilos del foro, un post suyo cuenta cuándo *"llegó a casa"* la mascota → el año
   (2021).

### A mano

```bash
unzip fuentes.zip
cd fuentes

# Abrir index.html en el navegador y navegar los perfiles, o rastrear por grep:
grep -ri "codenido" forobits/usuarios/n0ctav3la.html   # salto a CodeNido
grep -ri "dedicado a" codenido/ovela/index.html         # mascota
grep -rniE "llegó a casa.*20[0-9]{2}" forobits/          # año
```

### Automatizado (siguiendo la misma cadena)

```python
"""Sigue el rastro: ForoBits → CodeNido → mascota → año."""
import re
import zipfile

z = zipfile.ZipFile("fuentes.zip")
def leer(nombre):
    return z.read("fuentes/" + nombre).decode("utf-8")

# 1) Perfil del nick de la captura -> usuario de CodeNido.
perfil = leer("forobits/usuarios/n0ctav3la.html")
usuario = re.search(r"codenido/(\w+)/index\.html", perfil).group(1)   # ovela

# 2) Perfil de CodeNido -> mascota.
mascota = re.search(r"Dedicado a (\w+)", leer(f"codenido/{usuario}/index.html")).group(1)

# 3) Año en que "llegó a casa" la mascota, en los hilos donde postea n0ctav3la.
anio = None
for n in z.namelist():
    if re.fullmatch(r"fuentes/forobits/hilo-\d+\.html", n):
        html = z.read(n).decode("utf-8")
        for post in re.findall(r'href="usuarios/n0ctav3la\.html">.*?<p>(.*?)</p>', html, re.S):
            m = re.search(r"llegó a casa.*?(\d{4})", post)
            if m:
                anio = m.group(1)

print("BitBastion{" + f"{usuario}_{mascota}_{anio}".lower() + "}")
```

### Flag

```text
BitBastion{ovela_mostaza_2021}
```

> Trampas del reto (¡realistas!): hay perfiles **parecidos** (`noctavela_`, `pixelmauro`) para
> despistar, y un anónimo pegó una "flag gratis" en PegaTexto. Lección OSINT: **no te quedes
> con el primer resultado parecido**; verifica que es la misma persona.
{: .prompt-warning }

---

## 02 — ¿Dónde estoy? (150 pts)

> *Un integrante mandó esta foto con un "adivinen dónde estoy". La foto no tiene metadatos
> (ya lo revisamos): fíjate en lo que se ve.*

Formato: el nombre del lugar, en minúsculas, sin tildes, con guiones bajos. Como no hay EXIF,
es **geolocalización pura por imagen** (GEOINT).

### El método

1. **Búsqueda inversa de imagen.** Subir la foto a Google Lens, Bing Visual Search y, sobre
   todo, **Yandex** (el mejor para edificios y paisajes). Yandex suele devolver fotos del
   mismo monumento.
2. **Leer la arquitectura.** La iglesia tiene cúpula central y dos torres, estilo
   románico-bizantino: *parece* el **Sacré-Cœur de París**. Esa es la pista falsa — la propia
   pista del reto avisa: *"No estoy en Europa, aunque lo parezca."*
3. **Detalles del entorno.** La vegetación, el tipo de palmeras, los autos, la señalética y
   el cielo no encajan con París. La segunda pista cierra el cerco: *"Santiago centro, frente
   a un parque que lleva el nombre de un apellido"* → el **Parque Almagro**, en Santiago de
   Chile.
4. El edificio es la **Iglesia (Basílica) de los Sacramentinos**, una réplica libre del
   Sacré-Cœur. Confirmado cruzando el nombre del parque con el mapa.

```text
Foto -> búsqueda inversa (Yandex/Lens) -> "parece Sacré-Cœur"
     -> pista: no es Europa + Parque Almagro, Santiago
     -> Iglesia de los Sacramentinos (réplica del Sacré-Cœur)
```

### Flag

```text
BitBastion{iglesia_de_los_sacramentinos}
```

Se aceptan varias formas del nombre: `basilica_de_los_sacramentinos`,
`basilica_del_santisimo_sacramento`, `los_sacramentinos`, `sacramentinos`, etc.

> La trampa cognitiva está bien puesta: todo grita "París", pero un edificio famoso puede
> tener **réplicas** en otros continentes. En geolocalización, el parecido no es prueba;
> busca el detalle que *no encaja* y síguelo.
{: .prompt-tip }

---

## 03 — Créditos de la foto (50 pts)

> *@camila.codea publicó esta foto, pero algo no cuadra con su estilo. Averigua quién la tomó
> de verdad.*

Archivos: `publicacion.jpg` y `fuentes.zip` (perfiles de la red). La clave: una foto arrastra
metadatos **EXIF**, y entre ellos el campo **Artist** (autor), que delata quién disparó la
cámara aunque otra persona la publique.

### Paso 1 — leer el EXIF

```bash
exiftool publicacion.jpg
# ... Artist : <handle_del_autor_real> ...

# O solo el campo que interesa:
exiftool -Artist publicacion.jpg
```

En Windows, sin exiftool: *clic derecho → Propiedades → Detalles → Autores*.

### Paso 2 — cruzar con los perfiles

Ese `Artist` es el handle de otro perfil del volcado. Abriendo su página (`<autor>.html`)
aparece la flag:

```python
import re
import zipfile

import piexif

# 1) Leer el autor real del EXIF (campo Artist del IFD principal).
exif = piexif.load("publicacion.jpg")
autor = exif["0th"][piexif.ImageIFD.Artist].decode()

# 2) Abrir el perfil de ese autor dentro del volcado y extraer la flag.
with zipfile.ZipFile("fuentes.zip") as z:
    html = z.read(f"{autor}.html").decode()
print(re.search(r"<code>(.*?)</code>", html).group(1))
```

### Flag

```text
BitBastion{3x1f_s13mpr3_d3j4_huell4}
```

> Enlaza con el reto *Metadatos* de Stego: el EXIF filtra autor, cámara, a veces GPS. Fotógrafos
> y periodistas han sido desanonimizados así. `exiftool -all=` antes de publicar.
{: .prompt-warning }

---

## 04 — Coartadas con husos horarios (150 pts)

> *El examen se filtró en un post. Tres sospechosos mandaron su "última conexión", cada uno en
> un huso horario distinto. Solo una seguía conectada en el instante del post.*

Formato: `BitBastion{usuario_s1gu3_c0n3ct4d0}`. El reto se resuelve con aritmética de
zonas horarias: llevar todo a **UTC** y comparar.

### Los datos

El post se publicó el **10/11 a las 20:32 en UTC+1**. Normalizando a UTC:

$$ 20{:}32\ \text{UTC}{+}1 \;\rightarrow\; 19{:}32\ \text{UTC (10/11)} $$

Las tres coartadas ("última desconexión"):

| Usuario | Huso | Hora local | → En UTC | ¿Después de las 19:32 UTC? |
| :--- | :-- | :--- | :--- | :-- |
| `la_kathe` | UTC−5 | 10/11 13:00 | 10/11 **18:00** | No (desconectada antes) |
| `byte_roberto` | UTC+1 | 10/11 20:00 | 10/11 **19:00** | No (por 32 minutos) |
| `pixelmauro` | UTC+9 | **11/11** 05:00 | 10/11 **20:00** | **Sí → seguía conectado** |

El truco está en `pixelmauro`: dijo que se desconectó *al día siguiente* (11/11) a las 05:00
hora de Tokio. Restando 9 horas, eso es el 10/11 a las 20:00 UTC — **después** del post. Las
otras dos se habían desconectado antes.

### Comprobación con código

Nada de restar a ojo: con `datetime` y zonas horarias el cálculo es a prueba de errores.

```python
import datetime as dt

def a_utc(fecha, hora, offset_horas):
    tz = dt.timezone(dt.timedelta(hours=offset_horas))
    return dt.datetime.combine(fecha, hora, tzinfo=tz).astimezone(dt.timezone.utc)

# El post: 10/11 20:32 en UTC+1.
post = a_utc(dt.date(2026, 11, 10), dt.time(20, 32), +1)

sospechosos = [
    ("la_kathe",     dt.date(2026, 11, 10), dt.time(13, 0), -5),
    ("byte_roberto", dt.date(2026, 11, 10), dt.time(20, 0), +1),
    ("pixelmauro",   dt.date(2026, 11, 11), dt.time(5, 0),  +9),   # ¡día siguiente!
]

for usuario, fecha, hora, offset in sospechosos:
    desconexion = a_utc(fecha, hora, offset)
    seguia = desconexion > post
    if seguia:
        estado = "SEGUÍA CONECTADO"
    else:
        estado = "ya se había ido"
    print(f"{usuario:14} desconexión {desconexion:%d/%m %H:%M} UTC  {estado}")
    if seguia:
        print("BitBastion{" + usuario + "_s1gu3_c0n3ct4d0}")
```

Salida del script:

```text
la_kathe       desconexión 10/11 18:00 UTC  ya se había ido
byte_roberto   desconexión 10/11 19:00 UTC  ya se había ido
pixelmauro     desconexión 10/11 20:00 UTC  SEGUÍA CONECTADO
BitBastion{pixelmauro_s1gu3_c0n3ct4d0}
```

### Flag

```text
BitBastion{pixelmauro_s1gu3_c0n3ct4d0}
```

> La pista decisiva es *"cuidado con quien dice que se desconectó al día siguiente: eso cambia
> la fecha, no solo la hora"*. Es un error clásico al correlacionar logs entre husos: olvidar
> que cruzar medianoche cambia el día.
{: .prompt-tip }

---

## Cierre de la categoría

OSINT entrena el músculo de **correlacionar fuentes públicas**:

- **El rastro de @n0ctav3la** — pivoting: saltar de red en red siguiendo los datos que cada
  perfil expone, sin caer en los homónimos de despiste.
- **¿Dónde estoy?** — geolocalización: búsqueda inversa + leer la arquitectura y el entorno,
  resistiendo la pista falsa del parecido.
- **Créditos de la foto** — el EXIF delata al autor real.
- **Coartadas con husos horarios** — normalizar a UTC antes de comparar, y vigilar el cambio
  de fecha al cruzar medianoche.

El hilo común: **un solo dato rara vez basta; la verdad aparece al cruzar varios**.

Más writeups de este CTF: [la categoría BitBastion](/categories/bitbastion/).
