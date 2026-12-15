# DESIGN.md — Quantum Com (quantumcom.tech)

> Fuente de verdad visual del sitio. Todo componente, página o propuesta de diseño debe respetar este archivo.
> Si algo no está aquí, pregunta antes de inventarlo. Contenido y alcance comercial: ver `BRIEF.md`.

## 1. Esencia de marca

- **Qué somos:** socio B2B de infraestructura — telecom + fintech, con Lifeline como solución de crecimiento para ETCs.
- **Tagline:** *Smart telecom meets financial infrastructure.*
- **Debe transmitir:** fiabilidad, infraestructura, precisión técnica, alcance internacional.
- **No debe parecer:** operador de telefonía para consumidores, startup cripto, sitio "gamer" con neón, plantilla SaaS genérica.
- **Tono:** profesional, técnico, corporativo, directo. Frases cortas. Beneficio de negocio primero, especificación técnica después.

## 2. Logo

Archivos en `public/brand/` (copiar desde el paquete de marca):

| Uso | Archivo |
|---|---|
| Logo principal (vector) | `vector-file.svg` — símbolo con degradado verde + wordmark `#F5F5F5` |
| Sobre fondo navy | `color_logo_on_background.png` |
| Sobre negro | `color_logo_on_black.png` |
| Solo símbolo | `logo_without_text_and_tagline.png` |
| Favicon | `favicon.png` (64×64) — generar también 32, 180 (apple-touch) y 512 |

**Reglas (del manual):** espacio libre generoso alrededor; no rotar, voltear, recortar, estirar, ni poner formas/textos encima; no usar fondos de bajo contraste.

**⚠️ Problema conocido:** la variante "on white" del paquete lleva el wordmark en `#F5F5F5`, que es invisible sobre blanco. Hasta que el diseñador entregue una versión oficial para fondos claros:
- En el sitio, el logo completo **solo va sobre fondos oscuros** (header y footer navy).
- En secciones claras, usar **solo el símbolo** o crear el wordmark en `--qc-navy-950` a partir del SVG **marcándolo como provisional** (confirmar con el dueño de la marca).

**Geometría del símbolo (para motivos gráficos):** cuadrado de esquinas redondeadas (radio = 25 % del lado) con un cuadrante diagonal cortado abajo a la derecha. Los motivos del sitio derivan de aquí: retículas ortogonales, esquinas redondeadas grandes, cortes a 45° y cuadrantes. Nunca usar el logo como patrón decorativo.

## 3. Color

### Paleta oficial (manual de marca)

| Token | HEX | Rol en el manual |
|---|---|---|
| `--qc-green-400` | `#39FF39` | Símbolo — tono claro (neón) |
| `--qc-green-600` | `#1FB51F` | Símbolo — tono oscuro |
| `--qc-navy-950` | `#000033` | Fondo de marca |
| `--qc-white-50` | `#F5F5F5` | Wordmark |

### Paleta extendida para web (derivada — no está en el manual)

| Token | HEX | Uso |
|---|---|---|
| `--qc-navy-900` | `#0A0A45` | Superficies elevadas sobre navy (cards, nav abierta) |
| `--qc-navy-800` | `#15155A` | Bordes / divisores sobre navy, hover de superficies |
| `--qc-ink-300` | `#B8BCD4` | Texto secundario sobre navy |
| `--qc-ink-500` | `#5A607F` | Texto secundario sobre claro |
| `--qc-green-700` | `#0E7A0E` | Verde para texto/enlaces **sobre fondo claro** |
| `--qc-surface-light` | `#F5F5F7` | Secciones claras (compliance, blog, legal, tablas largas) |

### Reglas de color (accesibilidad incluida)

Contrastes medidos (WCAG):
- `#39FF39` sobre `#000033` → **14.8:1** ✅ · `#F5F5F5` sobre `#000033` → **18.4:1** ✅ · `#B8BCD4` sobre `#0A0A45` → **9.8:1** ✅
- `#39FF39` sobre blanco → **1.35:1** ❌ · `#1FB51F` sobre blanco → **2.7:1** ❌ · `#0E7A0E` sobre blanco → **5.5:1** ✅

Por tanto:
1. **Base oscura.** El sitio es *dark-first*: navy `#000033` como fondo principal; secciones claras solo para lectura larga.
2. **El verde neón es acento, no superficie.** Máx. ~5–10 % del área visible: CTA primario, indicadores, líneas de datos/rutas, iconos activos, subrayados. Nunca fondos grandes de neón ni texto corrido en neón.
3. **Nunca neón sobre claro.** Sobre fondos claros, el verde es `--qc-green-700`.
4. **Botón primario:** fondo `#39FF39`, texto `#000033` (14.8:1). Hover: fondo `#1FB51F` con texto `#000033` (7.3:1).
5. **El degradado del símbolo** (`#39FF39 → #1FB51F`, ~135°) se reserva para el logo y como máximo **un** elemento de énfasis por página. Nada de degradados azul-morado ni "glow" difuso por todas partes.
6. Sin colores nuevos fuera de esta tabla (salvo estados de error/aviso: rojo `#E5484D`, ámbar `#F5A524`, solo en formularios y estados).

