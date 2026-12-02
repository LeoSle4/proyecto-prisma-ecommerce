# Imágenes de productos (demo)

Una imagen por producto para la tienda demo. Reemplazan las URL de Pinterest de `docker/postgres/init/03_datos_demo_ecommerce.sql` y cubren los 3 productos sin imagen de `V3__datos_prueba_pedidos.sql`.

- **Carpeta:** `frontend/public/products/` (servidas como `/products/<archivo>.jpg`).
- **Formato:** JPEG progresivo, 768 × 1024 px (3:4, tamaño nativo del render, sin reescalar), menos de 250 KB cada una.
- **Origen:** todas generadas con IA en local, sin coste y sin cuenta. Ninguna es foto de stock ni de catálogo.

## Por qué IA local y no fotos libres

| Fuente | Resultado |
| --- | --- |
| Unsplash | Responde "Authorization required" a clientes automáticos. No se forzó. |
| Pexels, Pixabay | Responden 403 a clientes automáticos. No se forzó. |
| Wikimedia Commons | Accesible, pero las fotos son de personas, con logos de marcas (Palace, Superior) y luz mezclada. No sirven como serie de catálogo. |
| Openverse CC0 | Sondeado antes: casi sin resultados. |
| Higgsfield | Plan gratuito con 0 créditos. No se compró nada. |

## Herramienta y licencia

- **Modelo:** Z-Image-Turbo (Tongyi-MAI), pesos cuantizados `mflux-community/z-image-turbo-mflux-q4`. Licencia Apache-2.0, repositorio sin restricción de acceso.
- **Motor:** MFLUX 0.24.0 (licencia MIT), en un Apple M4, offline una vez descargado.
- **Ajustes:** 768 × 1024, 9 pasos, semilla 11 (23 en `polera-oversize-streetwear`).
- **Autoría:** imagen generada por IA. En EE. UU. un prompt por sí solo no da derechos de autor (Copyright Office, enero 2025), así que estas imágenes probablemente no tienen titular. Si se publican, conviene indicar "Imágenes generadas con IA" en el pie o en el README.
- **Prendas inventadas:** ninguna imagen muestra una marca real. El único texto es "PRISMA" en la gorra, que es la marca de la propia tienda.

## Estilo común (consistency sheet)

Se añade al final de cada prompt:

```text
Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark
```

- Prendas: maniquí invisible (ghost mannequin), vista frontal.
- Mascotas: un perro tranquilo con la prenda puesta, cuerpo entero en tres cuartos.
- Objetos (gorra, cama): tres cuartos, apoyados en el fondo.

## Tabla de imágenes

Fuente, autor y licencia son iguales en todas las filas: generada en local con Z-Image-Turbo q4 (Apache-2.0) mediante MFLUX (MIT). No hay autor humano.

| Producto | Color (variante) | Archivo | Veredicto |
| --- | --- | --- | --- |
| Blusa de satén cuello halter Perla | Marfil | `blusa-de-saten-cuello-halter-perla.jpg` | Coincide: satén marfil perlado, cuello halter con lazo. |
| Vestido midi tejido rib Negro | Negro | `vestido-midi-tejido-rib-negro.jpg` | Coincide: rib negro, midi ajustado, abertura lateral. |
| Pantalón palazzo de lino Arena | Arena | `pantalon-palazzo-de-lino-arena.jpg` | Coincide: lino arena, tiro alto, pierna muy ancha. |
| Conjunto sastre chaleco y pantalón Hielo | Azul Hielo | `conjunto-sastre-chaleco-y-pantalon-hielo.jpg` | Coincide: chaleco con botones y pantalón recto, azul hielo. |
| Cárdigan corto tejido punto Lavanda | Lavanda | `cardigan-corto-tejido-punto-lavanda.jpg` | Coincide: punto lavanda, corto, botones nacarados. |
| Polera oversize negra | Negro | `polera-oversize-negra.jpg` | Coincide: polera con capucha negra, bolsillo canguro, oversize. |
| Polo boxy fit algodón pesado Blanco | Blanco | `polo-boxy-fit-algodon-pesado-blanco.jpg` | Coincide: polo blanco, cuello rib, corte cuadrado. Encuadre algo justo. |
| Jogger cargo ripstop Grafito | Grafito | `jogger-cargo-ripstop-grafito.jpg` | Coincide: gris grafito, bolsillos cargo con tapeta, puños elásticos. La trama ripstop no se aprecia a este tamaño. |
| Casaca cortaviento reflectiva Hielo | Hielo / Negro | `casaca-cortaviento-reflectiva-hielo.jpg` | Coincide: azul hielo con paneles negros, franjas reflectivas, capucha. |
| Gorra urbana bordada Prisma Negra | Negro | `gorra-urbana-bordada-prisma-negra.jpg` | Coincide: gorra negra de seis paneles, "PRISMA" bordado y bien escrito. |
| Polera polar térmica para mascota Celeste | Celeste | `polera-polar-termica-para-mascota-celeste.jpg` | Coincide: polar celeste en perro pequeño, abertura para correa en el lomo. |
| Arnés acolchado antitirones Menta | Menta | `arnes-acolchado-antitirones-menta.jpg` | Coincide: malla acolchada menta, ribete reflectivo, dos anillas (salen oscuras, no metálicas). |
| Cama relajante tipo dona Gris Perla | Gris Perla | `cama-relajante-tipo-dona-gris-perla.jpg` | Coincide: cama redonda tipo dona, felpa larga gris perla, base oscura antideslizante. |
| Casaca impermeable con capucha Amarillo | Amarillo | `casaca-impermeable-con-capucha-amarillo.jpg` | Coincide: impermeable amarillo con capucha puesta, broches al pecho, franja reflectiva. |
| Vestido Casual Floral Primavera | Azul marino | `vestido-casual-floral-primavera.jpg` | Coincide: azul marino con florecitas blancas y rosas, manga corta, falda ligera. |
| Capa Abrigadora Mascotas Polar | Rojo | `capa-abrigadora-mascotas-polar.jpg` | Coincide: capa polar roja sobre un beagle mediano, cierre al pecho. |
| Polera Oversize Streetwear | Negro (M) y Blanco (L) | `polera-oversize-streetwear.jpg` | Coincide: dos poleras oversize, una negra y una blanca, para cubrir las dos variantes. Semilla 23; la semilla 11 se descartó porque añadía un pantalón. |

