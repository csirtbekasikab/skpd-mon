'use client';

import { useEffect, useState, useCallback } from 'react';
import api, { extractPaginated, extractData, type PaginationMeta } from '@/lib/api';
import { cn } from '@/lib/utils';
import Pagination from '@/components/Pagination';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';

interface UserData {
  id: string; name: string; email: string; role: string;
  nip: string | null; jabatan: string | null; phone: string | null;
  is_active: boolean;
  perangkat_daerah?: { id: string; nama: string; kategori: string };
}

export default function UsersPage() {
  const { toast } = useToast();
  const [data, setData] = useState<UserData[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<UserData | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'peserta', nip: '', jabatan: '', phone: '', perangkat_daerah_id: '', is_active: true });
  const [pdList, setPdList] = useState<{id: string; nama: string}[]>([]);

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      let url = `/admin/users?page=${p}&per_page=10`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (roleFilter) url += `&role=${roleFilter}`;
      const res = await api.get(url);
      const { data: items, meta: m } = extractPaginated<UserData>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  }, [search, roleFilter]);

  useEffect(() => { fetchData(page); }, [page, fetchData]);
  useEffect(() => { setPage(1); }, [search, roleFilter]);
  useEffect(() => {
    api.get('/admin/perangkat-daerah?per_page=500').then(res => setPdList(extractData(res))).catch(() => {});
  }, []);

  const openCreate = () => { setEditItem(null); setForm({ name: '', email: '', password: '', role: 'peserta', nip: '', jabatan: '', phone: '', perangkat_daerah_id: '', is_active: true }); setShowModal(true); };
  const openEdit = (item: UserData) => { setEditItem(item); setForm({ name: item.name, email: item.email, password: '', role: item.role, nip: item.nip || '', jabatan: item.jabatan || '', phone: item.phone || '', perangkat_daerah_id: item.perangkat_daerah?.id || '', is_active: item.is_active }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) { toast('Nama dan Email wajib diisi', 'warning'); return; }
    try {
      const payload = { ...form };
      if (!payload.password) delete (payload as Record<string, unknown>).password;
      if (editItem) {
        await api.put(`/admin/users/${editItem.id}`, payload);
        toast('Akun berhasil diperbarui', 'success');
      } else {
        await api.post('/admin/users', payload);
        toast('Akun berhasil ditambahkan', 'success');
      }
      setShowModal(false); fetchData(page);
    } catch { toast('Gagal menyimpan akun', 'error'); }
  };

  const toggleActive = async (id: string) => {
    try {
      const res = await api.put(`/admin/users/${id}/toggle-active`);
      toast(res.data.message || 'Status berhasil diubah', 'success');
      fetchData(page);
    } catch (error: any) {
      console.error('Toggle active error:', error);
      toast(error.response?.data?.message || 'Gagal mengubah status', 'error');
    }
  };

  const roleColors: Record<string, string> = { admin: 'bg-purple-100 text-purple-700', penilai: 'bg-blue-100 text-blue-700', peserta: 'bg-emerald-100 text-emerald-700' };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Akun</h1>
          <p className="text-gray-500 text-sm mt-0.5">Atur akun seluruh pengguna sistem</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Tambah Akun
        </button>
      </div>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" placeholder="Cari nama atau email..." value={search} onChange={(e) => setSearch(e.target.value)} className="form-input flex-1" />
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="form-input sm:w-40">
            <option value="">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="penilai">Penilai</option>
            <option value="peserta">Peserta</option>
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
                <thead><tr><th>No</th><th>Pengguna</th><th>Role</th><th>Jabatan</th><th>Instansi</th><th>Status</th><th className="text-right">Aksi</th></tr></thead>
                <tbody>
                  {data.map((u, i) => (
                    <tr key={u.id}>
                      <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                      <td><p className="font-medium text-gray-900">{u.name}</p><p className="text-xs text-gray-400">{u.email}</p></td>
                      <td><span className={cn('badge', roleColors[u.role])}>{u.role}</span></td>
                      <td className="text-sm text-gray-600">{u.jabatan || '-'}</td>
                      <td className="text-sm text-gray-600">{u.perangkat_daerah?.nama || '-'}</td>
                      <td>
                        <button onClick={() => toggleActive(u.id)} className={cn('badge cursor-pointer transition', u.is_active ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-red-100 text-red-700 hover:bg-red-200')}>
                          {u.is_active ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="text-right">
                        <button onClick={() => openEdit(u)} className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary-600">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
                        </button>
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
        title={`${editItem ? 'Edit' : 'Tambah'} Akun`}
        footer={
          <>
            <button onClick={() => setShowModal(false)} className="btn btn-secondary">Batal</button>
            <button onClick={handleSave} className="btn btn-primary">Simpan</button>
          </>
        }
      >
        <div className="space-y-4">
          <div><label className="form-label">Nama <span className="text-red-500">*</span></label><input className="form-input" placeholder="Nama lengkap" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Email <span className="text-red-500">*</span></label><input className="form-input" type="email" placeholder="email@domain.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className="form-label">Password {editItem && <span className="text-xs text-gray-400">(kosongkan jika tidak diubah)</span>}</label><input className="form-input" type="password" placeholder="Min. 8 karakter" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Role</label>
              <select className="form-input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="admin">Admin</option><option value="penilai">Penilai</option><option value="peserta">Peserta</option>
              </select>
            </div>
            <div><label className="form-label">NIP</label><input className="form-input" placeholder="NIP" value={form.nip} onChange={(e) => setForm({ ...form, nip: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Jabatan</label><input className="form-input" placeholder="Jabatan" value={form.jabatan} onChange={(e) => setForm({ ...form, jabatan: e.target.value })} /></div>
            <div><label className="form-label">Telepon</label><input className="form-input" placeholder="08xxx" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          {form.role === 'peserta' && (
            <div><label className="form-label">Instansi</label>
              <select className="form-input" value={form.perangkat_daerah_id} onChange={(e) => setForm({ ...form, perangkat_daerah_id: e.target.value })}>
                <option value="">— Pilih Instansi —</option>
                {pdList.map((pd) => (<option key={pd.id} value={pd.id}>{pd.nama}</option>))}
              </select>
            </div>
          )}
          <div className="flex items-center gap-2">
            <input type="checkbox" id="user_active" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
            <label htmlFor="user_active" className="text-sm text-gray-700">Aktif</label>
          </div>
        </div>
      </Modal>
    </div>
  );
}
