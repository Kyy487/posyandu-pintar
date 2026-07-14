import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, Search, Baby, Heart, ArrowRight, Scale, Ruler, 
  AlertCircle, Brain, RefreshCw, CheckCircle, Clock, 
  Loader2, UserPlus, Shield, Activity, LogOut, Trash2
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend 
} from 'recharts';
import SharedHeader from './SharedHeader';

// Zod Validation Schemas
const balitaSchema = z.object({
  nama: z.string().min(2, 'Nama balita minimal 2 karakter'),
  tanggal_lahir: z.string().min(1, 'Tanggal lahir wajib diisi'),
  jenis_kelamin: z.enum(['L', 'P']),
  orang_tua_id: z.string().min(1, 'Orang tua wajib dipilih'),
  posyandu_id: z.string().optional(),
});

const bumilSchema = z.object({
  nama: z.string().min(2, 'Nama ibu hamil minimal 2 karakter'),
  hpht: z.string().min(1, 'Tanggal HPHT wajib diisi'),
  usia_kandungan_awal: z.coerce.number().min(1, 'Usia kandungan minimal 1 minggu'),
  orang_tua_id: z.string().min(1, 'Orang tua wajib dipilih'),
  posyandu_id: z.string().optional(),
});

const posyanduSchema = z.object({
  nama: z.string().min(2, 'Nama Klinik wajib diisi'),
  wilayah: z.string().min(2, 'Wilayah wajib diisi'),
  alamat: z.string().optional().default(''),
});

