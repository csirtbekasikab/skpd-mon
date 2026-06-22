'use client';

import { useEffect, useState, useCallback } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';
import Pagination from '@/components/Pagination';

interface VisitasiItem {
  id: string; tanggal_visitasi: string; status: string;
  catatan: string | null; skor_visitasi: number | null;
  saq?: { perangkat_daerah?: { nama: string } };
  penilai?: { name: string };
}

export default function VisitasiPage() {
  const [data, setData] = useState<VisitasiItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ saq_id: '', penilai_id: '', tanggal_visitasi: '', catatan: '' });

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/visitasi?page=${p}&per_page=10`);
      const { data: items, meta: m } = extractPaginated<VisitasiItem>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(page); }, [page, fetchData]);

  const statusColors: Record<string, string> = {
    dijadwalkan: 'bg-blue-100 text-blue-700', berlangsung: 'bg-amber-100 text-amber-700',
    selesai: 'bg-emerald-100 text-emerald-700', batal: 'bg-red-100 text-red-700',
  };

  const handleSave = async () => {
    try {
      await api.post('/admin/visitasi', form);
      setShowModal(false); fetchData(page);
    } catch { alert('Gagal menyimpan'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin hapus visitasi ini?')) return;
    try { await api.delete(`/admin/visitasi/${id}`); fetchData(page); } catch { alert('Gagal menghapus'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Visitasi Lapangan</h1><p className="text-gray-500 text-sm mt-0.5">Kelola jadwal dan hasil visitasi</p></div>
        <button onClick={() => { setForm({ saq_id: '', penilai_id: '', tanggal_visitasi: '', catatan: '' }); setShowModal(true); }} className="btn btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Jadwalkan Visitasi
        </button>
      </div>

      <div className="card overflow-hidden">
        {loading ? (<div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>No</th><th>Badan Publik</th><th>Penilai</th><th>Tanggal</th><th>Status</th><th>Skor</th><th className="text-right">Aksi</th></tr></thead>
                <tbody>
                  {data.map((d, i) => (
                    <tr key={d.id}>
                      <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                      <td className="font-medium text-gray-900">{d.saq?.perangkat_daerah?.nama || '-'}</td>
                      <td className="text-sm text-gray-600">{d.penilai?.name || '-'}</td>
                      <td className="text-sm text-gray-600">{formatDate(d.tanggal_visitasi)}</td>
                      <td><span className={cn('badge', statusColors[d.status] || 'bg-gray-100 text-gray-600')}>{d.status}</span></td>
                      <td className="text-sm font-medium text-gray-900">{d.skor_visitasi ?? '-'}</td>
                      <td className="text-right">
                        <button onClick={() => handleDelete(d.id)} className="p-1.5 rounded hover:bg-red-50 text-gray-500 hover:text-red-600">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {data.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400">Belum ada visitasi terjadwal</td></tr>}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6 animate-fade-in">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Jadwalkan Visitasi</h3>
            <div className="space-y-4">
              <div><label className="form-label">Tanggal Visitasi</label><input type="date" className="form-input" value={form.tanggal_visitasi} onChange={(e) => setForm({ ...form, tanggal_visitasi: e.target.value })} /></div>
              <div><label className="form-label">Catatan</label><textarea className="form-input" rows={3} value={form.catatan} onChange={(e) => setForm({ ...form, catatan: e.target.value })} /></div>
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
              <button onClick={() => setShowModal(false)} className="btn btn-secondary">Batal</button>
              <button onClick={handleSave} className="btn btn-primary">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
