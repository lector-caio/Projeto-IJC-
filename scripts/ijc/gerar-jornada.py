#!/usr/bin/env python3
"""
Converte os .docx da "Jornada TI - Semana 0 a 25" (IJC) nos dados da vitrine IJC.

Uso (rodar com -I, os .docx vêm de fora do projeto):
    python3 -I scripts/ijc/gerar-jornada.py <pasta-extraida-do-rar>

Lê   <pasta>/Semana N/*.docx   (ignora "Morto/", "~$…" e os "0. Jornada TI")
Gera public/ijc/dados/semana-NN.json      formulários e quiz da semana (carregados sob demanda)
     public/ijc/documentos/semana-NN/*.docx  cópia dos originais (botão "Baixar original")
     src/data/ijc/indice.json              resumo leve (títulos, contagens) para vitrine e jornada
     scripts/ijc/relatorio-conversao.md    o que o conversor não reconheceu

Formato dos formulários: "Seção: X" + tabela Campo | Resposta | Obrigatório | Observação.
Formato das questões:    tabela QUESTÃO | AULA | ENUNCIADO | ALTERNATIVAS | CORRETA | EXPLICAÇÃO.
"""
import json
import os
import re
import shutil
import sys
import unicodedata
import zipfile
from xml.etree import ElementTree as ET

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

QUOTE = r'[“”"]'
Q = QUOTE + r'([^“”"]+?)' + QUOTE

relatorio: list[str] = []


# ── utilidades ─────────────────────────────────────────────────────────
def nfc(s: str) -> str:
    return unicodedata.normalize('NFC', s)


def sem_acento(s: str) -> str:
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')


def slug(s: str) -> str:
    s = sem_acento(s).lower()
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return re.sub(r'-+', '-', s)


