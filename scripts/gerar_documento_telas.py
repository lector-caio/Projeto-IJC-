#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Gera um documento DOCX profissional e ricamente estruturado com todas as telas,
menus e fluxos do projeto Lector Live / Tela de Recompensas e Vitrine.
"""

import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

DOC_DIR = os.path.abspath('docs')
PRINTS_DIR = os.path.join(DOC_DIR, 'prints')
OUTPUT_PATH = os.path.join(DOC_DIR, 'Documentacao-Visual-Telas-e-Menus-Lector.docx')

# Cores da Lector
COLOR_NAVY = RGBColor(4, 20, 51)       # #041433
COLOR_ORANGE = RGBColor(255, 122, 26)  # #FF7A1A
COLOR_GRAY = RGBColor(100, 116, 139)   # #64748B
COLOR_DARK = RGBColor(15, 23, 42)      # #0F172A

def set_cell_background(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), hex_color)
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def add_header(doc, title, subtitle):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(40)
    p.paragraph_format.space_after = Pt(6)
    r1 = p.add_run(title)
    r1.font.name = 'Arial'
    r1.font.size = Pt(26)
    r1.font.bold = True
    r1.font.color.rgb = COLOR_NAVY

    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p2.paragraph_format.space_after = Pt(20)
    r2 = p2.add_run(subtitle)
    r2.font.name = 'Arial'
    r2.font.size = Pt(13)
    r2.font.color.rgb = COLOR_ORANGE

    p3 = doc.add_paragraph()
    p3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p3.paragraph_format.space_after = Pt(36)
    r3 = p3.add_run("Versão 2.0 • Novembro de 2026\nPlataforma Lector Live • Design System & Arquitetura de Telas")
    r3.font.name = 'Arial'
    r3.font.size = Pt(10)
    r3.font.color.rgb = COLOR_GRAY

    doc.add_page_break()

def add_section_title(doc, number, title):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(20)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(f"{number}. {title}")
    r.font.name = 'Arial'
    r.font.size = Pt(18)
    r.font.bold = True
    r.font.color.rgb = COLOR_NAVY

def add_screen_block(doc, title, route, description, image_file, features=None):
    # Subtítulo da Tela
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(title)
    r.font.name = 'Arial'
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = COLOR_ORANGE

    # Rota
    p_route = doc.add_paragraph()
    p_route.paragraph_format.space_after = Pt(6)
    p_route.paragraph_format.keep_with_next = True
    r_lbl = p_route.add_run("Rota / Identificador: ")
    r_lbl.font.bold = True
    r_lbl.font.size = Pt(9.5)
    r_lbl.font.color.rgb = COLOR_DARK
    r_val = p_route.add_run(route)
    r_val.font.size = Pt(9.5)
    r_val.font.color.rgb = COLOR_NAVY

    # Descrição
    p_desc = doc.add_paragraph()
    p_desc.paragraph_format.space_after = Pt(10)
    p_desc.paragraph_format.keep_with_next = True
    r_desc = p_desc.add_run(description)
    r_desc.font.size = Pt(10)
    r_desc.font.color.rgb = COLOR_DARK

    # Tabela de Funcionalidades (se houver)
    if features:
        table = doc.add_table(rows=1, cols=2)
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        table.autofit = False
        
        # Header
        hdr = table.rows[0].cells
        hdr[0].width = Inches(2.2)
        hdr[1].width = Inches(4.2)
        hdr[0].paragraphs[0].add_run("Recurso / Seção").font.bold = True
        hdr[1].paragraphs[0].add_run("Descrição Operacional").font.bold = True
        set_cell_background(hdr[0], "041433")
        set_cell_background(hdr[1], "041433")
        hdr[0].paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        hdr[1].paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        hdr[0].paragraphs[0].runs[0].font.size = Pt(9)
        hdr[1].paragraphs[0].runs[0].font.size = Pt(9)

        for feat_name, feat_desc in features:
            row = table.add_row().cells
            row[0].width = Inches(2.2)
            row[1].width = Inches(4.2)
            set_cell_background(row[0], "F8FAFC")
            set_cell_background(row[1], "FFFFFF")
            set_cell_margins(row[0], 60, 60, 100, 100)
            set_cell_margins(row[1], 60, 60, 100, 100)
            
            r_fn = row[0].paragraphs[0].add_run(feat_name)
            r_fn.font.bold = True
            r_fn.font.size = Pt(8.5)
            
            r_fd = row[1].paragraphs[0].add_run(feat_desc)
            r_fd.font.size = Pt(8.5)

        p_spacer = doc.add_paragraph()
        p_spacer.paragraph_format.space_before = Pt(6)
        p_spacer.paragraph_format.space_after = Pt(4)

    # Imagem
    img_path = os.path.join(PRINTS_DIR, image_file)
    if os.path.exists(img_path):
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(6)
        p_img.paragraph_format.space_after = Pt(4)
        run_img = p_img.add_run()
        run_img.add_picture(img_path, width=Inches(6.2))

        # Legenda
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_after = Pt(18)
        r_cap = p_cap.add_run(f"Figura: Captura da tela — {title}")
        r_cap.font.name = 'Arial'
        r_cap.font.size = Pt(8.5)
        r_cap.font.italic = True
        r_cap.font.color.rgb = COLOR_GRAY
    else:
        p_err = doc.add_paragraph(f"[Print não localizado: {image_file}]")
        p_err.runs[0].font.color.rgb = RGBColor(200, 0, 0)


def build_document():
    doc = Document()

    # Margens padrão 0.75 in
    for s in doc.sections:
        s.top_margin = Inches(0.75)
        s.bottom_margin = Inches(0.75)
        s.left_margin = Inches(0.75)
        s.right_margin = Inches(0.75)

    # ── CAPA ─────────────────────────────────────────────
    add_header(
        doc,
        "DOCUMENTAÇÃO VISUAL DE TELAS E MENUS",
        "Catálogo Completo de Interfaces, Fluxos Administrativos e Experiência do Aluno"
    )

    # ── INTRODUÇÃO & ARQUITETURA ─────────────────────────
    add_section_title(doc, "1", "Visão Geral e Arquitetura do Sistema")
    p_intro = doc.add_paragraph()
    p_intro.add_run(
        "Este documento consolida o mapeamento visual integral do ecossistema Lector Live. "
        "O sistema está dividido em duas frentes complementares: o Painel Administrativo Corporativo "
        "(gestão de usuários, gamificação, relatórios analíticos, gestão de treinamentos/trilhas e o novo editor de vitrines) "
        "e a Experiência do Aluno (catálogo de conteúdos, player de aprendizagem interativa, trilhas e comunidade social)."
    )

    # ── SEÇÃO 2: NAVEGAÇÃO & MENU LATERAL ────────────────
    add_section_title(doc, "2", "Navegação Global e Menu Lateral (Sidebar)")
    add_screen_block(
        doc,
        title="Sidebar Administrativo com Submenus e Hierarquia",
        route="admin.html (Sidebar expansível)",
        description="Menu lateral retrátil em padrão Dark Navy (#0F294E) com tipografia Inter. Suporta agrupamento em árvore para seções com múltiplos módulos (Configurações, Relatórios e Conteúdos).",
        image_file="admin-sidebar-menu-aberto.png",
        features=[
            ("Minha Área / Comunicados", "Acesso rápido às áreas institucionais e avisos gerais."),
            ("Vitrines", "Gestão e criação de vitrines visuais da plataforma."),
            ("Trilhas & Treinamentos", "Listagem hierárquica por categorias com contador de itens."),
            ("Configurações (Gamificação)", "Submenus para Pontuações, Emblemas e Reset de Ciclos."),
            ("Relatórios", "Submenus para Resgates, Rankings e Análise de Provas Multifaixa."),
            ("Botão de Recolher", "Alterna entre menu expandido e modo compacto de ícones.")
        ]
    )

    # ── SEÇÃO 3: PAINEL ADMINISTRATIVO ───────────────────
    add_section_title(doc, "3", "Módulos do Painel Administrativo")

    add_screen_block(
        doc,
        title="Gestão de Usuários e Aprovações",
        route="admin.html#usuarios",
        description="Controle de acessos, status de contas, aprovações pendentes e filtros rápidos por perfil e departamento.",
        image_file="admin-usuarios.png",
        features=[
            ("Tabela de Usuários", "Listagem com avatar, nome, e-mail, cargo e status ativo/pendente."),
            ("Ações Rápidas", "Aprovação, bloqueio, redefinição de senha e alteração de perfil de acesso.")
        ]
    )

    add_screen_block(
        doc,
        title="Configurações de Pontuações (Gamificação)",
        route="admin.html#config-pontuacoes",
        description="Painel de parametrização da pontuação distribuída por atividades (conclusão de cursos, quizzes, avaliações e diagnósticos).",
        image_file="admin-config-pontuacoes.png",
        features=[
            ("Pesos por Atividade", "Definição de pontuação por módulo e acerto em quizzes."),
            ("Regras de Bonificação", "Multiplicadores por velocidade de conclusão e notas de excelência.")
        ]
    )

    add_screen_block(
        doc,
        title="Configurações de Emblemas e Medalhas",
        route="admin.html#config-emblemas",
        description="Catálogo de medalhas de conquista gamificadas que são atribuídas aos alunos por marcos atingidos.",
        image_file="admin-config-emblemas.png",
        features=[
            ("Grid de Emblemas", "Exibição visual com ícones, cores e títulos de cada insígnia."),
            ("Condições de Desbloqueio", "Regras automatizadas para concessão do emblema.")
        ]
    )

    add_screen_block(
        doc,
        title="Reset de Ciclos e Pontuações",
        route="admin.html#config-resetar",
        description="Interface para reinício de ciclos de campanhas de gamificação com segurança e histórico rastreável.",
        image_file="admin-config-resetar.png",
        features=[
            ("Confirmação em Duas Etapas", "Mecanismo de proteção contra resets acidentais."),
            ("Opções de Ciclo", "Opção de arquivar histórico antes de zerar ranking.")
        ]
    )

    add_screen_block(
        doc,
        title="Catálogo da Loja de Recompensas",
        route="admin.html#loja",
        description="Gerenciamento dos prêmios físicos e digitais resgatáveis pelos colaboradores utilizando seus pontos acumulados.",
        image_file="admin-loja-catalogo.png",
        features=[
            ("Cards de Produtos", "Foto, nome, custo em pontos, estoque disponível e status de publicação."),
            ("Novo Item", "Cadastro de produtos com precificação em moedas virtuais.")
        ]
    )

    add_screen_block(
        doc,
        title="Personalização da Loja de Recompensas",
        route="admin.html#loja-personalizar",
        description="Editor do layout, banners promocionais e ordem dos produtos em destaque na loja.",
        image_file="admin-loja-personalizar.png"
    )

    add_screen_block(
        doc,
        title="Relatório de Resgates de Prêmios",
        route="admin.html#rel-resgates",
        description="Controle operacional e logístico de todos os resgates solicitados pelos alunos.",
        image_file="admin-rel-resgates.png",
        features=[
            ("Filtros de Status", "Pendentes, enviados, entregues e cancelados."),
            ("Exportação", "Exportação de dados para expedição e auditoria financeira.")
        ]
    )

    add_screen_block(
        doc,
        title="Relatório de Ranking Sintético",
        route="admin.html#rel-ranking-sintetico",
        description="Visualização consolidada das lideranças corporativas por departamento, cargo e pontuação acumulada.",
        image_file="admin-rel-ranking-sintetico.png"
    )

    add_screen_block(
        doc,
        title="Relatório de Ranking Analítico",
        route="admin.html#rel-ranking-analitico",
        description="Detalhamento granular com histórico de cada ponto recebido por colaborador.",
        image_file="admin-rel-ranking-analitico.png"
    )

    add_screen_block(
        doc,
        title="Relatório de Histórico de Resets",
        route="admin.html#rel-resets",
        description="Registro histórico de todos os ciclos de gamificação finalizados.",
        image_file="admin-rel-resets.png"
    )

    add_screen_block(
        doc,
        title="Auditoria e Análises de Provas Multifaixa",
        route="admin.html#rel-analises",
        description="Módulo de inteligência de integridade que audita provas e exames de certificação.",
        image_file="admin-rel-analises.png",
        features=[
            ("Análise Multifaixa", "Classificação de integridade e indicadores de desvio."),
            ("Timeline de Auditoria", "Registro cronológico dos eventos durante a realização do exame.")
        ]
    )

    add_screen_block(
        doc,
        title="Gestão de Trilhas de Aprendizagem",
        route="admin.html#trilhas",
        description="Listagem e organização das trilhas de capacitação profissional por categoria temática.",
        image_file="admin-trilhas.png"
    )

    add_screen_block(
        doc,
        title="Gestão de Treinamentos Individuais",
        route="admin.html#treinamentos",
        description="Catálogo de cursos individuais disponíveis para distribuição nas trilhas e vitrines.",
        image_file="admin-treinamentos.png"
    )

    # ── SEÇÃO 4: NOVO EDITOR DE VITRINES ─────────────────
    add_section_title(doc, "4", "Novo Editor de Vitrines & Personalização")

    add_screen_block(
        doc,
        title="Listagem de Vitrines Publicadas",
        route="admin.html#vitrines",
        description="Visão geral de todas as vitrines criadas na instituição com miniaturas renderizadas em tempo real, idiomas configurados e status de publicação.",
        image_file="admin-vitrines-lista.png",
        features=[
            ("Miniatura Dinâmica", "Prévia visual da vitrine real em escala reduzida."),
            ("Metadados", "Idioma (PT, EN, ES), categoria de vitrine e número de blocos."),
            ("Ações Rápidas", "Editar, Duplicar vitrine, Pré-visualizar e Excluir.")
        ]
    )

    add_screen_block(
        doc,
        title="Editor Visual de Vitrine (Canvas & Inspetor)",
        route="admin.html#vitrines/nova",
        description="Ambiente WYSIWYG completo para diagramação de vitrines. Inclui modo desktop/mobile, painel de blocos, inspetor lateral e histórico de alterações (desfazer/refazer).",
        image_file="admin-vitrine-editor.png",
        features=[
            ("Canvas Central", "Área de renderização ao vivo dos blocos de banners, carrosséis e rich text."),
            ("Painel Lateral (Inspetor)", "Configuração detalhada de cada bloco e personalização da vitrine."),
            ("Múltiplos Banners", "Criação de banners rotativos com upload de imagens e links."),
            ("Toggle de Visualização", "Alternância instantânea entre visão Desktop e Celular.")
        ]
    )

    add_screen_block(
        doc,
        title="Personalização de Temas, Cores e Tipografia (Google Fonts)",
        route="admin.html#vitrines/nova (Aba Estilos)",
        description="Painel de identidade visual da vitrine com paletas de cores automáticas, controle de contraste acessível (WCAG) e seletor com mais de 12 fontes do Google Fonts.",
        image_file="admin-vitrine-estilos-tipografia.png",
        features=[
            ("Temas Prontos", "Lector Claro, Lector Noite, Laranja Energia, Grafite, Oceano e Areia."),
            ("Seletor de Tipografia", "Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, Nunito, Raleway, DM Sans, Plus Jakarta Sans, Outfit, Playfair Display e Merriweather."),
            ("Validação de Contraste", "Alerta automático de contraste entre cor da fonte e fundo dos cartões.")
        ]
    )

    add_screen_block(
        doc,
        title="Fluxo de Inserção de Conteúdos (Biblioteca Integrada)",
        route="admin.html#vitrines/nova (Modal de Conteúdo)",
        description="Gaveta modal para seleção rápida de cursos, trilhas, diagnósticos corporativos e mídias para inclusão imediata na vitrine.",
        image_file="admin-vitrine-fluxo-conteudo.png"
    )

    # ── SEÇÃO 5: INTERFACE DO ALUNO ──────────────────────
    add_section_title(doc, "5", "Experiência e Interface do Aluno")

    add_screen_block(
        doc,
        title="Vitrine Principal do Aluno (Catálogo de Cursos)",
        route="index.html (Home do Aluno)",
        description="Página inicial onde o aluno descobre novos treinamentos, assiste a destaques, confere trilhas recomendadas e inicia cursos.",
        image_file="aluno-vitrine-home.png",
        features=[
            ("Banner Hero", "Carrossel de novidades institucionais com CTA direto."),
            ("Carrosséis de Conteúdo", "Cards interativos com progresso, carga horária e instrutores."),
            ("Busca Rápida", "Pesquisa instantânea por título, tags e categoria temática.")
        ]
    )

    add_screen_block(
        doc,
        title="Minha Área de Estudos",
        route="minha-area.html",
        description="Dashboard pessoal do estudante com métricas de desempenho, cursos em andamento, certificados conquistados e pontuação no ranking.",
        image_file="aluno-minha-area.png",
        features=[
            ("Progresso Consolidado", "Carga horária cumprida, cursos finalizados e índice de aproveitamento."),
            ("Certificados", "Emissão e download de certificados de conclusão em PDF.")
        ]
    )

    add_screen_block(
        doc,
        title="Player de Treinamento Interativo",
        route="app.html#/treinamentos/t01-time",
        description="Ambiente imersivo de estudos com player de vídeo, materiais complementares, anotações e quizzes avaliativos.",
        image_file="aluno-treinamento-player.png",
        features=[
            ("Player de Mídia", "Vídeo de alta definição com controle de velocidade e índice de capítulos."),
            ("Aba de Materiais", "Downloads de PDFs, apresentações e exercícios práticos.")
        ]
    )

    add_screen_block(
        doc,
        title="Visão da Trilha de Aprendizagem",
        route="app.html#/trilhas/trilha-ia",
        description="Mapa do percurso de capacitação com etapas sequenciais, pré-requisitos e marcos de avaliação.",
        image_file="aluno-trilha-view.png",
        features=[
            ("Jornada Visual", "Conexão clara entre os módulos que compõem a especialização."),
            ("Certificado de Trilha", "Recompensa concedida após a conclusão de todos os treinamentos.")
        ]
    )

    add_screen_block(
        doc,
        title="Conclusão e Emissão de Certificado da Trilha",
        route="app.html#/trilhas/finalizar2",
        description="Tela de celebração de conquista ao concluir 100% da trilha com resumo de aproveitamento e geração de certificado com QR Code de autenticidade.",
        image_file="aluno-trilha-finalizar.png"
    )

    add_screen_block(
        doc,
        title="Comunidade e Feed Social Corporativo",
        route="social.html",
        description="Espaço de engajamento social onde os alunos compartilham certificações, publicam aprendizados e interagem com colegas de equipe.",
        image_file="aluno-social.png",
        features=[
            ("Feed de Publicações", "Postagens de conquistas com curtidas e comentários."),
            ("Reconhecimento de Pares", "Envio de elogios e comemoração de vitórias em equipe.")
        ]
    )

    # Salva o arquivo DOCX
    doc.save(OUTPUT_PATH)
    print(f"Documento gerado com sucesso em: {OUTPUT_PATH}")

if __name__ == '__main__':
    build_document()
