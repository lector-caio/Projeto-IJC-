-- ==============================================================================
-- SCHEMA DE APROVAÇÃO DE USUÁRIOS & CONTROLE DE ACESSO (PADRÃO 7 DIAS) • LECTOR
-- ==============================================================================

-- 1. Cria a tabela de aprovações de usuários
CREATE TABLE IF NOT EXISTS public.user_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    company TEXT,
    role TEXT DEFAULT 'user',
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'approved' | 'rejected'
    access_days INTEGER NOT NULL DEFAULT 7,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    approved_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE
);

-- 2. Habilita o Row Level Security (RLS)
ALTER TABLE public.user_approvals ENABLE ROW LEVEL SECURITY;

-- 3. Políticas de Segurança (Permite criar cadastro, consultar e aprovar)
DROP POLICY IF EXISTS "Permitir inserção pública de cadastros" ON public.user_approvals;
CREATE POLICY "Permitir inserção pública de cadastros"
ON public.user_approvals
FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir leitura para verificação de status" ON public.user_approvals;
CREATE POLICY "Permitir leitura para verificação de status"
ON public.user_approvals
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Permitir atualização de status pelo admin" ON public.user_approvals;
CREATE POLICY "Permitir atualização de status pelo admin"
ON public.user_approvals
FOR UPDATE
USING (true);

-- 4. Função auxiliar para aprovar usuário com dias customizados (padrão 7 dias)
CREATE OR REPLACE FUNCTION public.approve_user(
    user_email TEXT,
    days_granted INTEGER DEFAULT 7
)
RETURNS VOID AS $$
BEGIN
    UPDATE public.user_approvals
    SET 
        status = 'approved',
        access_days = days_granted,
        approved_at = NOW(),
        expires_at = NOW() + (days_granted || ' days')::INTERVAL
    WHERE LOWER(email) = LOWER(user_email);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Índices para consultas rápidas
CREATE INDEX IF NOT EXISTS idx_user_approvals_email ON public.user_approvals(email);
CREATE INDEX IF NOT EXISTS idx_user_approvals_status ON public.user_approvals(status);