def norm(s: str) -> str:
    """Normaliza rótulos e valores para comparar referências."""
    s = sem_acento(nfc(s)).lower()
    s = re.sub(r'[“”"\'’()\[\]:;.,?!·–—-]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def limpa(s: str) -> str:
    s = s.replace(' ', ' ').replace('\t', ' ')
    return re.sub(r'[ ]{2,}', ' ', s).strip()


# ── leitura do docx ────────────────────────────────────────────────────
def texto_par(p) -> str:
    out = []
    for n in p.iter():
        if n.tag == W + 't' and n.text:
            out.append(n.text)
        elif n.tag == W + 'tab':
            out.append(' ')
        elif n.tag in (W + 'br', W + 'cr'):
            out.append('\n')
        elif n.tag == W + 'sym':
            out.append('☐')
        elif n.tag.endswith('}checkbox'):
            out.append('☐ ')
    return limpa(''.join(out).replace('\n', ' '))


def paragrafos(el) -> list[str]:
    """Parágrafos de uma célula (ou de qualquer bloco), na ordem, sem vazios."""
    res = []
    for p in el.iter(W + 'p'):
        t = texto_par(p)
        if t:
            res.append(t)
    return res


def blocos(body):
    """Sequência de ('p', texto) e ('tbl', linhas[células[parágrafos]])."""
    for ch in body:
        if ch.tag == W + 'p':
            t = texto_par(ch)
            if t:
                yield ('p', t)
        elif ch.tag == W + 'tbl':
            linhas = []
            for tr in ch.findall(W + 'tr'):
                linhas.append([paragrafos(tc) for tc in tr.findall(W + 'tc')])
            yield ('tbl', linhas)
        elif ch.tag in (W + 'sdt', W + 'sdtContent'):
            yield from blocos(ch)


def abrir(caminho):
    with zipfile.ZipFile(caminho) as z:
        x = ET.fromstring(z.read('word/document.xml'))
    return list(blocos(x.find(W + 'body')))


# ── formulário ─────────────────────────────────────────────────────────
CURTO = re.compile(
    r'^(nome|data|telefone|e-?mail|idade|documento|cpf|rg|cep|n[uú]mero|quem preencheu|multiplicador|avaliador|supervisor'
    r'|cuidador que responde|hor[aá]rio|dura[cç][aã]o|c[oó]digo|cidade|bairro|endere[cç]o|munic[ií]pio|vers[aã]o|caae'
    r'|contato|escola|s[eé]rie|turno|peso|altura|profiss[aã]o|ocupa[cç][aã]o|renda|registro escolhido)',
    re.I,
)


def tipo_resposta(resp: list[str], obs: list[str]):
    """Decide o tipo do campo a partir da célula Resposta (+ dicas da Observação)."""
    obs_txt = ' '.join(obs).lower()
    if not resp:
        return 'aviso', None, None
    radios = [re.match(r'^\(\s*\)\s*(.+)$', r) for r in resp]
    if all(radios):
        opcoes = [limpa(m.group(1)) for m in radios]
        multipla = 'mais de uma op' in obs_txt
        return ('multipla' if multipla else 'unica'), opcoes, None
    caixas = [re.match(r'^☐\s*(.*)$', r) for r in resp]
    if all(caixas):
        opcoes = [limpa(m.group(1)) for m in caixas]
        if len(opcoes) == 1 and not opcoes[0]:
            return 'confirmacao', None, None
        opcoes = [o for o in opcoes if o]
        unica = 'resposta única' in obs_txt or 'resposta unica' in obs_txt
        return ('unica' if unica else 'multipla'), opcoes, None
    um = resp[0].strip().lower() if len(resp) == 1 else ''
    if um == 'campo aberto':
        return 'texto', None, None
    if um.startswith('campo aberto automatizado') or um.startswith('campo automatizado'):
        return 'auto', None, None
    if um in ('dd/mm/aa', 'dd/mm/aaaa'):
        return 'data', None, None
    if um == 'hh:mm':
        return 'hora', None, None
    if um.startswith('botão') or um.startswith('botao'):
        return 'botao', None, None
    if um.startswith('campo aberto'):
        return 'texto', None, None
    # Texto pronto (mensagem fixa, orientação, bloco do termo…)
    return 'aviso', None, resp


def separa_rotulo(cel: list[str]):
    if not cel:
        return '', None
    rot = cel[0]
    ajuda = ' '.join(cel[1:]).strip()
    ajuda = re.sub(r'^\((.*)\)$', r'\1', ajuda).strip()
    ajuda = ajuda.strip('“”"').strip()
    return rot, (ajuda or None)


def parse_formulario(blocs, semana: int, titulo_arquivo: str):
    titulo = None
    secoes = []
    sec = None
    campos_todos = []
    for kind, val in blocs:
        if kind == 'p':
            m = re.match(r'^Se[cç][aã]o\s*:\s*(.+)$', val)
            if m:
                sec = {'titulo': limpa(m.group(1)), 'campos': []}
                secoes.append(sec)
            elif titulo is None:
                titulo = val
            elif sec is not None:
                # Parágrafo solto dentro da seção vira texto de apoio.
                sec['campos'].append({'tipo': 'aviso', 'rotulo': '', 'texto': [val], 'obs': []})
            continue
        for linha in val:
            if len(linha) < 3:
                continue
            cab = [norm(' '.join(c)) for c in linha]
            if cab and cab[0] == 'campo' and len(cab) > 1 and cab[1] == 'resposta':
                continue
            if sec is None:
                sec = {'titulo': 'Formulário', 'campos': []}
                secoes.append(sec)
            rot, ajuda = separa_rotulo(linha[0])
            resp = linha[1] if len(linha) > 1 else []
            obrig = norm(' '.join(linha[2])) == 'sim' if len(linha) > 2 else False
            obs = [re.sub(r'^-\s*', '', o).strip() for o in (linha[3] if len(linha) > 3 else [])]
            obs = [o for o in obs if o]
            tipo, opcoes, texto = tipo_resposta(resp, obs)
            campo = {'tipo': tipo, 'rotulo': rot, 'obs': obs}
            if ajuda:
                campo['ajuda'] = ajuda
            if opcoes:
                campo['opcoes'] = opcoes
            if texto:
                campo['texto'] = texto
            if obrig and tipo not in ('aviso', 'botao'):
                campo['obrigatorio'] = True
            sec['campos'].append(campo)
    # ids e refinamentos
    usados = set()
    for si, s in enumerate(secoes):
        s['id'] = f's{si + 1}'
        for c in s['campos']:
            base = slug(c['rotulo'])[:40] or c['tipo']
            cid, n = base, 2
            while cid in usados:
                cid, n = f'{base}-{n}', n + 1
            usados.add(cid)
            c['id'] = cid
            c['_sec'] = s['id']
            campos_todos.append(c)
            refina(c)
    aplica_logica(secoes, campos_todos, semana, titulo_arquivo)
    for c in campos_todos:
        c.pop('_sec', None)
        c.pop('obs', None)
    return {'titulo': titulo or titulo_arquivo, 'secoes': secoes}


def refina(c):
    obs_txt = ' '.join(c['obs']).lower()
    rot = c['rotulo']
    if 'esse campo é um título' in obs_txt or 'título da sub-seção' in obs_txt or 'titulo da sub-secao' in sem_acento(obs_txt):
        c['tipo'] = 'titulo'
    if c['tipo'] == 'texto' and re.match(r'^data\b', rot, re.I):
        c['tipo'] = 'data'
    if c['tipo'] == 'texto':
        if 'campo curto' in obs_txt or CURTO.match(rot):
            c['curto'] = True
    if c['tipo'] == 'auto':
        c['curto'] = True
    if 'destaque vermelho' in obs_txt:
        c['destaque'] = 'risco'
    if c['tipo'] in ('aviso',) and re.search(r'188|192|samu|cvv', ' '.join(c.get('texto') or []), re.I):
        c['destaque'] = 'risco'
    if 'gravar data e hora' in obs_txt or 'registrar data/hora' in obs_txt or 'registrar data' in obs_txt:
        c['carimbo'] = True
    if 'preenchido automaticamente' in obs_txt and c['tipo'] in ('texto', 'data', 'hora'):
        c['auto'] = True


def quoted(s: str) -> list[str]:
    """Trechos entre aspas, tolerando aspas trocadas ou desparelhadas (“A”, ”B“, "C")."""
    partes = re.split(r'[“”"]', s)
    out = []
    for i, x in enumerate(partes):
        t = limpa(x).strip(' .,;')
        if not t or re.fullmatch(r'(,|e|ou|,?\s*ou|,?\s*e)', t):
            continue
        if i % 2 == 1 or len(partes) == 1:
            out.append(t)
    if not out:
        out = [limpa(x).strip(' .,;') for x in partes if limpa(x).strip(' .,;') and not re.fullmatch(r'(,|e|ou)', limpa(x).strip(' .,;'))]
    return out


def sem_codigo(s: str) -> str:
    """Tira o código do item dos instrumentos (C2a’. / A1. / GAD-3.) do começo do rótulo."""
    return re.sub(r'^[A-Za-z]{1,4}-?\d+[a-z]?[’\']?\.?\s+', '', s)


def chave(s: str) -> str:
    n = norm(sem_codigo(re.sub(r'\[[^\]]*\]', 'nome', nfc(s))))
    return n.replace(' de tela ', ' na tela ').replace('aviso de tela', 'aviso na tela')


def acha_campo(campos, alvo: str, de_idx: int, para_frente: bool):
    """Procura um campo pelo rótulo (normalizado), primeiro na direção indicada."""
    import difflib
    na = chave(alvo)
    if not na:
        return None
    ordem = list(range(de_idx + 1, len(campos))) + list(range(de_idx - 1, -1, -1))
    if not para_frente:
        ordem = list(range(de_idx - 1, -1, -1)) + list(range(de_idx + 1, len(campos)))
    for modo in ('exato', 'prefixo', 'parecido'):
        for i in ordem:
            nr = chave(campos[i]['rotulo'])
            if not nr:
                continue
            if modo == 'exato' and nr == na:
                return i
            if modo == 'prefixo' and (nr.startswith(na) or na.startswith(nr)) and min(len(nr), len(na)) >= 6:
                return i
            if modo == 'parecido' and difflib.SequenceMatcher(None, nr, na).ratio() >= 0.86:
                return i
    return None


def resolve_valores(campo, valores: list[str]) -> list[str]:
    """Troca "Sim" por "Sim" exato da opção, "Sem ajuda" por "1 · Sem ajuda", etc."""
    opcoes = campo.get('opcoes') or []
    if campo['tipo'] == 'confirmacao':
        return ['__marcado__']
    out = []
    for v in valores:
        nv = norm(v)
        achou = None
        for o in opcoes:
            no = norm(o)
            if no == nv:
                achou = o
                break
        if achou is None:
            for o in opcoes:
                no = norm(o)
                rest = re.sub(r'^\d+\s+', '', no)
                if rest == nv or no.startswith(nv + ' ') or rest.startswith(nv + ' ') or nv.startswith(no) or no.endswith(' ' + nv):
                    achou = o
                    break
        if achou is None:
            import difflib
            melhor = max(opcoes, key=lambda o: difflib.SequenceMatcher(None, norm(o), nv).ratio(), default=None)
            if melhor is not None and difflib.SequenceMatcher(None, norm(melhor), nv).ratio() >= 0.8:
                achou = melhor
            elif nv == 'qual':
                achou = next((o for o in opcoes if norm(o).startswith('outr')), None)
        if achou is not None:
            out.append(achou)
    return out


def aplica_logica(secoes, campos, semana, nome):
    pos = {id(c): i for i, c in enumerate(campos)}
    for s in secoes:
        # "A Seção aparece quando a semana escolhida é 4, 10, 11 ou 12."
        for c in s['campos']:
            for o in c['obs']:
                m = re.search(r'se[cç][aã]o aparece quando a semana escolhida [eé] ([\d ,eou]+)', o, re.I)
                if m:
                    s['semanas'] = [int(x) for x in re.findall(r'\d+', m.group(1))]
    for i, c in enumerate(campos):
        for o in c['obs']:
            ol = o.lower()
            # 1) Esse campo [não] aparece quando a resposta "A" [ou "B"] é marcada no campo "Y".
            m = re.search(r'(n[aã]o )?aparece quando a resposta (.+?) [eé] marcad[ao] no campo ' + Q, o, re.I)
            if m:
                vals = quoted(m.group(2))
                j = acha_campo(campos, m.group(3), i, para_frente=False)
                if j is not None:
                    rv = resolve_valores(campos[j], vals)
                    if rv:
                        c['quando'] = {'campo': campos[j]['id'], 'valores': rv}
                        if m.group(1):
                            c['quando']['negar'] = True
                        continue
                relatorio.append(f'- S{semana} {nome}: condição não resolvida em "{c["rotulo"]}": {o}')
                continue
            m = re.search(r'aparece quando a resposta a ' + Q + r' [eé] ' + Q, o, re.I)
            if m:
                j = acha_campo(campos, m.group(1), i, para_frente=False)
                if j is not None:
                    rv = resolve_valores(campos[j], [m.group(2)])
                    if rv:
                        c['quando'] = {'campo': campos[j]['id'], 'valores': rv}
                        continue
                relatorio.append(f'- S{semana} {nome}: condição não resolvida em "{c["rotulo"]}": {o}')
                continue
            # 2) …é marcada em algum dos campos acima dessa seção.
            m = re.search(r'aparece quando a resposta (.+?) [eé] marcad[ao] em algum dos campos acima', o, re.I)
            if m:
                vals = [norm(v) for v in quoted(m.group(1))]
                alvo = []
                for k in range(i - 1, -1, -1):
                    if campos[k]['_sec'] != c['_sec']:
                        break
                    rv = resolve_valores(campos[k], vals)
                    if rv:
                        alvo.append({'campo': campos[k]['id'], 'valores': rv})
                if alvo:
                    c['quandoAlgum'] = alvo
                else:
                    relatorio.append(f'- S{semana} {nome}: "algum dos campos acima" sem alvo em "{c["rotulo"]}"')
                continue
            # 3) Caso a resposta "A" seja marcada, abrirá o(s) campo(s) "Z" [e "W"] [e todos os demais campos abaixo desse].
            m = re.search(r'caso a resposta (.+?) seja marcad[ao],? (?:abrir[aá]|abre) (?:o campo|os campos|a se[cç][aã]o|o item) (.+)$', o, re.I)
            if m and c['tipo'] in ('unica', 'multipla', 'confirmacao'):
                vals = quoted(m.group(1))
                alvos = quoted(m.group(2))
                rv = resolve_valores(c, vals)
                if not rv:
                    relatorio.append(f'- S{semana} {nome}: valor "{vals}" não bate com as opções de "{c["rotulo"]}"')
                    continue
                demais = 'todos os demais campos abaixo' in ol
                for a in alvos:
                    j = acha_campo(campos, a, i, para_frente=True)
                    if j is None:
                        sec_alvo = next((s for s in secoes if chave(s['titulo']) == chave(a)), None)
                        if sec_alvo is not None:
                            sec_alvo['quando'] = {'campo': c['id'], 'valores': rv}
                            continue
                        relatorio.append(f'- S{semana} {nome}: alvo "{a}" não encontrado (de "{c["rotulo"]}")')
                        continue
                    alvo_ids = [j]
                    if demais:
                        k = j + 1
                        while k < len(campos) and campos[k]['_sec'] == campos[j]['_sec']:
                            alvo_ids.append(k)
                            k += 1
                    for k in alvo_ids:
                        t = campos[k]
                        if 'quando' not in t:
                            t['quando'] = {'campo': c['id'], 'valores': rv}
                continue
            # 4) Exclusiva: as demais respostas serão desmarcadas e bloqueadas.
            m = re.search(r'caso a resposta (.+?) seja marcad[ao],? as demais respostas', o, re.I)
            if m and c.get('opcoes'):
                rv = resolve_valores(c, quoted(m.group(1)))
                if rv:
                    c['exclusivas'] = sorted(set(c.get('exclusivas', []) + rv))
                continue
            if re.search(r'diferente de|n[aã]o [eé] perguntado|item [A-Z]\d', o):
                # Lógica por código de item dos instrumentos (A1a, B2b…): mantém o campo visível.
                continue


# ── questões da semana ─────────────────────────────────────────────────
def parse_quiz(blocs):
    titulo, subt, questoes = None, None, []
    for kind, val in blocs:
        if kind == 'p':
            if titulo is None:
                titulo = val
            elif subt is None:
                subt = val
            continue
        for linha in val:
            if len(linha) < 6:
                continue
            n = ' '.join(linha[0]).strip()
            if not n.isdigit():
                continue
            alts = []
            for a in linha[3]:
                m = re.match(r'^([a-eA-E])\)\s*(.+)$', a)
                if m:
                    alts.append({'letra': m.group(1).lower(), 'texto': limpa(m.group(2))})
                elif alts:
                    alts[-1]['texto'] += ' ' + limpa(a)
            correta = re.sub(r'[^a-e]', '', ' '.join(linha[4]).lower())[:1]
            questoes.append({
                'n': int(n),
                'aula': limpa(' '.join(linha[1])),
                'enunciado': limpa(' '.join(linha[2])),
                'alternativas': alts,
                'correta': correta,
                'explicacao': limpa(' '.join(linha[5])),
            })
    return {'titulo': titulo, 'subtitulo': subt, 'questoes': questoes}


# ── main ───────────────────────────────────────────────────────────────
def nome_base(arquivo: str) -> str:
    b = nfc(os.path.splitext(arquivo)[0])
    b = re.sub(r'\s*-\s*Semana\s*\d+\s*$', '', b)
    b = re.sub(r'\s+semana\s*\d+\s*$', '', b, flags=re.I)
    return b.strip()


def contar(form):
    n = 0
    for s in form['secoes']:
        n += sum(1 for c in s['campos'] if c['tipo'] not in ('aviso', 'titulo', 'botao'))
    return n


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)
    origem = sys.argv[1]
    dados_dir = os.path.join(RAIZ, 'public', 'ijc', 'dados')
    docs_dir = os.path.join(RAIZ, 'public', 'ijc', 'documentos')
    os.makedirs(dados_dir, exist_ok=True)
    if os.path.isdir(docs_dir):
        shutil.rmtree(docs_dir)
    indice = {'semanas': []}
    total_forms = total_quiz = 0
    por_semana = {}
    modelo_encontro = None
    for pasta in os.listdir(origem):
        m = re.match(r'^Semana (\d+)$', nfc(pasta))
        if m:
            por_semana[int(m.group(1))] = os.path.join(origem, pasta)
    for sem in sorted(por_semana):
        dirp = por_semana[sem]
        arquivos = sorted(f for f in os.listdir(dirp)
                          if f.endswith('.docx') and not f.startswith('~$') and not nfc(f).startswith('0.'))
        saida = {'semana': sem, 'formularios': [], 'quiz': None}
        resumo = {'semana': sem, 'formularios': [], 'quiz': None}
        sem_docs = os.path.join(docs_dir, f'semana-{sem:02d}')
        os.makedirs(sem_docs, exist_ok=True)
        for arq in arquivos:
            caminho = os.path.join(dirp, arq)
            base = nome_base(arq)
            if norm(base).startswith('questoes da'):
                base = 'Questões da semana'
            sl = slug(base)
            fid = f's{sem:02d}-{sl}'
            shutil.copyfile(caminho, os.path.join(sem_docs, f'{sl}.docx'))
            arquivo_pub = f'/ijc/documentos/semana-{sem:02d}/{sl}.docx'
            blocs = abrir(caminho)
            if norm(base).startswith('questoes da'):
                qz = parse_quiz(blocs)
                qz.update({'id': fid, 'arquivo': arquivo_pub})
                saida['quiz'] = qz
                aulas = []
                for q in qz['questoes']:
                    if q['aula'] and q['aula'] not in aulas:
                        aulas.append(q['aula'])
                resumo['quiz'] = {'id': fid, 'titulo': f'Questões da semana {sem}', 'questoes': len(qz['questoes']), 'aulas': aulas}
                total_quiz += 1
                if not qz['questoes']:
                    relatorio.append(f'- S{sem} {base}: nenhuma questão reconhecida')
                continue
            form = parse_formulario(blocs, sem, base)
            form.update({'id': fid, 'nome': base, 'arquivo': arquivo_pub})
            saida['formularios'].append(form)
            resumo['formularios'].append({'id': fid, 'nome': base, 'titulo': form['titulo'], 'campos': contar(form), 'secoes': len(form['secoes'])})
            total_forms += 1
            if not form['secoes']:
                relatorio.append(f'- S{sem} {base}: nenhuma seção reconhecida')
        # A Jornada S25 pede a Ficha do Encontro Síncrono, que só existe em Morto/: usa o modelo da S24.
        if sem == 24:
            modelo_encontro = next((f for f in saida['formularios'] if 'encontro-sincrono' in f['id']), None)
        if sem == 25 and modelo_encontro and not any('encontro-sincrono' in f['id'] for f in saida['formularios']):
            clone = json.loads(json.dumps(modelo_encontro, ensure_ascii=False).replace('Semana 24', 'Semana 25').replace('semana 24', 'semana 25'))
            clone['id'] = clone['id'].replace('s24-', 's25-')
            clone['baseadoEm'] = 'Semana 24'
            saida['formularios'].append(clone)
            resumo['formularios'].append({'id': clone['id'], 'nome': clone['nome'], 'titulo': clone['titulo'], 'campos': contar(clone), 'secoes': len(clone['secoes'])})
            relatorio.append('- S25 Ficha de Registro do Encontro Síncrono: gerada a partir do modelo da S24 (o arquivo da S25 só existe em Morto/)')
        indice['semanas'].append(resumo)
        with open(os.path.join(dados_dir, f'semana-{sem:02d}.json'), 'w', encoding='utf-8') as fh:
            json.dump(saida, fh, ensure_ascii=False, separators=(',', ':'))
    os.makedirs(os.path.join(RAIZ, 'src', 'data', 'ijc'), exist_ok=True)
    with open(os.path.join(RAIZ, 'src', 'data', 'ijc', 'indice.json'), 'w', encoding='utf-8') as fh:
        json.dump(indice, fh, ensure_ascii=False, indent=1)
    with open(os.path.join(RAIZ, 'scripts', 'ijc', 'relatorio-conversao.md'), 'w', encoding='utf-8') as fh:
        fh.write('# Relatório da conversão IJC\n\n')
        fh.write(f'- Formulários: {total_forms}\n- Questionários: {total_quiz}\n- Avisos: {len(relatorio)}\n\n')
        fh.write('\n'.join(relatorio) + '\n')
    print(f'{total_forms} formulários, {total_quiz} questionários, {len(relatorio)} avisos')


if __name__ == '__main__':
    main()
