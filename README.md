# EverLights – Geo landing (un solo URL para todos los mercados)

Copia de https://myeverlights.com/request-a-quote-southern-california/ separada en HTML, CSS y JavaScript,
con un script que cambia teléfono, eyebrow, H1, subtítulo e imagen de fondo del hero según la ubicación del visitante.

## Estructura

```
everlights-geo-landing/
├── index.html          → solo el HTML de la página
├── css/                → hojas de estilo, numeradas en el orden en que se cargan
│   ├── 01-....css
│   ├── ...
│   └── NN-geo-market.css   (siempre la última)
├── fonts/              → fuentes del sitio (Gotham, íconos), para que se vean igual en cualquier servidor
├── js/                 → scripts que estaban dentro del HTML, numerados en orden
│   ├── 01-....js
│   ├── ...
│   └── NN-geo-market.js    (siempre el último: lógica de geolocalización)
└── README.md
```

- **El número al inicio de cada archivo es el orden de carga.** index.html los llama en ese orden; no los renombres ni cambies
  el orden, porque en CSS el orden decide qué regla gana.
- Las hojas muy grandes están partidas en `.part1`, `.part2`… en cortes seguros (entre reglas completas). Se cargan una tras otra.
- Las librerías externas (jQuery, WooCommerce, Salient, HubSpot, GTM, Google Fonts) siguen cargándose desde su URL original;
  no se copiaron para no romper rutas internas ni el formulario.
- Las imágenes y enlaces apuntan a https://myeverlights.com; las fuentes están en fonts/.

## Cambios respecto a la página original

- Se quitó el menú superior (Lighting, Become a Dealer, Holidays, Locations, Resources, DIY Shop, Request a Quote),
  el menú móvil, el buscador y la barra secundaria. Se conserva el logo de EverLights.

## Mercados

Edita el bloque `CONFIGURACIÓN` al inicio de `js/NN-geo-market.js`:

| Clave     | Teléfono        | Ciudades de referencia                         |
|-----------|-----------------|------------------------------------------------|
| utah      | (801) 457-6469  | Salt Lake City, Provo, Ogden                   |
| denver    | (720) 615-4310  | Denver, Colorado Springs, Fort Collins         |
| phoenix   | (602) 730-9710  | Phoenix, Mesa                                  |
| socal     | (213) 286-0536  | Los Ángeles, San Diego, Riverside, Santa Bárbara (por defecto) |
| bayarea   | (628) 215-1108  | San Francisco, Oakland, San José, Sacramento   |
| reno      | (775) 208-0729  | Reno, Carson City                              |
| vegas     | (725) 257-6673  | Las Vegas, St. George                          |

Si el visitante está a más de `MAX_DISTANCE_KM` (100 km) de todas las ciudades, o no se le puede ubicar, se muestra **socal**.

## Probar

Agrega `?market=reno` (o utah, denver, phoenix, socal, bayarea, vegas) a la URL.
Abierto directo desde el disco (file://), Chrome bloquea las fuentes por seguridad y el texto sale en Times.
Para verla completa, súbela a un servidor o prueba en local con: `npx serve everlights-geo-landing`.
