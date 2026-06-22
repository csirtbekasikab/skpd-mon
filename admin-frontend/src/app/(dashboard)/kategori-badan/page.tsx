'use client';

import { useEffect, useState, useCallback } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, getKategoriLabel } from '@/lib/utils';
import Pagination from '@/components/Pagination';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';

interface PD {
  id: string; kode: string; nama: string; singkatan: string | null;
  kategori: string; alamat: string | null; is_active: boolean;
  parent?: { id: string; nama: string } | null;
}

const kategoriList = [
  { key: 'sekretariat', icon: '🏛️', color: 'from-indigo-500 to-indigo-600', bg: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
  { key: 'perangkat_daerah', icon: '🏢', color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50 border-blue-200 text-blue-700' },
  { key: 'kecamatan', icon: '🏘️', color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  { key: 'kelurahan', icon: '🏡', color: 'from-teal-500 to-teal-600', bg: 'bg-teal-50 border-teal-200 text-teal-700' },
  { key: 'puskesmas', icon: '🏥', color: 'from-rose-500 to-rose-600', bg: 'bg-rose-50 border-rose-200 text-rose-700' },
  { key: 'sekolah', icon: '🎓', color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50 border-amber-200 text-amber-700' },
];

export default function KategoriBadanPage() {
  const { toast } = useToast();
  const [activeKategori, setActiveKategori] = useState('sekretariat');
  const [data, setData] = useState<PD[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<PD | null>(null);
  const [allParents, setAllParents] = useState<PD[]>([]);
  const [form, setForm] = useState({ kode: '', nama: '', singkatan: '', alamat: '', parent_id: '' });

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/perangkat-daerah?page=${p}&per_page=10&kategori=${activeKategori}`);
      const { data: items, meta: m } = extractPaginated<PD>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  }, [activeKategori]);

  const fetchCounts = async () => {
    try {
      const promises = kategoriList.map(k => api.get(`/admin/perangkat-daerah?kategori=${k.key}&per_page=1`));
      const results = await Promise.all(promises);
      const c: Record<string, number> = {};
      results.forEach((r, i) => {
        const d = r.data?.data;
        c[kategoriList[i].key] = d?.total ?? (Array.isArray(d?.data) ? d.data.length : 0);
      });
      setCounts(c);
    } catch {}
  };

  useEffect(() => { fetchData(page); }, [page, fetchData]);
  useEffect(() => { setPage(1); }, [activeKategori]);
  useEffect(() => { fetchCounts(); }, []);

  const fetchParents = async () => {
    try {
      const res = await api.get('/admin/perangkat-daerah?per_page=500');
      const { data: pds } = extractPaginated<PD>(res);
      setAllParents(pds);
    } catch {}
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ kode: '', nama: '', singkatan: '', alamat: '', parent_id: '' });
    fetchParents();
    setShowModal(true);
  };

  const openEdit = (item: PD) => {
    setEditItem(item);
    setForm({ kode: item.kode, nama: item.nama, singkatan: item.singkatan || '', alamat: item.alamat || '', parent_id: item.parent?.id || '' });
    fetchParents();
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nama.trim() || !form.kode.trim()) { toast('Kode dan Nama wajib diisi', 'warning'); return; }
    setSaving(true);
    try {
      const payload = { ...form, kategori: activeKategori, parent_id: form.parent_id || null };
      if (editItem) {
        await api.put(`/admin/perangkat-daerah/${editItem.id}`, payload);
        toast('Berhasil diperbarui', 'success');
      } else {
        await api.post('/admin/perangkat-daerah', payload);
        toast('Berhasil ditambahkan', 'success');
      }
      setShowModal(false); fetchData(page); fetchCounts();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast(e.response?.data?.message || 'Gagal menyimpan', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin hapus data ini? Semua user dan SAQ terkait akan terpengaruh.')) return;
    try {
      await api.delete(`/admin/perangkat-daerah/${id}`);
      toast('Berhasil dihapus', 'success');
      fetchData(page); fetchCounts();
    } catch { toast('Gagal menghapus', 'error'); }
  };

  const activeKat = kategoriList.find(k => k.key === activeKategori);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kategori Badan Publik</h1>
          <p className="text-gray-500 text-sm mt-0.5">Kelola instansi per kategori badan publik</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Tambah {activeKat ? getKategoriLabel(activeKat.key) : ''}
        </button>
      </div>

      {/* Category cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kategoriList.map(k => {
          const isActive = activeKategori === k.key;
          return (
            <button key={k.key} onClick={() => setActiveKategori(k.key)}
              className={cn(
                'relative overflow-hidden rounded-xl p-4 text-left transition-all duration-200 border-2 group',
                isActive ? `${k.bg} border-current shadow-sm` : 'bg-white border-gray-100 hover:border-gray-200 hover:shadow-sm'
              )}>
              <div className={cn('absolute top-0 left-0 right-0 h-1 bg-gradient-to-r transition-opacity', k.color, isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50')} />
              <div className="flex items-center gap-2">
                <span className="text-xl">{k.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm font-semibold truncate', isActive ? '' : 'text-gray-800')}>{getKategoriLabel(k.key)}</p>
                  <p className={cn('text-xs mt-0.5', isActive ? 'opacity-70' : 'text-gray-400')}>{counts[k.key] ?? '...'} instansi</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>No</th><th>Kode</th><th>Nama Instansi</th><th>Singkatan</th><th>Induk</th><th className="text-right">Aksi</th></tr></thead>
                <tbody>
                  {data.map((pd, i) => (
                    <tr key={pd.id}>
                      <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                      <td><code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">{pd.kode}</code></td>
                      <td className="font-medium text-gray-900 text-sm">{pd.nama}</td>
                      <td className="text-sm text-gray-500">{pd.singkatan || '-'}</td>
                      <td className="text-sm text-gray-400">{pd.parent?.nama || '-'}</td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(pd)} className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary-600 transition">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
                          </button>
                          <button onClick={() => handleDelete(pd.id)} className="p-1.5 rounded hover:bg-red-50 text-gray-500 hover:text-red-600 transition">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.length === 0 && (
                    <tr><td colSpan={6} className="text-center py-12">
                      <p className="text-gray-400 text-sm">Belum ada data {getKategoriLabel(activeKategori)}</p>
                      <button onClick={openCreate} className="text-primary-600 text-sm font-medium mt-2 hover:underline">+ Tambah sekarang</button>
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)}
        title={`${editItem ? 'Edit' : 'Tambah'} ${getKategoriLabel(activeKategori)}`} size="md"
        footer={<><button onClick={() => setShowModal(false)} className="btn btn-secondary">Batal</button><button onClick={handleSave} disabled={saving} className="btn btn-primary">{saving ? 'Menyimpan...' : 'Simpan'}</button></>}>
        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-gray-50 flex items-center gap-2 text-sm">
            <span className="text-lg">{activeKat?.icon}</span>
            <span className="font-medium text-gray-700">Kategori: {getKategoriLabel(activeKategori)}</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Kode <span className="text-red-500">*</span></label><input className="form-input" placeholder="e.g. DISKOMINFO" value={form.kode} onChange={e => setForm({ ...form, kode: e.target.value })} /></div>
            <div><label className="form-label">Singkatan</label><input className="form-input" placeholder="e.g. Diskominfo" value={form.singkatan} onChange={e => setForm({ ...form, singkatan: e.target.value })} /></div>
          </div>
          <div><label className="form-label">Nama Instansi <span className="text-red-500">*</span></label><input className="form-input" placeholder="Nama lengkap instansi" value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} /></div>
          <div><label className="form-label">Alamat</label><input className="form-input" placeholder="Alamat kantor" value={form.alamat} onChange={e => setForm({ ...form, alamat: e.target.value })} /></div>
          <div>
            <label className="form-label">Induk / Parent (Opsional)</label>
            <select className="form-input" value={form.parent_id} onChange={e => setForm({ ...form, parent_id: e.target.value })}>
              <option value="">— Tanpa Induk —</option>
              {allParents.filter(p => p.id !== editItem?.id).map(p => <option key={p.id} value={p.id}>{p.nama} ({getKategoriLabel(p.kategori)})</option>)}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
