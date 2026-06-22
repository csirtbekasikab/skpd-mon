'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { cn, getStatusLabel, getStatusColor, formatDate } from '@/lib/utils';

interface VisitasiDetail {
  id: string; status: string; tanggal_visitasi: string; catatan: string | null;
  perangkat_daerah?: { nama: string; kode: string; alamat: string };
  items?: { id: string; indikator_id: string; aspek: string; temuan: string; rekomendasi: string; skor: number }[];
  penilais?: { id: string; name: string }[];
}

export default function VisitasiDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<VisitasiDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [catatan, setCatatan] = useState('');
  const [items, setItems] = useState<{ aspek: string; temuan: string; rekomendasi: string; skor: number }[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/penilai/visitasi/${id}`).then(r => {
      const d = r.data.data;
      setData(d);
      setCatatan(d.catatan || '');
      if (d.items?.length) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setItems(d.items.map((it: any) => ({ aspek: it.aspek, temuan: it.temuan, rekomendasi: it.rekomendasi, skor: it.skor })));
      } else {
        setItems([{ aspek: '', temuan: '', rekomendasi: '', skor: 0 }]);
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const addItem = () => setItems([...items, { aspek: '', temuan: '', rekomendasi: '', skor: 0 }]);
  const updateItem = (idx: number, field: string, value: string | number) => {
    const updated = [...items];
    (updated[idx] as Record<string, string | number>)[field] = value;
    setItems(updated);
  };
  const removeItem = (idx: number) => setItems(items.filter((_, i) => i !== idx));

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await api.put(`/penilai/visitasi/${id}`, { catatan, status: 'completed' });
      await api.post(`/penilai/visitasi/${id}/items`, { items });
      router.push('/visitasi');
    } catch {} finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Memuat...</div>;
  if (!data) return <div className="card p-8 text-center text-gray-400">Data tidak ditemukan</div>;

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-gray-600 mb-1">← Kembali</button>
        <h1 className="text-2xl font-bold text-gray-900">Visitasi: {data.perangkat_daerah?.nama}</h1>
        <p className="text-gray-500 text-sm">{data.perangkat_daerah?.alamat} · {formatDate(data.tanggal_visitasi)}</p>
      </div>

      {/* Status & team */}
      <div className="card p-4 flex flex-wrap items-center gap-4">
        <span className={cn('badge', getStatusColor(data.status))}>{getStatusLabel(data.status)}</span>
        {data.penilais?.map(p => (
          <span key={p.id} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">👤 {p.name}</span>
        ))}
      </div>

      {/* Catatan umum */}
      <div className="card p-5">
        <label className="form-label">Catatan Umum Visitasi</label>
        <textarea className="form-input" rows={3} placeholder="Catatan umum hasil kunjungan lapangan..." value={catatan} onChange={e => setCatatan(e.target.value)} />
      </div>

      {/* Items / Temuan */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Temuan Visitasi</h3>
          <button onClick={addItem} className="btn btn-secondary text-sm">+ Tambah Item</button>
        </div>
        {items.map((item, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-gray-500">Item #{i + 1}</span>
              {items.length > 1 && <button onClick={() => removeItem(i)} className="text-xs text-red-500 hover:underline">Hapus</button>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="form-label">Aspek yang Diperiksa</label><input className="form-input" placeholder="e.g. Meja PPID, Website" value={item.aspek} onChange={e => updateItem(i, 'aspek', e.target.value)} /></div>
              <div><label className="form-label">Skor</label><input type="number" className="form-input" min={0} max={100} value={item.skor} onChange={e => updateItem(i, 'skor', Number(e.target.value))} /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
              <div><label className="form-label">Temuan</label><textarea className="form-input" rows={2} placeholder="Hasil pengamatan..." value={item.temuan} onChange={e => updateItem(i, 'temuan', e.target.value)} /></div>
              <div><label className="form-label">Rekomendasi</label><textarea className="form-input" rows={2} placeholder="Saran perbaikan..." value={item.rekomendasi} onChange={e => updateItem(i, 'rekomendasi', e.target.value)} /></div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3">
        <button onClick={() => router.back()} className="btn btn-secondary">Batal</button>
        <button onClick={handleUpdate} disabled={saving} className="btn btn-primary">{saving ? 'Menyimpan...' : '💾 Simpan Visitasi'}</button>
      </div>
    </div>
  );
}