## 4. Tipografía

El manual solo fija **Montserrat Black** para el wordmark. Para web:

| Rol | Familia | Pesos | Notas |
|---|---|---|---|
| Display / H1–H3 | **Montserrat** | 700, 800 (900 solo en el H1 del hero) | Tracking ligeramente negativo en tamaños grandes (−0.01em a −0.02em) |
| Texto, UI, formularios | **Inter** | 400, 500, 600 | Mejor legibilidad en párrafos y tablas técnicas |
| Fragmentos técnicos (API, SIP, códigos) | `ui-monospace` del sistema | 400 | Solo para código o identificadores; no como estilo decorativo |

- Máximo **2 familias web** (Montserrat + Inter). Autoalojar con `@fontsource` (sin Google Fonts en runtime).
- Escala (rem, base 16 px): 0.875 · 1 · 1.125 · 1.25 · 1.5 · 2 · 2.5 · 3.5 · 4.5 (solo el hero).
- Cuerpo ≥ 16 px; texto pequeño (legales, captions) ≥ 13 px. Longitud de línea 60–75 caracteres.
- Titulares en *sentence case*. Nada de MAYÚSCULAS largas salvo eyebrows cortos (≤ 3 palabras, tracking +0.08em).

## 5. Layout y espaciado

- Contenedor máx. **1200 px**; retícula de 12 columnas; *gutters* de 24 px (16 px en móvil).
- Espaciado en múltiplos de **4 px**: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- Separación vertical entre secciones: 96–128 px escritorio, 64 px móvil.
- **Radios** (eco del símbolo): `8px` inputs y badges · `16px` cards · `24px` paneles destacados. Botones: `10px` (no píldora).
- Bordes antes que sombras: 1 px `--qc-navy-800` sobre oscuro, `#E3E4EC` sobre claro. Sombras mínimas.
- Breakpoints: 640 · 768 · 1024 · 1280.

## 6. Componentes clave

- **Header:** navy, logo completo a la izquierda, nav central (Solutions ▾, Fintech, Lifeline, Industries, Compliance, Pricing, Blog), a la derecha selector EN/ES + CTA "Contact Sales". Telecom y Fintech con el mismo peso visual.
- **Hero (home):** H1 = propuesta de valor (no el tagline literal si alarga), subtítulo de 1–2 líneas, 2 CTAs (primario + secundario). Visual: diagrama abstracto de red/ruteo construido con la geometría del símbolo (retícula, nodos, rutas en verde), no fotos de stock.
- **Tres pilares (home):** tres cards de igual tamaño — **Telecom**, **Fintech**, **Lifeline** — cada una con su CTA propio:
  - Telecom → **Request a Quote**
  - Fintech → **Discuss an Integration**
  - Lifeline → **Discuss Your Lifeline Market Launch**
- **Card de producto:** icono lineal (1.5 px, esquinas redondeadas) + nombre + una línea de *valor de negocio* + enlace "Learn more →". El detalle técnico va en la página del producto.
- **Tabla Lifeline:** tabla real (no imágenes) con columnas Producto / Qué recibe el ETC / Métricas; en móvil, se apila como cards.
- **Franja de confianza:** cumplimiento (STIR/SHAKEN, caller ID integrity) presentado como capacidades, **no** como sellos o certificaciones salvo que existan y estén verificadas.
- **Formularios de contacto/cotización:** etiquetas visibles, campo "Tipo de interés" (Telecom / Fintech / Lifeline / Partnership) para enrutar, validación accesible, mensaje de éxito claro.
- **Footer:** navy, logo, columnas de navegación, legales (Privacy, Terms), selector de idioma, contacto comercial.

## 7. Iconografía e imágenes

- Iconos: un solo set lineal (p. ej. Lucide), trazo 1.5 px, color `--qc-ink-300` sobre oscuro y verde solo en estado activo.
- Ilustración: diagramas abstractos de infraestructura (rutas, nodos, capas, flujos de transacción) con la paleta de marca.
- **Evitar:** personas con auriculares/call center sonriente, apretones de manos, globos terráqueos brillantes, candados genéricos, tarjetas de crédito flotando, monedas o estética cripto.
- Se permiten fotografías reales y sobrias de bancos gratuitos con licencia comercial (p. ej. Pexels), con tratamiento duotono navy. Como pauta, usar un momento fotográfico cada 1–2 secciones.
- No colocar texto sobre una foto sin una capa superpuesta cuyo contraste con el texto se haya verificado según WCAG AA. Mantener los créditos de las fotos en el repositorio.

## 8. Movimiento

