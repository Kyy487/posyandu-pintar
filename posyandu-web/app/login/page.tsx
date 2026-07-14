'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import Link from 'next/link';
import { Activity, Shield, Users, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth, token } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (token) {
      router.push('/dashboard');
    }
  }, [token, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: any) => {
    setError(null);
    setLoading(true);
    try {
      const response = await api.post('/auth/login', data);
      const { token, user, role, profile } = response.data.data;
      setAuth(token, user, role, profile);
      router.push('/dashboard');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 
        'Login gagal. Silakan periksa kembali email dan kata sandi Anda.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-white to-indigo-50 px-4 py-12 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background abstract blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-200/40 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl" />

      <div className="relative w-full max-w-md space-y-8 bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-zinc-200/50 shadow-xl shadow-zinc-100/50">
        <div>
          <div className="flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500 text-white shadow-lg shadow-teal-500/30">
              <Activity className="h-8 w-8 animate-pulse" />
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-zinc-900">
            Posyandu Digital
          </h2>
          <p className="mt-2 text-center text-sm text-zinc-500">
            Akses pemantauan gizi anak & kesehatan keluarga Anda
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 p-4 border border-rose-100 text-sm text-rose-600">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4 rounded-md shadow-xs">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-zinc-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                className="mt-1 block w-full px-4 py-3 bg-white/80 border border-zinc-200 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm"
                placeholder="nama@email.com"
                {...register('email', { required: 'Email wajib diisi' })}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-zinc-700">
                Kata Sandi
              </label>
              <input
                id="password"
                type="password"
                required
                className="mt-1 block w-full px-4 py-3 bg-white/80 border border-zinc-200 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm"
                placeholder="••••••••"
                {...register('password', { required: 'Kata sandi wajib diisi' })}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center items-center py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all duration-250 cursor-pointer shadow-md shadow-teal-500/20 disabled:opacity-75"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-white" />
              ) : (
                <>
                  Masuk ke Akun
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 border-t border-zinc-100 pt-6 text-center">
          <p className="text-sm text-zinc-500">
            Belum terdaftar sebagai orang tua?{' '}
            <Link href="/register" className="font-semibold text-teal-600 hover:text-teal-500 transition-colors">
              Buat Akun Baru
            </Link>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] text-zinc-400 text-center">
          <div className="flex flex-col items-center p-2 rounded-xl bg-zinc-50/50">
            <Users className="h-4 w-4 mb-1 text-teal-500" />
            <span>Kader Posyandu</span>
          </div>
          <div className="flex flex-col items-center p-2 rounded-xl bg-zinc-50/50">
            <Shield className="h-4 w-4 mb-1 text-indigo-500" />
            <span>Super Admin</span>
          </div>
          <div className="flex flex-col items-center p-2 rounded-xl bg-zinc-50/50">
            <Activity className="h-4 w-4 mb-1 text-emerald-500" />
            <span>Gizi Z-Score</span>
          </div>
        </div>
      </div>
    </div>
  );
}
