# Herramientas

Scripts de node para crear y comprobar el contenido de Cheesmaster con Stockfish. No hacen falta para jugar: solo para regenerar datos.

```bash
cd tools
npm install                  # descarga Stockfish 19 (npm)
npm run verificar-ruta       # comprueba los ejercicios de ruta_src.js y escribe ruta.json
npm run generar              # juega 100 partidas y guarda desafíos nuevos en nuevos.jsonl
# desafíos difíciles: rivales de 1320 a 2300, mates de hasta 5 y combinaciones de hasta 5 jugadas, solo ≥1300
FUERTES=1 MAXM=5 MIN_R=1300 node gen_puzzles.js 500 dificiles.jsonl 42
node update_data.js nuevos.jsonl   # mete Ruta + desafíos en ../index.html
node ../tests/engine.test.js       # y comprueba que todo sigue siendo correcto
```

| Archivo | Qué hace |
| --- | --- |
| `ruta_src.js` | Niveles 1 y 2 de la Ruta, escritos a mano: temas, ejercicios, prácticas y exámenes. |
| `verify_ruta.js` | Analiza cada ejercicio con Stockfish (MultiPV), completa la solución con las respuestas del rival y anota las jugadas aceptadas. Avisa si una posición es ilegal, si la solución no gana o si hay otra jugada casi igual de buena. |
| `calibrar_niveles.js` | Juega partidas entre los niveles «humanos» y contra Stockfish limitado para comprobar que la escala de Elo es coherente. |
| `gen_puzzles.js` | Genera desafíos jugando partidas entre jugadores imperfectos y buscando posiciones con una sola jugada ganadora. |
| `rating.js` | Fórmula de dificultad de los desafíos. |
| `update_data.js` | Valida los desafíos, equilibra los temas y los escribe en `index.html`. |
| `puzzles.jsonl` | Los desafíos generados, uno por línea. |
| `../.github/workflows/desafios.yml` | **Generar desafíos** en GitHub (Actions → «Generar desafíos» → *Run workflow*; con jugadores «fuertes» salen difíciles y con «normales», de nivel medio): reparte la búsqueda con Stockfish entre varias máquinas a la vez durante unas horas (los difíciles salen pocos por hora) y deja el archivo `desafios-nuevos` con lo encontrado. Para añadirlos: `gh run download <id> -n desafios-nuevos`, añadir las líneas a `puzzles.jsonl` y montar. |
| `../.github/workflows/traer-desafios.yml` | **Traer desafíos generados**: escribe en su registro los desafíos de una búsqueda (líneas que empiezan por `DESAFIO`), por si los archivos de Actions no se pueden descargar desde donde trabajas; no crea ramas. |
| `puzzles_reserva.jsonl` | Desafíos difíciles ya generados que no están en la app (para añadir más sin volver a buscar). |
| `puzzles_publicados.txt` | Las claves de todos los desafíos de la última versión publicada: `update_data.js` tampoco los quita al equilibrar. Al publicar desafíos nuevos, se rehace con los de la versión anterior. |
| `puzzles_v1.txt` | Las claves de los 708 desafíos publicados hasta la versión 2026.12.8, en su orden de entonces: `update_data.js` no los quita nunca al equilibrar, y la app pasa con ellas lo que cada persona había hecho (que antes se guardaba por número) a la clave fija de cada desafío. |
| `build_valor.js` | Elige y valora con Stockfish las posiciones de «Adivina la valoración» (`valor.json`), repartidas por igual entre cinco franjas. |
| `build_historia.js` | Busca en cada partida de maestros el error que decidió la derrota, para «Reescribe la historia». |
| `sf.js`, `chess.js` | Envoltorio de Stockfish (UCI) y acceso al motor de reglas de la propia página. |

## Repertorios de aperturas

`rep_src.js` contiene las líneas en notación SAN. `node build_rep.js` las convierte a `rep.json` y comprueba que sean legales y coherentes (una sola jugada tuya por posición, también por transposición); con `--sf` revisa además cada jugada con Stockfish (tuya: pierde menos de 0,6; del rival: menos de 1,5).
