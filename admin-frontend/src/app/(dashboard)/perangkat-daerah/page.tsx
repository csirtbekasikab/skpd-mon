'use client';

import { useEffect, useState, useCallback } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { cn, getKategoriLabel } from '@/lib/utils';
import Pagination from '@/components/Pagination';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';

interface PD {
  id: string; kode: string; nama: string; singkatan: string | null;
  kategori: string; parent_id: string | null; parent?: { nama: string };
  alamat: string | null; is_active: boolean;
}

export default function PerangkatDaerahPage() {
  const { toast } = useToast();
  const [data, setData] = useState<PD[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [allPd, setAllPd] = useState<PD[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<PD | null>(null);
  const [form, setForm] = useState({ kode: '', nama: '', singkatan: '', kategori: 'perangkat_daerah', parent_id: '', alamat: '', is_active: true });

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      let url = `/admin/perangkat-daerah?page=${p}&per_page=10`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (filter) url += `&kategori=${filter}`;
      const res = await api.get(url);
      const { data: items, meta: m } = extractPaginated<PD>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  }, [search, filter]);

  const fetchAllPd = async () => {
    try {
      const res = await api.get('/admin/perangkat-daerah?per_page=500');
      const { data: items } = extractPaginated<PD>(res);
      setAllPd(items);
    } catch {}
  };

  useEffect(() => { fetchData(page); }, [page, fetchData]);
  useEffect(() => { setPage(1); }, [search, filter]);
  useEffect(() => { fetchAllPd(); }, []);

  const openCreate = () => { setEditItem(null); setForm({ kode: '', nama: '', singkatan: '', kategori: 'perangkat_daerah', parent_id: '', alamat: '', is_active: true }); setShowModal(true); };
  const openEdit = (item: PD) => { setEditItem(item); setForm({ kode: item.kode, nama: item.nama, singkatan: item.singkatan || '', kategori: item.kategori, parent_id: item.parent_id || '', alamat: item.alamat || '', is_active: item.is_active }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.nama.trim()) { toast('Nama wajib diisi', 'warning'); return; }
    setSaving(true);
    try {
      if (editItem) {
        await api.put(`/admin/perangkat-daerah/${editItem.id}`, form);
        toast('Berhasil diperbarui', 'success');
      } else {
        await api.post('/admin/perangkat-daerah', form);
        toast('Berhasil ditambahkan', 'success');
      }
      setShowModal(false); fetchData(page); fetchAllPd();
    } catch {
      toast('Gagal menyimpan data', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin hapus data ini?')) return;
    try {
      await api.delete(`/admin/perangkat-daerah/${id}`);
      toast('Berhasil dihapus', 'success');
      fetchData(page); fetchAllPd();
    } catch {
      toast('Gagal menghapus', 'error');
    }
  };

  const categories = ['sekretariat', 'perangkat_daerah', 'kecamatan', 'kelurahan', 'puskesmas', 'sekolah'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Perangkat Daerah</h1>
          <p className="text-gray-500 text-sm mt-0.5">Kelola data badan publik Kabupaten Bekasi</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Tambah Badan Publik
        </button>
      </div>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" placeholder="Cari nama badan publik..." value={search} onChange={(e) => setSearch(e.target.value)} className="form-input flex-1" />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="form-input sm:w-48">
            <option value="">Semua Kategori</option>
            {categories.map((c) => (<option key={c} value={c}>{getKategoriLabel(c)}</option>))}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>No</th><th>Kode</th><th>Nama</th><th>Kategori</th><th>Induk</th><th>Status</th><th className="text-right">Aksi</th></tr></thead>
                <tbody>
                  {data.map((d, i) => (
                    <tr key={d.id}>
                      <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                      <td><code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">{d.kode}</code></td>
                      <td><p className="font-medium text-gray-900">{d.nama}</p>{d.singkatan && <p className="text-xs text-gray-400">{d.singkatan}</p>}</td>
                      <td><span className="badge bg-primary-50 text-primary-700">{getKategoriLabel(d.kategori)}</span></td>
                      <td className="text-sm text-gray-500">{d.parent?.nama || '-'}</td>
                      <td><span className={cn('badge', d.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500')}>{d.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(d)} className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary-600 transition"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg></button>
                          <button onClick={() => handleDelete(d.id)} className="p-1.5 rounded hover:bg-red-50 text-gray-500 hover:text-red-600 transition"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400">Tidak ada data</td></tr>}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={`${editItem ? 'Edit' : 'Tambah'} Badan Publik`}
        footer={
          <>
            <button onClick={() => setShowModal(false)} className="btn btn-secondary">Batal</button>
            <button onClick={handleSave} disabled={saving} className="btn btn-primary">
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Kode</label><input className="form-input" placeholder="e.g. BKPSDM" value={form.kode} onChange={(e) => setForm({ ...form, kode: e.target.value })} /></div>
            <div><label className="form-label">Singkatan</label><input className="form-input" placeholder="e.g. Diskominfo" value={form.singkatan} onChange={(e) => setForm({ ...form, singkatan: e.target.value })} /></div>
          </div>
          <div><label className="form-label">Nama Lengkap <span className="text-red-500">*</span></label><input className="form-input" placeholder="Nama badan publik" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Kategori</label>
              <select className="form-input" value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
                {categories.map((c) => (<option key={c} value={c}>{getKategoriLabel(c)}</option>))}
              </select>
            </div>
            <div><label className="form-label">Induk (opsional)</label>
              <select className="form-input" value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })}>
                <option value="">— Tidak ada —</option>
                {allPd.filter(d => d.id !== editItem?.id).map((d) => (<option key={d.id} value={d.id}>{d.nama}</option>))}
              </select>
            </div>
          </div>
          <div><label className="form-label">Alamat</label><textarea className="form-input" rows={2} placeholder="Alamat kantor" value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} /></div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_active" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
            <label htmlFor="is_active" className="text-sm text-gray-700">Aktif</label>
          </div>
        </div>
      </Modal>
    </div>
  );
}
