'use client';

import { useEffect, useState, useCallback } from 'react';
import api, { extractPaginated, type PaginationMeta } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import Pagination from '@/components/Pagination';

interface SkDoc {
  id: string; judul: string; nomor_sk: string; tanggal_terbit: string;
  deskripsi: string | null; file_path: string | null;
}

export default function SkDocumentPage() {
  const [data, setData] = useState<SkDoc[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ judul: '', nomor_sk: '', tanggal_terbit: '', deskripsi: '' });
  const [file, setFile] = useState<File | null>(null);

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/sk-document?page=${p}&per_page=10`);
      const { data: items, meta: m } = extractPaginated<SkDoc>(res);
      setData(items); setMeta(m);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(page); }, [page, fetchData]);

  const handleUpload = async () => {
    if (!form.judul.trim() || !form.nomor_sk.trim() || !file) {
      alert('Judul, Nomor SK, dan File wajib diisi');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('judul', form.judul);
      fd.append('nomor_sk', form.nomor_sk);
      fd.append('tanggal_terbit', form.tanggal_terbit);
      if (form.deskripsi) fd.append('deskripsi', form.deskripsi);
      if (file) fd.append('file', file);
      await api.post('/admin/sk-document', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setShowModal(false);
      setForm({ judul: '', nomor_sk: '', tanggal_terbit: '', deskripsi: '' });
      setFile(null);
      await fetchData(page); // Ensure data is refreshed
    } catch (error) {
      console.error('Error uploading document:', error);
      alert('Gagal upload dokumen');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin hapus dokumen ini?')) return;
    try {
      await api.delete(`/admin/sk-document/${id}`);
      await fetchData(page); // Ensure data is refreshed
    } catch {
      alert('Gagal menghapus dokumen');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Dokumen SK</h1><p className="text-gray-500 text-sm mt-0.5">Kelola SK dan pedoman teknis</p></div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
          Upload Dokumen
        </button>
      </div>

      <div className="card overflow-hidden">
        {loading ? (<div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>No</th><th>Judul</th><th>Nomor SK</th><th>Tanggal Terbit</th><th>File</th><th className="text-right">Aksi</th></tr></thead>
                <tbody>
                  {data.map((d, i) => (
                    <tr key={d.id}>
                      <td className="text-gray-400 text-xs">{(meta.from ?? 0) + i}</td>
                      <td><p className="font-medium text-gray-900">{d.judul}</p>{d.deskripsi && <p className="text-xs text-gray-400 mt-0.5">{d.deskripsi}</p>}</td>
                      <td><code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">{d.nomor_sk}</code></td>
                      <td className="text-sm text-gray-600">{formatDate(d.tanggal_terbit)}</td>
                      <td>
                        {d.file_path ? (
                          <a href={`https://service.dev-app-tes.cloud/storage/${d.file_path}`} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-700 text-sm flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                            Download
                          </a>
                        ) : <span className="text-xs text-gray-400">-</span>}
                      </td>
                      <td className="text-right">
                        <button onClick={() => handleDelete(d.id)} className="p-1.5 rounded hover:bg-red-50 text-gray-500 hover:text-red-600">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {data.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">Belum ada dokumen SK</td></tr>}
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
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Dokumen SK</h3>
            <div className="space-y-4">
              <div><label className="form-label">Judul</label><input className="form-input" value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">Nomor SK</label><input className="form-input" value={form.nomor_sk} onChange={(e) => setForm({ ...form, nomor_sk: e.target.value })} /></div>
                <div><label className="form-label">Tanggal Terbit</label><input type="date" className="form-input" value={form.tanggal_terbit} onChange={(e) => setForm({ ...form, tanggal_terbit: e.target.value })} /></div>
              </div>
              <div><label className="form-label">Deskripsi</label><textarea className="form-input" rows={2} value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} /></div>
              <div>
                <label className="form-label">File PDF</label>
                <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)} className="form-input" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
              <button onClick={() => setShowModal(false)} className="btn btn-secondary">Batal</button>
              <button onClick={handleUpload} className="btn btn-primary">Upload</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
