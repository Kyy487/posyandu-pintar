import React from 'react';
import { Activity, LogOut } from 'lucide-react';

interface SharedHeaderProps {
  user: any;
  role: string;
  profile: any;
  onLogout: () => void;
}

export default function SharedHeader({ user, role, profile, onLogout }: SharedHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-zinc-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-white shadow-md shadow-teal-500/20">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-950">Posyandu Digital</h1>
              {profile?.posyandu?.nama && (
                <p className="text-[10px] text-teal-600 font-semibold tracking-wide uppercase">
                  {profile.posyandu.nama}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-zinc-800">{user?.name}</p>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-100">
                {role === 'super_admin' ? 'Super Admin' : role === 'kader' ? 'Kader' : 'Orang Tua'}
              </span>
            </div>
            <button 
              onClick={onLogout}
              className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
