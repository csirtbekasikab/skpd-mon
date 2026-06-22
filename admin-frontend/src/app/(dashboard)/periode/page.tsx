'use client';

import { useEffect, useState } from 'react';
import api, { extractData } from '@/lib/api';
import { cn, formatDate, getStatusColor } from '@/lib/utils';

interface Periode {
  id: string; tahun: number; nama: string; deskripsi: string | null;
  status: string;
  tanggal_mulai_saq: string; tanggal_selesai_saq: string;
  tanggal_mulai_verifikasi: string; tanggal_selesai_verifikasi: string;
  tanggal_mulai_visitasi: string; tanggal_selesai_visitasi: string;
  tanggal_mulai_penilaian: string; tanggal_selesai_penilaian: string;
}

export default function PeriodePage() {
  const [data, setData] = useState<Periode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Periode | null>(null);
  const [form, setForm] = useState({
    tahun: new Date().getFullYear(), nama: '', deskripsi: '', status: 'draft',
    tanggal_mulai_saq: '', tanggal_selesai_saq: '',
    tanggal_mulai_verifikasi: '', tanggal_selesai_verifikasi: '',
    tanggal_mulai_visitasi: '', tanggal_selesai_visitasi: '',
    tanggal_mulai_penilaian: '', tanggal_selesai_penilaian: '',
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/admin/periode');
      setData(extractData(res));
    } catch {} finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({
      tahun: new Date().getFullYear(), nama: '', deskripsi: '', status: 'draft',
      tanggal_mulai_saq: '', tanggal_selesai_saq: '',
      tanggal_mulai_verifikasi: '', tanggal_selesai_verifikasi: '',
      tanggal_mulai_visitasi: '', tanggal_selesai_visitasi: '',
      tanggal_mulai_penilaian: '', tanggal_selesai_penilaian: '',
    });
    setShowModal(true);
  };

  const openEdit = (item: Periode) => {
    setEditItem(item);
    setForm({
      tahun: item.tahun,
      nama: item.nama,
      deskripsi: item.deskripsi || '',
      status: item.status,
      tanggal_mulai_saq: item.tanggal_mulai_saq?.split('T')[0] || '',
      tanggal_selesai_saq: item.tanggal_selesai_saq?.split('T')[0] || '',
      tanggal_mulai_verifikasi: item.tanggal_mulai_verifikasi?.split('T')[0] || '',
      tanggal_selesai_verifikasi: item.tanggal_selesai_verifikasi?.split('T')[0] || '',
      tanggal_mulai_visitasi: item.tanggal_mulai_visitasi?.split('T')[0] || '',
      tanggal_selesai_visitasi: item.tanggal_selesai_visitasi?.split('T')[0] || '',
      tanggal_mulai_penilaian: item.tanggal_mulai_penilaian?.split('T')[0] || '',
      tanggal_selesai_penilaian: item.tanggal_selesai_penilaian?.split('T')[0] || '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editItem) {
        await api.put(`/admin/periode/${editItem.id}`, form);
      } else {
        await api.post('/admin/periode', form);
      }
      setShowModal(false);
      await fetchData(); // Ensure data is refreshed
    } catch (error) {
      console.error('Error saving periode:', error);
      alert('Gagal menyimpan periode');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin hapus periode ini?')) return;
    try {
      await api.delete(`/admin/periode/${id}`);
      await fetchData();
    } catch {
      alert('Gagal menghapus periode');
    }
  };

  const dateField = (label: string, key: string) => (
    <div>
      <label className="form-label">{label}</label>
      <input type="date" className="form-input" value={(form as Record<string, unknown>)[key] as string}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Periode Penilaian</h1>
          <p className="text-gray-500 text-sm mt-0.5">Atur waktu pelaksanaan monitoring & evaluasi</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Tambah Periode
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full flex items-center justify-center h-32 text-gray-400">Memuat...</div>
        ) : data.map((p) => (
          <div key={p.id} className="card p-5 hover:border-primary-300 transition">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1" onClick={() => openEdit(p)} style={{cursor: 'pointer'}}>
                <h3 className="font-semibold text-gray-900">{p.nama}</h3>
                <p className="text-sm text-gray-500 mt-1">{p.deskripsi || `Periode penilaian tahun ${p.tahun}`}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn('badge', getStatusColor(p.status))}>{p.status}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }}
                  className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-600 transition"
                  title="Hapus periode"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="space-y-2 mt-4 pt-4 border-t border-gray-100">
              {[
                { label: 'SAQ', start: p.tanggal_mulai_saq, end: p.tanggal_selesai_saq },
                { label: 'Verifikasi', start: p.tanggal_mulai_verifikasi, end: p.tanggal_selesai_verifikasi },
                { label: 'Visitasi', start: p.tanggal_mulai_visitasi, end: p.tanggal_selesai_visitasi },
                { label: 'Penilaian', start: p.tanggal_mulai_penilaian, end: p.tanggal_selesai_penilaian },
              ].map((f) => (
                <div key={f.label} className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 font-medium">{f.label}</span>
                  <span className="text-gray-600">{formatDate(f.start)} — {formatDate(f.end)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl p-6 animate-fade-in max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{editItem ? 'Edit' : 'Tambah'} Periode</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Tahun</label>
                  <input type="number" className="form-input" value={form.tahun} onChange={(e) => setForm({ ...form, tahun: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select className="form-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="draft">Draft</option>
                    <option value="aktif">Aktif</option>
                    <option value="selesai">Selesai</option>
                    <option value="arsip">Arsip</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label">Nama Periode</label>
                <input className="form-input" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Deskripsi</label>
                <textarea className="form-input" rows={2} value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} />
              </div>
              <p className="text-sm font-medium text-gray-700 pt-2">Jadwal per Fase</p>
              <div className="grid grid-cols-2 gap-4">
                {dateField('Mulai SAQ', 'tanggal_mulai_saq')}
                {dateField('Selesai SAQ', 'tanggal_selesai_saq')}
                {dateField('Mulai Verifikasi', 'tanggal_mulai_verifikasi')}
                {dateField('Selesai Verifikasi', 'tanggal_selesai_verifikasi')}
                {dateField('Mulai Visitasi', 'tanggal_mulai_visitasi')}
                {dateField('Selesai Visitasi', 'tanggal_selesai_visitasi')}
                {dateField('Mulai Penilaian', 'tanggal_mulai_penilaian')}
                {dateField('Selesai Penilaian', 'tanggal_selesai_penilaian')}
              </div>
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
