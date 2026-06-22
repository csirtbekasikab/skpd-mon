'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';

interface DashData {
  user: { name: string };
  periode_aktif: { nama: string; tahun: number } | null;
  saq_pending: number;
  visitasi_assigned: number;
  total_dinilai: number;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/penilai/dashboard').then(r => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Memuat...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Selamat Datang, {data?.user?.name?.split(' ')[0]}!</h1>
        <p className="text-gray-500 text-sm mt-0.5">Panel Tim Penilai · {data?.periode_aktif?.nama || 'Tidak ada periode aktif'}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card purple">
          <p className="text-sm text-gray-500">SAQ Pending Verifikasi</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data?.saq_pending ?? 0}</p>
          <Link href="/verifikasi" className="text-sm text-purple-600 font-medium mt-2 inline-block hover:underline">Lihat →</Link>
        </div>
        <div className="stat-card amber">
          <p className="text-sm text-gray-500">Visitasi Ditugaskan</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data?.visitasi_assigned ?? 0}</p>
          <Link href="/visitasi" className="text-sm text-amber-600 font-medium mt-2 inline-block hover:underline">Lihat →</Link>
        </div>
        <div className="stat-card emerald">
          <p className="text-sm text-gray-500">Total Sudah Dinilai</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data?.total_dinilai ?? 0}</p>
          <Link href="/penilaian" className="text-sm text-emerald-600 font-medium mt-2 inline-block hover:underline">Lihat →</Link>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/verifikasi" className="card p-5 flex items-center gap-4 hover:border-purple-300 group transition">
          <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 group-hover:bg-purple-600 group-hover:text-white transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <div><p className="font-semibold text-gray-900">Verifikasi SAQ</p><p className="text-xs text-gray-400 mt-0.5">Cek kelengkapan dokumen</p></div>
        </Link>
        <Link href="/visitasi" className="card p-5 flex items-center gap-4 hover:border-amber-300 group transition">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-white transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
          </div>
          <div><p className="font-semibold text-gray-900">Visitasi Lapangan</p><p className="text-xs text-gray-400 mt-0.5">Kunjungi lokasi PD</p></div>
        </Link>
        <Link href="/penilaian" className="card p-5 flex items-center gap-4 hover:border-emerald-300 group transition">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" /></svg>
          </div>
          <div><p className="font-semibold text-gray-900">Penilaian</p><p className="text-xs text-gray-400 mt-0.5">Beri skor per indikator</p></div>
        </Link>
      </div>
    </div>
  );
}
