'use client';

import { useEffect, useState, useCallback } from 'react';
import api, { extractPaginated, extractData, type PaginationMeta } from '@/lib/api';
import { cn, getKategoriLabel } from '@/lib/utils';
import Pagination from '@/components/Pagination';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';

interface Indikator {
  id: string; kode: string; nama: string; deskripsi: string | null;
  standar_bukti: string | null; kategori: string | null; kategori_badan: string | null;
  bobot: number; skor_maksimal: number; urutan: number; is_active: boolean;
  periode_id: string;
}

interface Periode {
  id: string; nama: string; tahun: number;
}

const badanList = [
  { key: 'sekretariat', icon: '🏛️', color: 'from-indigo-500 to-indigo-600', bgLight: 'bg-indigo-50 border-indigo-200 text-indigo-700', badge: 'bg-indigo-100 text-indigo-700' },
  { key: 'perangkat_daerah', icon: '🏢', color: 'from-blue-500 to-blue-600', bgLight: 'bg-blue-50 border-blue-200 text-blue-700', badge: 'bg-blue-100 text-blue-700' },
  { key: 'kecamatan', icon: '🏘️', color: 'from-emerald-500 to-emerald-600', bgLight: 'bg-emerald-50 border-emerald-200 text-emerald-700', badge: 'bg-emerald-100 text-emerald-700' },
  { key: 'kelurahan', icon: '🏡', color: 'from-teal-500 to-teal-600', bgLight: 'bg-teal-50 border-teal-200 text-teal-700', badge: 'bg-teal-100 text-teal-700' },
  { key: 'puskesmas', icon: '🏥', color: 'from-rose-500 to-rose-600', bgLight: 'bg-rose-50 border-rose-200 text-rose-700', badge: 'bg-rose-100 text-rose-700' },
  { key: 'sekolah', icon: '🎓', color: 'from-amber-500 to-amber-600', bgLight: 'bg-amber-50 border-amber-200 text-amber-700', badge: 'bg-amber-100 text-amber-700' },
];

