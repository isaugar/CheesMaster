#!/usr/bin/env python3
"""Ejecuta las pruebas de navegador (Playwright) de tests/ui/suite.txt.

    python3 tests/ui/run.py                 # todas
    python3 tests/ui/run.py uiamz uiresum   # solo esas
    python3 tests/ui/run.py --shard 2/4     # la 2.ª de 4 partes (integración continua)
    python3 tests/ui/run.py --browser webkit  # con el motor de Safari (las de solo_chromium.txt se saltan)

Sirve la web en http://127.0.0.1:8805/ si no hay nada ahí. Una prueba falla si termina con error, si hay un
Traceback o si informa de errores de JavaScript. Las que fallan se repiten una vez: si a la segunda pasan,
se marcan como inestables pero no hacen fallar la ejecución. Los registros quedan en tests/ui/out/.
"""
import argparse, os, socket, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from cfg import PORT  # noqa: E402


def up(port):
    with socket.socket() as s:
        s.settimeout(0.3)
        return s.connect_ex(('127.0.0.1', port)) == 0


def once(name, timeout, out, env):
    t0 = time.time()
    try:
        r = subprocess.run([sys.executable, os.path.join(HERE, name + '.py')], cwd=out, capture_output=True,
                           text=True, timeout=timeout, env=env)
        log, rc = r.stdout + r.stderr, r.returncode
    except subprocess.TimeoutExpired as e:
        log, rc = ((e.stdout or b'').decode(errors='replace') if isinstance(e.stdout, bytes) else (e.stdout or '')) + '\nTIEMPO AGOTADO', 124
    with open(os.path.join(out, name + '.log'), 'w', encoding='utf-8') as f:
        f.write(log)
    js = [l for l in log.splitlines() if l.startswith(('errs', 'errores JS')) and not l.rstrip().endswith('[]')]
    ok = rc == 0 and 'Traceback' not in log and not js
    why = '' if ok else (js[0][:160] if js else f'código {rc}' + (' (Traceback)' if 'Traceback' in log else ''))
    return ok, round(time.time() - t0), why


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('names', nargs='*')
    ap.add_argument('--shard', default='1/1')
    ap.add_argument('--timeout', type=int, default=400)
    ap.add_argument('--retries', type=int, default=1)
    ap.add_argument('--browser', choices=['chromium', 'webkit'], default=os.environ.get('CM_BROWSER', 'chromium'))
    a = ap.parse_args()
    names = a.names or open(os.path.join(HERE, 'suite.txt')).read().split()
    env = dict(os.environ, CM_BROWSER=a.browser)
    if a.browser == 'webkit' and not a.names:
        skip = {l.split('#')[0].strip() for l in open(os.path.join(HERE, 'solo_chromium.txt'), encoding='utf-8')} - {''}
        names = [x for x in names if x not in skip]
    k, n = map(int, a.shard.split('/'))
    names = names[k - 1::n]
    out = os.path.join(HERE, 'out', a.browser)
    os.makedirs(out, exist_ok=True)
    srv = None
    if not up(PORT):
        srv = subprocess.Popen([sys.executable, os.path.join(HERE, 'serve.py'), str(PORT), ROOT])
        for _ in range(50):
            if up(PORT):
                break
            time.sleep(0.1)
    bad, flaky, t0 = [], [], time.time()
    try:
        for i, name in enumerate(names, 1):
            ok, secs, why = once(name, a.timeout, out, env)
            tries = 0
            while not ok and tries < a.retries:
                tries += 1
                ok, secs2, why2 = once(name, a.timeout, out, env)
                secs += secs2
                if ok:
                    flaky.append(name)
                else:
                    why = why2
            print(f'[{i}/{len(names)}] {"ok   " if ok else "FALLA"} {name} ({secs} s){"" if ok else " · " + why}'
                  + (' · inestable (pasó a la segunda)' if ok and name in flaky else ''), flush=True)
            if not ok:
                bad.append(name)
                with open(os.path.join(out, name + '.log'), encoding='utf-8') as f:
                    lines = f.read().strip().splitlines()
                diag = [l for l in lines[:-12] if l.startswith(('[consola]', '[petición fallida]'))][-10:]
                print('\n'.join('      | ' + l[:300] for l in diag + lines[-12:]), flush=True)
    finally:
        if srv:
            srv.terminate()
    mins = round((time.time() - t0) / 60, 1)
    print(f'\n{a.browser}: {len(names) - len(bad)} de {len(names)} pruebas bien en {mins} min'
          + (f'; inestables: {", ".join(flaky)}' if flaky else '') + (f'; FALLAN: {", ".join(bad)}' if bad else ''))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
