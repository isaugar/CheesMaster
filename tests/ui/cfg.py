"""Configuración común de las pruebas de navegador."""
import os, shutil

# Navegador: CM_CHROME, si no Google Chrome instalado; si no hay, el Chromium de Playwright (None)
CHROME = os.environ.get('CM_CHROME') or next(
    (p for p in ('/usr/bin/google-chrome', shutil.which('google-chrome') or '') if p and os.path.exists(p)), None)
# Datos de prueba (partidas inventadas y respuestas simuladas de Lichess)
FIX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures')
# Las pruebas abren http://127.0.0.1:8805/ (lo sirve run.py)
PORT = 8805
