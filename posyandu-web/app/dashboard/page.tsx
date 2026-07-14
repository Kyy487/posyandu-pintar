'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { Loader2 } from 'lucide-react';
import AdminDashboard from '@/components/dashboard/AdminDashboard';
import KaderDashboard from '@/components/dashboard/KaderDashboard';
import ParentDashboard from '@/components/dashboard/ParentDashboard';

export default function DashboardPage() {
  const router = useRouter();
  const { token, user, role, profile, clearAuth } = useAuthStore();

  useEffect(() => {
    if (!token) {
      router.push('/login');
    }
  }, [token, router]);

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  if (!token || !role) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
          <p className="text-sm text-zinc-500 font-medium">Memverifikasi sesi...</p>
        </div>
      </div>
    );
  }

  // Render dashboard based on authenticated user's role
  switch (role) {
    case 'super_admin':
      return <AdminDashboard user={user} profile={profile} onLogout={handleLogout} />;
    case 'kader':
      return <KaderDashboard user={user} profile={profile} onLogout={handleLogout} />;
    case 'orang_tua':
      return <ParentDashboard user={user} role={role} profile={profile} onLogout={handleLogout} />;
    default:
      return (
        <div className="flex h-screen items-center justify-center bg-zinc-50">
          <div className="text-center p-6 bg-white border border-zinc-200 rounded-3xl max-w-sm">
            <h3 className="text-sm font-bold text-zinc-800">Akses Tidak Dikenali</h3>
            <p className="text-xs text-zinc-500 mt-1 mb-4">Akun Anda tidak memiliki peran yang diizinkan untuk masuk ke sistem.</p>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-semibold"
            >
              Keluar Sesi
            </button>
          </div>
        </div>
      );
  }
}
