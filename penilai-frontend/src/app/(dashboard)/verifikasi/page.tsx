'use client';

import { useEffect, useState } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, getStatusLabel, getStatusColor, formatDate } from '@/lib/utils';
import Link from 'next/link';

interface Saq {
  id: string; status: string; progress_persen: number; submitted_at: string | null;
  perangkat_daerah?: { nama: string; kode: string; kategori: string };
  periode?: { nama: string };
}

export default function VerifikasiPage() {
  const [data, setData] = useState<Saq[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('');

  useEffect(() => { fetchData(); }, [page, filter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let url = `/penilai/verifikasi?page=${page}&per_page=10`;
      if (filter) url += `&status=${filter}`;
      const res = await api.get(url);
      const { data: items, meta: m } = extractPaginated<Saq>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Verifikasi Dokumen</h1>
          <p className="text-gray-500 text-sm mt-0.5">Periksa kelengkapan SAQ & bukti dukung</p>
        </div>
        <div className="flex gap-2">
          {['', 'submitted', 'verified'].map(f => (
            <button key={f} onClick={() => { setFilter(f); setPage(1); }}
              className={cn('px-3 py-1.5 rounded-lg text-sm font-medium transition border',
                filter === f ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
              )}>
              {f === '' ? 'Semua' : getStatusLabel(f)}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-gray-400">Memuat data...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>No</th><th>Perangkat Daerah</th><th>Status</th><th>Progres</th><th>Tgl Submit</th><th className="text-right">Aksi</th></tr></thead>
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
                      <div className="flex items-center gap-2">
                        <div className="progress-bar w-20"><div className={cn(s.progress_persen >= 100 ? 'bg-emerald-500' : 'bg-purple-500')} style={{ width: `${s.progress_persen}%` }} /></div>
                        <span className="text-xs text-gray-500">{s.progress_persen}%</span>
                      </div>
                    </td>
                    <td className="text-sm text-gray-500">{formatDate(s.submitted_at)}</td>
                    <td className="text-right">
                      <Link href={`/verifikasi/${s.id}`} className="btn btn-secondary text-xs">Detail</Link>
                    </td>
                  </tr>
                ))}
                {data.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-gray-400">Tidak ada data SAQ</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        {meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-sm text-gray-500">Hal {meta.current_page} dari {meta.last_page} ({meta.total} data)</span>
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
