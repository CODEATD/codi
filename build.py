"""Empaqueta la demo en un solo archivo: dist/codi-demo.html.
Uso:  python3 build.py
"""
import re, pathlib
root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text(encoding='utf-8')

def css(m):
    return '<style>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '\n</style>'
def js(m):
    return '<script>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '\n</script>'

html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', css, html)
html = re.sub(r'<script src="(js/[^"]+)"></script>', js, html)
out = root / 'dist' / 'codi-demo.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding='utf-8')
print('listo:', out, round(out.stat().st_size / 1024), 'KB')