## Prompts para regenerar o completar

Prompts listos para pegar en Gemini o ChatGPT si hace falta rehacer una imagen. Pide formato vertical 3:4 y guarda el resultado con el nombre de archivo indicado.

**`blusa-de-saten-cuello-halter-perla.jpg`**

```text
Professional e-commerce catalog photograph, a pearl ivory satin halter-neck blouse, sleeveless, soft fluid drape with a subtle pearly sheen, tie at the back of the neck, shown on an invisible ghost mannequin, front view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`vestido-midi-tejido-rib-negro.jpg`**

```text
Professional e-commerce catalog photograph, a black ribbed-knit fitted midi dress with a discreet side slit, long fitted silhouette, shown on an invisible ghost mannequin, front view, full length. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`pantalon-palazzo-de-lino-arena.jpg`**

```text
Professional e-commerce catalog photograph, sand-beige linen palazzo trousers, high waist, very wide flowing legs, natural linen slub texture, shown on an invisible ghost mannequin, front view, full length. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`conjunto-sastre-chaleco-y-pantalon-hielo.jpg`**

```text
Professional e-commerce catalog photograph, a women's two-piece tailored set in pale ice blue: a fitted button-front waistcoat vest and matching straight-leg trousers, worn together on an invisible ghost mannequin, front view, full length. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`cardigan-corto-tejido-punto-lavanda.jpg`**

```text
Professional e-commerce catalog photograph, a cropped lavender knit cardigan with long sleeves and a row of pearly mother-of-pearl buttons, soft fine knit, shown on an invisible ghost mannequin, front view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`polera-oversize-negra.jpg`**

```text
Professional e-commerce catalog photograph, a plain black oversized pullover hoodie in heavyweight cotton fleece with kangaroo pocket and black drawstrings, dropped shoulders, shown on an invisible ghost mannequin, front view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`polo-boxy-fit-algodon-pesado-blanco.jpg`**

```text
Professional e-commerce catalog photograph, a plain white boxy-fit heavyweight cotton crew-neck t-shirt, short sleeves, thick ribbed collar, square wide cut, shown on an invisible ghost mannequin, front view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`jogger-cargo-ripstop-grafito.jpg`**

```text
Professional e-commerce catalog photograph, graphite dark grey ripstop cargo jogger pants with flap side cargo pockets on the thighs, elastic cuffed ankles and elastic waistband, shown on an invisible ghost mannequin, front three-quarter view, full length. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`casaca-cortaviento-reflectiva-hielo.jpg`**

```text
Professional e-commerce catalog photograph, a lightweight windbreaker jacket in pale ice blue with black contrast panels on the shoulders and black zipper, thin silver reflective stripes across chest and sleeves, hood, shown on an invisible ghost mannequin, front view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`gorra-urbana-bordada-prisma-negra.jpg`**

```text
Professional e-commerce catalog photograph, a black six-panel cotton twill baseball cap with a curved brim, the single word PRISMA embroidered small in white thread on the front panel, front three-quarter view, resting on the backdrop. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no other logo or text, no watermark. Vertical 3:4 format.
```

**`polera-polar-termica-para-mascota-celeste.jpg`**

```text
Professional e-commerce catalog photograph, a small calm white dog standing, wearing a light sky-blue soft polar fleece pet sweater with a small opening for the leash on the back, full body side three-quarter view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`arnes-acolchado-antitirones-menta.jpg`**

```text
Professional e-commerce catalog photograph, a calm beige medium dog standing, wearing a mint green padded breathable mesh no-pull dog harness with two metal D-rings and thin reflective trim, full body side three-quarter view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`cama-relajante-tipo-dona-gris-perla.jpg`**

```text
Professional e-commerce catalog photograph, an empty round donut dog bed in pearl light grey long shaggy faux fur, raised plush rim, three-quarter view from slightly above. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`casaca-impermeable-con-capucha-amarillo.jpg`**

```text
Professional e-commerce catalog photograph, a calm small brown dog standing, wearing a bright yellow waterproof hooded dog raincoat with snap buttons at the chest and silver reflective strips, hood up, full body side three-quarter view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`polera-oversize-streetwear.jpg`**

```text
Professional e-commerce catalog photograph, two oversized streetwear hoodies in heavyweight cotton fleece, one black and one white, with dropped shoulders and kangaroo pockets, folded and overlapping side by side, the black one in front, front view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`vestido-casual-floral-primavera.jpg`**

```text
Professional e-commerce catalog photograph, a casual knee-length spring dress in navy blue fabric with a small white and pink floral print, short sleeves, light flowing skirt, shown on an invisible ghost mannequin, front view, full length. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

**`capa-abrigadora-mascotas-polar.jpg`**

```text
Professional e-commerce catalog photograph, a calm medium-sized beagle standing, wearing a red polar fleece cape coat that covers its back and fastens under the chest, full body side three-quarter view. Seamless warm light-grey paper backdrop, soft evenly diffused studio light, gentle natural shadow, true-to-life color, crisp fabric texture, centered with even margins, no logo, no text, no watermark. Vertical 3:4 format.
```

