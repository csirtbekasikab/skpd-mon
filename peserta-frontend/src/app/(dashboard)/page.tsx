'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { cn, getStatusLabel, getStatusColor, formatDate } from '@/lib/utils';
import Link from 'next/link';

interface DashboardData {
  user: { name: string; perangkatDaerah?: { nama: string; kategori: string } };
  periode_aktif: { nama: string; tahun: number } | null;
  saq: { id: string; status: string; progress_persen: number } | null;
  progress: number;
  status_saq: string;
  klarifikasi_pending: number;
  jadwal: { id: string; nama_kegiatan: string; tanggal_mulai: string; tanggal_selesai: string; fase: string }[];
  notifications: { id: string; judul: string; pesan: string; created_at: string }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/peserta/dashboard').then(res => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Memuat...</div>;

  const progress = data?.progress ?? 0;
  const status = data?.status_saq ?? 'belum_mulai';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Selamat Datang, {data?.user?.name?.split(' ')[0]}!</h1>
        <p className="text-gray-500 text-sm mt-0.5">{data?.user?.perangkatDaerah?.nama || 'Portal Peserta e-Monev KIP'}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card teal">
          <p className="text-sm text-gray-500">Periode Aktif</p>
          <p className="text-lg font-bold text-gray-900 mt-1">{data?.periode_aktif?.nama || 'Tidak ada'}</p>
        </div>
        <div className="stat-card blue">
          <p className="text-sm text-gray-500">Status SAQ</p>
          <p className="mt-1"><span className={cn('badge', getStatusColor(status))}>{getStatusLabel(status)}</span></p>
        </div>
        <div className="stat-card amber">
          <p className="text-sm text-gray-500">Progres Pengisian</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{progress}%</p>
          <div className="progress-bar mt-2"><div className={cn(progress >= 100 ? 'bg-emerald-500' : 'bg-teal-500')} style={{ width: `${progress}%` }} /></div>
        </div>
        <div className="stat-card purple">
          <p className="text-sm text-gray-500">Klarifikasi Pending</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data?.klarifikasi_pending ?? 0}</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/saq" className="card p-5 flex items-center gap-4 hover:border-teal-300 group transition">
          <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center shrink-0 group-hover:bg-teal-500 group-hover:text-white transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" /></svg>
          </div>
          <div><p className="font-semibold text-gray-900">Isi SAQ</p><p className="text-xs text-gray-400 mt-0.5">Lanjutkan pengisian kuesioner</p></div>
        </Link>
        <Link href="/bukti-dukung" className="card p-5 flex items-center gap-4 hover:border-blue-300 group transition">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-500 group-hover:text-white transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
          </div>
          <div><p className="font-semibold text-gray-900">Upload Bukti</p><p className="text-xs text-gray-400 mt-0.5">Unggah dokumen pendukung</p></div>
        </Link>
        <Link href="/hasil" className="card p-5 flex items-center gap-4 hover:border-purple-300 group transition">
          <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 group-hover:bg-purple-500 group-hover:text-white transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75z" /></svg>
          </div>
          <div><p className="font-semibold text-gray-900">Lihat Hasil</p><p className="text-xs text-gray-400 mt-0.5">Hasil evaluasi KIP</p></div>
        </Link>
      </div>

      {/* Timeline & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Jadwal Pelaksanaan</h3>
          {data?.jadwal?.length ? (
            <div className="space-y-3">
              {data.jadwal.map((j) => (
                <div key={j.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                  <div className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium text-gray-900">{j.nama_kegiatan}</p><p className="text-xs text-gray-400">{formatDate(j.tanggal_mulai)} — {formatDate(j.tanggal_selesai)}</p></div>
                  <span className="badge bg-gray-100 text-gray-600 text-xs">{j.fase}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-gray-400">Belum ada jadwal</p>}
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Notifikasi Terbaru</h3>
          {data?.notifications?.length ? (
            <div className="space-y-3">
              {data.notifications.map((n) => (
                <div key={n.id} className="p-3 rounded-lg bg-teal-50/50 border border-teal-100">
                  <p className="text-sm font-medium text-gray-900">{n.judul}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{n.pesan}</p>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-gray-400">Tidak ada notifikasi baru</p>}
        </div>
      </div>
    </div>
  );
}