const kaderSchema = z.object({
  nama: z.string().min(2, 'Nama kader wajib diisi'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  no_hp: z.string().min(10, 'No HP minimal 10 digit'),
  posyandu_id: z.string().min(1, 'Pilih klinik posyandu'),
});

const measureBalitaSchema = z.object({
  tanggal: z.string().min(1, 'Tanggal pemeriksaan wajib diisi'),
  berat_badan: z.coerce.number().positive('Berat badan harus lebih dari 0'),
  tinggi_badan: z.coerce.number().positive('Tinggi badan harus lebih dari 0'),
  lingkar_kepala: z.coerce.number().optional().nullable(),
  lila: z.coerce.number().optional().nullable(),
});

const measureBumilSchema = z.object({
  tanggal: z.string().min(1, 'Tanggal pemeriksaan wajib diisi'),
  berat_badan: z.coerce.number().positive('Berat badan harus lebih dari 0'),
  lila: z.coerce.number().positive('LILA harus lebih dari 0'),
  tekanan_darah_sistolik: z.coerce.number().optional().nullable(),
  tekanan_darah_diastolik: z.coerce.number().optional().nullable(),
  hb: z.coerce.number().optional().nullable(),
});

interface ClinicalPortalProps {
  user: any;
  role: 'super_admin' | 'kader';
  profile: any;
  onLogout: () => void;
}

export default function ClinicalPortal({ user, role, profile, onLogout }: ClinicalPortalProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'balita' | 'bumil' | 'posyandu'>('balita');
  const [selectedBalitaId, setSelectedBalitaId] = useState<string | null>(null);
  const [selectedBumilId, setSelectedBumilId] = useState<string | null>(null);

  // Modal display states
  const [showAddBalita, setShowAddBalita] = useState(false);
  const [showAddBumil, setShowAddBumil] = useState(false);
  const [showAddPosyandu, setShowAddPosyandu] = useState(false);
  const [showAddKader, setShowAddKader] = useState(false);
  const [showMeasureBalita, setShowMeasureBalita] = useState(false);
  const [showMeasureBumil, setShowMeasureBumil] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Setup forms with react-hook-form
  const balitaForm = useForm({
    resolver: zodResolver(balitaSchema),
    defaultValues: { nama: '', tanggal_lahir: '', jenis_kelamin: 'L' as const, orang_tua_id: '', posyandu_id: '' }
  });

  const bumilForm = useForm({
    resolver: zodResolver(bumilSchema),
    defaultValues: { nama: '', hpht: '', usia_kandungan_awal: 12, orang_tua_id: '', posyandu_id: '' }
  });

  const posyanduForm = useForm({
    resolver: zodResolver(posyanduSchema),
    defaultValues: { nama: '', wilayah: '', alamat: '' }
  });

  const kaderForm = useForm({
    resolver: zodResolver(kaderSchema),
    defaultValues: { nama: '', email: '', password: 'passwordKader123', no_hp: '', posyandu_id: '' }
  });

  const measureBalitaForm = useForm({
    resolver: zodResolver(measureBalitaSchema),
    defaultValues: { tanggal: new Date().toISOString().split('T')[0], berat_badan: 0, tinggi_badan: 0, lingkar_kepala: null, lila: null }
  });

  const measureBumilForm = useForm({
    resolver: zodResolver(measureBumilSchema),
    defaultValues: { tanggal: new Date().toISOString().split('T')[0], berat_badan: 0, lila: 0, tekanan_darah_sistolik: null, tekanan_darah_diastolik: null, hb: null }
  });

  // Queries
  const { data: posyandusData } = useQuery({
    queryKey: ['posyandus'],
    queryFn: async () => {
      const res = await api.get('/posyandus');
      return res.data.data;
    },
    enabled: role === 'super_admin',
  });

  const { data: parentsData } = useQuery({
    queryKey: ['parents'],
    queryFn: async () => {
      const res = await api.get('/parents');
      return res.data.data;
    }
  });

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

  const { data: balitaHistory, refetch: refetchBalitaHistory } = useQuery({
    queryKey: ['balita-history', selectedBalitaId],
    queryFn: async () => {
      const res = await api.get(`/balitas/${selectedBalitaId}/pengukuran`);
      return res.data.data;
    },
    enabled: !!selectedBalitaId,
  });

  const { data: balitaLatestSkor, refetch: refetchBalitaLatestSkor } = useQuery({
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

  const { data: bumilHistory, refetch: refetchBumilHistory } = useQuery({
    queryKey: ['bumil-history', selectedBumilId],
    queryFn: async () => {
      const res = await api.get(`/bumils/${selectedBumilId}/pengukuran`);
      return res.data.data;
    },
    enabled: !!selectedBumilId,
  });

  // AI Recommendation Polling Logic
  useEffect(() => {
    let intervalId: any;
    if (selectedBalitaId && balitaLatestSkor && balitaLatestSkor.status_rekomendasi === 'pending') {
      intervalId = setInterval(() => {
        refetchBalitaLatestSkor();
        refetchBalitaHistory();
      }, 3000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [balitaLatestSkor, selectedBalitaId, refetchBalitaLatestSkor, refetchBalitaHistory]);

  // Mutations
  const addBalitaMutation = useMutation({
    mutationFn: async (newData: any) => await api.post('/balitas', newData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['balitas'] });
      setShowAddBalita(false);
      balitaForm.reset();
    },
  });

  const addBumilMutation = useMutation({
    mutationFn: async (newData: any) => await api.post('/bumils', newData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bumils'] });
      setShowAddBumil(false);
      bumilForm.reset();
    },
  });

  const addPosyanduMutation = useMutation({
    mutationFn: async (newData: any) => await api.post('/posyandus', newData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posyandus'] });
      setShowAddPosyandu(false);
      posyanduForm.reset();
    },
  });

  const addKaderMutation = useMutation({
    mutationFn: async (newData: any) => await api.post('/kaders', newData),
    onSuccess: () => {
      setShowAddKader(false);
      kaderForm.reset();
    },
  });

  const measureBalitaMutation = useMutation({
    mutationFn: async (newData: any) => await api.post(`/balitas/${selectedBalitaId}/pengukuran`, newData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['balitas'] });
      refetchBalitaHistory();
      refetchBalitaLatestSkor();
      setShowMeasureBalita(false);
      measureBalitaForm.reset({ tanggal: new Date().toISOString().split('T')[0], berat_badan: 0, tinggi_badan: 0, lingkar_kepala: null, lila: null });
    },
  });

  const measureBumilMutation = useMutation({
    mutationFn: async (newData: any) => await api.post(`/bumils/${selectedBumilId}/pengukuran`, newData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bumils'] });
      refetchBumilHistory();
      setShowMeasureBumil(false);
      measureBumilForm.reset({ tanggal: new Date().toISOString().split('T')[0], berat_badan: 0, lila: 0, tekanan_darah_sistolik: null, tekanan_darah_diastolik: null, hb: null });
    },
  });

  // Filter Lists
  const filteredBalitas = (balitasData || []).filter((b: any) => 
    b.nama.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBumils = (bumilsData?.data || bumilsData || []).filter((b: any) => 
    b.nama.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Growth Trend Chart Data
  const chartData = (balitaHistory?.data || balitaHistory || [])
    .slice()
    .reverse()
    .map((item: any) => ({
      tanggal: new Date(item.tanggal).toLocaleDateString('id-ID', { month: 'short' }),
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Navigation / Tabs */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex gap-1 bg-white p-1 rounded-2xl border border-zinc-200/50 shadow-xs">
              <button
                onClick={() => { setActiveTab('balita'); setSelectedBalitaId(null); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'balita' ? 'bg-teal-500 text-white shadow-md' : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Balita ({filteredBalitas.length})
              </button>
              <button
                onClick={() => { setActiveTab('bumil'); setSelectedBumilId(null); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'bumil' ? 'bg-teal-500 text-white shadow-md' : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Ibu Hamil ({filteredBumils.length})
              </button>
              {role === 'super_admin' && (
                <button
                  onClick={() => setActiveTab('posyandu')}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'posyandu' ? 'bg-teal-500 text-white shadow-md' : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  Klinik & Kader
                </button>
              )}
            </div>

            {activeTab !== 'posyandu' && (
              <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6 space-y-4">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    placeholder={`Cari nama ${activeTab === 'balita' ? 'balita' : 'ibu hamil'}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 border border-zinc-200 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all placeholder-zinc-400"
                  />
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-zinc-100">
                  <h3 className="text-sm font-bold text-zinc-800">
                    Daftar {activeTab === 'balita' ? 'Balita' : 'Ibu Hamil'}
                  </h3>
                  <button
                    onClick={() => activeTab === 'balita' ? setShowAddBalita(true) : setShowAddBumil(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 text-teal-600 hover:bg-teal-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                </div>

                <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                  {activeTab === 'balita' ? (
                    isLoadingBalitas ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-teal-500" />
                      </div>
                    ) : filteredBalitas.length === 0 ? (
                      <div className="text-center py-8 text-zinc-400 text-xs font-medium">
                        Tidak ditemukan data balita.
                      </div>
                    ) : (
                      filteredBalitas.map((b: any) => (
                        <div
                          key={b.id}
                          onClick={() => { setSelectedBalitaId(b.id); setSelectedBumilId(null); }}
                          className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                            selectedBalitaId === b.id 
                              ? 'bg-teal-50/50 border-teal-500/30' 
                              : 'bg-white hover:bg-zinc-50 border-zinc-100'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-teal-100 text-teal-600 flex items-center justify-center font-bold text-sm">
                              <Baby className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-zinc-800">{b.nama}</p>
                              <p className="text-[10px] text-zinc-400">
                                {b.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'} • {new Date(b.tanggal_lahir).toLocaleDateString('id-ID')}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                        </div>
                      ))
                    )
                  ) : (
                    isLoadingBumils ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-teal-500" />
                      </div>
                    ) : filteredBumils.length === 0 ? (
                      <div className="text-center py-8 text-zinc-400 text-xs font-medium">
                        Tidak ditemukan data ibu hamil.
                      </div>
                    ) : (
                      filteredBumils.map((b: any) => (
                        <div
                          key={b.id}
                          onClick={() => { setSelectedBumilId(b.id); setSelectedBalitaId(null); }}
                          className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                            selectedBumilId === b.id 
                              ? 'bg-teal-50/50 border-teal-500/30' 
                              : 'bg-white hover:bg-zinc-50 border-zinc-100'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                              <Heart className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-zinc-800">{b.nama}</p>
                              <p className="text-[10px] text-zinc-400">
                                HPHT: {new Date(b.hpht).toLocaleDateString('id-ID')} • Awal: {b.usia_kandungan_awal} mgg
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                        </div>
                      ))
                    )
                  )}
                </div>
              </div>
            )}

            {activeTab === 'posyandu' && role === 'super_admin' && (
              <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6 space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-100">
                    <h3 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">Daftar Klinik Posyandu</h3>
                    <button
                      onClick={() => setShowAddPosyandu(true)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      Tambah Klinik
                    </button>
                  </div>
                  <div className="space-y-2 max-h-[220px] overflow-y-auto">
                    {(posyandusData || []).map((p: any) => (
                      <div key={p.id} className="p-3 bg-zinc-50 rounded-xl border border-zinc-100 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-zinc-800">{p.nama}</p>
                          <p className="text-[10px] text-zinc-400">{p.wilayah} • {p.alamat || 'Tidak ada alamat'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-100">
                    <h3 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">Pendaftaran Kader Baru</h3>
                    <button
                      onClick={() => setShowAddKader(true)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                    >
                      <UserPlus className="h-3 w-3" />
                      Daftar Kader
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    Registrasikan kader baru dan kaitkan mereka dengan klinik posyandu tertentu untuk mengelola input tumbuh kembang balita setempat.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Profile Detail & Graphs */}
          <div className="lg:col-span-7">
            {selectedBalitaId && selectedBalitaDetail ? (
              <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-teal-500 text-white flex items-center justify-center shadow-lg shadow-teal-500/20">
                      <Baby className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-zinc-950">{selectedBalitaDetail.nama}</h2>
                      <p className="text-xs text-zinc-500">
                        {selectedBalitaDetail.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'} • Lahir {new Date(selectedBalitaDetail.tanggal_lahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowMeasureBalita(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-500 text-white hover:bg-teal-600 rounded-xl text-xs font-bold transition-all shadow-md shadow-teal-500/10 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Input Pengukuran Baru
                  </button>
                </div>

                {balitaLatestSkor ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center gap-3.5">
                      <div className="h-10 w-10 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center">
                        <Scale className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Status Berat Badan (BB/U)</p>
                        <p className="text-sm font-bold text-zinc-800 mt-0.5">{balitaLatestSkor.status}</p>
                        <p className="text-[10px] text-zinc-500">Z-Score: {balitaLatestSkor.z_score}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center gap-3.5">
                      <div className="h-10 w-10 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center">
                        <Ruler className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Status Tinggi Badan (TB/U)</p>
                        <p className="text-sm font-bold text-zinc-800 mt-0.5">
                          {(balitaHistory?.data || balitaHistory || []).length > 0
                            ? (balitaHistory?.data || balitaHistory || [])[0].skors?.find((s: any) => s.kategori === 'TB/U')?.status || 'Normal'
                            : 'Normal'}
                        </p>
                        <p className="text-[10px] text-zinc-500">
                          Z-Score: {(balitaHistory?.data || balitaHistory || []).length > 0
                            ? (balitaHistory?.data || balitaHistory || [])[0].skors?.find((s: any) => s.kategori === 'TB/U')?.z_score || '0.0'
                            : '0.0'}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 text-amber-800 text-xs flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    Belum ada hasil pengukuran. Input pengukuran baru di atas untuk melihat status gizi balita.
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
                          <Line type="monotone" dataKey="Berat Badan (kg)" stroke="#0d9488" strokeWidth={2.5} activeDot={{ r: 6 }} />
                          <Line type="monotone" dataKey="Tinggi Badan (cm)" stroke="#6366f1" strokeWidth={2.5} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {balitaLatestSkor && (
                  <div className="relative overflow-hidden bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-3xl p-6 shadow-lg">
                    <div className="flex items-center justify-between pb-3 border-b border-white/20">
                      <div className="flex items-center gap-2">
                        <Brain className="h-5 w-5" />
                        <h4 className="text-sm font-bold">Rekomendasi Gizi Pintar (Python AI)</h4>
                      </div>
                      {balitaLatestSkor.status_rekomendasi === 'pending' ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white animate-pulse">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          Memproses AI
                        </span>
                      ) : balitaLatestSkor.status_rekomendasi === 'gagal' ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                          <Clock className="h-3 w-3" />
                          Rekomendasi Standar (Offline)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                          <CheckCircle className="h-3 w-3" />
                          Rekomendasi AI Siap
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
                        <p>{balitaLatestSkor.rekomendasi || 'Menunggu kalkulasi skor dasar...'}</p>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Riwayat Pengukuran</h3>
                  <div className="border border-zinc-100 rounded-2xl overflow-hidden divide-y divide-zinc-100">
                    {(balitaHistory?.data || balitaHistory || []).map((h: any) => (
                      <div key={h.id} className="p-4 flex items-center justify-between text-xs bg-zinc-50/30 hover:bg-zinc-50/50">
                        <div>
                          <p className="font-bold text-zinc-800">Pemeriksaan Tanggal {new Date(h.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                          <p className="text-[10px] text-zinc-400 mt-0.5">Petugas: {h.kader?.nama || 'System'}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="font-semibold text-zinc-700">BB: {h.berat_badan} kg • TB: {h.tinggi_badan} cm</p>
                          {h.lingkar_kepala && (
                            <p className="text-[10px] text-zinc-500">LK: {h.lingkar_kepala} cm • LILA: {h.lila || '-'} cm</p>
                          )}
                        </div>
                      </div>
                    ))}
                    {(balitaHistory?.data || balitaHistory || []).length === 0 && (
                      <div className="p-4 text-center text-zinc-400 text-xs font-medium">
                        Belum ada riwayat pemeriksaan terdaftar.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : selectedBumilId && selectedBumilDetail ? (
              <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20">
                      <Heart className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-zinc-950">{selectedBumilDetail.nama}</h2>
                      <p className="text-xs text-zinc-500">
                        Hari Pertama Haid Terakhir (HPHT): {new Date(selectedBumilDetail.hpht).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} • Usia Kandungan Awal: {selectedBumilDetail.usia_kandungan_awal} minggu
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowMeasureBumil(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-500 text-white hover:bg-indigo-600 rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-500/10 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Input Pemeriksaan Ibu
                  </button>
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
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 text-amber-800 text-xs flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    Belum ada pemeriksaan kehamilan. Input pemeriksaan baru di atas.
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

                {bumilHistory && (bumilHistory?.data || bumilHistory || []).length > 0 && (
                  (() => {
                    const latest = (bumilHistory?.data || bumilHistory || [])[0];
                    const lilaSkor = latest.skors?.find((s: any) => s.kategori === 'LILA');
                    return lilaSkor ? (
                      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-500 to-pink-500 text-white rounded-3xl p-6 shadow-lg shadow-indigo-500/10">
                        <div className="flex items-center justify-between pb-3 border-b border-white/20">
                          <div className="flex items-center gap-2">
                            <Brain className="h-5 w-5" />
                            <h4 className="text-sm font-bold">Rekomendasi Kehamilan (Python AI)</h4>
                          </div>
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                            AI Selesai
                          </span>
                        </div>
                        <div className="mt-4 text-xs leading-5">
                          <p>{lilaSkor.rekomendasi || 'Rekomendasi sedang disiapkan.'}</p>
                        </div>
                      </div>
                    ) : null;
                  })()
                )}

                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Riwayat Pemeriksaan Kehamilan</h3>
                  <div className="border border-zinc-100 rounded-2xl overflow-hidden divide-y divide-zinc-100">
                    {(bumilHistory?.data || bumilHistory || []).map((h: any) => (
                      <div key={h.id} className="p-4 flex items-center justify-between text-xs bg-zinc-50/30 hover:bg-zinc-50/50">
                        <div>
                          <p className="font-bold text-zinc-800">Pemeriksaan Tanggal {new Date(h.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                          <p className="text-[10px] text-zinc-400 mt-0.5">Petugas: {h.kader?.nama || 'System'}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="font-semibold text-zinc-700">BB: {h.berat_badan} kg • LILA: {h.lila} cm</p>
                          {h.tekanan_darah_sistolik && (
                            <p className="text-[10px] text-zinc-500">TD: {h.tekanan_darah_sistolik}/{h.tekanan_darah_diastolik} mmHg • Hb: {h.hb ? `${h.hb} g/dL` : '-'}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-3xl border border-zinc-200/50 p-8 text-center">
                <div className="h-16 w-16 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mb-4">
                  <Baby className="h-8 w-8" />
                </div>
                <h3 className="text-base font-bold text-zinc-800">Detail Pasien Posyandu</h3>
                <p className="text-xs text-zinc-400 max-w-sm mt-1 leading-5">
                  Pilih salah satu nama balita atau ibu hamil dari menu di sebelah kiri untuk melihat profil lengkap, grafik status pertumbuhan, dan rekomendasi AI.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* MODALS */}
      {/* 1. Add Balita Modal */}
      {showAddBalita && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <form 
            onSubmit={balitaForm.handleSubmit((data) => addBalitaMutation.mutate(data))}
            className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4"
          >
            <h3 className="text-sm font-bold text-zinc-800">Daftarkan Balita Baru</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Nama Balita</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="Nama Lengkap Anak"
                  {...balitaForm.register('nama')}
                />
                {balitaForm.formState.errors.nama && (
                  <p className="text-[10px] text-rose-600 mt-1">{balitaForm.formState.errors.nama.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Tanggal Lahir</label>
                  <input
                    type="date"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    {...balitaForm.register('tanggal_lahir')}
                  />
                  {balitaForm.formState.errors.tanggal_lahir && (
                    <p className="text-[10px] text-rose-600 mt-1">{balitaForm.formState.errors.tanggal_lahir.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Jenis Kelamin</label>
                  <select
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    {...balitaForm.register('jenis_kelamin')}
                  >
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Nama Orang Tua (Wajib Terdaftar)</label>
                <select
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...balitaForm.register('orang_tua_id')}
                >
                  <option value="">-- Pilih Orang Tua --</option>
                  {(parentsData || []).map((p: any) => (
                    <option key={p.id} value={p.id}>{p.nama}</option>
                  ))}
                </select>
                {balitaForm.formState.errors.orang_tua_id && (
                  <p className="text-[10px] text-rose-600 mt-1">{balitaForm.formState.errors.orang_tua_id.message}</p>
                )}
              </div>

              {role === 'super_admin' && (
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Klinik Posyandu</label>
                  <select
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    {...balitaForm.register('posyandu_id')}
                  >
                    <option value="">-- Pilih Klinik --</option>
                    {(posyandusData || []).map((p: any) => (
                      <option key={p.id} value={p.id}>{p.nama}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAddBalita(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={addBalitaMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {addBalitaMutation.isPending ? 'Menyimpan...' : 'Simpan Balita'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Add Bumil Modal */}
      {showAddBumil && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <form 
            onSubmit={bumilForm.handleSubmit((data) => addBumilMutation.mutate(data))}
            className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4"
          >
            <h3 className="text-sm font-bold text-zinc-800">Daftarkan Kehamilan Baru</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Nama Ibu Hamil</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="Nama Lengkap Ibu"
                  {...bumilForm.register('nama')}
                />
                {bumilForm.formState.errors.nama && (
                  <p className="text-[10px] text-rose-600 mt-1">{bumilForm.formState.errors.nama.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">HPHT</label>
                  <input
                    type="date"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    {...bumilForm.register('hpht')}
                  />
                  {bumilForm.formState.errors.hpht && (
                    <p className="text-[10px] text-rose-600 mt-1">{bumilForm.formState.errors.hpht.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Usia Kandungan Awal (mgg)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    {...bumilForm.register('usia_kandungan_awal')}
                  />
                  {bumilForm.formState.errors.usia_kandungan_awal && (
                    <p className="text-[10px] text-rose-600 mt-1">{bumilForm.formState.errors.usia_kandungan_awal.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Akun Orang Tua Terdaftar</label>
                <select
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...bumilForm.register('orang_tua_id')}
                >
                  <option value="">-- Pilih Orang Tua --</option>
                  {(parentsData || []).map((p: any) => (
                    <option key={p.id} value={p.id}>{p.nama}</option>
                  ))}
                </select>
                {bumilForm.formState.errors.orang_tua_id && (
                  <p className="text-[10px] text-rose-600 mt-1">{bumilForm.formState.errors.orang_tua_id.message}</p>
                )}
              </div>

              {role === 'super_admin' && (
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Klinik Posyandu</label>
                  <select
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    {...bumilForm.register('posyandu_id')}
                  >
                    <option value="">-- Pilih Klinik --</option>
                    {(posyandusData || []).map((p: any) => (
                      <option key={p.id} value={p.id}>{p.nama}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAddBumil(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={addBumilMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {addBumilMutation.isPending ? 'Menyimpan...' : 'Simpan Data Kehamilan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Add Posyandu Modal */}
      {showAddPosyandu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <form 
            onSubmit={posyanduForm.handleSubmit((data) => addPosyanduMutation.mutate(data))}
            className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4"
          >
            <h3 className="text-sm font-bold text-zinc-800">Tambah Klinik Posyandu</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Nama Klinik</label>
                <input
                  type="text"
                  placeholder="e.g. Posyandu Melati I"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...posyanduForm.register('nama')}
                />
                {posyanduForm.formState.errors.nama && (
                  <p className="text-[10px] text-rose-600 mt-1">{posyanduForm.formState.errors.nama.message}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-600">Wilayah / RT RW</label>
                <input
                  type="text"
                  placeholder="e.g. RT 04 / RW 02"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...posyanduForm.register('wilayah')}
                />
                {posyanduForm.formState.errors.wilayah && (
                  <p className="text-[10px] text-rose-600 mt-1">{posyanduForm.formState.errors.wilayah.message}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-600">Alamat Lengkap</label>
                <input
                  type="text"
                  placeholder="e.g. Jl. Anggrek No. 12"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...posyanduForm.register('alamat')}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAddPosyandu(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={addPosyanduMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {addPosyanduMutation.isPending ? 'Menyimpan...' : 'Simpan Klinik'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. Add Kader Modal */}
      {showAddKader && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <form 
            onSubmit={kaderForm.handleSubmit((data) => addKaderMutation.mutate(data))}
            className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4"
          >
            <h3 className="text-sm font-bold text-zinc-800">Daftarkan Kader Baru</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Pilih Klinik Posyandu</label>
                <select
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...kaderForm.register('posyandu_id')}
                >
                  <option value="">-- Pilih Klinik --</option>
                  {(posyandusData || []).map((p: any) => (
                    <option key={p.id} value={p.id}>{p.nama}</option>
                  ))}
                </select>
                {kaderForm.formState.errors.posyandu_id && (
                  <p className="text-[10px] text-rose-600 mt-1">{kaderForm.formState.errors.posyandu_id.message}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Nama Lengkap Kader</label>
                <input
                  type="text"
                  placeholder="Nama Lengkap"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...kaderForm.register('nama')}
                />
                {kaderForm.formState.errors.nama && (
                  <p className="text-[10px] text-rose-600 mt-1">{kaderForm.formState.errors.nama.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Email</label>
                  <input
                    type="email"
                    placeholder="email@posyandu.go.id"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    {...kaderForm.register('email')}
                  />
                  {kaderForm.formState.errors.email && (
                    <p className="text-[10px] text-rose-600 mt-1">{kaderForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Nomor HP</label>
                  <input
                    type="text"
                    placeholder="0812xxxxxx"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    {...kaderForm.register('no_hp')}
                  />
                  {kaderForm.formState.errors.no_hp && (
                    <p className="text-[10px] text-rose-600 mt-1">{kaderForm.formState.errors.no_hp.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Password Akun</label>
                <input
                  type="password"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...kaderForm.register('password')}
                />
                {kaderForm.formState.errors.password && (
                  <p className="text-[10px] text-rose-600 mt-1">{kaderForm.formState.errors.password.message}</p>
                )}
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAddKader(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={addKaderMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {addKaderMutation.isPending ? 'Mendaftarkan...' : 'Daftarkan Kader'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. Input Measurement Balita */}
      {showMeasureBalita && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <form 
            onSubmit={measureBalitaForm.handleSubmit((data) => measureBalitaMutation.mutate(data))}
            className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4"
          >
            <h3 className="text-sm font-bold text-zinc-800">Catat Pengukuran Fisik Balita</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Tanggal Pemeriksaan</label>
                <input
                  type="date"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...measureBalitaForm.register('tanggal')}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Berat Badan (kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 8.5"
                    {...measureBalitaForm.register('berat_badan')}
                  />
                  {measureBalitaForm.formState.errors.berat_badan && (
                    <p className="text-[10px] text-rose-600 mt-1">{measureBalitaForm.formState.errors.berat_badan.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Tinggi Badan (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 74.5"
                    {...measureBalitaForm.register('tinggi_badan')}
                  />
                  {measureBalitaForm.formState.errors.tinggi_badan && (
                    <p className="text-[10px] text-rose-600 mt-1">{measureBalitaForm.formState.errors.tinggi_badan.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Lingkar Kepala (cm - opsional)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 42"
                    {...measureBalitaForm.register('lingkar_kepala')}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">LILA (cm - opsional)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 14.5"
                    {...measureBalitaForm.register('lila')}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowMeasureBalita(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={measureBalitaMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {measureBalitaMutation.isPending ? 'Menghitung Z-Score...' : 'Simpan & Hitung'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 6. Input Measurement Bumil */}
      {showMeasureBumil && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <form 
            onSubmit={measureBumilForm.handleSubmit((data) => measureBumilMutation.mutate(data))}
            className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4"
          >
            <h3 className="text-sm font-bold text-zinc-800">Catat Pemeriksaan Ibu Hamil</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Tanggal Pemeriksaan</label>
                <input
                  type="date"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  {...measureBumilForm.register('tanggal')}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Berat Badan (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 58.5"
                    {...measureBumilForm.register('berat_badan')}
                  />
                  {measureBumilForm.formState.errors.berat_badan && (
                    <p className="text-[10px] text-rose-600 mt-1">{measureBumilForm.formState.errors.berat_badan.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Lingkar Lengan Atas (LILA - cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 24.5"
                    {...measureBumilForm.register('lila')}
                  />
                  {measureBumilForm.formState.errors.lila && (
                    <p className="text-[10px] text-rose-600 mt-1">{measureBumilForm.formState.errors.lila.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-zinc-600">Sistolik (mmHg)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-2.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="120"
                    {...measureBumilForm.register('tekanan_darah_sistolik')}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-zinc-600">Diastolik (mmHg)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-2.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="80"
                    {...measureBumilForm.register('tekanan_darah_diastolik')}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-zinc-600">Hb (g/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-2.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="11.5"
                    {...measureBumilForm.register('hb')}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowMeasureBumil(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={measureBumilMutation.isPending}
                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {measureBumilMutation.isPending ? 'Menyimpan...' : 'Simpan Pemeriksaan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
