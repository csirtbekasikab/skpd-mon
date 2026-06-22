'use client';

import { useEffect, useState, useCallback } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, getStatusColor, formatDateTime } from '@/lib/utils';
import Pagination from '@/components/Pagination';

interface VerifikasiItem {
  id: string; status: string; progress: number; updated_at: string;
  perangkat_daerah?: { nama: string; kategori: string };
  user?: { name: string };
}

export default function VerifikasiPage() {
  const [data, setData] = useState<VerifikasiItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      let url = `/admin/verifikasi?page=${p}&per_page=10`;
      if (statusFilter) url += `&status=${statusFilter}`;
      const res = await api.get(url);
      const { data: items, meta: m } = extractPaginated<VerifikasiItem>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetchData(page); }, [page, fetchData]);
  useEffect(() => { setPage(1); }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Verifikasi Dokumen</h1><p className="text-gray-500 text-sm mt-0.5">Periksa dan validasi SAQ dari peserta</p></div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-input w-auto">
          <option value="">Semua Status</option>
          <option value="submitted">Submitted</option>
          <option value="revision">Revisi</option>
          <option value="verified">Verified</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading ? (<div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>No</th><th>Badan Publik</th><th>Peserta</th><th>Status</th><th>Progres</th><th>Update Terakhir</th><th className="text-right">Aksi</th></tr></thead>
                <tbody>
                  {data.map((d, i) => (
                    <tr key={d.id}>
                      <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                      <td className="font-medium text-gray-900">{d.perangkat_daerah?.nama || '-'}</td>
                      <td className="text-sm text-gray-600">{d.user?.name || '-'}</td>
                      <td><span className={cn('badge', getStatusColor(d.status))}>{d.status}</span></td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 progress-bar"><div className={cn(d.progress >= 100 ? 'bg-emerald-500' : d.progress >= 50 ? 'bg-blue-500' : 'bg-amber-500')} style={{ width: `${d.progress}%` }} /></div>
                          <span className="text-xs text-gray-500 w-8 text-right">{d.progress}%</span>
                        </div>
                      </td>
                      <td className="text-sm text-gray-500">{formatDateTime(d.updated_at)}</td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {d.status === 'submitted' && (
                            <>
                              <button onClick={async () => { try { await api.post(`/admin/verifikasi/${d.id}/verify`); fetchData(page); } catch {} }} className="btn btn-primary text-xs py-1 px-2">Verifikasi</button>
                              <button onClick={async () => { const msg = prompt('Catatan klarifikasi:'); if (msg) { try { await api.post(`/admin/verifikasi/${d.id}/klarifikasi`, { catatan: msg }); fetchData(page); } catch {} } }} className="btn btn-secondary text-xs py-1 px-2">Klarifikasi</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400">Belum ada SAQ untuk diverifikasi</td></tr>}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
