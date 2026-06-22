'use client';

import { useEffect, useState } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, getStatusLabel, getStatusColor, formatDate } from '@/lib/utils';
import Link from 'next/link';

interface Visitasi {
  id: string; status: string; tanggal_visitasi: string | null; catatan: string | null;
  perangkat_daerah?: { nama: string; kode: string; alamat: string };
  periode?: { nama: string };
}

export default function VisitasiPage() {
  const [data, setData] = useState<Visitasi[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => { fetchData(); }, [page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/penilai/visitasi?page=${page}&per_page=10`);
      const { data: items, meta: m } = extractPaginated<Visitasi>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Visitasi Lapangan</h1>
        <p className="text-gray-500 text-sm mt-0.5">Kunjungan ke lokasi Perangkat Daerah</p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>No</th><th>Perangkat Daerah</th><th>Tanggal</th><th>Status</th><th>Catatan</th><th className="text-right">Aksi</th></tr></thead>
              <tbody>
                {data.map((v, i) => (
                  <tr key={v.id}>
                    <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                    <td>
                      <p className="font-medium text-gray-900 text-sm">{v.perangkat_daerah?.nama}</p>
                      <p className="text-xs text-gray-400">{v.perangkat_daerah?.alamat}</p>
                    </td>
                    <td className="text-sm text-gray-500">{formatDate(v.tanggal_visitasi)}</td>
                    <td><span className={cn('badge', getStatusColor(v.status))}>{getStatusLabel(v.status)}</span></td>
                    <td className="text-sm text-gray-500 max-w-xs truncate">{v.catatan || '-'}</td>
                    <td className="text-right">
                      <Link href={`/visitasi/${v.id}`} className="btn btn-secondary text-xs">Detail</Link>
                    </td>
                  </tr>
                ))}
                {data.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-gray-400">Belum ada jadwal visitasi</td></tr>}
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
