import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface UserApproval {
  id: string;
  email: string;
  full_name: string;
  company?: string;
  status: 'pending' | 'approved' | 'rejected';
  access_days: number;
  created_at: string;
  approved_at?: string;
  expires_at?: string;
}

export const UsuariosSection: React.FC = () => {
  const [users, setUsers] = useState<UserApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');
  const [customDays, setCustomDays] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState<string>('');
  const [editingExpiry, setEditingExpiry] = useState<Record<string, string>>({});

  // Modal / Form de Novo Cadastro
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newPassword, setNewPassword] = useState('123456');
  const [newAccessDays, setNewAccessDays] = useState(7);
  const [newAutoApprove, setNewAutoApprove] = useState(true);
  const [creatingUser, setCreatingUser] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_approvals')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar usuários:', error);
      } else if (data) {
        setUsers(data as UserApproval[]);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newFullName.trim();
    const email = newEmail.trim().toLowerCase();
    const company = newCompany.trim();
    const pass = newPassword.trim();
    const days = Number(newAccessDays) || 7;

    if (!name || !email || !pass) {
      alert('Por favor, preencha Nome, E-mail e Senha.');
      return;
    }

    if (pass.length < 6) {
      alert('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    setCreatingUser(true);
    setNotice('');

    try {
      // 1. Cadastra no Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password: pass,
        options: {
          data: {
            full_name: name,
            company: company || null,
          },
        },
      });

      if (authError && !authError.message.includes('already registered')) {
        alert('Erro ao criar login no Supabase Auth: ' + authError.message);
        setCreatingUser(false);
        return;
      }

      // 2. Calcula datas caso auto-aprovado
      const now = new Date();
      const expiresAt = newAutoApprove
        ? new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString()
        : null;

      // 3. Insere ou atualiza na tabela user_approvals
      const { error: dbError } = await supabase.from('user_approvals').upsert(
        {
          email,
          full_name: name,
          company: company || null,
          user_id: authData?.user?.id || null,
          status: newAutoApprove ? 'approved' : 'pending',
          access_days: days,
          created_at: now.toISOString(),
          approved_at: newAutoApprove ? now.toISOString() : null,
          expires_at: expiresAt,
        },
        { onConflict: 'email' }
      );

      if (dbError) {
        alert('Erro ao salvar no banco: ' + dbError.message);
        setCreatingUser(false);
        return;
      }

      if (newAutoApprove) {
        sendApprovalEmail(email, name, days);
      }

      setNotice(
        `Usuário ${email} cadastrado com sucesso! ${
          newAutoApprove
            ? `Acesso de ${days} dias liberado e e-mail de acesso enviado.`
            : 'Ficou com status Pendente para aprovação posterior.'
        }`
      );

      // Limpa campos e fecha modal
      setNewFullName('');
      setNewEmail('');
      setNewCompany('');
      setNewPassword('123456');
      setNewAccessDays(7);
      setNewAutoApprove(true);
      setShowCreateModal(false);

      await fetchUsers();
    } catch (err: any) {
      alert('Erro inesperado: ' + err.message);
    } finally {
      setCreatingUser(false);
    }
  };

  const sendApprovalEmail = async (email: string, fullName: string, accessDays: number) => {
    try {
      const res = await fetch('/api/send-approval-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, fullName, accessDays }),
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error('Erro ao disparar e-mail de aprovação:', err);
      return null;
    }
  };

  const handleApprove = async (user: UserApproval) => {
    const days = customDays[user.id] || user.access_days || 7;
    setActionLoading(user.id);
    setNotice('');

    const now = new Date();
    const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString();

    try {
      const { error } = await supabase
        .from('user_approvals')
        .update({
          status: 'approved',
          access_days: days,
          approved_at: now.toISOString(),
          expires_at: expiresAt,
        })
        .eq('id', user.id);

      if (error) {
        alert('Erro ao aprovar: ' + error.message);
      } else {
        // Dispara e-mail profissional com link de login
        sendApprovalEmail(user.email, user.full_name, days);
        setNotice(`Usuário ${user.email} aprovado com sucesso por ${days} dias! E-mail com instruções e link de acesso enviado.`);
        await fetchUsers();
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleResendEmail = async (user: UserApproval) => {
    setActionLoading(user.id);
    setNotice('');
    try {
      const res = await sendApprovalEmail(user.email, user.full_name, user.access_days || 7);
      if (res?.success) {
        setNotice(`E-mail de acesso reenviado com sucesso para ${user.email}!`);
      } else {
        setNotice(`Falha ou resposta do servidor de e-mail para ${user.email}.`);
      }
    } catch (e: any) {
      alert('Erro ao reenviar e-mail: ' + e.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleExtendDays = async (user: UserApproval, additionalDays: number) => {
    setActionLoading(user.id);
    setNotice('');

    const currentExpiry = user.expires_at ? new Date(user.expires_at) : new Date();
    const baseDate = currentExpiry > new Date() ? currentExpiry : new Date();
    const newExpiresAt = new Date(baseDate.getTime() + additionalDays * 24 * 60 * 60 * 1000).toISOString();
    const newTotalDays = (user.access_days || 7) + additionalDays;

    try {
      const { error } = await supabase
        .from('user_approvals')
        .update({
          status: 'approved',
          access_days: newTotalDays,
          expires_at: newExpiresAt,
        })
        .eq('id', user.id);

      if (error) {
        alert('Erro ao estender dias: ' + error.message);
      } else {
        setNotice(`Acesso de ${user.email} estendido em +${additionalDays} dias.`);
        // Update the editing field too so the input reflects the new date
        const localStr = new Date(newExpiresAt).toISOString().slice(0, 16);
        setEditingExpiry(prev => ({ ...prev, [user.id]: localStr }));
        await fetchUsers();
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleSetCustomExpiry = async (user: UserApproval) => {
    const rawValue = editingExpiry[user.id];
    if (!rawValue) {
      alert('Por favor, informe uma data de expiração.');
      return;
    }
    const newExpiresAt = new Date(rawValue).toISOString();
    // Calculate days from now
    const diffMs = new Date(newExpiresAt).getTime() - Date.now();
    const diffDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));

    setActionLoading(user.id);
    setNotice('');
    try {
      const { error } = await supabase
        .from('user_approvals')
        .update({
          status: 'approved',
          access_days: diffDays,
          expires_at: newExpiresAt,
        })
        .eq('id', user.id);

      if (error) {
        alert('Erro ao salvar data: ' + error.message);
      } else {
        setNotice(`Data de expiração de ${user.email} atualizada para ${new Date(newExpiresAt).toLocaleString('pt-BR')}.`);
        await fetchUsers();
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (user: UserApproval) => {
    if (!confirm(`Deseja realmente recusar o acesso de ${user.email}?`)) return;
    setActionLoading(user.id);

    try {
      const { error } = await supabase
        .from('user_approvals')
        .update({ status: 'rejected' })
        .eq('id', user.id);

      if (error) {
        alert('Erro ao rejeitar: ' + error.message);
      } else {
        await fetchUsers();
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (filter === 'pending') return u.status === 'pending';
    if (filter === 'approved') return u.status === 'approved';
    return true;
  });

  const formatDate = (d?: string) => {
    if (!d) return '-';
    return new Date(d).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '24px', maxWidth: '1200px', margin: '0 auto', color: '#111' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #ddd', paddingBottom: '16px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '22px', margin: '0 0 4px 0', fontWeight: 'bold' }}>Painel de Usuários & Aprovações • Lector</h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>Cadastre novos usuários, aprove solicitações e controle os períodos de acesso (padrão 7 dias).</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowCreateModal(true)}
            style={{ padding: '8px 16px', background: '#000', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
          >
            + Cadastrar Usuário
          </button>
          <button
            onClick={fetchUsers}
            style={{ padding: '8px 14px', background: '#333', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
          >
            Atualizar Lista
          </button>
        </div>
      </div>

      {notice && (
        <div style={{ padding: '12px 16px', background: '#e6fffa', border: '1px solid #38b2ac', color: '#234e52', marginBottom: '16px', fontSize: '14px' }}>
          {notice}
        </div>
      )}

      {/* ─── MODAL DE NOVO CADASTRO PELO ADMIN ─── */}
      {showCreateModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', padding: '24px', width: '100%', maxWidth: '480px', border: '1px solid #ccc', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
            <h2 style={{ fontSize: '18px', margin: '0 0 16px 0', fontWeight: 'bold', borderBottom: '1px solid #eee', paddingBottom: '8px' }}>
              Novo Cadastro de Usuário
            </h2>

            <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Nome Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: João da Silva"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box', border: '1px solid #ccc', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>E-mail *</label>
                <input
                  type="email"
                  required
                  placeholder="Ex: joao@empresa.com.br"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box', border: '1px solid #ccc', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Empresa / Organização</label>
                <input
                  type="text"
                  placeholder="Ex: Lector Tecnologia"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  style={{ width: '100%', padding: '8px', boxSizing: 'border-box', border: '1px solid #ccc', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Senha Inicial *</label>
                  <input
                    type="text"
                    required
                    placeholder="Mínimo 6 dígitos"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{ width: '100%', padding: '8px', boxSizing: 'border-box', border: '1px solid #ccc', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Dias de Acesso</label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={newAccessDays}
                    onChange={(e) => setNewAccessDays(parseInt(e.target.value) || 7)}
                    style={{ width: '100%', padding: '8px', boxSizing: 'border-box', border: '1px solid #ccc', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ marginTop: '4px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={newAutoApprove}
                    onChange={(e) => setNewAutoApprove(e.target.checked)}
                  />
                  <span><strong>Aprovar acesso imediatamente</strong> (inicia contagem de dias agora)</span>
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px', borderTop: '1px solid #eee', paddingTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={creatingUser}
                  style={{ padding: '8px 14px', background: '#eee', color: '#333', border: '1px solid #ccc', cursor: 'pointer', fontSize: '13px' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creatingUser}
                  style={{ padding: '8px 18px', background: '#000', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
                >
                  {creatingUser ? 'Salvando...' : 'Salvar Cadastro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── FILTROS ─── */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button
          onClick={() => setFilter('all')}
          style={{ padding: '6px 14px', background: filter === 'all' ? '#111' : '#eee', color: filter === 'all' ? '#fff' : '#111', border: 'none', cursor: 'pointer', fontSize: '13px' }}
        >
          Todos ({users.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          style={{ padding: '6px 14px', background: filter === 'pending' ? '#111' : '#eee', color: filter === 'pending' ? '#fff' : '#111', border: 'none', cursor: 'pointer', fontSize: '13px' }}
        >
          Pendentes ({users.filter(u => u.status === 'pending').length})
        </button>
        <button
          onClick={() => setFilter('approved')}
          style={{ padding: '6px 14px', background: filter === 'approved' ? '#111' : '#eee', color: filter === 'approved' ? '#fff' : '#111', border: 'none', cursor: 'pointer', fontSize: '13px' }}
        >
          Aprovados ({users.filter(u => u.status === 'approved').length})
        </button>
      </div>

      {loading ? (
        <p style={{ fontSize: '14px', color: '#666' }}>Carregando cadastros...</p>
      ) : filteredUsers.length === 0 ? (
        <div style={{ padding: '32px', background: '#f9f9f9', border: '1px dashed #ccc', textAlign: 'center', color: '#666' }}>
          Nenhum cadastro encontrado neste filtro.
        </div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left', border: '1px solid #ccc' }}>
          <thead>
            <tr style={{ background: '#f0f0f0', borderBottom: '1px solid #ccc' }}>
              <th style={{ padding: '10px 12px' }}>Nome</th>
              <th style={{ padding: '10px 12px' }}>E-mail</th>
              <th style={{ padding: '10px 12px' }}>Empresa</th>
              <th style={{ padding: '10px 12px' }}>Status</th>
              <th style={{ padding: '10px 12px' }}>Data Cadastro</th>
              <th style={{ padding: '10px 12px' }}>Dias de Acesso</th>
              <th style={{ padding: '10px 12px' }}>Expira em</th>
              <th style={{ padding: '10px 12px', textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => {
              const isExpired = user.expires_at ? new Date(user.expires_at) < new Date() : false;

              return (
                <tr key={user.id} style={{ borderBottom: '1px solid #eee', background: user.status === 'pending' ? '#fffdf5' : '#fff' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 'bold' }}>{user.full_name}</td>
                  <td style={{ padding: '10px 12px' }}>{user.email}</td>
                  <td style={{ padding: '10px 12px', color: '#666' }}>{user.company || '-'}</td>
                  <td style={{ padding: '10px 12px' }}>
                    {user.status === 'pending' && <span style={{ padding: '3px 8px', background: '#fffae6', border: '1px solid #ffe58f', color: '#d48806', fontWeight: 'bold' }}>Pendente</span>}
                    {user.status === 'approved' && !isExpired && <span style={{ padding: '3px 8px', background: '#f6ffed', border: '1px solid #b7eb8f', color: '#389e0d', fontWeight: 'bold' }}>Aprovado</span>}
                    {user.status === 'approved' && isExpired && <span style={{ padding: '3px 8px', background: '#fff1f0', border: '1px solid #ffa39e', color: '#cf1322', fontWeight: 'bold' }}>Expirado</span>}
                    {user.status === 'rejected' && <span style={{ padding: '3px 8px', background: '#f5f5f5', border: '1px solid #d9d9d9', color: '#8c8c8c' }}>Recusado</span>}
                  </td>
                  <td style={{ padding: '10px 12px', color: '#666' }}>{formatDate(user.created_at)}</td>
                  <td style={{ padding: '10px 12px' }}>
                    {user.status === 'pending' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <input
                          type="number"
                          min="1"
                          max="365"
                          value={customDays[user.id] ?? user.access_days ?? 7}
                          onChange={(e) => setCustomDays({ ...customDays, [user.id]: parseInt(e.target.value) || 7 })}
                          style={{ width: '55px', padding: '4px', border: '1px solid #ccc', fontSize: '13px' }}
                        />
                        <span>dias</span>
                      </div>
                    ) : (
                      <span>{user.access_days || 7} dias</span>
                    )}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    {(() => {
                      // Initialize editing value from DB if not yet set
                      const currentVal = editingExpiry[user.id] !== undefined
                        ? editingExpiry[user.id]
                        : (user.expires_at ? new Date(user.expires_at).toISOString().slice(0, 16) : '');
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '180px' }}>
                          <input
                            type="datetime-local"
                            value={currentVal}
                            onChange={(e) => setEditingExpiry(prev => ({ ...prev, [user.id]: e.target.value }))}
                            style={{
                              padding: '4px 6px',
                              border: `1px solid ${isExpired ? '#ffa39e' : '#ccc'}`,
                              fontSize: '12px',
                              color: isExpired ? '#cf1322' : '#333',
                              width: '100%',
                              boxSizing: 'border-box',
                            }}
                          />
                          <button
                            onClick={() => handleSetCustomExpiry(user)}
                            disabled={actionLoading === user.id}
                            title="Salvar data de expiração"
                            style={{
                              padding: '3px 8px',
                              background: '#000',
                              color: '#fff',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '11px',
                              fontWeight: 'bold',
                            }}
                          >
                            💾 Salvar data
                          </button>
                        </div>
                      );
                    })()}
                  </td>
                  <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                    {actionLoading === user.id ? (
                      <span>Processando...</span>
                    ) : user.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleApprove(user)}
                          style={{ padding: '6px 12px', background: '#000', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                        >
                          Aprovar Acesso
                        </button>
                        <button
                          onClick={() => handleReject(user)}
                          style={{ padding: '6px 10px', background: '#eee', color: '#666', border: '1px solid #ccc', cursor: 'pointer', fontSize: '12px' }}
                        >
                          Recusar
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap' }}>
                        {user.status === 'approved' && (
                          <button
                            onClick={() => handleResendEmail(user)}
                            title="Reenviar e-mail de liberação de acesso"
                            style={{ padding: '4px 8px', background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
                          >
                            ✉ Reenviar E-mail
                          </button>
                        )}
                        <button
                          onClick={() => handleExtendDays(user, 7)}
                          title="Adicionar mais 7 dias a partir da data atual de expiração"
                          style={{ padding: '4px 8px', background: '#eee', color: '#111', border: '1px solid #ccc', cursor: 'pointer', fontSize: '11px' }}
                        >
                          +7 dias
                        </button>
                        <button
                          onClick={() => handleExtendDays(user, 30)}
                          title="Adicionar mais 30 dias a partir da data atual de expiração"
                          style={{ padding: '4px 8px', background: '#eee', color: '#111', border: '1px solid #ccc', cursor: 'pointer', fontSize: '11px' }}
                        >
                          +30 dias
                        </button>
                        {user.status === 'approved' && (
                          <button
                            onClick={() => handleReject(user)}
                            style={{ padding: '4px 8px', background: '#fff1f0', color: '#cf1322', border: '1px solid #ffa39e', cursor: 'pointer', fontSize: '11px' }}
                          >
                            Bloquear
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default UsuariosSection;
