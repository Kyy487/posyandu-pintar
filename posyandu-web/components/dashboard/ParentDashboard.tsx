import React, { useState } from 'react';
import { api } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { 
  Baby, Heart, ArrowRight, Brain, Scale, Ruler, 
  CheckCircle, RefreshCw, HeartPulse 
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend 
} from 'recharts';
import SharedHeader from './SharedHeader';

interface ParentDashboardProps {
  user: any;
  role: string;
  profile: any;
  onLogout: () => void;
}

export default function ParentDashboard({ user, role, profile, onLogout }: ParentDashboardProps) {
  const [selectedBalitaId, setSelectedBalitaId] = useState<string | null>(null);
  const [selectedBumilId, setSelectedBumilId] = useState<string | null>(null);

  // Queries
  const { data: balitasData, isLoading: isLoadingBalitas } = useQuery({
    queryKey: ['balitas'],
    queryFn: async () => {
      const res = await api.get('/balitas');
      return res.data.data;
    }
  });

  const { data: bumilsData, isLoading: isLoadingBumils } = useQuery({
    queryKey: ['bumils'],
    queryFn: async () => {
      const res = await api.get('/bumils');
      return res.data.data;
    }
  });

  const { data: selectedBalitaDetail } = useQuery({
    queryKey: ['balita-detail', selectedBalitaId],
    queryFn: async () => {
      const res = await api.get(`/balitas/${selectedBalitaId}`);
      return res.data.data;
    },
    enabled: !!selectedBalitaId,
  });

  const { data: balitaHistory } = useQuery({
    queryKey: ['balita-history', selectedBalitaId],
    queryFn: async () => {
      const res = await api.get(`/balitas/${selectedBalitaId}/pengukuran`);
      return res.data.data;
    },
    enabled: !!selectedBalitaId,
  });

  const { data: balitaLatestSkor } = useQuery({
    queryKey: ['balita-skor-terbaru', selectedBalitaId],
    queryFn: async () => {
      const res = await api.get(`/balitas/${selectedBalitaId}/skor-terbaru`);
      return res.data.data;
    },
    enabled: !!selectedBalitaId,
  });

  const { data: selectedBumilDetail } = useQuery({
    queryKey: ['bumil-detail', selectedBumilId],
    queryFn: async () => {
      const res = await api.get(`/bumils/${selectedBumilId}`);
      return res.data.data;
    },
    enabled: !!selectedBumilId,
  });

  const { data: bumilHistory } = useQuery({
    queryKey: ['bumil-history', selectedBumilId],
    queryFn: async () => {
      const res = await api.get(`/bumils/${selectedBumilId}/pengukuran`);
      return res.data.data;
    },
    enabled: !!selectedBumilId,
  });

  // Chart data formatting
  const chartData = (balitaHistory?.data || balitaHistory || [])
    .slice()
    .reverse()
    .map((item: any) => ({
      tanggal: new Date(item.tanggal).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }),
      'Berat Badan (kg)': parseFloat(item.berat_badan),
      'Tinggi Badan (cm)': parseFloat(item.tinggi_badan),
    }));

  const bumilChartData = (bumilHistory?.data || bumilHistory || [])
    .slice()
    .reverse()
    .map((item: any) => ({
      tanggal: new Date(item.tanggal).toLocaleDateString('id-ID', { month: 'short' }),
      'Berat Badan (kg)': parseFloat(item.berat_badan),
      'LILA (cm)': parseFloat(item.lila),
    }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-zinc-100/50 to-teal-50/20 pb-12">
      <SharedHeader user={user} role={role} profile={profile} onLogout={onLogout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6">
          <h2 className="text-xl font-bold text-zinc-950">Selamat Datang di Portal Orang Tua</h2>
          <p className="text-xs text-zinc-500 mt-1">Berikut adalah daftar anak/ibu hamil yang terdaftar pada akun Anda untuk pemantauan gizi.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Children list */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 space-y-4">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Keluarga Saya</h3>
              <div className="space-y-2">
                {isLoadingBalitas || isLoadingBumils ? (
                  <div className="flex justify-center py-6">
                    <RefreshCw className="h-5 w-5 animate-spin text-teal-500" />
                  </div>
                ) : (
                  <>
                    {(balitasData || []).map((b: any) => (
                      <div
                        key={b.id}
                        onClick={() => { setSelectedBalitaId(b.id); setSelectedBumilId(null); }}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          selectedBalitaId === b.id ? 'bg-teal-50/50 border-teal-500/30' : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-100'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Baby className="h-5 w-5 text-teal-500" />
                          <div>
                            <p className="text-xs font-bold text-zinc-800">{b.nama}</p>
                            <p className="text-[9px] text-zinc-400">Balita • {b.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-zinc-400" />
                      </div>
                    ))}

                    {(bumilsData?.data || bumilsData || []).map((b: any) => (
                      <div
                        key={b.id}
                        onClick={() => { setSelectedBumilId(b.id); setSelectedBalitaId(null); }}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          selectedBumilId === b.id ? 'bg-indigo-50/50 border-indigo-500/30' : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-100'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Heart className="h-5 w-5 text-indigo-500" />
                          <div>
                            <p className="text-xs font-bold text-zinc-800">{b.nama}</p>
                            <p className="text-[9px] text-zinc-400">Kehamilan</p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-zinc-400" />
                      </div>
                    ))}

                    {(balitasData || []).length === 0 && (bumilsData?.data || bumilsData || []).length === 0 && (
                      <div className="text-center py-6 text-xs text-zinc-400 font-medium">
                        Belum ada anak/ibu hamil yang terdaftar pada akun Anda. Mohon hubungi kader di posyandu setempat untuk mendaftarkan anak Anda.
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: details for parent */}
          <div className="lg:col-span-8">
            {selectedBalitaId && selectedBalitaDetail ? (
              <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6 space-y-6">
                <div className="pb-4 border-b border-zinc-100">
                  <h2 className="text-lg font-bold text-zinc-950">{selectedBalitaDetail.nama}</h2>
                  <p className="text-xs text-zinc-500">Gender: {selectedBalitaDetail.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'} • Tanggal Lahir: {new Date(selectedBalitaDetail.tanggal_lahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>

                {balitaLatestSkor ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Status Berat Badan (BB/U)</p>
                      <p className="text-sm font-bold text-zinc-800 mt-1">{balitaLatestSkor.status}</p>
                      <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mt-1.5 ${
                        balitaLatestSkor.status === 'Normal' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                      }`}>
                        Z-Score: {balitaLatestSkor.z_score}
                      </span>
                    </div>
                    <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Status Tinggi Badan (TB/U)</p>
                      <p className="text-sm font-bold text-zinc-800 mt-1">
                        {(balitaHistory?.data || balitaHistory || []).length > 0
                          ? (balitaHistory?.data || balitaHistory || [])[0].skors?.find((s: any) => s.kategori === 'TB/U')?.status || 'Normal'
                          : 'Normal'}
                      </p>
                      <span className="inline-block text-[9px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full mt-1.5">
                        Z-Score: {(balitaHistory?.data || balitaHistory || []).length > 0
                          ? (balitaHistory?.data || balitaHistory || [])[0].skors?.find((s: any) => s.kategori === 'TB/U')?.z_score || '0.0'
                          : '0.0'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-zinc-50 text-zinc-500 text-xs">
                    Belum ada riwayat pengukuran gizi untuk balita ini.
                  </div>
                )}

                {chartData.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Kurva Pertumbuhan Anak</h3>
                    <div className="h-64 w-full bg-zinc-50 p-4 rounded-3xl border border-zinc-100">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis dataKey="tanggal" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                          <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                          <Tooltip />
                          <Legend wrapperStyle={{ fontSize: 10 }} />
                          <Line type="monotone" dataKey="Berat Badan (kg)" stroke="#0d9488" strokeWidth={2.5} />
                          <Line type="monotone" dataKey="Tinggi Badan (cm)" stroke="#6366f1" strokeWidth={2.5} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {balitaLatestSkor && (
                  <div className="bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-3xl p-6 shadow-lg shadow-teal-500/10">
                    <div className="flex items-center justify-between pb-3 border-b border-white/20">
                      <div className="flex items-center gap-2">
                        <Brain className="h-5 w-5" />
                        <h4 className="text-sm font-bold">Rekomendasi Asupan Gizi (Python AI)</h4>
                      </div>
                      {balitaLatestSkor.status_rekomendasi === 'pending' ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white animate-pulse">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          Membuat Rekomendasi...
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                          <CheckCircle className="h-3 w-3" />
                          AI Selesai
                        </span>
                      )}
                    </div>
                    <div className="mt-4 text-xs leading-5">
                      {balitaLatestSkor.status_rekomendasi === 'pending' ? (
                        <div className="space-y-2 py-2">
                          <div className="h-3 bg-white/20 rounded-full w-3/4 animate-pulse" />
                          <div className="h-3 bg-white/20 rounded-full w-5/6 animate-pulse" />
                        </div>
                      ) : (
                        <p>{balitaLatestSkor.rekomendasi}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : selectedBumilId && selectedBumilDetail ? (
              <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6 space-y-6">
                <div className="pb-4 border-b border-zinc-100">
                  <h2 className="text-lg font-bold text-zinc-950">{selectedBumilDetail.nama}</h2>
                  <p className="text-xs text-zinc-500">HPHT: {new Date(selectedBumilDetail.hpht).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} • Usia Kehamilan Awal: {selectedBumilDetail.usia_kandungan_awal} minggu</p>
                </div>

                {bumilHistory && (bumilHistory?.data || bumilHistory || []).length > 0 ? (
                  (() => {
                    const latest = (bumilHistory?.data || bumilHistory || [])[0];
                    const lilaSkor = latest.skors?.find((s: any) => s.kategori === 'LILA');
                    const hbSkor = latest.skors?.find((s: any) => s.kategori === 'Hb');
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Lingkar Lengan Atas (LILA)</p>
                          <p className="text-sm font-bold text-zinc-800 mt-1">{latest.lila} cm</p>
                          <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mt-1.5 ${
                            lilaSkor?.status === 'Risiko KEK' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          }`}>
                            {lilaSkor?.status || 'Normal'}
                          </span>
                        </div>
                        <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Kadar Hemoglobin (Hb)</p>
                          <p className="text-sm font-bold text-zinc-800 mt-1">{latest.hb || '-'} g/dL</p>
                          {latest.hb && (
                            <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full mt-1.5 ${
                              hbSkor?.status === 'Anemia' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                            }`}>
                              {hbSkor?.status || 'Normal'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="p-4 rounded-2xl bg-zinc-50 text-zinc-500 text-xs">
                    Belum ada riwayat pemeriksaan kehamilan.
                  </div>
                )}

                {bumilChartData.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Pantauan Berat & LILA Ibu Hamil</h3>
                    <div className="h-64 w-full bg-zinc-50 p-4 rounded-3xl border border-zinc-100">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={bumilChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis dataKey="tanggal" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                          <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                          <Tooltip />
                          <Legend wrapperStyle={{ fontSize: 10 }} />
                          <Line type="monotone" dataKey="Berat Badan (kg)" stroke="#6366f1" strokeWidth={2.5} />
                          <Line type="monotone" dataKey="LILA (cm)" stroke="#ec4899" strokeWidth={2.5} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center bg-white rounded-3xl border border-zinc-200/50 p-8 text-center">
                <div className="h-16 w-16 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mb-4">
                  <HeartPulse className="h-8 w-8" />
                </div>
                <h3 className="text-sm font-bold text-zinc-800">Pantau Tumbuh Kembang Keluarga</h3>
                <p className="text-xs text-zinc-400 mt-1">Pilih nama anak atau rekam kehamilan Anda pada menu sebelah kiri untuk melihat status gizi dan anjuran AI.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
