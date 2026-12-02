#!/usr/bin/env python3
"""
docx-to-md.py — Converte os manuais .docx da Lector em Markdown limpo para o RAG.

Uso:
  python3 scripts/rag/docx-to-md.py "<pasta Manuais descompactada>"

Só usa a biblioteca padrão. Preserva títulos (Heading/Título → #), listas e
tabelas; remove o bloco de copyright, números de página soltos e ligaduras
(ﬁ, ﬂ) que vieram da conversão PDF→Word. Grava em knowledge/manuais/ com
front-matter (título, arquivo de origem, perfil, data de atualização).

Só entram os manuais para CLIENTES — a Lívia é pública, então manuais de QA,
glossário interno e documentos "interno" ficam de fora (ver EXCLUIR).
"""
import glob, os, re, sys, unicodedata, zipfile
from xml.etree import ElementTree as ET

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'knowledge', 'manuais')
INCLUIR = 'Manuais para clientes'
EXCLUIR = re.compile(r'interno|boletim de libera', re.I)  # processo interno, não é uso da plataforma
BOILERPLATE = re.compile(r'^(Copyright©|Todos os direitos reservados|Apesar de todas as precauções)', re.I)


def norm(t):
    return unicodedata.normalize('NFKC', t).replace(' ', ' ')


def styles_map(z):
    try:
        root = ET.fromstring(z.read('word/styles.xml'))
    except KeyError:
        return {}
    out = {}
    for s in root.iter(W + 'style'):
        n = s.find(W + 'name')
        out[s.get(W + 'styleId')] = (n.get(W + 'val') if n is not None else s.get(W + 'styleId')).lower()
    return out


def ptext(p):
    parts = []
    for el in p.iter():
        if el.tag == W + 't':
            parts.append(el.text or '')
        elif el.tag == W + 'tab':
            parts.append(' ')
        elif el.tag in (W + 'br', W + 'cr'):
            parts.append('\n')
    return norm(''.join(parts)).strip()


def para_kind(p, sm):
    """Retorna (nível de título, é_item_de_lista)."""
    ppr = p.find(W + 'pPr')
    if ppr is None:
        return 0, False
    ps = ppr.find(W + 'pStyle')
    name = sm.get(ps.get(W + 'val'), '') if ps is not None else ''
    m = re.search(r'(heading|t[ií]tulo)\s*(\d)', name)
    if m:
        return int(m.group(2)), False
    if name in ('title', 'título', 'titulo'):
        return 1, False
    ol = ppr.find(W + 'outlineLvl')
    if ol is not None and int(ol.get(W + 'val')) < 6:
        return int(ol.get(W + 'val')) + 1, False
    return 0, ppr.find(W + 'numPr') is not None or 'list' in name


def convert(path):
    z = zipfile.ZipFile(path)
    sm = styles_map(z)
    body = ET.fromstring(z.read('word/document.xml')).find(W + 'body')
    lines = []
    for el in body:
        if el.tag == W + 'p':
            t = ptext(el)
            if not t or BOILERPLATE.match(t) or re.fullmatch(r'\d{1,3}', t):
                continue
            lvl, li = para_kind(el, sm)
            if lvl:
                lines.append('\n' + '#' * min(lvl, 4) + ' ' + t)
            else:
                lines.append(('- ' + t) if li else t)
        elif el.tag == W + 'tbl':
            for tr in el.iter(W + 'tr'):
                cells = [' '.join(ptext(p) for p in tc.iter(W + 'p')).strip() for tc in tr.iter(W + 'tc')]
                if any(cells):
                    lines.append('| ' + ' | '.join(c.replace('\n', ' ') for c in cells) + ' |')
    modified = ''
    try:
        core = z.read('docProps/core.xml').decode()
        m = re.search(r'<dcterms:modified[^>]*>([^<]+)<', core)
        modified = m.group(1)[:10] if m else ''
    except KeyError:
        pass
    return '\n'.join(lines).strip(), modified


def title_from(filename, md):
    base = norm(os.path.splitext(filename)[0])
    base = re.sub(r'^MANUAL DE UTILIZAÇÃO\s*-\s*', '', base, flags=re.I)
    base = re.sub(r'^Manual\s*-?\s*', '', base, flags=re.I)
    base = re.sub(r'[_\s]+$|\s*-\s*salvo_?$', '', base).strip(' -_')
    return 'Manual ' + base[:1].upper() + base[1:]


def slugify(t):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')


def main():
    src = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(src, '**', '*.docx'), recursive=True)):
        rel = os.path.relpath(f, src)
        if INCLUIR not in rel or EXCLUIR.search(rel):
            continue
        md, modified = convert(f)
        title = title_from(os.path.basename(f), md)
        perfil = 'Aluno' if re.search(r'perfil aluno|primeiro acesso', md[:400] + rel, re.I) else 'Administrador'
        front = f'---\ntitle: {title}\nsource: {norm(rel)}\nperfil: {perfil}\nupdated: {modified}\n---\n\n'
        out = os.path.join(OUT, slugify(title) + '.md')
        with open(out, 'w', encoding='utf-8') as fh:
            fh.write(front + md + '\n')
        print(f'{len(md):>7}  {os.path.basename(out)}')


if __name__ == '__main__':
    main()
