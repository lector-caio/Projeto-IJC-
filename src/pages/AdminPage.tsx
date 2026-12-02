import React from 'react';
import { AdminShell } from './admin/AdminShell';

/**
 * Entrada do admin (usada por src/admin.tsx e src/router.tsx).
 * A lógica de Usuários e Aprovações vive em ./admin/UsuariosSection.tsx.
 */
export const AdminPage: React.FC = () => <AdminShell />;

export default AdminPage;
