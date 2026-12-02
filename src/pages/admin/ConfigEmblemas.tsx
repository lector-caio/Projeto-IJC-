import React, { useMemo, useRef, useState } from 'react';
import { ConfirmDialog, Modal, fmt, isSafeImageSrc, prepareImage, useAdminToast } from './adminUi';
import { EmptyState, ModuleError } from './PageHeader';
import { NOT_AVAILABLE, asArray, useLoja } from './lojaStore';
import type { LojaBadge, LojaResult } from '../../types/loja-recompensas';

const PRESET_EMOJIS = ['🏆', '🥇', '🚀', '⭐', '🎯', '📚', '💡', '🔥', '💎'];
const DEFAULT_ICON = '🏅';

/** Visual do emblema: imagem (upload), letra 'L' ou emoji. */
const BadgeVisual: React.FC<{ icon: string; name: string }> = ({ icon, name }) => {
  if (icon === 'L' || icon === 'l' || icon === 'lector') {
    return <span style={{ fontSize: '3.5rem', fontWeight: 400, color: '#334155', fontFamily: 'system-ui, sans-serif' }}>L</span>;
  }
  if (isSafeImageSrc(icon)) {
    return <img src={icon} alt={`Emblema ${name}`} style={{ maxHeight: '110px', maxWidth: '110px', objectFit: 'contain' }} loading="lazy" />;
  }
  return <span aria-hidden="true" style={{ fontSize: '3.5rem', lineHeight: 1 }}>{icon || DEFAULT_ICON}</span>;
};