- **Entradas al hacer scroll:** desplazamiento de 16–24 px y aparición en 400–600 ms con `cubic-bezier(0.22,1,0.36,1)`. Escalonar de 60–80 ms, con un máximo de 6 elementos por grupo. Activar cuando el elemento alcance un 15–20 % de visibilidad y reproducir una sola vez.
- **Hero:** animar el titular línea por línea, 500 ms por línea y 120 ms entre líneas. El titular debe ser legible y los CTA utilizables en menos de 1,5 s.
- **Diagrama:** dibujar las rutas en 800–1200 ms y continuar con pulsos en bucle. Los ciclos del diagrama duran 4–8 s. No mostrar más de 2–3 animaciones destacadas a la vez.
- **Fondo:** desplazar la retícula en ciclos de 40–60 s. Usar pulsos de 3–6 s, con un máximo de 3–4 simultáneos y una opacidad del fondo de 8–15 %.
- **Parallax:** aplicar solo a capas de fondo (10–20 % de la velocidad de scroll), fotografías y diagramas (hasta el 30 %), con una traslación máxima de 60 px. Vincularlo al scroll con `requestAnimationFrame` y animar únicamente `transform`. Nunca mover con parallax textos, titulares, botones, formularios ni tarjetas. Desactivarlo con `prefers-reduced-motion`, por debajo de 768 px y en dispositivos con puntero grueso si afecta al rendimiento.
- **Hover y foco:** transiciones de 150–200 ms; elevar las tarjetas 2–4 px y limitar la escala de los iconos a 1,05.
- **Tarjetas con profundidad:** usar un realce radial sutil que siga al cursor, limitado al borde, en verde con una opacidad máxima del 20 %; nunca rellenar la tarjeta con resplandor. Limitar la inclinación a 3° y aplicarla solo con puntero fino, con transiciones `ease` de 150–200 ms. La capa de vidrio usa `--qc-navy-900` al 70–85 % de opacidad, `backdrop-filter: blur()` de hasta 12 px y un borde de 1 px, sin perder el contraste WCAG AA. Mantener las tarjetas estáticas con `prefers-reduced-motion` y en dispositivos táctiles.
- **Rendimiento:** animar solo `transform` y `opacity`, incluso al revelar rutas. Pausar los bucles cuando salgan de pantalla o la pestaña esté oculta. Mantener Lighthouse ≥ 95 (véase §10) sin librerías de animación pesadas.
- **Accesibilidad:** ofrecer un control visible para pausar el movimiento ambiental. Con `prefers-reduced-motion`, mostrar el estado final estático sin ocultar contenido. No superar 3 destellos por segundo.
- **Permitido:** narrativa al hacer scroll con elementos fijos en su tramo (`position: sticky`) y una franja deslizante de capacidades que pueda pausarse y se muestre estática con movimiento reducido.
- **Prohibido:** cursores personalizados, carruseles automáticos, parallax en textos (incluidos titulares), botones, formularios o tarjetas, resplandor difuso por todas partes y animaciones que se repitan cada vez que se vuelve a pasar por una sección.

## 9. Contenido e idioma

- Bilingüe **EN (por defecto) / ES** con rutas `/` y `/es/`; `hreflang` en todas las páginas; mismas secciones en ambos idiomas.
- Cada solución se explica como **aplicación + valor de negocio**, luego capacidades técnicas.
- **Guardarraíles del brief (obligatorios):**
  - Fintech: no presentar a Quantum Com como banco, money transmitter ni entidad financiera regulada. Pagos y embedded finance se redactan como *soluciones propuestas* ("we are building / available on request"), hasta confirmar capacidades y socios.
  - Lifeline: Quantum Com **apoya los procesos oficiales del ETC**; no determina elegibilidad ni implica tener designación ETC.
  - Capacidades "contempladas" del portafolio: no publicarlas como disponibles sin validación. Marcar en el CMS/contenido con `status: proposed | available`.
  - Nada de cifras, clientes, logos de partners, certificaciones o testimonios inventados. Usar placeholders explícitos `[PENDIENTE: ...]`.

## 10. Accesibilidad y calidad

- WCAG 2.2 AA: contrastes de la sección 3, foco visible (anillo 2 px `#39FF39` sobre oscuro / `#0E7A0E` sobre claro, offset 2 px), navegación por teclado completa, `alt` en imágenes.
- Lighthouse ≥ 95 en Performance, Accessibility, Best Practices y SEO.
- SEO base: títulos y descripciones únicos por página e idioma, Open Graph con imagen de marca, `sitemap.xml`, `robots.txt`, schema `Organization`.

## 11. Anti-patrones (rechazar en revisión)

- Hero genérico con palabra destacada en degradado azul-morado.
- Tres cards de precios inventadas.
- Glow/neón difuso en todo; texto en neón; neón sobre blanco.
- Logo completo sobre fondo claro (ver sección 2).
- Más de 2 tipografías; mayúsculas largas; texto < 13 px.
- Iconos mezclados de distintos sets; ilustraciones 3D genéricas.
- Lenguaje de consumidor ("¡Ahorra en tu factura!") o claims regulatorios no verificados.