export default function IndikatorPage() {
  const { toast } = useToast();
  const [data, setData] = useState<Indikator[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filterBadan, setFilterBadan] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Indikator | null>(null);
  const [periodeList, setPeriodeList] = useState<Periode[]>([]);

  const emptyForm = {
    periode_id: '', kode: '', nama: '', deskripsi: '', standar_bukti: '',
    kategori: '', kategori_badan: '', bobot: 1, skor_maksimal: 10, urutan: 0,
  };
  const [form, setForm] = useState(emptyForm);

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      let url = `/admin/indikator?page=${p}&per_page=10`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (filterBadan) url += `&kategori_badan=${filterBadan}`;
      const res = await api.get(url);
      const { data: items, meta: m } = extractPaginated<Indikator>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  }, [search, filterBadan]);

  useEffect(() => { fetchData(page); }, [page, fetchData]);
  useEffect(() => { setPage(1); }, [search, filterBadan]);
  useEffect(() => {
    api.get('/admin/periode?per_page=50').then(res => setPeriodeList(extractData(res))).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditItem(null);
    setForm({ ...emptyForm, periode_id: periodeList[0]?.id || '' });
    setShowModal(true);
  };

  const openEdit = (item: Indikator) => {
    setEditItem(item);
    setForm({
      periode_id: item.periode_id, kode: item.kode, nama: item.nama,
      deskripsi: item.deskripsi || '', standar_bukti: item.standar_bukti || '',
      kategori: item.kategori || '', kategori_badan: item.kategori_badan || '',
      bobot: item.bobot, skor_maksimal: item.skor_maksimal,
      urutan: item.urutan,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nama.trim() || !form.kode.trim()) {
      toast('Kode dan Nama wajib diisi', 'warning');
      return;
    }
    setSaving(true);
    try {
      if (editItem) {
        await api.put(`/admin/indikator/${editItem.id}`, form);
        toast('Indikator berhasil diperbarui', 'success');
      } else {
        await api.post('/admin/indikator', form);
        toast('Indikator berhasil ditambahkan', 'success');
      }
      setShowModal(false); fetchData(page);
    } catch {
      toast('Gagal menyimpan indikator', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin hapus indikator ini?')) return;
    try {
      await api.delete(`/admin/indikator/${id}`);
      toast('Indikator berhasil dihapus', 'success');
      fetchData(page);
    } catch {
      toast('Gagal menghapus', 'error');
    }
  };

  const activeBadan = badanList.find(b => b.key === filterBadan);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Indikator SAQ</h1>
          <p className="text-gray-500 text-sm mt-0.5">Instrumen penilaian per kategori badan publik</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Tambah Indikator
        </button>
      </div>

      {/* Filter Kategori Badan - BEAUTIFIED */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {badanList.map((b) => {
          const isActive = filterBadan === b.key;
          return (
            <button
              key={b.key}
              onClick={() => setFilterBadan(isActive ? '' : b.key)}
              className={cn(
                'relative overflow-hidden rounded-xl p-4 text-left transition-all duration-200 border-2 group',
                isActive
                  ? `${b.bgLight} border-current shadow-sm`
                  : 'bg-white border-gray-100 hover:border-gray-200 hover:shadow-sm'
              )}
            >
              {/* Gradient accent bar */}
              <div className={cn(
                'absolute top-0 left-0 right-0 h-1 bg-gradient-to-r transition-opacity',
                b.color,
                isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
              )} />

              <div className="flex items-center gap-2.5">
                <span className="text-xl">{b.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm font-semibold truncate transition-colors',
                    isActive ? '' : 'text-gray-800'
                  )}>
                    {getKategoriLabel(b.key)}
                  </p>
                  <p className={cn(
                    'text-[11px] mt-0.5',
                    isActive ? 'opacity-70' : 'text-gray-400'
                  )}>
                    {isActive ? '✓ Aktif' : 'Klik filter'}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active filter indicator + search */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              placeholder="Cari indikator, kode, atau deskripsi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-10"
            />
          </div>
          {/* Active filter badge */}
          <div className="flex items-center gap-2 shrink-0">
            {activeBadan && (
              <span className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border', activeBadan.bgLight)}>
                <span>{activeBadan.icon}</span>
                {getKategoriLabel(activeBadan.key)}
                <button onClick={() => setFilterBadan('')} className="ml-0.5 opacity-60 hover:opacity-100 transition">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </span>
            )}
            <span className="text-sm text-gray-500">{meta.total} indikator</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-gray-400">
            <svg className="animate-spin w-5 h-5 mr-2 text-primary-500" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
            Memuat data...
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>No</th><th>Kode</th><th>Indikator / Pertanyaan</th><th>Kelompok</th><th>Kategori Badan</th><th>Bobot</th><th className="text-right">Aksi</th></tr></thead>
                <tbody>
                  {data.map((ind, i) => {
                    const badan = badanList.find(b => b.key === ind.kategori_badan);
                    return (
                      <tr key={ind.id}>
                        <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                        <td><code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">{ind.kode}</code></td>
                        <td className="max-w-md">
                          <p className="font-medium text-gray-900 text-sm">{ind.nama}</p>
                          {ind.deskripsi && <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{ind.deskripsi}</p>}
                        </td>
                        <td>{ind.kategori && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{ind.kategori}</span>}</td>
                        <td>
                          {badan ? (
                            <span className={cn('badge text-xs border', badan.bgLight)}>
                              <span className="mr-1">{badan.icon}</span>
                              {getKategoriLabel(badan.key)}
                            </span>
                          ) : ind.kategori_badan ? (
                            <span className="badge text-xs bg-gray-50 text-gray-600">{ind.kategori_badan}</span>
                          ) : null}
                        </td>
                        <td>
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-50 text-primary-700 text-sm font-semibold">{ind.bobot}</span>
                        </td>
                        <td className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => openEdit(ind)} className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary-600 transition">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
                            </button>
                            <button onClick={() => handleDelete(ind.id)} className="p-1.5 rounded hover:bg-red-50 text-gray-500 hover:text-red-600 transition">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {data.length === 0 && (
                    <tr><td colSpan={7} className="text-center py-12">
                      <div className="text-gray-300 mb-2">
                        <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" /></svg>
                      </div>
                      <p className="text-gray-400 text-sm">Tidak ada indikator ditemukan</p>
                      <p className="text-gray-300 text-xs mt-1">Coba ubah filter atau kata kunci pencarian</p>
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Modal Create/Edit */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={`${editItem ? 'Edit' : 'Tambah'} Indikator`}
        size="lg"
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
            <div>
              <label className="form-label">Periode <span className="text-red-500">*</span></label>
              <select className="form-input" value={form.periode_id} onChange={(e) => setForm({ ...form, periode_id: e.target.value })}>
                <option value="">— Pilih Periode —</option>
                {periodeList.map((p) => (<option key={p.id} value={p.id}>{p.nama}</option>))}
              </select>
            </div>
            <div>
              <label className="form-label">Kode <span className="text-red-500">*</span></label>
              <input className="form-input" placeholder="e.g. IND-01" value={form.kode} onChange={(e) => setForm({ ...form, kode: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="form-label">Nama Indikator / Pertanyaan <span className="text-red-500">*</span></label>
            <input className="form-input" placeholder="Tulis indikator atau pertanyaan SAQ" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
          </div>

          <div>
            <label className="form-label">Deskripsi</label>
            <textarea className="form-input" rows={2} placeholder="Penjelasan tambahan (opsional)" value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
          </div>

          <div>
            <label className="form-label">Standar Bukti</label>
            <textarea className="form-input" rows={2} placeholder="Bukti yang harus dilampirkan peserta" value={form.standar_bukti} onChange={(e) => setForm({ ...form, standar_bukti: e.target.value })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Kelompok</label>
              <input className="form-input" placeholder="e.g. Berkala" value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Kategori Badan</label>
              <select className="form-input" value={form.kategori_badan} onChange={(e) => setForm({ ...form, kategori_badan: e.target.value })}>
                <option value="">— Semua Badan —</option>
                {badanList.map((b) => (<option key={b.key} value={b.key}>{b.icon} {getKategoriLabel(b.key)}</option>))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="form-label">Bobot</label>
              <input type="number" className="form-input" min={0} max={100} value={form.bobot} onChange={(e) => setForm({ ...form, bobot: Number(e.target.value) })} />
            </div>
            <div>
              <label className="form-label">Skor Maks</label>
              <input type="number" className="form-input" min={1} max={100} value={form.skor_maksimal} onChange={(e) => setForm({ ...form, skor_maksimal: Number(e.target.value) })} />
            </div>
            <div>
              <label className="form-label">Urutan</label>
              <input type="number" className="form-input" min={0} value={form.urutan} onChange={(e) => setForm({ ...form, urutan: Number(e.target.value) })} />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
