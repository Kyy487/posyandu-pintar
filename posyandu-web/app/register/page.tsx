'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import Link from 'next/link';
import { Activity, ArrowRight, Loader2, ArrowLeft } from 'lucide-react';

export default function RegisterPage() {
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
      name: '',
      email: '',
      password: '',
      no_hp: '',
    },
  });

  const onSubmit = async (data: any) => {
    setError(null);
    setLoading(true);
    try {
      const response = await api.post('/auth/register', data);
      const { token, user, role, profile } = response.data.data;
      setAuth(token, user, role, profile);
      router.push('/dashboard');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 
        'Registrasi gagal. Pastikan data yang dimasukkan benar dan email belum terdaftar.'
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
          <div className="flex items-center justify-between">
            <Link href="/login" className="flex items-center text-xs text-zinc-500 hover:text-teal-600 transition-colors">
              <ArrowLeft className="mr-1 h-3.5 w-3.5" />
              Kembali
            </Link>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-white">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-zinc-900">
            Daftar Akun
          </h2>
          <p className="mt-2 text-center text-sm text-zinc-500">
            Bergabunglah untuk memantau tumbuh kembang anak secara real-time
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 p-4 border border-rose-100 text-sm text-rose-600">
            {error}
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label htmlFor="name" className="block text-sm font-semibold text-zinc-700">
              Nama Lengkap
            </label>
            <input
              id="name"
              type="text"
              required
              className="mt-1 block w-full px-4 py-2.5 bg-white/80 border border-zinc-200 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm"
              placeholder="Ibu / Bapak Asuh"
              {...register('name', { required: 'Nama lengkap wajib diisi' })}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-zinc-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              className="mt-1 block w-full px-4 py-2.5 bg-white/80 border border-zinc-200 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm"
              placeholder="nama@email.com"
              {...register('email', { required: 'Email wajib diisi' })}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="no_hp" className="block text-sm font-semibold text-zinc-700">
              Nomor WhatsApp / HP
            </label>
            <input
              id="no_hp"
              type="tel"
              required
              className="mt-1 block w-full px-4 py-2.5 bg-white/80 border border-zinc-200 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm"
              placeholder="081234567xxx"
              {...register('no_hp', { required: 'Nomor HP wajib diisi' })}
            />
            {errors.no_hp && (
              <p className="mt-1 text-xs text-rose-500">{errors.no_hp.message}</p>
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
              className="mt-1 block w-full px-4 py-2.5 bg-white/80 border border-zinc-200 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm"
              placeholder="Minimal 8 karakter"
              {...register('password', {
                required: 'Kata sandi wajib diisi',
                minLength: { value: 8, message: 'Minimal 8 karakter' },
              })}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center items-center py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all duration-250 cursor-pointer shadow-md shadow-teal-500/20 disabled:opacity-75"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-white" />
              ) : (
                <>
                  Daftarkan Akun
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="border-t border-zinc-100 pt-6 text-center">
          <p className="text-sm text-zinc-500">
            Sudah memiliki akun?{' '}
            <Link href="/login" className="font-semibold text-teal-600 hover:text-teal-500 transition-colors">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
