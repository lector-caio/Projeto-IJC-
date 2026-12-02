import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Eye,
  Copy,
  Check,
  Search,
  Share2,
  FileText,
  Calendar,
  List,
  CheckSquare,
  Type,
  AlignLeft,
  ArrowLeft,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  BarChart2,
  Clock,
  SlidersHorizontal,
  Maximize2,
  Minimize2,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  Info,
  AlertTriangle,
  Heading,
  MousePointerClick,
  Zap,
  Timer,
  Layers,
  GripVertical,
  X,
} from 'lucide-react';
import ijcFormsSeed from '../../data/ijc/formulariosAdminSeed.json';
import { acessoDoFormulario, moduloDaSemana, nomeAmigavel, PERFIS } from '../../data/ijc/jornada';
import './formularios.css';

// ── Tipos IJC completos ──────────────────────────────────────────────────────
export type TipoCampo =
  | 'texto'       // campo de texto (curto ou longo)
  | 'data'        // date input
  | 'hora'        // time input
  | 'unica'       // radio (escolha única)
  | 'multipla'    // checkboxes (múltipla escolha)
  | 'confirmacao' // checkbox único (concordo / li)
  | 'aviso'       // bloco informativo (info ou risco)
  | 'titulo'      // sub-cabeçalho dentro de seção
  | 'botao'       // botão "Adicionar nova ocorrência"
  | 'auto';       // preenchido automaticamente (data/hora/usuário)

export interface AdminCampo {
  id: string;
  tipo: TipoCampo;
  rotulo: string;
  ajuda?: string;
  opcoes?: string[];      // para 'unica' e 'multipla'
  texto?: string[];       // para 'aviso' (parágrafos)
  obrigatorio?: boolean;
  curto?: boolean;        // para 'texto': input simples (não textarea)
  destaque?: 'risco';     // para 'aviso': alerta vermelho
  carimbo?: boolean;      // para 'confirmacao': registra timestamp
  auto?: boolean;         // para 'auto': preenchimento automático
  exclusivas?: string[];  // opções mutuamente exclusivas nas 'multipla'
}

export interface AdminSecao {
  id: string;
  titulo: string;
  campos: AdminCampo[];
}

export interface FormResponse {
  id: string;
  submittedAt: string;
  answers: Record<string, any>;
}

export interface TermoItem {
  id: string;
  titulo: string;
  nome: string;         // identificador técnico (slug)
  descricao: string;
  status: 'active' | 'draft';
  aceitandoRespostas: boolean;
  anonimo: boolean;
  secoes: AdminSecao[];
  responses: FormResponse[];
  createdAt: string;
  updatedAt: string;
}

// ── Seeds IJC dos Termos de Aceite (TCLE, TALE e Termo de Imagem e Voz) ──────────
const STORAGE_KEY = 'lector_admin_termos_aceite_v1';

interface RawIjcSeed {
  id: string;
  nome: string;
  titulo: string;
  semana: number;
  ocorrencias?: number;
  secoes: AdminSecao[];
}

const SEED_TERMOS: TermoItem[] = (ijcFormsSeed as RawIjcSeed[])
  .filter((raw) => /termo|tcle|tale/i.test(raw.nome) || /termo|tcle|tale/i.test(raw.titulo))
  .map((raw, idx) => {
    const mod = moduloDaSemana(raw.semana);
    const acesso = acessoDoFormulario(raw.nome, raw.semana);
    const quem = acesso.preenche.map((p) => PERFIS.find((x) => x.id === p)?.curto ?? p).join(' ou ');
    const semTag = raw.ocorrencias && raw.ocorrencias > 1 ? ` — Semana ${String(raw.semana).padStart(2, '0')}` : '';
    const ts = new Date(Date.UTC(2026, 10, 27, 10, 0, 0) - idx * 3600_000).toISOString();
    return {
      id: raw.id,
      titulo: `${nomeAmigavel(raw.nome)}${semTag}`,
      nome: raw.nome,
      descricao: `Semana ${raw.semana} · ${mod.rotulo} (${mod.nome}) · Preenche: ${quem}`,
      status: 'active',
      aceitandoRespostas: true,
      anonimo: false,
      secoes: raw.secoes,
      responses: [],
      createdAt: ts,
      updatedAt: ts,
    };
  });