const BadgeModal: React.FC<{ badge?: LojaBadge; onClose: () => void; onDelete: (b: LojaBadge) => void }> = ({ badge, onClose, onDelete }) => {
  const { api } = useLoja();
  const toast = useAdminToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [icon, setIcon] = useState(badge?.icon ?? '');
  const [name, setName] = useState(badge?.name ?? '');
  const [min, setMin] = useState(badge ? String(badge.minPoints) : '');
  const [desc, setDesc] = useState(badge?.description ?? '');
  const [errors, setErrors] = useState<{ name?: string; min?: string; desc?: string }>({});
  const [formError, setFormError] = useState('');

  const hasCustomMedia = Boolean(icon && icon.trim().length > 0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const dataUrl = await prepareImage(f);
      setIcon(dataUrl);
      setFormError('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Falha ao processar a imagem.');
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    const m = Number(min);
    if (!name.trim()) er.name = 'Informe o nome.';
    if (!Number.isInteger(m) || m <= 0) er.min = 'Informe um inteiro maior que 0.';
    if (!desc.trim()) er.desc = 'Informe a descrição.';
    setErrors(er);
    setFormError('');
    if (Object.keys(er).length) return;
    const data = { name: name.trim(), description: desc.trim(), minPoints: m, icon: icon || DEFAULT_ICON };
    const res: LojaResult = badge ? (api?.updateBadge?.(badge.id, data) ?? NOT_AVAILABLE) : (api?.addBadge?.(data) ?? NOT_AVAILABLE);
    if (!res.success) { setFormError(res.message); toast.push(res.message, 'error'); return; }
    toast.push(badge ? 'Emblema atualizado com sucesso!' : 'Emblema criado com sucesso!');
    onClose();
  };

  return (
    <Modal
      title={badge ? 'Editar emblema' : 'Criar novo emblema'}
      size="md"
      onClose={onClose}
      footer={(
        <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            {badge && (
              <button
                type="button"
                className="adm-btn"
                style={{ borderRadius: '9999px', padding: '0.6rem 1.4rem', color: '#ef4444', borderColor: '#fecaca', background: '#fef2f2', fontSize: '0.85rem' }}
                onClick={() => onDelete(badge)}
              >
                Excluir Emblema
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="adm-btn is-ghost"
              style={{ borderRadius: '9999px', padding: '0.6rem 1.5rem', fontSize: '0.85rem' }}
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="adm-badge-form"
              className="adm-btn is-primary"
              style={{ borderRadius: '9999px', padding: '0.6rem 2rem', fontWeight: 700, fontSize: '0.85rem', background: 'var(--adm-orange, #ea580c)', color: '#fff' }}
            >
              Salvar
            </button>
          </div>
        </div>
      )}
    >
      <form id="adm-badge-form" onSubmit={submit} noValidate className="adm-form">
        {/* Upload de Imagem ou Preview */}
        <div className="adm-field" style={{ marginBottom: '1rem' }}>
          <label className="adm-label" style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginBottom: '0.35rem', display: 'block' }}>
            IMAGEM DO EMBLEMA
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/gif,image/webp"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />

          {hasCustomMedia ? (
            <div>
              <div
                style={{
                  height: '110px',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #fff8f2, #ffe4cc)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  padding: '6px'
                }}
              >
                <BadgeVisual icon={icon} name={name || 'Preview'} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.45rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="adm-btn is-ghost is-sm"
                  style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem', borderRadius: '4px' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Alterar imagem
                </button>
                <button
                  type="button"
                  className="adm-btn is-ghost is-sm is-danger-text"
                  style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem', borderRadius: '4px', color: '#ef4444', borderColor: '#fecaca' }}
                  onClick={() => setIcon('')}
                >
                  Remover
                </button>
              </div>
            </div>
          ) : (
            <div
              className="image-upload-dashed"
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '0.25rem', color: '#94a3b8' }}>
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>Clique para selecionar imagem</span>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>PNG, JPG ou GIF</span>
            </div>
          )}

          {/* Seleção rápida de ícone padrão */}
          <div style={{ marginTop: '0.65rem' }}>
            <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginBottom: '0.35rem', fontWeight: 700 }}>
              OU ESCOLHA UM ÍCONE PADRÃO:
            </span>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {PRESET_EMOJIS.map((em) => (
                <button
                  type="button"
                  key={em}
                  className={`adm-btn is-ghost${icon === em ? ' is-active' : ''}`}
                  style={{
                    padding: '0.2rem 0.5rem',
                    fontSize: '1rem',
                    borderRadius: '6px',
                    borderColor: icon === em ? 'var(--adm-orange, #ea580c)' : '#e2e8f0',
                    background: icon === em ? '#fff8f5' : '#fff'
                  }}
                  onClick={() => setIcon(em)}
                  aria-label={`Ícone ${em}`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Nome do Emblema */}
        <div className="adm-field" style={{ marginTop: '1rem' }}>
          <label className="adm-label" htmlFor="bd-name" style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569' }}>
            NOME DO EMBLEMA
          </label>
          <input
            id="bd-name"
            className="adm-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Emblema Especialista Lector"
            aria-invalid={!!errors.name}
            data-autofocus
            style={{ padding: '0.55rem 0.85rem' }}
          />
          {errors.name && <span className="adm-error">{errors.name}</span>}
        </div>

        {/* Pontuação Mínima */}
        <div className="adm-field" style={{ marginTop: '1rem' }}>
          <label className="adm-label" htmlFor="bd-min" style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569' }}>
            PONTUAÇÃO MÍNIMA HISTÓRICA (PTS)
          </label>
          <input
            id="bd-min"
            type="number"
            min={1}
            step={1}
            className="adm-input is-narrow"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            placeholder="Ex: 500"
            aria-invalid={!!errors.min}
            style={{ maxWidth: '180px', padding: '0.55rem 0.85rem' }}
          />
          {errors.min && <span className="adm-error">{errors.min}</span>}
        </div>

        {/* Descrição */}
        <div className="adm-field" style={{ marginTop: '1rem' }}>
          <label className="adm-label" htmlFor="bd-desc" style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569' }}>
            DESCRIÇÃO DO EMBLEMA
          </label>
          <textarea
            id="bd-desc"
            className="adm-input"
            rows={3}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Concedido ao atingir a pontuação..."
            aria-invalid={!!errors.desc}
            style={{ padding: '0.55rem 0.85rem', resize: 'vertical' }}
          />
          {errors.desc && <span className="adm-error">{errors.desc}</span>}
        </div>
        {formError && <div className="adm-alert" role="alert">{formError}</div>}
      </form>
    </Modal>
  );
};

type Dialog = { kind: 'badge'; id?: string } | { kind: 'confirm'; badge: LojaBadge } | null;

/** Gamificação › Emblemas: Painel administrativo de cadastro de emblemas (Cards com CRUD idêntico à referência). */
export const ConfigEmblemas: React.FC = () => {
  const { api, error, version } = useLoja();
  const toast = useAdminToast();
  const [dialog, setDialog] = useState<Dialog>(null);

  const state = useMemo(() => {
    if (!api) return null;
    const list = asArray<LojaBadge>(api.getBadges?.());
    return { badges: [...list].sort((a, b) => a.minPoints - b.minPoints) };
  }, [api, version]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error || !api || !state) return <ModuleError message={error ?? 'Não foi possível carregar os emblemas.'} />;
  const { badges } = state;
  const editing = dialog?.kind === 'badge' && dialog.id ? badges.find((b) => b.id === dialog.id) : undefined;

  const doDelete = (b: LojaBadge) => {
    const res = api.deleteBadge?.(b.id) ?? NOT_AVAILABLE;
    setDialog(null);
    toast.push(res.success ? 'Emblema excluído com sucesso!' : res.message, res.success ? 'success' : 'error');
  };

  return (
    <div>
      {/* Botão de Criação de Emblema (Padrão Circular Lector) */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '2rem' }}>
        <button
          type="button"
          className="add-circle-btn"
          onClick={() => setDialog({ kind: 'badge' })}
          title="Criar Emblema"
          aria-label="Criar Emblema"
        >
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>Criar Emblema</span>
      </div>

      {/* Seção Emblemas Cadastrados */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>Emblemas Cadastrados</h2>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '4px 0 0 0' }}>Emblemas concedidos aos colaboradores conforme atingem a pontuação mínima histórica.</p>
          </div>
          <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
            Total: <span style={{ color: 'var(--adm-orange, #ea580c)', fontWeight: 700 }}>{badges.length}</span> emblemas
          </div>
        </div>

        {badges.length === 0 ? (
          <EmptyState title="Nenhum emblema cadastrado" text="Clique no botão acima para criar o primeiro emblema." />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
            {badges.map((b) => (
              <div key={b.id} className="lector-reward-card" style={{ position: 'relative' }}>
                <div className="card-img-wrapper">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                    <BadgeVisual icon={b.icon} name={b.name} />
                  </div>
                  <div style={{ position: 'absolute', top: '8px', right: '8px', zIndex: 10 }}>
                    <button
                      type="button"
                      className="carousel-action-btn"
                      title="Editar Emblema"
                      aria-label={`Editar emblema ${b.name}`}
                      onClick={() => setDialog({ kind: 'badge', id: b.id })}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="card-info" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h3 className="reward-name">{b.name}</h3>
                  <p className="reward-desc" title={b.description}>{b.description}</p>
                  <div className="reward-price">{b.minPoints.toLocaleString('pt-BR')} pontos</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {dialog?.kind === 'badge' && (
        <BadgeModal key={dialog.id ?? 'new'} badge={editing} onClose={() => setDialog(null)} onDelete={(b) => setDialog({ kind: 'confirm', badge: b })} />
      )}
      {dialog?.kind === 'confirm' && (
        <ConfirmDialog
          title="Excluir emblema"
          message={`Tem certeza que deseja excluir "${dialog.badge.name}"? Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          danger
          onCancel={() => setDialog({ kind: 'badge', id: dialog.badge.id })}
          onConfirm={() => doDelete(dialog.badge)}
        />
      )}
    </div>
  );
};

export default ConfigEmblemas;
