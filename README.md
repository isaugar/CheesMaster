<p align="center">
  <img src="logo.svg" alt="Cheesmaster: un queso con corona" width="140">
</p>

<h1 align="center">Cheesmaster</h1>
<p align="center"><b>Ajedrez: juega y aprende.</b> Un ajedrez en el navegador contra la máquina, con niveles por Elo, la mejor jugada calculada por Stockfish y lecciones guiadas.</p>

<p align="center"><a href="https://isaugar.github.io/cheesmaster/">Jugar ahora →</a></p>

---

## Qué tiene

- **Partidas contra la máquina** con todas las reglas: enroque, captura al paso, coronación, jaque mate, rey ahogado, triple repetición, regla de los 50 movimientos y material insuficiente.
- **Niveles por Elo**, de 600 a 3190:
  - Desde **1320** juega **Stockfish 19** con su limitador oficial de fuerza (`UCI_LimitStrength` / `UCI_Elo`).
  - Por debajo de 1320 (600, 900 y 1100) juega un motor propio más sencillo; ese Elo es aproximado.
- **Mejor jugada**: Stockfish analiza la posición a plena potencia, dibuja una flecha y te deja jugarla con un toque.
- **Barra de evaluación**: quién va ganando y por cuánto.
- **Modo Aprender**, con 13 lecciones guiadas:
  - *Mates famosos*: del Pastor, del Loco, de Legal y del pasillo.
  - *Aperturas*: Italiana, Ruy López, Gambito de Dama y Gambito de Rey.
  - *Defensas*: Siciliana, Caro-Kann y Francesa.
  - *Tácticas*: la horquilla y la clavada.
- Deshacer, jugar con blancas o negras, historial de jugadas en notación española (R, D, T, A, C) y modo claro u oscuro.
- Funciona en el móvil.

## Cómo está hecho

Todo es un único `index.html`, sin dependencias ni proceso de compilación:

| Pieza | Qué hace |
| --- | --- |
| `<script id="eng">` | Motor propio: generación de jugadas, alfa-beta con quiescencia, movimiento nulo, PVS, jugadas asesinas e historial. Se ejecuta en un Web Worker. |
| Stockfish 19 | Se carga en un Worker y se habla con él por UCI. |
| `LES` | Las lecciones, como listas de jugadas en formato UCI con su explicación. También sirven de libro de aperturas para la máquina. |

### Qué Stockfish se usa

La página intenta cargar los motores en este orden:

1. `stockfish/stockfish-19-lite-single.js` + `.wasm`: la versión rápida. GitHub Actions la descarga de npm en cada publicación; **no está en el repositorio**.
2. Si no está o el navegador bloquea WebAssembly, la versión en JavaScript puro desde jsDelivr (o unpkg). Es más lenta, pero funciona en cualquier sitio.
3. Si nada de eso carga, el motor propio (unos 1500 Elo como máximo).

## Probarlo en tu ordenador

```bash
git clone https://github.com/isaugar/cheesmaster
cd cheesmaster
python3 -m http.server 8000
# abre http://localhost:8000
```

Así usará Stockfish desde el CDN. Para tener también la versión rápida en local:

```bash
npm pack stockfish@19.0.1 && tar xzf stockfish-19.0.1.tgz
mkdir -p stockfish && cp package/bin/stockfish-19-lite-single.* stockfish/
```

## Pruebas

```bash
node tests/engine.test.js
```

Comprueba el generador de jugadas con *perft* (posición inicial y Kiwipete), que el motor encuentra un mate en una y que todas las lecciones son legales y que los mates acaban en mate. Se ejecutan también antes de cada publicación.

## Publicación

Cada `push` a `main` ejecuta `.github/workflows/pages.yml`: pasa las pruebas, añade Stockfish y publica en GitHub Pages.

## Créditos y licencias

- [Stockfish](https://stockfishchess.org/) y [Stockfish.js](https://github.com/nmrugg/stockfish.js) se distribuyen bajo **GPL v3**. La página publicada incluye su licencia en `stockfish/COPYING.txt`.
- Piezas: símbolos Unicode de ajedrez. Logotipo y código: originales de este proyecto.
- *Cheesmaster* es un proyecto personal, sin relación con el videojuego *Chessmaster* de Ubisoft.
