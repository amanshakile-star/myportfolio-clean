import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const AdminGuard: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div
          aria-label="Verifying admin session"
          className="w-7 h-7 rounded-full border-2 border-brand-500 border-t-transparent animate-spin"
        />
        <p className="text-xs text-slate-500 font-mono">
          Verifying authorization...
        </p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <Navigate to="/admin/login" state={{ from: location.pathname }} replace />
    );
  }

  return <>{children}</>;
};
