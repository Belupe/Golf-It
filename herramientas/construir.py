"""Junta todos los archivos del juego en uno solo.

  python herramientas/construir.py          -> salida/hoyo2000.html (para jugar en el ordenador)
  python herramientas/construir.py --web    -> además crea la versión comprimida en web/public/
                                              (necesita Node.js; comprime el código con terser)

El orden de los archivos está en herramientas/orden.txt.
Esto NO publica nada: solo crea archivos en este ordenador.
"""
import os, sys, subprocess, shutil, tempfile

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
leer = lambda r: open(os.path.join(RAIZ, r), encoding='utf8', newline='').read()
orden = [l.strip() for l in open(os.path.join(RAIZ, 'herramientas', 'orden.txt'), encoding='utf8') if l.strip()]

os.makedirs(os.path.join(RAIZ, 'salida'), exist_ok=True)
juego = ''.join(leer(r) for r in orden)
open(os.path.join(RAIZ, 'salida', 'hoyo2000.html'), 'w', encoding='utf8', newline='').write(juego)
print('Hecho: salida/hoyo2000.html')

if '--web' in sys.argv:
    js = [r for r in orden if r.startswith('juego/js/')]
    codigo = ''.join(leer(r) for r in js)
    tmp = tempfile.mkdtemp()
    open(os.path.join(tmp, 'codigo.js'), 'w', encoding='utf8', newline='').write(codigo)
    npx = 'npx.cmd' if os.name == 'nt' else 'npx'
    subprocess.run([npx, '--yes', 'terser@5.31.0', 'codigo.js', '-c', '-m', '-o', 'codigo.min.js'], check=True, cwd=tmp)
    mini = open(os.path.join(tmp, 'codigo.min.js'), encoding='utf8').read()
    # misma página, pero three.js va en un archivo aparte y el código comprimido
    i = orden.index('juego/librerias/three.js')
    antes = ''.join(leer(r) for r in orden[:i - 1])
    entre = ''.join(leer(r) for r in orden[i + 2:orden.index(js[0]) - 1])
    fin = ''.join(leer(r) for r in orden[orden.index(js[-1]) + 2:])
    web = antes + '<script src="three-r160.min.js"></script>' + entre + '<script>' + mini + '</script>' + fin
    pub = os.path.join(RAIZ, 'web', 'public')
    open(os.path.join(pub, 'index.html'), 'w', encoding='utf8', newline='').write(web)
    shutil.copyfile(os.path.join(RAIZ, 'juego', 'librerias', 'three.js'), os.path.join(pub, 'three-r160.min.js'))
    print('Hecho: web/public/ (versión comprimida, %d KB de código)' % (len(mini) // 1024))
