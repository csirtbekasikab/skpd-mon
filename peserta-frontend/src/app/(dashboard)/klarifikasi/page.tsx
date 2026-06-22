'use client';

import { useEffect, useState } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, getStatusColor, getStatusLabel, formatDateTime } from '@/lib/utils';

interface Klarifikasi {
  id: string; pertanyaan: string; jawaban: string | null;
  status: string; created_at: string; answered_at: string | null;
  indikator?: { kode: string; nama: string };
  pengirim?: { name: string };
}

export default function KlarifikasiPage() {
  const [data, setData] = useState<Klarifikasi[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [answering, setAnswering] = useState<string | null>(null);
  const [jawaban, setJawaban] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/peserta/klarifikasi?per_page=10');
      const { data: items, meta: m } = extractPaginated<Klarifikasi>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  };

  const handleAnswer = async (id: string) => {
    if (!jawaban.trim()) return;
    try {
      await api.post(`/peserta/klarifikasi/${id}/answer`, { jawaban });
      setAnswering(null); setJawaban('');
      await fetchData();
    } catch {}
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Memuat...</div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Klarifikasi</h1><p className="text-gray-500 text-sm mt-0.5">Pertanyaan dari tim penilai yang perlu dijawab</p></div>

      <div className="space-y-4">
        {data.map((k) => (
          <div key={k.id} className={cn('card p-5', k.status === 'open' && 'border-amber-200 bg-amber-50/30')}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={cn('badge', getStatusColor(k.status))}>{getStatusLabel(k.status)}</span>
                  {k.indikator && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{k.indikator.kode}</span>}
                </div>
                <p className="font-medium text-gray-900">{k.pertanyaan}</p>
                <p className="text-xs text-gray-400 mt-1">Dari: {k.pengirim?.name || 'Penilai'} · {formatDateTime(k.created_at)}</p>

                {k.jawaban && (
                  <div className="mt-3 p-3 rounded-lg bg-teal-50 border border-teal-100">
                    <p className="text-xs font-medium text-teal-700 mb-1">Jawaban Anda:</p>
                    <p className="text-sm text-gray-700">{k.jawaban}</p>
                  </div>
                )}

                {k.status === 'open' && answering === k.id && (
                  <div className="mt-3 space-y-2">
                    <textarea className="form-input" rows={3} placeholder="Tulis jawaban klarifikasi..." value={jawaban} onChange={(e) => setJawaban(e.target.value)} />
                    <div className="flex gap-2">
                      <button onClick={() => handleAnswer(k.id)} className="btn btn-primary text-sm">Kirim Jawaban</button>
                      <button onClick={() => { setAnswering(null); setJawaban(''); }} className="btn btn-secondary text-sm">Batal</button>
                    </div>
                  </div>
                )}

                {k.status === 'open' && answering !== k.id && (
                  <button onClick={() => { setAnswering(k.id); setJawaban(''); }} className="btn btn-primary text-sm mt-3">Jawab</button>
                )}
              </div>
            </div>
          </div>
        ))}
        {data.length === 0 && (
          <div className="card p-12 text-center">
            <p className="text-gray-400">Tidak ada permintaan klarifikasi</p>
          </div>
        )}
      </div>
    </div>
  );
}
