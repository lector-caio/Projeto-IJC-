import { useState, useEffect } from 'react';
import { supabase } from './supabase';

const DEFAULT_USER_NAME = 'Aluno';
const DEFAULT_USER_EMAIL = 'aluno@empresa.com.br';

export function getStoredUserName(): string {
  if (typeof window === 'undefined') return DEFAULT_USER_NAME;
  
  const direct =
    localStorage.getItem('lector_user_name') ||
    sessionStorage.getItem('welcomeUserName') ||
    localStorage.getItem('usuario_nome') ||
    localStorage.getItem('userName');
  if (direct && direct.trim() && direct.trim() !== 'Caio Gomes') return direct.trim();

  // Buscar em tokens do Supabase no localStorage
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('sb-') || key.includes('auth-token'))) {
        const val = localStorage.getItem(key);
        if (val) {
          const parsed = JSON.parse(val);
          const u = parsed?.user || parsed?.currentSession?.user;
          const metaName =
            u?.user_metadata?.full_name ||
            u?.user_metadata?.nome ||
            u?.user_metadata?.name;
          if (metaName && metaName.trim()) {
            localStorage.setItem('lector_user_name', metaName.trim());
            return metaName.trim();
          }
          if (u?.email) {
            const prefix = u.email.split('@')[0];
            const name = prefix.charAt(0).toUpperCase() + prefix.slice(1);
            localStorage.setItem('lector_user_name', name);
            return name;
          }
        }
      }
    }
  } catch (e) {}

  return direct && direct.trim() ? direct.trim() : DEFAULT_USER_NAME;
}

export function getStoredUserEmail(): string {
  if (typeof window === 'undefined') return DEFAULT_USER_EMAIL;
  const direct = localStorage.getItem('lector_user_email');
  if (direct && direct.trim()) return direct.trim();

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('sb-') || key.includes('auth-token'))) {
        const val = localStorage.getItem(key);
        if (val) {
          const parsed = JSON.parse(val);
          const u = parsed?.user || parsed?.currentSession?.user;
          if (u?.email) {
            localStorage.setItem('lector_user_email', u.email.toLowerCase().trim());
            return u.email.toLowerCase().trim();
          }
        }
      }
    }
  } catch (e) {}

  return DEFAULT_USER_EMAIL;
}

export function setStoredUserData(name: string, email?: string): void {
  if (typeof window === 'undefined') return;
  if (name && name.trim()) {
    localStorage.setItem('lector_user_name', name.trim());
    sessionStorage.setItem('welcomeUserName', name.trim());
  }
  if (email && email.trim()) {
    localStorage.setItem('lector_user_email', email.trim().toLowerCase());
  }
}

export function useCurrentUser() {
  const [userName, setUserName] = useState<string>(getStoredUserName());
  const [userEmail, setUserEmail] = useState<string>(getStoredUserEmail());
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user && isMounted) {
          const metaName =
            user.user_metadata?.full_name ||
            user.user_metadata?.nome ||
            user.user_metadata?.name;

          if (metaName) {
            setUserName(metaName);
            setStoredUserData(metaName, user.email);
          } else if (user.email) {
            // Busca na tabela de aprovações
            const { data } = await supabase
              .from('user_approvals')
              .select('full_name')
              .eq('email', user.email.toLowerCase())
              .maybeSingle();

            if (data?.full_name && isMounted) {
              setUserName(data.full_name);
              setStoredUserData(data.full_name, user.email);
            }
          }

          if (user.email && isMounted) {
            setUserEmail(user.email);
          }
        }
      } catch (err) {
        console.error('Erro ao obter perfil do usuário:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    userName
  )}&background=FF7A1A&color=fff&size=100`;

  return {
    userName,
    userEmail,
    avatarUrl,
    loading,
    setUserName,
  };
}
