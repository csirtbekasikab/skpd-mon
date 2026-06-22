'use client';

import { useEffect, useState } from 'react';
import api, { extractData } from '@/lib/api';
import { cn, getKategoriColor } from '@/lib/utils';

interface RankItem {
  ranking: number;
  perangkat_daerah: { nama: string; kategori: string };
  total_skor: number;
  kategori_hasil: string;
}

export default function LaporanPage() {
  const [data, setData] = useState<RankItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/admin/laporan/ranking');
      const raw = res.data?.data;
      setData(Array.isArray(raw) ? raw : extractData(res));
    } catch {
      // Demo fallback
      setData([
        { ranking: 1, perangkat_daerah: { nama: 'Dinas Kesehatan', kategori: 'perangkat_daerah' }, total_skor: 92.5, kategori_hasil: 'Sangat Informatif' },
        { ranking: 2, perangkat_daerah: { nama: 'Dinas Pendidikan', kategori: 'perangkat_daerah' }, total_skor: 87.3, kategori_hasil: 'Informatif' },
        { ranking: 3, perangkat_daerah: { nama: 'Diskominfosantik', kategori: 'perangkat_daerah' }, total_skor: 85.1, kategori_hasil: 'Informatif' },
        { ranking: 4, perangkat_daerah: { nama: 'Kecamatan Cikarang Pusat', kategori: 'kecamatan' }, total_skor: 78.2, kategori_hasil: 'Cukup Informatif' },
        { ranking: 5, perangkat_daerah: { nama: 'Dinas Sosial', kategori: 'perangkat_daerah' }, total_skor: 65.0, kategori_hasil: 'Kurang Informatif' },
      ]);
    } finally { setLoading(false); }
  };

  const kategoriSummary = [
    { label: 'Sangat Informatif', count: data.filter(d => d.kategori_hasil === 'Sangat Informatif').length, color: 'bg-emerald-500' },
    { label: 'Informatif', count: data.filter(d => d.kategori_hasil === 'Informatif').length, color: 'bg-blue-500' },
    { label: 'Cukup Informatif', count: data.filter(d => d.kategori_hasil === 'Cukup Informatif').length, color: 'bg-amber-500' },
    { label: 'Kurang Informatif', count: data.filter(d => d.kategori_hasil === 'Kurang Informatif').length, color: 'bg-orange-500' },
    { label: 'Tidak Informatif', count: data.filter(d => d.kategori_hasil === 'Tidak Informatif').length, color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ranking & Laporan</h1>
          <p className="text-gray-500 text-sm mt-0.5">Hasil penilaian kepatuhan KIP perangkat daerah</p>
        </div>
        <button className="btn btn-secondary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          Unduh Laporan
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {kategoriSummary.map((k) => (
          <div key={k.label} className="card p-4 text-center">
            <div className={cn('w-4 h-4 rounded-full mx-auto mb-2', k.color)} />
            <p className="text-2xl font-bold text-gray-900">{k.count}</p>
            <p className="text-xs text-gray-500 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Ranking Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-16">Ranking</th>
                  <th>Badan Publik</th>
                  <th>Skor</th>
                  <th>Kategori</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => (
                  <tr key={r.ranking}>
                    <td>
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                        r.ranking === 1 ? 'bg-amber-100 text-amber-700' :
                        r.ranking === 2 ? 'bg-gray-100 text-gray-600' :
                        r.ranking === 3 ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-50 text-gray-500'
                      )}>
                        {r.ranking}
                      </div>
                    </td>
                    <td>
                      <p className="font-medium text-gray-900">{r.perangkat_daerah.nama}</p>
                    </td>
                    <td>
                      <span className="text-lg font-bold text-gray-900">{r.total_skor}</span>
                      <span className="text-xs text-gray-400 ml-0.5">/100</span>
                    </td>
                    <td>
                      <span className={cn('badge', getKategoriColor(r.kategori_hasil))}>{r.kategori_hasil}</span>
                    </td>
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