// ── Labels dos tipos de campo ─────────────────────────────────────────────────
const TIPO_LABELS: Record<TipoCampo, { label: string; icon: React.ElementType; desc: string }> = {
  texto: { label: 'Texto', icon: Type, desc: 'Resposta livre curta ou longa' },
  data: { label: 'Data', icon: Calendar, desc: 'Seletor de data' },
  hora: { label: 'Hora', icon: Timer, desc: 'Seletor de hora' },
  unica: { label: 'Escolha Única', icon: List, desc: 'Rádio — uma opção apenas' },
  multipla: { label: 'Múltipla', icon: CheckSquare, desc: 'Checkboxes — várias opções' },
  confirmacao: { label: 'Confirmação', icon: Check, desc: 'Checkbox de aceite / concordo' },
  aviso: { label: 'Aviso', icon: Info, desc: 'Bloco de texto informativo' },
  titulo: { label: 'Título', icon: Heading, desc: 'Sub-cabeçalho dentro da seção' },
  botao: { label: 'Repetir grupo', icon: MousePointerClick, desc: 'Botão para adicionar nova ocorrência' },
  auto: { label: 'Automático', icon: Zap, desc: 'Preenchido pela plataforma' },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const totalCampos = (form: TermoItem) => form.secoes.reduce((acc, s) => acc + s.campos.length, 0);

// ── Componente principal ──────────────────────────────────────────────────────
export const AdminTermoAceite: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // ── Estado principal ─────────────────────────────────────────────────────
  const [forms, setForms] = useState<TermoItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as TermoItem[];
    } catch { /* silent */ }
    return SEED_TERMOS;
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(forms)); }
    catch { /* silent */ }
  }, [forms]);

  const [currentView, setCurrentView] = useState<'list' | 'editor'>('list');
  const [editingFormId, setEditingFormId] = useState<string | null>(null);
  const [editorTab, setEditorTab] = useState<'builder' | 'preview' | 'responses'>('builder');

  // ── Filtros ──────────────────────────────────────────────────────────────
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [advResponseFilter, setAdvResponseFilter] = useState<'all' | 'with' | 'without'>('all');
  const [advSort, setAdvSort] = useState<'recent' | 'title' | 'responses'>('recent');

  // ── Seleção ──────────────────────────────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // ── Paginação ────────────────────────────────────────────────────────────
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // ── Toast ────────────────────────────────────────────────────────────────
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // ── Termo de aceite ativo ────────────────────────────────────────────────
  const activeForm = useMemo(() => forms.find((f) => f.id === editingFormId) ?? null, [forms, editingFormId]);

  // ── Pré-visualização ─────────────────────────────────────────────────────
  const [previewAnswers, setPreviewAnswers] = useState<Record<string, any>>({});
  const [previewSubmitted, setPreviewSubmitted] = useState(false);
  useEffect(() => { setPreviewAnswers({}); setPreviewSubmitted(false); }, [editingFormId, editorTab]);

  // ── Lista filtrada ───────────────────────────────────────────────────────
  const filteredForms = useMemo(() =>
    forms
      .filter((f) => {
        const matchStatus = filterStatus === 'all' ? true : filterStatus === 'active' ? f.status === 'active' : f.status === 'draft';
        const matchQuery = !searchQuery.trim() || f.titulo.toLowerCase().includes(searchQuery.toLowerCase()) || f.descricao.toLowerCase().includes(searchQuery.toLowerCase());
        const matchResp = advResponseFilter === 'all' ? true : advResponseFilter === 'with' ? f.responses.length > 0 : f.responses.length === 0;
        return matchStatus && matchQuery && matchResp;
      })
      .sort((a, b) => {
        if (advSort === 'title') return a.titulo.localeCompare(b.titulo);
        if (advSort === 'responses') return b.responses.length - a.responses.length;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }),
    [forms, filterStatus, searchQuery, advResponseFilter, advSort]
  );

  const counts = useMemo(() => ({
    all: forms.length,
    active: forms.filter((f) => f.status === 'active').length,
    draft: forms.filter((f) => f.status === 'draft').length,
  }), [forms]);

  const totalPages = Math.max(1, Math.ceil(filteredForms.length / pageSize));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [filterStatus, searchQuery, advResponseFilter, advSort, pageSize]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedForms = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredForms.slice(start, start + pageSize);
  }, [filteredForms, safePage, pageSize]);

  const pageNumbers = useMemo(() => {
    const items: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) items.push(i);
      return items;
    }
    items.push(1);
    if (safePage > 3) items.push('...');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i++) items.push(i);
    if (safePage < totalPages - 2) items.push('...');
    items.push(totalPages);
    return items;
  }, [safePage, totalPages]);

  // ── Ações de lista ───────────────────────────────────────────────────────
  const toggleSelectAll = () =>
    setSelectedIds(selectedIds.length === filteredForms.length && filteredForms.length > 0 ? [] : filteredForms.map((f) => f.id));

  const toggleSelectItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const handleCreateNewForm = () => {
    const newForm: TermoItem = {
      id: `termo-${uid()}`,
      titulo: 'Novo Termo de Aceite',
      nome: 'novo-termo-de-aceite',
      descricao: 'Adicione uma descrição para orientar quem for responder.',
      status: 'draft',
      aceitandoRespostas: false,
      anonimo: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      secoes: [
        {
          id: `s-${uid()}`,
          titulo: '1. Seção 1',
          campos: [
            { id: `c-${uid()}`, tipo: 'texto', rotulo: 'Primeira pergunta', curto: true, obrigatorio: true },
          ],
        },
      ],
      responses: [],
    };
    setForms((prev) => [newForm, ...prev]);
    setEditingFormId(newForm.id);
    setEditorTab('builder');
    setCurrentView('editor');
  };

  const handleEditForm = (id: string) => { setEditingFormId(id); setEditorTab('builder'); setCurrentView('editor'); };

  const handleDuplicateForm = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const src = forms.find((f) => f.id === id);
    if (!src) return;
    const copy: TermoItem = { ...src, id: `termo-${uid()}`, titulo: `${src.titulo} (Cópia)`, status: 'draft', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), responses: [] };
    setForms((prev) => [copy, ...prev]);
    showToast('Termo de aceite duplicado como rascunho.');
  };

  const handleDeleteForm = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Apagar este termo de aceite? Esta ação não pode ser desfeita.')) return;
    setForms((prev) => prev.filter((f) => f.id !== id));
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    if (editingFormId === id) { setCurrentView('list'); setEditingFormId(null); }
    showToast('Termo de aceite removido.');
  };

  const handleDeleteSelected = () => {
    if (!selectedIds.length) return;
    if (!window.confirm(`Apagar os ${selectedIds.length} termos de aceite selecionados?`)) return;
    setForms((prev) => prev.filter((f) => !selectedIds.includes(f.id)));
    setSelectedIds([]);
    showToast('Termos de aceite removidos.');
  };

  const handleShareLink = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(`${window.location.origin}/login`);
    showToast('Link copiado para a área de transferência.');
  };

  const handleExportCsv = () => {
    const target = selectedIds.length > 0 ? forms.filter((f) => selectedIds.includes(f.id)) : forms;
    const rows = target.map((f) => [f.id, `"${f.titulo.replace(/"/g, '""')}"`, f.status, totalCampos(f), f.responses.length, f.createdAt, f.updatedAt]);
    const csv = 'data:text/csv;charset=utf-8,\uFEFF' + [['ID', 'Titulo', 'Status', 'Campos', 'Respostas', 'CriadoEm', 'AtualizadoEm'].join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const a = document.createElement('a');
    a.href = encodeURI(csv);
    a.download = `termos_de_aceite_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    showToast('CSV exportado.');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) { containerRef.current?.requestFullscreen?.(); setIsFullscreen(true); }
    else { document.exitFullscreen?.(); setIsFullscreen(false); }
  };

  // ── Atualização atômica do termo ativo ────────────────────────────────────
  const updateActiveForm = useCallback((updater: (prev: TermoItem) => TermoItem) => {
    if (!editingFormId) return;
    setForms((prev) => prev.map((f) => f.id === editingFormId ? { ...updater(f), updatedAt: new Date().toISOString() } : f));
  }, [editingFormId]);

  // ── Ações de seções ──────────────────────────────────────────────────────
  const handleAddSection = () => updateActiveForm((f) => ({
    ...f,
    secoes: [...f.secoes, { id: `s-${uid()}`, titulo: `${f.secoes.length + 1}. Nova Seção`, campos: [] }],
  }));

  const handleUpdateSection = (secId: string, titulo: string) => updateActiveForm((f) => ({
    ...f,
    secoes: f.secoes.map((s) => s.id === secId ? { ...s, titulo } : s),
  }));

  const handleDeleteSection = (secId: string) => updateActiveForm((f) => ({
    ...f,
    secoes: f.secoes.filter((s) => s.id !== secId),
  }));

  const handleMoveSectionUp = (idx: number) => updateActiveForm((f) => {
    if (idx === 0) return f;
    const secs = [...f.secoes];
    [secs[idx - 1], secs[idx]] = [secs[idx], secs[idx - 1]];
    return { ...f, secoes: secs };
  });

  const handleMoveSectionDown = (idx: number) => updateActiveForm((f) => {
    if (idx >= f.secoes.length - 1) return f;
    const secs = [...f.secoes];
    [secs[idx], secs[idx + 1]] = [secs[idx + 1], secs[idx]];
    return { ...f, secoes: secs };
  });

  // ── Ações de campos ──────────────────────────────────────────────────────
  const defaultCampo = (tipo: TipoCampo): AdminCampo => {
    const base: AdminCampo = { id: `c-${uid()}`, tipo, rotulo: TIPO_LABELS[tipo].label, obrigatorio: false };
    if (tipo === 'unica' || tipo === 'multipla') base.opcoes = ['Opção 1', 'Opção 2'];
    if (tipo === 'aviso') base.texto = ['Texto informativo aqui...'];
    if (tipo === 'texto') base.curto = true;
    if (tipo === 'auto') { base.auto = true; base.curto = true; }
    return base;
  };

  const handleAddCampo = (secId: string, tipo: TipoCampo = 'texto') => updateActiveForm((f) => ({
    ...f,
    secoes: f.secoes.map((s) => s.id === secId ? { ...s, campos: [...s.campos, defaultCampo(tipo)] } : s),
  }));

  const handleUpdateCampo = (secId: string, campoId: string, partial: Partial<AdminCampo>) => updateActiveForm((f) => ({
    ...f,
    secoes: f.secoes.map((s) => s.id === secId
      ? { ...s, campos: s.campos.map((c) => c.id === campoId ? { ...c, ...partial } : c) }
      : s),
  }));

  const handleDeleteCampo = (secId: string, campoId: string) => updateActiveForm((f) => ({
    ...f,
    secoes: f.secoes.map((s) => s.id === secId ? { ...s, campos: s.campos.filter((c) => c.id !== campoId) } : s),
  }));

  const handleMoveCampo = (secId: string, idx: number, dir: 'up' | 'down') => updateActiveForm((f) => ({
    ...f,
    secoes: f.secoes.map((s) => {
      if (s.id !== secId) return s;
      const campos = [...s.campos];
      const to = dir === 'up' ? idx - 1 : idx + 1;
      if (to < 0 || to >= campos.length) return s;
      [campos[idx], campos[to]] = [campos[to], campos[idx]];
      return { ...s, campos };
    }),
  }));

  // ── Preview submit ───────────────────────────────────────────────────────
  const handlePreviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeForm) return;
    for (const sec of activeForm.secoes) {
      for (const campo of sec.campos) {
        if (campo.obrigatorio) {
          const val = previewAnswers[campo.id];
          if (val === undefined || val === '' || val === false || (Array.isArray(val) && val.length === 0)) {
            alert(`O campo "${campo.rotulo}" é obrigatório.`);
            return;
          }
        }
      }
    }
    const newResp: FormResponse = { id: `resp-${uid()}`, submittedAt: new Date().toISOString(), answers: { ...previewAnswers } };
    updateActiveForm((f) => ({ ...f, responses: [newResp, ...f.responses] }));
    setPreviewSubmitted(true);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="af-root" ref={containerRef}>
      {/* Toast */}
      {toastMessage && (
        <div className="af-toast">
          <Check size={15} color="#34c759" />
          {toastMessage}
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          LISTA DE TERMOS DE ACEITE
          ══════════════════════════════════════════════════ */}
      {currentView === 'list' && (
        <>
          {/* Breadcrumb */}
          <div className="af-breadcrumb-row">
            <div className="af-crumb-wrap">
              <span className="af-crumb-group">Configurações</span>
              <span className="af-crumb-sep">/</span>
              <span className="af-crumb-current">Termos de aceite</span>
            </div>
          </div>

          {/* Barra superior */}
          <div className="af-topbar-row">
            <div className="af-topbar-actions">
              {/* Busca */}
              <div className="af-search-box-apple">
                <input
                  type="text"
                  className="af-search-input-apple"
                  placeholder="Buscar termo de aceite..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="button" className="af-search-icon-btn" onClick={() => setSearchQuery('')} aria-label={searchQuery ? 'Limpar' : 'Buscar'}>
                  {searchQuery ? <X size={14} /> : <Search size={14} />}
                </button>
              </div>

              {/* Busca avançada */}
              <button type="button" className={`af-btn-advanced${showAdvanced ? ' is-active' : ''}`} onClick={() => setShowAdvanced(!showAdvanced)} title="Filtros">
                <SlidersHorizontal size={14} />
                <span>Filtros</span>
              </button>
            </div>
          </div>

          {/* Segunda linha: ações em lote + segmented control */}
          <div className="af-toolbar-subrow">
            <div className="af-round-buttons-group">
              <button type="button" className={`af-round-icon-btn${selectedIds.length === filteredForms.length && filteredForms.length > 0 ? ' is-active' : ''}`} onClick={toggleSelectAll} title="Selecionar todos">
                <CheckSquare size={16} />
              </button>
              <button type="button" className="af-round-icon-btn" onClick={() => { if (selectedIds.length) { selectedIds.forEach((id) => handleDuplicateForm(id)); setSelectedIds([]); } }} disabled={!selectedIds.length} title="Duplicar selecionados">
                <Copy size={16} />
              </button>
              <button type="button" className="af-round-icon-btn" onClick={handleExportCsv} title="Exportar CSV">
                <FileSpreadsheet size={16} />
              </button>
              <button type="button" className="af-round-icon-btn" onClick={() => window.print()} title="Imprimir">
                <Printer size={16} />
              </button>
              {selectedIds.length > 0 && (
                <button type="button" className="af-round-icon-btn is-danger" onClick={handleDeleteSelected} title={`Excluir ${selectedIds.length} selecionado(s)`}>
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <div className="af-segmented">
              <button type="button" className={`af-segmented-btn${filterStatus === 'all' ? ' is-active' : ''}`} onClick={() => setFilterStatus('all')}>
                Todos <span className="af-badge-count">{counts.all}</span>
              </button>
              <button type="button" className={`af-segmented-btn${filterStatus === 'active' ? ' is-active' : ''}`} onClick={() => setFilterStatus('active')}>
                Ativos <span className="af-badge-count">{counts.active}</span>
              </button>
            </div>
          </div>

          {/* Painel avançado */}
          {showAdvanced && (
            <div className="af-advanced-panel">
              <div className="af-adv-col">
                <span className="af-adv-label">Respostas</span>
                <select className="af-adv-select" value={advResponseFilter} onChange={(e) => setAdvResponseFilter(e.target.value as any)}>
                  <option value="all">Qualquer quantidade</option>
                  <option value="with">Com respostas (1+)</option>
                  <option value="without">Sem respostas</option>
                </select>
              </div>
              <div className="af-adv-col">
                <span className="af-adv-label">Ordenar por</span>
                <select className="af-adv-select" value={advSort} onChange={(e) => setAdvSort(e.target.value as any)}>
                  <option value="recent">Atualizados recentemente</option>
                  <option value="title">Título (A-Z)</option>
                  <option value="responses">Mais respondidos</option>
                </select>
              </div>
              <div style={{ marginLeft: 'auto' }}>
                <button type="button" className="af-btn af-btn-ghost af-btn-sm" onClick={() => { setFilterStatus('all'); setAdvResponseFilter('all'); setAdvSort('recent'); setSearchQuery(''); }}>
                  <RotateCcw size={13} /> Limpar
                </button>
              </div>
            </div>
          )}

          {/* Lista */}
          {filteredForms.length > 0 ? (
            <>
              <div className="af-group-card">
                {paginatedForms.map((form) => {
                  const isSelected = selectedIds.includes(form.id);
                  const camposCount = totalCampos(form);
                  return (
                    <div key={form.id} className={`af-form-item${isSelected ? ' is-selected' : ''}`} onClick={() => handleEditForm(form.id)} style={{ cursor: 'pointer' }}>
                      <div className="af-form-main">
                        <div className="af-form-title-row">
                          <h2 className="af-form-name">{form.titulo}</h2>
                          <span className={`af-pill-status ${form.status === 'active' ? 'is-active' : 'is-draft'}`}>
                            <span className="af-pill-dot" />
                            {form.status === 'active' ? 'Ativo' : 'Rascunho'}
                          </span>
                        </div>
                        <p className="af-form-desc">{form.descricao}</p>
                        <div className="af-form-meta">
                          <span className="af-form-meta-item"><Layers size={12} /> {form.secoes.length} {form.secoes.length === 1 ? 'seção' : 'seções'}</span>
                          <span className="af-form-meta-item"><FileText size={12} /> {camposCount} {camposCount === 1 ? 'campo' : 'campos'}</span>
                          <span className="af-form-meta-item"><BarChart2 size={12} /> {form.responses.length} {form.responses.length === 1 ? 'resposta' : 'respostas'}</span>
                          <span className="af-form-meta-item"><Clock size={12} /> {new Date(form.updatedAt).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </div>
                      <div className="af-form-actions" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="af-btn af-btn-ghost af-btn-icon" onClick={() => { setEditingFormId(form.id); setEditorTab('preview'); setCurrentView('editor'); }} title="Visualizar">
                          <Eye size={15} />
                        </button>
                        <button type="button" className="af-btn af-btn-danger-ghost af-btn-icon" onClick={(e) => handleDeleteForm(form.id, e)} title="Excluir">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Paginação */}
              <div className="af-pagination">
                <div className="af-pagination-info">
                  <span>
                    Mostrando {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filteredForms.length)} de {filteredForms.length}
                  </span>
                  <select
                    className="af-pagination-size"
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    aria-label="Itens por página"
                  >
                    <option value={10}>10 por página</option>
                    <option value={15}>15 por página</option>
                    <option value={25}>25 por página</option>
                    <option value={50}>50 por página</option>
                  </select>
                </div>

                {totalPages > 1 && (
                  <div className="af-pagination-controls">
                    <button
                      type="button"
                      className="af-page-btn"
                      disabled={safePage === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      aria-label="Página anterior"
                    >
                      <ChevronLeft size={15} />
                    </button>

                    {pageNumbers.map((item, idx) =>
                      item === '...' ? (
                        <span key={`e-${idx}`} className="af-page-ellipsis">…</span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          className={`af-page-btn${item === safePage ? ' is-active' : ''}`}
                          onClick={() => setPage(item)}
                        >
                          {item}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      className="af-page-btn"
                      disabled={safePage === totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      aria-label="Próxima página"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="af-group-card af-empty-state">
              <div className="af-empty-icon"><FileText size={28} /></div>
              <h3 className="af-empty-title">Nenhum termo de aceite encontrado</h3>
              <p className="af-empty-text">
                {searchQuery ? 'Nenhum termo de aceite corresponde à busca.' : 'Crie seu primeiro termo de aceite para começar.'}
              </p>
              {!searchQuery && (
                <button type="button" className="af-btn af-btn-primary" onClick={handleCreateNewForm}>
                  <Plus size={16} /> Criar Termo de Aceite
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* ══════════════════════════════════════════════════
          EDITOR / BUILDER
          ══════════════════════════════════════════════════ */}
      {currentView === 'editor' && activeForm && (
        <div className="af-editor-wrap">
          {/* Breadcrumb do editor */}
          <div className="af-breadcrumb-row">
            <div className="af-crumb-wrap">
              <span className="af-crumb-group">Configurações</span>
              <span className="af-crumb-sep">/</span>
              <span
                className="af-crumb-group af-crumb-link"
                onClick={() => setCurrentView('list')}
                style={{ cursor: 'pointer' }}
              >
                Termos de aceite
              </span>
              <span className="af-crumb-sep">/</span>
              <span className="af-crumb-current">{activeForm.titulo}</span>
            </div>
          </div>

          {/* Nav do editor */}
          <nav className="af-editor-nav">
            <div className="af-editor-nav-left">
              <button type="button" className="af-btn af-btn-ghost af-btn-sm" onClick={() => setCurrentView('list')}>
                <ArrowLeft size={15} /> Voltar
              </button>
              <div className="af-segmented">
                <button type="button" className={`af-segmented-btn${editorTab === 'builder' ? ' is-active' : ''}`} onClick={() => setEditorTab('builder')}>
                  <Edit3 size={13} /> Editor
                </button>
                <button type="button" className={`af-segmented-btn${editorTab === 'preview' ? ' is-active' : ''}`} onClick={() => setEditorTab('preview')}>
                  <Eye size={13} /> Pré-visualização
                </button>
                <button type="button" className={`af-segmented-btn${editorTab === 'responses' ? ' is-active' : ''}`} onClick={() => setEditorTab('responses')}>
                  <BarChart2 size={13} /> Respostas ({activeForm.responses.length})
                </button>
              </div>
            </div>
            <div className="af-editor-nav-right">
            </div>
          </nav>

          {/* ── BUILDER ── */}
          {editorTab === 'builder' && (
            <div className="af-builder-wrap">
              {/* Painel esquerdo: configurações gerais */}
              <div className="af-builder-sidebar">
                <div className="af-section-label">Termo de Aceite</div>
                <div className="af-group-card">
                  <input
                    type="text"
                    className="af-input-title"
                    placeholder="Título do Termo de Aceite"
                    value={activeForm.titulo}
                    onChange={(e) => updateActiveForm((f) => ({ ...f, titulo: e.target.value }))}
                  />
                  <textarea
                    className="af-input-desc"
                    placeholder="Descrição ou instruções..."
                    rows={2}
                    value={activeForm.descricao}
                    onChange={(e) => updateActiveForm((f) => ({ ...f, descricao: e.target.value }))}
                  />

                  <label className="af-switch-label-wrap">
                    <div>
                      <div className="af-switch-text-main">Status Ativo</div>
                      <div className="af-switch-text-sub">Visível para os participantes</div>
                    </div>
                    <div className="af-switch">
                      <input type="checkbox" checked={activeForm.status === 'active'} onChange={(e) => updateActiveForm((f) => ({ ...f, status: e.target.checked ? 'active' : 'draft' }))} />
                      <span className="af-slider" />
                    </div>
                  </label>

                  <label className="af-switch-label-wrap">
                    <div>
                      <div className="af-switch-text-main">Aceitando Respostas</div>
                      <div className="af-switch-text-sub">Pausa ou retoma a coleta</div>
                    </div>
                    <div className="af-switch">
                      <input type="checkbox" checked={activeForm.aceitandoRespostas} onChange={(e) => updateActiveForm((f) => ({ ...f, aceitandoRespostas: e.target.checked }))} />
                      <span className="af-slider" />
                    </div>
                  </label>

                  <label className="af-switch-label-wrap">
                    <div>
                      <div className="af-switch-text-main">Respostas Anônimas</div>
                      <div className="af-switch-text-sub">Sem identificação do participante</div>
                    </div>
                    <div className="af-switch">
                      <input type="checkbox" checked={activeForm.anonimo} onChange={(e) => updateActiveForm((f) => ({ ...f, anonimo: e.target.checked }))} />
                      <span className="af-slider" />
                    </div>
                  </label>
                </div>

                {/* Tipos de campo disponíveis */}
                <div className="af-section-label" style={{ marginTop: 20 }}>Tipos de Campo</div>
                <div className="af-field-palette">
                  {(Object.entries(TIPO_LABELS) as [TipoCampo, typeof TIPO_LABELS[TipoCampo]][]).map(([tipo, meta]) => {
                    const Icon = meta.icon;
                    return (
                      <div key={tipo} className="af-palette-chip" title={meta.desc}>
                        <Icon size={14} />
                        <span>{meta.label}</span>
                      </div>
                    );
                  })}
                </div>
                <p className="af-palette-hint">Use o botão "+ Campo" dentro de cada seção para adicionar.</p>
              </div>

              {/* Painel central: seções e campos */}
              <div className="af-builder-main">
                {activeForm.secoes.map((secao, secIdx) => (
                  <div key={secao.id} className="af-section-block">
                    {/* Cabeçalho da seção */}
                    <div className="af-section-header">
                      <GripVertical size={16} className="af-section-grip" />
                      <input
                        type="text"
                        className="af-section-title-input"
                        value={secao.titulo}
                        onChange={(e) => handleUpdateSection(secao.id, e.target.value)}
                        placeholder="Título da seção..."
                      />
                      <div className="af-section-header-actions">
                        <button type="button" className="af-btn af-btn-ghost af-btn-icon" onClick={() => handleMoveSectionUp(secIdx)} disabled={secIdx === 0} title="Subir seção">
                          <ChevronUp size={15} />
                        </button>
                        <button type="button" className="af-btn af-btn-ghost af-btn-icon" onClick={() => handleMoveSectionDown(secIdx)} disabled={secIdx === activeForm.secoes.length - 1} title="Descer seção">
                          <ChevronDown size={15} />
                        </button>
                        <button type="button" className="af-btn af-btn-danger-ghost af-btn-icon" onClick={() => handleDeleteSection(secao.id)} title="Remover seção">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Campos da seção */}
                    <div className="af-campos-list">
                      {secao.campos.map((campo, campoIdx) => (
                        <CampoEditor
                          key={campo.id}
                          campo={campo}
                          index={campoIdx}
                          total={secao.campos.length}
                          onUpdate={(partial) => handleUpdateCampo(secao.id, campo.id, partial)}
                          onDelete={() => handleDeleteCampo(secao.id, campo.id)}
                          onMove={(dir) => handleMoveCampo(secao.id, campoIdx, dir)}
                        />
                      ))}
                    </div>

                    {/* Botão adicionar campo com seletor de tipo */}
                    <AddCampoMenu onAdd={(tipo) => handleAddCampo(secao.id, tipo)} />
                  </div>
                ))}

                {/* Botão adicionar seção */}
                <button type="button" className="af-add-section-btn" onClick={handleAddSection}>
                  <Plus size={15} />
                  Adicionar Seção
                </button>

                {/* Ações do editor */}
                <div className="af-editor-footer-actions">
                  <button type="button" className="af-btn af-btn-ghost" onClick={() => setCurrentView('list')}>
                    Cancelar
                  </button>
                  <button type="button" className="af-btn af-btn-primary" onClick={() => { showToast('Termo de aceite salvo.'); setCurrentView('list'); }}>
                    Salvar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── PRÉ-VISUALIZAÇÃO ── */}
          {editorTab === 'preview' && (
            <div className="af-preview-container">
              <div className="af-preview-banner">
                <span>Modo de Teste — visualize como o participante verá o termo de aceite.</span>
                <button type="button" className="af-btn af-btn-ghost af-btn-sm" onClick={() => { setPreviewAnswers({}); setPreviewSubmitted(false); }}>
                  <RotateCcw size={13} /> Reiniciar
                </button>
              </div>

              {!previewSubmitted ? (
                <form className="af-preview-card" onSubmit={handlePreviewSubmit}>
                  <div className="af-preview-header">
                    <h2 className="af-preview-title">{activeForm.titulo}</h2>
                    {activeForm.descricao && <p className="af-preview-desc">{activeForm.descricao}</p>}
                  </div>

                  {activeForm.secoes.map((secao) => (
                    <div key={secao.id} className="af-preview-section">
                      <h3 className="af-preview-section-title">{secao.titulo}</h3>
                      {secao.campos.map((campo) => (
                        <PreviewCampo
                          key={campo.id}
                          campo={campo}
                          value={previewAnswers[campo.id]}
                          onChange={(val) => setPreviewAnswers((prev) => ({ ...prev, [campo.id]: val }))}
                        />
                      ))}
                    </div>
                  ))}

                  <div className="af-preview-submit-row">
                    <button type="submit" className="af-btn af-btn-primary" style={{ padding: '0 28px', height: 42 }}>
                      Enviar Resposta
                    </button>
                  </div>
                </form>
              ) : (
                <div className="af-preview-card af-success-card">
                  <div className="af-success-icon"><Check size={34} /></div>
                  <h3 className="af-success-title">Termo de Aceite Enviado!</h3>
                  <p className="af-success-desc">Termo de aceite enviado com sucesso. Os dados foram computados.</p>
                  <button type="button" className="af-btn af-btn-secondary" onClick={() => { setPreviewAnswers({}); setPreviewSubmitted(false); }}>
                    Enviar Outra Resposta
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── RESPOSTAS ── */}
          {editorTab === 'responses' && (
            <div>
              <div className="af-section-label">Respostas Coletadas ({activeForm.responses.length})</div>
              {activeForm.responses.length > 0 ? (
                <div className="af-responses-list">
                  {activeForm.responses.map((resp, i) => {
                    const allCampos = activeForm.secoes.flatMap((s) => s.campos);
                    return (
                      <div key={resp.id} className="af-response-card">
                        <div className="af-response-header">
                          <span style={{ fontSize: 14, fontWeight: 600 }}>Submissão #{activeForm.responses.length - i}</span>
                          <span className="af-response-date">{new Date(resp.submittedAt).toLocaleString('pt-BR')}</span>
                        </div>
                        {allCampos.filter((c) => c.tipo !== 'aviso' && c.tipo !== 'titulo' && c.tipo !== 'botao').map((campo) => {
                          const val = resp.answers[campo.id];
                          let display = '—';
                          if (val !== undefined && val !== null && val !== '' && val !== false) {
                            display = Array.isArray(val) ? val.join(', ') : val === true ? '✓ Confirmado' : String(val);
                          }
                          return (
                            <div key={campo.id} className="af-response-qa">
                              <div className="af-response-q">{campo.rotulo}</div>
                              <div className="af-response-a">{display}</div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="af-group-card af-empty-state">
                  <div className="af-empty-icon"><BarChart2 size={28} /></div>
                  <h3 className="af-empty-title">Sem respostas ainda</h3>
                  <p className="af-empty-text">As respostas aparecerão aqui assim que os participantes preencherem o termo de aceite.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════
// COMPONENTE: Editor de um campo individual
// ════════════════════════════════════════════════════════════════════
interface CampoEditorProps {
  campo: AdminCampo;
  index: number;
  total: number;
  onUpdate: (partial: Partial<AdminCampo>) => void;
  onDelete: () => void;
  onMove: (dir: 'up' | 'down') => void;
}

const CampoEditor: React.FC<CampoEditorProps> = ({ campo, index, total, onUpdate, onDelete, onMove }) => {
  const Icon = TIPO_LABELS[campo.tipo].icon;
  const isChoice = campo.tipo === 'unica' || campo.tipo === 'multipla';
  const isAviso = campo.tipo === 'aviso';
  const isTitulo = campo.tipo === 'titulo';
  const isInfo = isAviso || isTitulo;
  const hasOpcoes = isChoice;

  return (
    <div className="af-field-card">
      <div className="af-field-header">
        <div className="af-field-header-left">
          <span className="af-field-type-badge">
            <Icon size={13} />
            {TIPO_LABELS[campo.tipo].label}
          </span>
        </div>

        <div className="af-field-header-right">
          {/* Tipo */}
          <select
            className="af-field-type-select"
            value={campo.tipo}
            onChange={(e) => onUpdate({ tipo: e.target.value as TipoCampo })}
          >
            {(Object.entries(TIPO_LABELS) as [TipoCampo, typeof TIPO_LABELS[TipoCampo]][]).map(([t, m]) => (
              <option key={t} value={t}>{m.label}</option>
            ))}
          </select>

          {/* Mover */}
          <button type="button" className="af-btn af-btn-ghost af-btn-icon" disabled={index === 0} onClick={() => onMove('up')} title="Subir">
            <ChevronUp size={14} />
          </button>
          <button type="button" className="af-btn af-btn-ghost af-btn-icon" disabled={index === total - 1} onClick={() => onMove('down')} title="Descer">
            <ChevronDown size={14} />
          </button>
          <button type="button" className="af-btn af-btn-danger-ghost af-btn-icon" onClick={onDelete} title="Excluir campo">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="af-field-body">
        {/* Rótulo */}
        <input
          type="text"
          className="af-field-label-input"
          placeholder={isAviso ? 'Título do aviso (opcional)' : isTitulo ? 'Texto do sub-título...' : 'Rótulo do campo...'}
          value={campo.rotulo}
          onChange={(e) => onUpdate({ rotulo: e.target.value })}
        />

        {/* Ajuda (não para aviso/titulo/botao) */}
        {!isInfo && campo.tipo !== 'botao' && (
          <input
            type="text"
            className="af-field-helper-input"
            placeholder="Instrução adicional (opcional)..."
            value={campo.ajuda || ''}
            onChange={(e) => onUpdate({ ajuda: e.target.value })}
          />
        )}

        {/* Texto do aviso */}
        {isAviso && (
          <textarea
            className="af-field-label-input"
            rows={3}
            style={{ marginTop: 6 }}
            placeholder="Conteúdo do aviso (um parágrafo por linha)..."
            value={(campo.texto || []).join('\n')}
            onChange={(e) => onUpdate({ texto: e.target.value.split('\n') })}
          />
        )}

        {/* Opções para escolha única / múltipla */}
        {hasOpcoes && (
          <div className="af-options-list">
            {(campo.opcoes || []).map((opt, optIdx) => (
              <div key={optIdx} className="af-option-row">
                <div className={campo.tipo === 'unica' ? 'af-option-radio-visual' : 'af-option-checkbox-visual'} />
                <input
                  type="text"
                  className="af-option-input"
                  value={opt}
                  onChange={(e) => {
                    const newOpts = [...(campo.opcoes || [])];
                    newOpts[optIdx] = e.target.value;
                    onUpdate({ opcoes: newOpts });
                  }}
                />
                {(campo.opcoes || []).length > 1 && (
                  <button type="button" className="af-btn af-btn-ghost af-btn-icon" onClick={() => onUpdate({ opcoes: (campo.opcoes || []).filter((_, i) => i !== optIdx) })} title="Remover opção">
                    <X size={13} />
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="af-btn af-btn-secondary af-btn-sm" style={{ alignSelf: 'flex-start', marginTop: 4 }} onClick={() => onUpdate({ opcoes: [...(campo.opcoes || []), `Opção ${(campo.opcoes || []).length + 1}`] })}>
              <Plus size={13} /> Adicionar Opção
            </button>
          </div>
        )}
      </div>

      {/* Rodapé com switches */}
      {campo.tipo !== 'titulo' && campo.tipo !== 'botao' && (
        <div className="af-field-footer">
          <div className="af-field-footer-switches">
            {campo.tipo !== 'aviso' && (
              <label className="af-field-switch-inline">
                <div className="af-switch af-switch--sm">
                  <input type="checkbox" checked={!!campo.obrigatorio} onChange={(e) => onUpdate({ obrigatorio: e.target.checked })} />
                  <span className="af-slider" />
                </div>
                <span>Obrigatório</span>
              </label>
            )}

            {campo.tipo === 'texto' && (
              <label className="af-field-switch-inline">
                <div className="af-switch af-switch--sm">
                  <input type="checkbox" checked={!!campo.curto} onChange={(e) => onUpdate({ curto: e.target.checked })} />
                  <span className="af-slider" />
                </div>
                <span>Campo curto</span>
              </label>
            )}

            {isAviso && (
              <label className="af-field-switch-inline">
                <div className="af-switch af-switch--sm">
                  <input type="checkbox" checked={campo.destaque === 'risco'} onChange={(e) => onUpdate({ destaque: e.target.checked ? 'risco' : undefined })} />
                  <span className="af-slider" />
                </div>
                <span>Alerta de risco</span>
              </label>
            )}

            {campo.tipo === 'confirmacao' && (
              <label className="af-field-switch-inline">
                <div className="af-switch af-switch--sm">
                  <input type="checkbox" checked={!!campo.carimbo} onChange={(e) => onUpdate({ carimbo: e.target.checked })} />
                  <span className="af-slider" />
                </div>
                <span>Registrar timestamp</span>
              </label>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════
// COMPONENTE: Menu de adicionar campo
// ════════════════════════════════════════════════════════════════════
const AddCampoMenu: React.FC<{ onAdd: (tipo: TipoCampo) => void }> = ({ onAdd }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Tipos agrupados
  const GRUPOS: { label: string; tipos: TipoCampo[] }[] = [
    { label: 'Entrada de dados', tipos: ['texto', 'data', 'hora', 'auto'] },
    { label: 'Escolha', tipos: ['unica', 'multipla', 'confirmacao'] },
    { label: 'Estrutura', tipos: ['titulo', 'aviso', 'botao'] },
  ];

  return (
    <div className="af-add-campo-wrap" ref={ref}>
      <button type="button" className="af-add-campo-btn" onClick={() => setOpen(!open)}>
        <Plus size={14} /> Campo
      </button>
      {open && (
        <div className="af-add-campo-menu">
          {GRUPOS.map((grupo) => (
            <div key={grupo.label}>
              <div className="af-menu-group-label">{grupo.label}</div>
              {grupo.tipos.map((tipo) => {
                const meta = TIPO_LABELS[tipo];
                const Icon = meta.icon;
                return (
                  <button key={tipo} type="button" className="af-menu-item" onClick={() => { onAdd(tipo); setOpen(false); }}>
                    <Icon size={14} />
                    <div>
                      <div className="af-menu-item-label">{meta.label}</div>
                      <div className="af-menu-item-desc">{meta.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════
// COMPONENTE: Preview de um campo (modo de visualização/teste)
// ════════════════════════════════════════════════════════════════════
const PreviewCampo: React.FC<{ campo: AdminCampo; value: any; onChange: (v: any) => void }> = ({ campo, value, onChange }) => {
  if (campo.tipo === 'aviso') {
    const isRisco = campo.destaque === 'risco';
    return (
      <div className={`af-preview-aviso${isRisco ? ' is-risco' : ''}`}>
        {isRisco ? <AlertTriangle size={18} /> : <Info size={18} />}
        <div>
          {campo.rotulo && <b>{campo.rotulo}</b>}
          {(campo.texto || []).map((t, i) => <p key={i}>{t}</p>)}
        </div>
      </div>
    );
  }

  if (campo.tipo === 'titulo') {
    return <h4 className="af-preview-subtitulo">{campo.rotulo}</h4>;
  }

  if (campo.tipo === 'botao') {
    return <button type="button" className="af-btn af-btn-secondary af-btn-sm" style={{ marginBottom: 12 }}><Plus size={14} /> {campo.rotulo}</button>;
  }

  return (
    <div className="af-preview-field">
      {(campo.tipo !== 'confirmacao') && (
        <label className="af-preview-field-label">
          {campo.rotulo}
          {campo.obrigatorio && <span className="af-preview-req">*</span>}
        </label>
      )}
      {campo.ajuda && <p className="af-preview-field-helper">{campo.ajuda}</p>}

      {/* texto / auto */}
      {(campo.tipo === 'texto' || campo.tipo === 'auto') && (
        campo.curto !== false && campo.tipo !== 'texto' || campo.curto
          ? <input type="text" className="af-preview-input" readOnly={campo.auto} placeholder={campo.auto ? 'Preenchido automaticamente' : 'Digite aqui...'} value={value || ''} onChange={(e) => onChange(e.target.value)} />
          : <textarea className="af-preview-input" rows={3} value={value || ''} onChange={(e) => onChange(e.target.value)} />
      )}

      {/* data */}
      {campo.tipo === 'data' && <input type="date" className="af-preview-input" value={value || ''} onChange={(e) => onChange(e.target.value)} />}

      {/* hora */}
      {campo.tipo === 'hora' && <input type="time" className="af-preview-input" value={value || ''} onChange={(e) => onChange(e.target.value)} />}

      {/* unica */}
      {campo.tipo === 'unica' && (
        <div className="af-preview-options">
          {(campo.opcoes || []).map((opt) => (
            <label key={opt} className={`af-preview-option-label${value === opt ? ' is-selected' : ''}`}>
              <input type="radio" name={campo.id} value={opt} checked={value === opt} onChange={() => onChange(opt)} style={{ accentColor: 'var(--af-blue)' }} />
              {opt}
            </label>
          ))}
        </div>
      )}

      {/* multipla */}
      {campo.tipo === 'multipla' && (
        <div className="af-preview-options">
          {(campo.opcoes || []).map((opt) => {
            const sel: string[] = Array.isArray(value) ? value : [];
            const checked = sel.includes(opt);
            return (
              <label key={opt} className={`af-preview-option-label${checked ? ' is-selected' : ''}`}>
                <input type="checkbox" value={opt} checked={checked} onChange={(e) => onChange(e.target.checked ? [...sel, opt] : sel.filter((x) => x !== opt))} style={{ accentColor: 'var(--af-blue)' }} />
                {opt}
              </label>
            );
          })}
        </div>
      )}

      {/* confirmacao */}
      {campo.tipo === 'confirmacao' && (
        <label className={`af-preview-confirma${value ? ' is-on' : ''}`}>
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} style={{ accentColor: 'var(--af-blue)' }} />
          <span className="af-confirma-marca">{value && <Check size={13} strokeWidth={3} />}</span>
          <span>
            {campo.rotulo}
            {campo.obrigatorio && <span className="af-preview-req"> *</span>}
          </span>
        </label>
      )}
    </div>
  );
};

export default AdminTermoAceite;
