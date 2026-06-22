'use client';

import { useEffect, useState, useCallback } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';
import Pagination from '@/components/Pagination';

interface Jadwal {
  id: string; nama_kegiatan: string; deskripsi: string | null;
  fase: string; tanggal_mulai: string; tanggal_selesai: string;
  status: string; penanggung_jawab: string | null; periode_id: string;
}

interface Periode {
  id: string; tahun: number; nama: string; status: string;
}

export default function JadwalPage() {
  const [data, setData] = useState<Jadwal[]>([]);
  const [periodes, setPeriodes] = useState<Periode[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Jadwal | null>(null);
  const [selectedPeriodeFilter, setSelectedPeriodeFilter] = useState<string>('');
  const [form, setForm] = useState({ periode_id: '', nama_kegiatan: '', deskripsi: '', fase: 'persiapan', tanggal_mulai: '', tanggal_selesai: '', status: 'belum_mulai', penanggung_jawab: '' });

  const fetchData = useCallback(async (p = 1, periodeId = '') => {
    setLoading(true);
    try {
      let url = `/admin/jadwal?page=${p}&per_page=10`;
      if (periodeId) {
        url += `&periode_id=${periodeId}`;
      }
      const res = await api.get(url);
      const { data: items, meta: m } = extractPaginated<Jadwal>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  }, []);

  const fetchPeriodes = useCallback(async () => {
    try {
      const res = await api.get('/admin/periode?per_page=100');
      const { data: items } = extractPaginated<Periode>(res);
      setPeriodes(items);
    } catch {}
  }, []);

  useEffect(() => { fetchData(page, selectedPeriodeFilter); }, [page, selectedPeriodeFilter, fetchData]);
  useEffect(() => { fetchPeriodes(); }, [fetchPeriodes]);

  const faseColors: Record<string, string> = {
    persiapan: 'bg-gray-100 text-gray-700', pengisian_saq: 'bg-blue-100 text-blue-700',
    verifikasi: 'bg-amber-100 text-amber-700', visitasi: 'bg-purple-100 text-purple-700',
    penilaian: 'bg-emerald-100 text-emerald-700', pelaporan: 'bg-indigo-100 text-indigo-700',
  };
  const statusColors: Record<string, string> = {
    belum_mulai: 'bg-gray-100 text-gray-600', berlangsung: 'bg-blue-100 text-blue-700', selesai: 'bg-emerald-100 text-emerald-700',
  };

  const openCreate = () => {
    setEditItem(null);
    const aktivePeriode = periodes.find(p => p.status === 'aktif');
    
    // Check if there's an active periode
    if (!aktivePeriode && periodes.length === 0) {
      alert('Belum ada periode. Silakan buat periode terlebih dahulu.');
      return;
    }
    
    setForm({
      periode_id: aktivePeriode?.id || (periodes.length > 0 ? periodes[0].id : ''),
      nama_kegiatan: '',
      deskripsi: '',
      fase: 'persiapan',
      tanggal_mulai: '',
      tanggal_selesai: '',
      status: 'belum_mulai',
      penanggung_jawab: ''
    });
    setShowModal(true);
  };
  const openEdit = (item: Jadwal) => {
    setEditItem(item);
    setForm({
      periode_id: item.periode_id,
      nama_kegiatan: item.nama_kegiatan,
      deskripsi: item.deskripsi || '',
      fase: item.fase,
      tanggal_mulai: item.tanggal_mulai?.split('T')[0] || '',
      tanggal_selesai: item.tanggal_selesai?.split('T')[0] || '',
      status: item.status,
      penanggung_jawab: item.penanggung_jawab || ''
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.periode_id || form.periode_id.trim() === '') {
      alert('Periode wajib dipilih');
      return;
    }
    if (!form.nama_kegiatan.trim()) {
      alert('Nama kegiatan wajib diisi');
      return;
    }
    if (!form.tanggal_mulai) {
      alert('Tanggal mulai wajib diisi');
      return;
    }
    if (!form.tanggal_selesai) {
      alert('Tanggal selesai wajib diisi');
      return;
    }
    // Validate tanggal_selesai >= tanggal_mulai
    if (new Date(form.tanggal_selesai) < new Date(form.tanggal_mulai)) {
      alert('Tanggal selesai harus sama atau lebih besar dari tanggal mulai');
      return;
    }
    try {
      // Prepare data, remove empty strings and ensure proper values
      const payload: any = {
        periode_id: form.periode_id,
        nama_kegiatan: form.nama_kegiatan.trim(),
        fase: form.fase,
        tanggal_mulai: form.tanggal_mulai,
        tanggal_selesai: form.tanggal_selesai,
        status: form.status,
      };
      
      // Add optional fields only if they have values
      if (form.deskripsi && form.deskripsi.trim()) {
        payload.deskripsi = form.deskripsi.trim();
      }
      if (form.penanggung_jawab && form.penanggung_jawab.trim()) {
        payload.penanggung_jawab = form.penanggung_jawab.trim();
      }
      
      console.log('Sending payload:', payload);
      
      if (editItem) {
        await api.put(`/admin/jadwal/${editItem.id}`, payload);
      } else {
        await api.post('/admin/jadwal', payload);
      }
      setShowModal(false);
      await fetchData(page);
    } catch (error: any) {
      console.error('Error saving jadwal:', error);
      console.error('Error response:', error.response?.data);
      
      // Show detailed error message
      let errorMsg = 'Gagal menyimpan jadwal';
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        errorMsg = Object.keys(errors).map(key => `${key}: ${errors[key].join(', ')}`).join('\n');
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      }
      
      alert(errorMsg);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin hapus jadwal ini?')) return;
    try {
      await api.delete(`/admin/jadwal/${id}`);
      await fetchData(page); // Ensure data is refreshed
    } catch {
      alert('Gagal menghapus jadwal');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Jadwal Pelaksanaan</h1><p className="text-gray-500 text-sm mt-0.5">Atur jadwal setiap fase e-Monev</p></div>
        <button onClick={openCreate} className="btn btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Tambah Jadwal
        </button>
      </div>

      {/* Filter Periode */}
      <div className="card">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Filter Periode:</label>
          <select
            className="form-input max-w-xs"
            value={selectedPeriodeFilter}
            onChange={(e) => {
              setSelectedPeriodeFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua Periode</option>
            {periodes.map(p => (
              <option key={p.id} value={p.id}>{p.tahun} - {p.nama} ({p.status})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (<div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>No</th><th>Kegiatan</th><th>Fase</th><th>Tanggal</th><th>PJ</th><th>Status</th><th className="text-right">Aksi</th></tr></thead>
                <tbody>
                  {data.map((d, i) => (
                    <tr key={d.id}>
                      <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                      <td><p className="font-medium text-gray-900">{d.nama_kegiatan}</p>{d.deskripsi && <p className="text-xs text-gray-400 mt-0.5">{d.deskripsi}</p>}</td>
                      <td><span className={cn('badge text-xs', faseColors[d.fase] || 'bg-gray-100 text-gray-600')}>{d.fase.replace('_', ' ')}</span></td>
                      <td className="text-sm text-gray-600">{formatDate(d.tanggal_mulai)} — {formatDate(d.tanggal_selesai)}</td>
                      <td className="text-sm text-gray-600">{d.penanggung_jawab || '-'}</td>
                      <td><span className={cn('badge text-xs', statusColors[d.status] || 'bg-gray-100 text-gray-600')}>{d.status.replace('_', ' ')}</span></td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(d)} className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg></button>
                          <button onClick={() => handleDelete(d.id)} className="p-1.5 rounded hover:bg-red-50 text-gray-500 hover:text-red-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400">Belum ada jadwal</td></tr>}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6 animate-fade-in max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{editItem ? 'Edit' : 'Tambah'} Jadwal</h3>
            <div className="space-y-4">
              <div>
                <label className="form-label">Periode</label>
                <select className="form-input" value={form.periode_id} onChange={(e) => setForm({ ...form, periode_id: e.target.value })}>
                  <option value="">Pilih Periode</option>
                  {periodes.map(p => (
                    <option key={p.id} value={p.id}>{p.tahun} - {p.nama} ({p.status})</option>
                  ))}
                </select>
              </div>
              <div><label className="form-label">Nama Kegiatan</label><input className="form-input" value={form.nama_kegiatan} onChange={(e) => setForm({ ...form, nama_kegiatan: e.target.value })} /></div>
              <div><label className="form-label">Deskripsi</label><textarea className="form-input" rows={2} value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">Fase</label>
                  <select className="form-input" value={form.fase} onChange={(e) => setForm({ ...form, fase: e.target.value })}>
                    <option value="persiapan">Persiapan</option><option value="pengisian_saq">Pengisian SAQ</option>
                    <option value="verifikasi">Verifikasi</option><option value="visitasi">Visitasi</option>
                    <option value="penilaian">Penilaian</option><option value="pelaporan">Pelaporan</option>
                  </select>
                </div>
                <div><label className="form-label">Status</label>
                  <select className="form-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="belum_mulai">Belum Mulai</option><option value="berlangsung">Berlangsung</option><option value="selesai">Selesai</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">Tanggal Mulai</label><input type="date" className="form-input" value={form.tanggal_mulai} onChange={(e) => setForm({ ...form, tanggal_mulai: e.target.value })} /></div>
                <div><label className="form-label">Tanggal Selesai</label><input type="date" className="form-input" value={form.tanggal_selesai} onChange={(e) => setForm({ ...form, tanggal_selesai: e.target.value })} /></div>
              </div>
              <div><label className="form-label">Penanggung Jawab</label><input className="form-input" value={form.penanggung_jawab} onChange={(e) => setForm({ ...form, penanggung_jawab: e.target.value })} /></div>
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
