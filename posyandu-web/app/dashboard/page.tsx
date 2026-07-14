'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { api } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Activity, Users, Shield, LogOut, Search, Plus, 
  Baby, Heart, Calendar, ArrowRight, UserPlus, Scale, 
  Ruler, RefreshCw, AlertCircle, FileText, Brain, 
  TrendingUp, CheckCircle, Clock, HeartPulse, Loader2
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend 
} from 'recharts';

export default function DashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { token, user, role, profile, clearAuth } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'balita' | 'bumil' | 'posyandu'>('balita');
  const [selectedBalitaId, setSelectedBalitaId] = useState<string | null>(null);
  const [selectedBumilId, setSelectedBumilId] = useState<string | null>(null);

  // Modals state
  const [showAddBalita, setShowAddBalita] = useState(false);
  const [showAddBumil, setShowAddBumil] = useState(false);
  const [showAddPosyandu, setShowAddPosyandu] = useState(false);
  const [showAddKader, setShowAddKader] = useState(false);
  const [showMeasureBalita, setShowMeasureBalita] = useState(false);
  const [showMeasureBumil, setShowMeasureBumil] = useState(false);

  // Polling state for AI recommendation
  const [isPollingAi, setIsPollingAi] = useState(false);

  // Direct check for session token
  useEffect(() => {
    if (!token) {
      router.push('/login');
    }
  }, [token, router]);

  // Query: list of Posyandu (super_admin)
  const { data: posyandusData } = useQuery({
    queryKey: ['posyandus'],
    queryFn: async () => {
      const res = await api.get('/posyandus');
      return res.data.data;
    },
    enabled: role === 'super_admin',
  });

  // Query: list of Parents (kader, super_admin)
  const { data: parentsData } = useQuery({
    queryKey: ['parents'],
    queryFn: async () => {
      const res = await api.get('/parents');
      return res.data.data;
    },
    enabled: role === 'kader' || role === 'super_admin',
  });

  // Query: list of Balita (Role-scoped on backend)
  const { data: balitasData, isLoading: isLoadingBalitas } = useQuery({
    queryKey: ['balitas'],
    queryFn: async () => {
      const res = await api.get('/balitas');
      return res.data.data;
    },
    enabled: !!token,
  });

  // Query: list of Bumil (Role-scoped on backend)
  const { data: bumilsData, isLoading: isLoadingBumils } = useQuery({
    queryKey: ['bumils'],
    queryFn: async () => {
      const res = await api.get('/bumils');
      return res.data.data;
    },
    enabled: !!token,
  });

  // Query: selected Balita Detail
  const { data: selectedBalitaDetail, refetch: refetchBalitaDetail } = useQuery({
    queryKey: ['balita-detail', selectedBalitaId],
    queryFn: async () => {
      const res = await api.get(`/balitas/${selectedBalitaId}`);
      return res.data.data;
    },
    enabled: !!selectedBalitaId,
  });

  // Query: selected Balita Measurements History
  const { data: balitaHistory, refetch: refetchBalitaHistory } = useQuery({
    queryKey: ['balita-history', selectedBalitaId],
    queryFn: async () => {
      const res = await api.get(`/balitas/${selectedBalitaId}/pengukuran`);
      return res.data.data;
    },
    enabled: !!selectedBalitaId,
  });

  // Query: selected Balita Latest AI Score/Recommendation
  const { data: balitaLatestSkor, refetch: refetchBalitaLatestSkor } = useQuery({
    queryKey: ['balita-skor-terbaru', selectedBalitaId],
    queryFn: async () => {
      const res = await api.get(`/balitas/${selectedBalitaId}/skor-terbaru`);
      return res.data.data;
    },
    enabled: !!selectedBalitaId,
  });

  // Query: selected Bumil Detail
  const { data: selectedBumilDetail } = useQuery({
    queryKey: ['bumil-detail', selectedBumilId],
    queryFn: async () => {
      const res = await api.get(`/bumils/${selectedBumilId}`);
      return res.data.data;
    },
    enabled: !!selectedBumilId,
  });

  // Query: selected Bumil Measurements History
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
      setIsPollingAi(true);
      intervalId = setInterval(() => {
        refetchBalitaLatestSkor();
        refetchBalitaHistory();
      }, 3000);
    } else {
      setIsPollingAi(false);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [balitaLatestSkor, selectedBalitaId, refetchBalitaLatestSkor, refetchBalitaHistory]);

  // Mutations
  const addBalitaMutation = useMutation({
    mutationFn: async (newData: any) => {
      return await api.post('/balitas', newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['balitas'] });
      setShowAddBalita(false);
    },
  });

  const addBumilMutation = useMutation({
    mutationFn: async (newData: any) => {
      return await api.post('/bumils', newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bumils'] });
      setShowAddBumil(false);
    },
  });

  const addPosyanduMutation = useMutation({
    mutationFn: async (newData: any) => {
      return await api.post('/posyandus', newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posyandus'] });
      setShowAddPosyandu(false);
    },
  });

  const addKaderMutation = useMutation({
    mutationFn: async (newData: any) => {
      return await api.post('/kaders', newData);
    },
    onSuccess: () => {
      setShowAddKader(false);
    },
  });

  const measureBalitaMutation = useMutation({
    mutationFn: async (newData: any) => {
      return await api.post(`/balitas/${selectedBalitaId}/pengukuran`, newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['balitas'] });
      refetchBalitaHistory();
      refetchBalitaLatestSkor();
      setShowMeasureBalita(false);
    },
  });

  const measureBumilMutation = useMutation({
    mutationFn: async (newData: any) => {
      return await api.post(`/bumils/${selectedBumilId}/pengukuran`, newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bumils'] });
      refetchBumilHistory();
      setShowMeasureBumil(false);
    },
  });

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  // UI state for inputs
  const [searchQuery, setSearchQuery] = useState('');
  const [balitaForm, setBalitaForm] = useState({
    nama: '',
    tanggal_lahir: '',
    jenis_kelamin: 'L',
    orang_tua_id: '',
    posyandu_id: '',
  });
  const [bumilForm, setBumilForm] = useState({
    nama: '',
    hpht: '',
    usia_kandungan_awal: '12',
    orang_tua_id: '',
    posyandu_id: '',
  });
  const [posyanduForm, setPosyanduForm] = useState({
    nama: '',
    wilayah: '',
    alamat: '',
  });
  const [kaderForm, setKaderForm] = useState({
    posyandu_id: '',
    nama: '',
    email: '',
    password: 'passwordKader123',
    no_hp: '',
  });
  const [measureBalitaForm, setMeasureBalitaForm] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    berat_badan: '',
    tinggi_badan: '',
    lingkar_kepala: '',
    lila: '',
  });
  const [measureBumilForm, setMeasureBumilForm] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    berat_badan: '',
    lila: '',
    tekanan_darah_sistolik: '',
    tekanan_darah_diastolik: '',
    hb: '',
  });

  if (!token) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center gap-2">
          <RefreshCw className="h-8 w-8 animate-spin text-teal-600" />
          <p className="text-sm text-zinc-500 font-medium">Memverifikasi sesi...</p>
        </div>
      </div>
    );
  }

  // Filter lists based on search
  const filteredBalitas = (balitasData || []).filter((b: any) => 
    b.nama.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBumils = (bumilsData?.data || bumilsData || []).filter((b: any) => 
    b.nama.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Growth Chart Data
  const chartData = (balitaHistory?.data || balitaHistory || [])
    .slice()
    .reverse()
    .map((item: any) => {
      // Find standard median for this age and gender
      return {
        tanggal: new Date(item.tanggal).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }),
        'Berat Badan (kg)': parseFloat(item.berat_badan),
        'Tinggi Badan (cm)': parseFloat(item.tinggi_badan),
      };
    });

  // Bumil Chart Data
  const bumilChartData = (bumilHistory?.data || bumilHistory || [])
    .slice()
    .reverse()
    .map((item: any) => {
      return {
        tanggal: new Date(item.tanggal).toLocaleDateString('id-ID', { month: 'short' }),
        'Berat Badan (kg)': parseFloat(item.berat_badan),
        'LILA (cm)': parseFloat(item.lila),
      };
    });

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-zinc-100/50 to-teal-50/20 pb-12">
      {/* Top Navbar */}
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
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Healthcare Provider / Admin Portal */}
        {(role === 'kader' || role === 'super_admin') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: List and Management */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Management Tabs */}
              <div className="flex gap-1 bg-white p-1 rounded-2xl border border-zinc-200/50 shadow-xs">
                <button
                  onClick={() => { setActiveTab('balita'); setSelectedBalitaId(null); }}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'balita' ? 'bg-teal-500 text-white shadow-md shadow-teal-500/10' : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  Balita ({filteredBalitas.length})
                </button>
                <button
                  onClick={() => { setActiveTab('bumil'); setSelectedBumilId(null); }}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'bumil' ? 'bg-teal-500 text-white shadow-md shadow-teal-500/10' : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  Ibu Hamil ({filteredBumils.length})
                </button>
                {role === 'super_admin' && (
                  <button
                    onClick={() => setActiveTab('posyandu')}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'posyandu' ? 'bg-teal-500 text-white shadow-md shadow-teal-500/10' : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    Klinik & Kader
                  </button>
                )}
              </div>

              {/* Balita / Bumil List view */}
              {activeTab !== 'posyandu' && (
                <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6 space-y-4">
                  
                  {/* Search Bar */}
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

                  {/* Add Buttons */}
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

                  {/* Scrollable list */}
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

              {/* Posyandu & Kader configuration (Super Admin ONLY) */}
              {activeTab === 'posyandu' && role === 'super_admin' && (
                <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6 space-y-6">
                  
                  {/* Posyandu Management */}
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

                  {/* Kader Registration */}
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

            {/* Right Column: Profile Detail, Graph and AI Recommendation */}
            <div className="lg:col-span-7">
              {selectedBalitaId && selectedBalitaDetail ? (
                <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-md p-6 space-y-6">
                  
                  {/* Header Detail */}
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

                  {/* Nutrition status Overview */}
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

                  {/* Interactive Growth Graphs */}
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

                  {/* AI Recommendation section */}
                  {balitaLatestSkor && (
                    <div className="relative overflow-hidden bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-3xl p-6 shadow-lg shadow-teal-500/10">
                      <div className="absolute right-0 bottom-0 opacity-10 translate-x-6 translate-y-6">
                        <Brain className="h-32 w-32" />
                      </div>
                      
                      <div className="flex items-center justify-between pb-3 border-b border-white/20">
                        <div className="flex items-center gap-2">
                          <Brain className="h-5 w-5" />
                          <h4 className="text-sm font-bold">Rekomendasi Gizi Pintar (Claude AI)</h4>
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
                            <div className="h-3 bg-white/20 rounded-full w-2/3 animate-pulse" />
                          </div>
                        ) : (
                          <p>{balitaLatestSkor.rekomendasi || 'Menunggu kalkulasi skor dasar...'}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Measurement History Logs */}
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
                  
                  {/* Header Detail Bumil */}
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

                  {/* Latest status of pregnancy */}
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

                  {/* Bumil History Charts */}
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

                  {/* AI Advice */}
                  {bumilHistory && (bumilHistory?.data || bumilHistory || []).length > 0 && (
                    (() => {
                      const latest = (bumilHistory?.data || bumilHistory || [])[0];
                      const lilaSkor = latest.skors?.find((s: any) => s.kategori === 'LILA');
                      return lilaSkor ? (
                        <div className="relative overflow-hidden bg-gradient-to-r from-indigo-500 to-pink-500 text-white rounded-3xl p-6 shadow-lg shadow-indigo-500/10">
                          <div className="flex items-center justify-between pb-3 border-b border-white/20">
                            <div className="flex items-center gap-2">
                              <Brain className="h-5 w-5" />
                              <h4 className="text-sm font-bold">Rekomendasi Kehamilan (Claude AI)</h4>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                              {lilaSkor.status_rekomendasi === 'pending' ? 'Memproses' : 'Selesai'}
                            </span>
                          </div>
                          <div className="mt-4 text-xs leading-5">
                            {lilaSkor.status_rekomendasi === 'pending' ? (
                              <div className="h-3 bg-white/20 rounded-full w-3/4 animate-pulse" />
                            ) : (
                              <p>{lilaSkor.rekomendasi || 'Rekomendasi sedang disiapkan.'}</p>
                            )}
                          </div>
                        </div>
                      ) : null;
                    })()
                  )}

                  {/* History Logs */}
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
                    <HeartPulse className="h-8 w-8" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-800">Detail Pasien Posyandu</h3>
                  <p className="text-xs text-zinc-400 max-w-sm mt-1 leading-5">
                    Pilih salah satu nama balita atau ibu hamil dari menu di sebelah kiri untuk melihat profil lengkap, grafik status pertumbuhan, dan rekomendasi AI.
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Parent Portal */}
        {role === 'orang_tua' && (
          <div className="space-y-8">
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
                    {/* Balitas owned by parent */}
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

                    {/* Bumil owned by parent */}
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

                    {/* ZScore values */}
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

                    {/* Chart */}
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

                    {/* AI Advice Card */}
                    {balitaLatestSkor && (
                      <div className="bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-3xl p-6 shadow-lg shadow-teal-500/10">
                        <div className="flex items-center justify-between pb-3 border-b border-white/20">
                          <div className="flex items-center gap-2">
                            <Brain className="h-5 w-5" />
                            <h4 className="text-sm font-bold">Rekomendasi Asupan Gizi (Claude AI)</h4>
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
                    <Baby className="h-10 w-10 text-teal-500 mb-2" />
                    <h3 className="text-sm font-bold text-zinc-800">Pantau Tumbuh Kembang Keluarga</h3>
                    <p className="text-xs text-zinc-400 mt-1">Pilih nama anak atau rekam kehamilan Anda pada menu sebelah kiri untuk melihat status gizi dan anjuran AI.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Modals definition */}
      {/* 1. Modal Add Balita */}
      {showAddBalita && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-800">Daftarkan Balita Baru</h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Nama Balita</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="Nama Lengkap Anak"
                  value={balitaForm.nama}
                  onChange={(e) => setBalitaForm({ ...balitaForm, nama: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Tanggal Lahir</label>
                  <input
                    type="date"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    value={balitaForm.tanggal_lahir}
                    onChange={(e) => setBalitaForm({ ...balitaForm, tanggal_lahir: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Jenis Kelamin</label>
                  <select
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    value={balitaForm.jenis_kelamin}
                    onChange={(e) => setBalitaForm({ ...balitaForm, jenis_kelamin: e.target.value })}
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
                  value={balitaForm.orang_tua_id}
                  onChange={(e) => setBalitaForm({ ...balitaForm, orang_tua_id: e.target.value })}
                >
                  <option value="">-- Pilih Orang Tua --</option>
                  {(parentsData || []).map((p: any) => (
                    <option key={p.id} value={p.id}>{p.nama}</option>
                  ))}
                </select>
              </div>

              {role === 'super_admin' && (
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Klinik Posyandu</label>
                  <select
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    value={balitaForm.posyandu_id}
                    onChange={(e) => setBalitaForm({ ...balitaForm, posyandu_id: e.target.value })}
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
                onClick={() => setShowAddBalita(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  const submitData: any = {
                    nama: balitaForm.nama,
                    tanggal_lahir: balitaForm.tanggal_lahir,
                    jenis_kelamin: balitaForm.jenis_kelamin,
                    orang_tua_id: balitaForm.orang_tua_id,
                  };
                  if (role === 'super_admin') {
                    submitData.posyandu_id = balitaForm.posyandu_id;
                  }
                  addBalitaMutation.mutate(submitData);
                }}
                disabled={addBalitaMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {addBalitaMutation.isPending ? 'Menyimpan...' : 'Simpan Balita'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Modal Add Bumil */}
      {showAddBumil && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-800">Daftarkan Kehamilan Baru</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Nama Ibu Hamil</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="Nama Lengkap Ibu"
                  value={bumilForm.nama}
                  onChange={(e) => setBumilForm({ ...bumilForm, nama: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">HPHT</label>
                  <input
                    type="date"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    value={bumilForm.hpht}
                    onChange={(e) => setBumilForm({ ...bumilForm, hpht: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Usia Kandungan Awal (mgg)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    value={bumilForm.usia_kandungan_awal}
                    onChange={(e) => setBumilForm({ ...bumilForm, usia_kandungan_awal: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Akun Orang Tua Terdaftar</label>
                <select
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  value={bumilForm.orang_tua_id}
                  onChange={(e) => setBumilForm({ ...bumilForm, orang_tua_id: e.target.value })}
                >
                  <option value="">-- Pilih Orang Tua --</option>
                  {(parentsData || []).map((p: any) => (
                    <option key={p.id} value={p.id}>{p.nama}</option>
                  ))}
                </select>
              </div>

              {role === 'super_admin' && (
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Klinik Posyandu</label>
                  <select
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    value={bumilForm.posyandu_id}
                    onChange={(e) => setBumilForm({ ...bumilForm, posyandu_id: e.target.value })}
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
                onClick={() => setShowAddBumil(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  const submitData: any = {
                    nama: bumilForm.nama,
                    hpht: bumilForm.hpht,
                    usia_kandungan_awal: parseInt(bumilForm.usia_kandungan_awal),
                    orang_tua_id: bumilForm.orang_tua_id,
                  };
                  if (role === 'super_admin') {
                    submitData.posyandu_id = bumilForm.posyandu_id;
                  }
                  addBumilMutation.mutate(submitData);
                }}
                disabled={addBumilMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {addBumilMutation.isPending ? 'Menyimpan...' : 'Simpan Data Kehamilan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Modal Input Pengukuran Balita */}
      {showMeasureBalita && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-800">Catat Pengukuran Fisik Balita</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Tanggal Pemeriksaan</label>
                <input
                  type="date"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  value={measureBalitaForm.tanggal}
                  onChange={(e) => setMeasureBalitaForm({ ...measureBalitaForm, tanggal: e.target.value })}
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
                    value={measureBalitaForm.berat_badan}
                    onChange={(e) => setMeasureBalitaForm({ ...measureBalitaForm, berat_badan: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Tinggi Badan (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 74.5"
                    value={measureBalitaForm.tinggi_badan}
                    onChange={(e) => setMeasureBalitaForm({ ...measureBalitaForm, tinggi_badan: e.target.value })}
                  />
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
                    value={measureBalitaForm.lingkar_kepala}
                    onChange={(e) => setMeasureBalitaForm({ ...measureBalitaForm, lingkar_kepala: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">LILA (cm - opsional)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 14.5"
                    value={measureBalitaForm.lila}
                    onChange={(e) => setMeasureBalitaForm({ ...measureBalitaForm, lila: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setShowMeasureBalita(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  measureBalitaMutation.mutate({
                    tanggal: measureBalitaForm.tanggal,
                    berat_badan: parseFloat(measureBalitaForm.berat_badan),
                    tinggi_badan: parseFloat(measureBalitaForm.tinggi_badan),
                    lingkar_kepala: measureBalitaForm.lingkar_kepala ? parseFloat(measureBalitaForm.lingkar_kepala) : null,
                    lila: measureBalitaForm.lila ? parseFloat(measureBalitaForm.lila) : null,
                  });
                }}
                disabled={measureBalitaMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {measureBalitaMutation.isPending ? 'Menghitung Z-Score...' : 'Simpan & Hitung'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Modal Input Pemeriksaan Bumil */}
      {showMeasureBumil && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-800">Catat Pemeriksaan Ibu Hamil</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Tanggal Pemeriksaan</label>
                <input
                  type="date"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  value={measureBumilForm.tanggal}
                  onChange={(e) => setMeasureBumilForm({ ...measureBumilForm, tanggal: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Berat Badan (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 58"
                    value={measureBumilForm.berat_badan}
                    onChange={(e) => setMeasureBumilForm({ ...measureBumilForm, berat_badan: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">LILA (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 24.5"
                    value={measureBumilForm.lila}
                    onChange={(e) => setMeasureBumilForm({ ...measureBumilForm, lila: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Tekanan Darah Sistolik</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 120"
                    value={measureBumilForm.tekanan_darah_sistolik}
                    onChange={(e) => setMeasureBumilForm({ ...measureBumilForm, tekanan_darah_sistolik: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600">Tekanan Darah Diastolik</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                    placeholder="e.g. 80"
                    value={measureBumilForm.tekanan_darah_diastolik}
                    onChange={(e) => setMeasureBumilForm({ ...measureBumilForm, tekanan_darah_diastolik: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Hemoglobin (Hb - g/dL)</label>
                <input
                  type="number"
                  step="0.1"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="e.g. 11.5"
                  value={measureBumilForm.hb}
                  onChange={(e) => setMeasureBumilForm({ ...measureBumilForm, hb: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setShowMeasureBumil(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  measureBumilMutation.mutate({
                    tanggal: measureBumilForm.tanggal,
                    berat_badan: parseFloat(measureBumilForm.berat_badan),
                    lila: parseFloat(measureBumilForm.lila),
                    tekanan_darah_sistolik: measureBumilForm.tekanan_darah_sistolik ? parseInt(measureBumilForm.tekanan_darah_sistolik) : null,
                    tekanan_darah_diastolik: measureBumilForm.tekanan_darah_diastolik ? parseInt(measureBumilForm.tekanan_darah_diastolik) : null,
                    hb: measureBumilForm.hb ? parseFloat(measureBumilForm.hb) : null,
                  });
                }}
                disabled={measureBumilMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {measureBumilMutation.isPending ? 'Menyimpan...' : 'Simpan Pemeriksaan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Modal Add Posyandu */}
      {showAddPosyandu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-800">Tambah Klinik Posyandu Baru</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Nama Posyandu</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="e.g. Posyandu Melati 01"
                  value={posyanduForm.nama}
                  onChange={(e) => setPosyanduForm({ ...posyanduForm, nama: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-600">Wilayah / RT RW</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="e.g. Sektor C, RT 02 RW 05"
                  value={posyanduForm.wilayah}
                  onChange={(e) => setPosyanduForm({ ...posyanduForm, wilayah: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-600">Alamat Lengkap</label>
                <textarea
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="Alamat fisik posyandu"
                  value={posyanduForm.alamat}
                  onChange={(e) => setPosyanduForm({ ...posyanduForm, alamat: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setShowAddPosyandu(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  addPosyanduMutation.mutate(posyanduForm);
                }}
                disabled={addPosyanduMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {addPosyanduMutation.isPending ? 'Menyimpan...' : 'Simpan Klinik'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Modal Add Kader */}
      {showAddKader && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 border border-zinc-200 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-800">Daftarkan Akun Kader Baru</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-600">Pilih Klinik Posyandu</label>
                <select
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  value={kaderForm.posyandu_id}
                  onChange={(e) => setKaderForm({ ...kaderForm, posyandu_id: e.target.value })}
                >
                  <option value="">-- Pilih Klinik --</option>
                  {(posyandusData || []).map((p: any) => (
                    <option key={p.id} value={p.id}>{p.nama}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Nama Kader</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="Nama Lengkap Kader"
                  value={kaderForm.nama}
                  onChange={(e) => setKaderForm({ ...kaderForm, nama: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Email Login</label>
                <input
                  type="email"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="kader@posyandu.com"
                  value={kaderForm.email}
                  onChange={(e) => setKaderForm({ ...kaderForm, email: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Kata Sandi Default</label>
                <input
                  type="password"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  value={kaderForm.password}
                  onChange={(e) => setKaderForm({ ...kaderForm, password: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-600">Nomor HP / WA</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3.5 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl"
                  placeholder="e.g. 0812xxxx"
                  value={kaderForm.no_hp}
                  onChange={(e) => setKaderForm({ ...kaderForm, no_hp: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setShowAddKader(false)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-semibold text-zinc-600 transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  addKaderMutation.mutate(kaderForm);
                }}
                disabled={addKaderMutation.isPending}
                className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {addKaderMutation.isPending ? 'Mendaftarkan...' : 'Daftarkan Kader'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
