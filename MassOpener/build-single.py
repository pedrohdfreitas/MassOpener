#!/usr/bin/env python3
"""Gera o MassOpen-single.html a partir da versão modular (index.html).

A versão modular (index.html + css/ + js/ + assets/) é a FONTE PRINCIPAL.
O arquivo único incorpora CSS, JavaScript e imagens (base64), então funciona
sozinho, sem internet e em qualquer pasta.

Uso:
    python3 build-single.py           gera o MassOpen-single.html
    python3 build-single.py --check   só verifica se ele está atualizado (código de saída 1 se não)
"""
import base64
import mimetypes
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SOURCE = ROOT / 'index.html'
OUTPUT = ROOT / 'MassOpen-single.html'


def read(path: pathlib.Path) -> str:
    return path.read_text(encoding='utf-8')


def inline_css(match: re.Match) -> str:
    return '<style>\n' + read(ROOT / match.group(1)).strip() + '\n</style>'


def inline_js(match: re.Match) -> str:
    code = read(ROOT / match.group(1)).strip().replace('</script', '<\\/script')
    return '<script>\n' + code + '\n</script>'


def inline_asset(match: re.Match) -> str:
    attr, rel = match.group(1), match.group(2)
    path = ROOT / rel
    mime = mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
    data = base64.b64encode(path.read_bytes()).decode()
    return f'{attr}="data:{mime};base64,{data}"'


def build() -> str:
    html = read(SOURCE)
    html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', inline_css, html)
    html = re.sub(r'<script src="(js/[^"]+)"></script>', inline_js, html)
    html = re.sub(r'(src|href)="(assets/[^"]+\.(?:png|svg|ico|jpg|jpeg|webp))"', inline_asset, html)

    # Nenhuma dependência externa pode sobrar na versão independente
    leftovers = re.findall(r'(?:src|href)="((?:css|js|assets)/[^"]+)"', html)
    if leftovers:
        sys.exit(f'Referências locais não incorporadas: {leftovers}')
    return html


def main() -> None:
    html = build()
    if '--check' in sys.argv:
        current = OUTPUT.read_text(encoding='utf-8') if OUTPUT.exists() else None
        if current != html:
            sys.exit('MassOpen-single.html está desatualizado. Rode: python3 build-single.py')
        print('OK: MassOpen-single.html está sincronizado com a versão modular.')
        return
    OUTPUT.write_text(html, encoding='utf-8')
    print(f'MassOpen-single.html gerado ({len(html.encode("utf-8")):,} bytes)')


if __name__ == '__main__':
    main()
