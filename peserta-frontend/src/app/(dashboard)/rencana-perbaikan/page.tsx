'use client';

import { useEffect, useState } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';

interface Rencana {
  id: string; rencana_aksi: string; target: string | null;
  deadline: string | null; progress: string | null; status: string;
  indikator?: { kode: string; nama: string };
  nilai?: { periode?: { nama: string } };
}

export default function RencanaPerbaikanPage() {
  const [data, setData] = useState<Rencana[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/peserta/rencana-perbaikan?per_page=10');
      const { data: items, meta: m } = extractPaginated<Rencana>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  };

  const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600', submitted: 'bg-blue-100 text-blue-700', reviewed: 'bg-emerald-100 text-emerald-700',
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Memuat...</div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Rencana Perbaikan</h1><p className="text-gray-500 text-sm mt-0.5">Tindak lanjut hasil evaluasi</p></div>

      {data.length === 0 ? (
        <div className="card p-12 text-center"><p className="text-gray-400">Belum ada rencana perbaikan</p></div>
      ) : (
        <div className="space-y-4">
          {data.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn('badge', statusColors[r.status] || 'bg-gray-100 text-gray-600')}>{r.status}</span>
                    {r.indikator && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{r.indikator.kode}</span>}
                  </div>
                  <p className="font-medium text-gray-900">{r.rencana_aksi}</p>
                  {r.target && <p className="text-sm text-gray-500 mt-1">Target: {r.target}</p>}
                  {r.deadline && <p className="text-xs text-gray-400 mt-1">Deadline: {formatDate(r.deadline)}</p>}
                  {r.progress && <p className="text-sm text-teal-600 mt-2">Progres: {r.progress}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
