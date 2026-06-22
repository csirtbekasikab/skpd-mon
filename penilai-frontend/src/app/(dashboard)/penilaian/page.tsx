'use client';

import { useEffect, useState } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, getStatusLabel, getStatusColor } from '@/lib/utils';
import Link from 'next/link';

interface Saq {
  id: string; status: string; progress_persen: number;
  perangkat_daerah?: { nama: string; kode: string };
  nilai?: { id: string; total_skor: number; kategori_hasil: string; is_published: boolean };
}

export default function PenilaianPage() {
  const [data, setData] = useState<Saq[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => { fetchData(); }, [page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/penilai/penilaian?page=${page}&per_page=10`);
      const { data: items, meta: m } = extractPaginated<Saq>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  };

  const kategoriColors: Record<string, string> = {
    'Sangat Informatif': 'bg-emerald-100 text-emerald-700', 'Informatif': 'bg-blue-100 text-blue-700',
    'Cukup Informatif': 'bg-amber-100 text-amber-700', 'Kurang Informatif': 'bg-orange-100 text-orange-700',
    'Tidak Informatif': 'bg-red-100 text-red-700',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Penilaian</h1>
        <p className="text-gray-500 text-sm mt-0.5">Beri skor per indikator dan tentukan kategori</p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>No</th><th>Perangkat Daerah</th><th>Status SAQ</th><th>Skor</th><th>Kategori</th><th>Publikasi</th><th className="text-right">Aksi</th></tr></thead>
              <tbody>
                {data.map((s, i) => (
                  <tr key={s.id}>
                    <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                    <td>
                      <p className="font-medium text-gray-900 text-sm">{s.perangkat_daerah?.nama}</p>
                      <p className="text-xs text-gray-400">{s.perangkat_daerah?.kode}</p>
                    </td>
                    <td><span className={cn('badge', getStatusColor(s.status))}>{getStatusLabel(s.status)}</span></td>
                    <td>
                      {s.nilai ? (
                        <span className="text-lg font-bold text-purple-700">{s.nilai.total_skor}</span>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td>
                      {s.nilai?.kategori_hasil ? (
                        <span className={cn('badge', kategoriColors[s.nilai.kategori_hasil] || 'bg-gray-100 text-gray-600')}>{s.nilai.kategori_hasil}</span>
                      ) : <span className="text-gray-400 text-sm">—</span>}
                    </td>
                    <td>
                      {s.nilai?.is_published ? (
                        <span className="badge bg-emerald-100 text-emerald-700">✓ Published</span>
                      ) : <span className="text-gray-400 text-sm">Draft</span>}
                    </td>
                    <td className="text-right">
                      <Link href={`/penilaian/${s.id}`} className="btn btn-secondary text-xs">
                        {s.nilai ? 'Edit Skor' : 'Beri Nilai'}
                      </Link>
                    </td>
                  </tr>
                ))}
                {data.length === 0 && <tr><td colSpan={7} className="text-center py-12 text-gray-400">Belum ada SAQ siap dinilai</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        {meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-sm text-gray-500">Hal {meta.current_page}/{meta.last_page}</span>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn btn-secondary text-xs">← Prev</button>
              <button disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)} className="btn btn-secondary text-xs">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
