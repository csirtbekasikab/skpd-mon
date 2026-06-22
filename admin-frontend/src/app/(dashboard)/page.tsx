'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { cn, getStatusColor, getKategoriLabel } from '@/lib/utils';

interface DashboardData {
  total_perangkat_daerah: number;
  total_peserta: number;
  total_penilai: number;
  periode_aktif: {
    id: string;
    tahun: number;
    nama: string;
    status: string;
  } | null;
  saq: {
    total: number;
    draft: number | null;
    submitted: number | null;
    verified: number | null;
    scored: number | null;
    revision: number | null;
    avg_progress: number | null;
  };
  kategori_breakdown: {
    kategori: string;
    count: number;
  }[];
  jadwal?: {
    id: string;
    fase: string;
    tanggal: string;
    status: string;
    color: string;
  }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setData(res.data.data);
    } catch {
      // fallback
      setData({
        total_perangkat_daerah: 31,
        total_peserta: 15,
        total_penilai: 3,
        periode_aktif: {
          id: '1',
          tahun: 2026,
          nama: 'Penilaian KIP Tahun 2026',
          status: 'aktif',
        },
        saq: { total: 0, draft: 0, submitted: 0, verified: 0, scored: 0, revision: 0, avg_progress: 0 },
        kategori_breakdown: [],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3 text-gray-400">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Memuat data...
        </div>
      </div>
    );
  }

  if (!data) return null;

  const statCards = [
    {
      label: 'Perangkat Daerah',
      value: data.total_perangkat_daerah,
      color: 'blue',
      icon: (
        <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
        </svg>
      ),
    },
    {
      label: 'Peserta Aktif',
      value: data.total_peserta,
      color: 'green',
      icon: (
        <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      ),
    },
    {
      label: 'Tim Penilai',
      value: data.total_penilai,
      color: 'purple',
      icon: (
        <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
        </svg>
      ),
    },
    {
      label: 'SAQ Masuk',
      value: data.saq?.total ?? 0,
      color: 'amber',
      icon: (
        <svg className="w-8 h-8 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
        </svg>
      ),
    },
  ];

  const saqDraft = data.saq?.draft ?? 0;
  const saqSubmitted = data.saq?.submitted ?? 0;
  const saqRevision = data.saq?.revision ?? 0;
  const saqVerified = data.saq?.verified ?? 0;
  const saqScored = data.saq?.scored ?? 0;
  const saqTotal = saqDraft + saqSubmitted + saqRevision + saqVerified + saqScored;
  const saqProgress = saqTotal > 0 ? ((saqSubmitted + saqVerified + saqScored) / saqTotal * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Selamat datang di e-Monev KIP Kabupaten Bekasi</p>
        </div>
        {data.periode_aktif && (
          <div className="flex items-center gap-2">
            <span className={cn('badge', getStatusColor(data.periode_aktif.status))}>
              {data.periode_aktif.status}
            </span>
            <span className="text-sm font-medium text-gray-700">{data.periode_aktif.nama}</span>
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className={cn('stat-card', card.color)}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{card.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className="opacity-80">{card.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Two Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SAQ Progress */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Progres Pengisian SAQ</h2>
            <span className="text-sm text-gray-500">{saqProgress.toFixed(0)}% tersubmit</span>
          </div>

          <div className="progress-bar mb-6">
            <div className="bg-primary-500" style={{ width: `${saqProgress}%` }} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { label: 'Draft', value: saqDraft, color: 'bg-gray-400' },
              { label: 'Submitted', value: saqSubmitted, color: 'bg-blue-500' },
              { label: 'Revisi', value: saqRevision, color: 'bg-amber-500' },
              { label: 'Verified', value: saqVerified, color: 'bg-emerald-500' },
              { label: 'Scored', value: saqScored, color: 'bg-purple-500' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className={cn('w-3 h-3 rounded-full mx-auto mb-1.5', s.color)} />
                <p className="text-xl font-bold text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Kategori Badan Publik */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Badan Publik</h2>
          <div className="space-y-3">
            {(data.kategori_breakdown || []).map((kat) => (
              <div key={kat.kategori} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{getKategoriLabel(kat.kategori)}</span>
                <span className="text-sm font-semibold text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-full">{kat.count}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Total</span>
            <span className="text-sm font-bold text-primary-600">{data.total_perangkat_daerah}</span>
          </div>
        </div>
      </div>

      {/* Timeline / Fase Info */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Fase Pelaksanaan e-Monev {data.periode_aktif?.tahun || '2026'}</h2>
          {data.jadwal && data.jadwal.length === 0 && (
            <a href="/jadwal" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              + Tambah Jadwal
            </a>
          )}
        </div>
        {data.jadwal && data.jadwal.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {data.jadwal.map((f) => (
              <div key={f.id} className={cn('rounded-lg border-2 p-4', f.color)}>
                <p className="text-sm font-semibold text-gray-900">{f.fase}</p>
                <p className="text-xs text-gray-500 mt-1">{f.tanggal}</p>
                <span className={cn(
                  'inline-block mt-2 text-xs font-medium px-2 py-0.5 rounded-full',
                  f.status === 'Berlangsung' ? 'bg-blue-100 text-blue-700' :
                  f.status === 'Selesai' ? 'bg-emerald-100 text-emerald-700' :
                  'bg-gray-100 text-gray-500'
                )}>
                  {f.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm">Belum ada jadwal pelaksanaan</p>
            <a href="/jadwal" className="inline-block mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium">
              Kelola Jadwal →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
