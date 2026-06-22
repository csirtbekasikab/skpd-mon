'use client';

import { useEffect, useState, useCallback } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, getKategoriColor } from '@/lib/utils';
import Pagination from '@/components/Pagination';

interface PenilaianItem {
  id: string; total_skor: number | null; kategori: string | null;
  status: string; is_published: boolean;
  saq?: { perangkat_daerah?: { nama: string; kategori: string }; user?: { name: string } };
}

export default function PenilaianPage() {
  const [data, setData] = useState<PenilaianItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/penilaian?page=${p}&per_page=10`);
      const { data: items, meta: m } = extractPaginated<PenilaianItem>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(page); }, [page, fetchData]);

  const publishNilai = async (id: string) => {
    if (!confirm('Publish hasil penilaian ini?')) return;
    try { await api.post(`/admin/penilaian/${id}/publish`); fetchData(page); } catch { alert('Gagal publish'); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Penilaian</h1><p className="text-gray-500 text-sm mt-0.5">Tetapkan skor dan peringkat per badan publik</p></div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {['Sangat Informatif', 'Informatif', 'Cukup Informatif', 'Kurang Informatif', 'Tidak Informatif'].map((k) => {
          const count = data.filter(d => d.kategori === k).length;
          return (
            <div key={k} className="card p-3 text-center">
              <p className="text-lg font-bold text-gray-900">{count}</p>
              <p className="text-xs text-gray-500">{k}</p>
            </div>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        {loading ? (<div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>No</th><th>Badan Publik</th><th>Skor</th><th>Kategori</th><th>Status</th><th className="text-right">Aksi</th></tr></thead>
                <tbody>
                  {data.map((d, i) => (
                    <tr key={d.id}>
                      <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                      <td className="font-medium text-gray-900">{d.saq?.perangkat_daerah?.nama || '-'}</td>
                      <td>
                        {d.total_skor !== null ? (
                          <><span className="text-lg font-bold text-gray-900">{d.total_skor}</span><span className="text-xs text-gray-400">/100</span></>
                        ) : <span className="text-gray-400">-</span>}
                      </td>
                      <td>{d.kategori ? <span className={cn('badge', getKategoriColor(d.kategori))}>{d.kategori}</span> : <span className="text-gray-400">-</span>}</td>
                      <td><span className={cn('badge', d.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700')}>{d.is_published ? 'Published' : 'Draft'}</span></td>
                      <td className="text-right">
                        {!d.is_published && d.total_skor !== null && (
                          <button onClick={() => publishNilai(d.id)} className="btn btn-primary text-xs py-1 px-2">Publish</button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {data.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">Belum ada penilaian</td></tr>}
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
