'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { cn, getStatusColor } from '@/lib/utils';

interface MonitorItem {
  id: string;
  perangkat_daerah: { nama: string; kategori: string };
  status: string;
  progress: number;
  updated_at: string;
}

export default function MonitoringPage() {
  const [data, setData] = useState<MonitorItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/admin/monitoring');
      const raw = res.data?.data;
      setData(Array.isArray(raw) ? raw : []);
    } catch {
      setData([
        { id: '1', perangkat_daerah: { nama: 'Dinas Kesehatan', kategori: 'perangkat_daerah' }, status: 'submitted', progress: 100, updated_at: '2026-04-19' },
        { id: '2', perangkat_daerah: { nama: 'Dinas Pendidikan', kategori: 'perangkat_daerah' }, status: 'draft', progress: 65, updated_at: '2026-04-18' },
        { id: '3', perangkat_daerah: { nama: 'Dinas Perhubungan', kategori: 'perangkat_daerah' }, status: 'draft', progress: 30, updated_at: '2026-04-17' },
        { id: '4', perangkat_daerah: { nama: 'Kecamatan Cikarang Pusat', kategori: 'kecamatan' }, status: 'submitted', progress: 100, updated_at: '2026-04-16' },
        { id: '5', perangkat_daerah: { nama: 'BLUD Puskesmas Cikarang', kategori: 'puskesmas' }, status: 'draft', progress: 45, updated_at: '2026-04-15' },
      ]);
    } finally { setLoading(false); }
  };

  const totalPd = data.length;
  const submitted = data.filter(d => d.status !== 'draft').length;
  const avgProgress = totalPd > 0 ? Math.round(data.reduce((a, b) => a + b.progress, 0) / totalPd) : 0;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Monitoring SAQ</h1><p className="text-gray-500 text-sm mt-0.5">Pantau progres pengisian SAQ secara real-time</p></div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card blue"><p className="text-sm text-gray-500">Total Badan Publik</p><p className="text-3xl font-bold text-gray-900 mt-1">{totalPd}</p></div>
        <div className="stat-card green"><p className="text-sm text-gray-500">Sudah Submit</p><p className="text-3xl font-bold text-gray-900 mt-1">{submitted} <span className="text-sm font-normal text-gray-400">/ {totalPd}</span></p></div>
        <div className="stat-card amber"><p className="text-sm text-gray-500">Rata-rata Progres</p><p className="text-3xl font-bold text-gray-900 mt-1">{avgProgress}%</p></div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (<div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>No</th><th>Badan Publik</th><th>Status</th><th className="w-48">Progres</th><th>Update Terakhir</th></tr></thead>
              <tbody>
                {data.sort((a, b) => b.progress - a.progress).map((d, i) => (
                  <tr key={d.id}>
                    <td className="text-gray-400 text-xs">{i + 1}</td>
                    <td className="font-medium text-gray-900">{d.perangkat_daerah.nama}</td>
                    <td><span className={cn('badge', getStatusColor(d.status))}>{d.status}</span></td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 progress-bar"><div className={cn(d.progress >= 100 ? 'bg-emerald-500' : d.progress >= 50 ? 'bg-blue-500' : d.progress >= 25 ? 'bg-amber-500' : 'bg-red-400')} style={{ width: `${d.progress}%` }} /></div>
                        <span className="text-sm font-medium text-gray-700 w-10 text-right">{d.progress}%</span>
                      </div>
                    </td>
                    <td className="text-sm text-gray-500">{d.updated_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
