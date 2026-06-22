'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { cn } from '@/lib/utils';

interface BuktiDukung {
  id: string;
  nama_file: string;
  path: string;
  url: string;
  tipe_file: string;
  keterangan: string;
  indikator_id: string;
}

interface SaqScoring {
  id: string; status: string;
  perangkat_daerah?: { nama: string; kode: string };
  perangkatDaerah?: { nama: string; kode: string };
  answers?: { id: string; jawaban: string; keterangan: string; indikator: { id: string; kode: string; nama: string; bobot: number; skor_maksimal: number } }[];
  bukti_dukungs?: BuktiDukung[];
  buktiDukungs?: BuktiDukung[];
  nilai?: { id: string; total_skor: number; kategori_hasil: string; is_published: boolean; catatan: string;
    details?: { indikator_id: string; skor: number; catatan: string }[] };
}

export default function PenilaianDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<SaqScoring | null>(null);
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState<Record<string, { skor: number; catatan: string }>>({});
  const [catatan, setCatatan] = useState('');
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    api.get(`/penilai/penilaian/${id}`).then(r => {
      const d = r.data.data;
      setData(d);
      setCatatan(d.nilai?.catatan || '');
      const sc: Record<string, { skor: number; catatan: string }> = {};
      if (d.nilai?.details) {
        d.nilai.details.forEach((det: { indikator_id: string; skor: number; catatan: string }) => {
          sc[det.indikator_id] = { skor: det.skor, catatan: det.catatan || '' };
        });
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      d.answers?.forEach((a: any) => {
        if (!sc[a.indikator.id]) sc[a.indikator.id] = { skor: 0, catatan: '' };
      });
      setScores(sc);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const totalSkor = Object.values(scores).reduce((sum, s) => sum + s.skor, 0);

  const getKategori = (skor: number): string => {
    if (skor >= 90) return 'Sangat Informatif';
    if (skor >= 70) return 'Informatif';
    if (skor >= 50) return 'Cukup Informatif';
    if (skor >= 30) return 'Kurang Informatif';
    return 'Tidak Informatif';
  };

  const kategoriColor: Record<string, string> = {
    'Sangat Informatif': 'text-emerald-600', 'Informatif': 'text-blue-600',
    'Cukup Informatif': 'text-amber-600', 'Kurang Informatif': 'text-orange-600',
    'Tidak Informatif': 'text-red-600',
  };

  const handleScore = async () => {
    setSaving(true);
    try {
      const details = Object.entries(scores).map(([indikator_id, s]) => ({ indikator_id, skor: s.skor, catatan: s.catatan }));
      await api.post(`/penilai/penilaian/${id}/score`, { details, catatan });
      router.push('/penilaian');
    } catch {} finally { setSaving(false); }
  };

  const handlePublish = async () => {
    if (!data?.nilai || !confirm('Publikasi hasil penilaian ini? Peserta akan menerima hasilnya.')) return;
    setPublishing(true);
    try {
      await api.post(`/penilai/penilaian/${data.nilai.id}/publish`);
      router.push('/penilaian');
    } catch {} finally { setPublishing(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Memuat...</div>;
  if (!data) return <div className="card p-8 text-center text-gray-400">Data tidak ditemukan</div>;

  const kategoriHasil = getKategori(totalSkor);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-gray-600 mb-1">← Kembali</button>
          <h1 className="text-2xl font-bold text-gray-900">Penilaian: {data.perangkat_daerah?.nama || data.perangkatDaerah?.nama}</h1>
          <p className="text-gray-500 text-sm">{data.perangkat_daerah?.kode || data.perangkatDaerah?.kode}</p>
        </div>
      </div>

      {/* Score summary */}
      <div className="card p-6 flex flex-wrap items-center gap-6">
        <div className="text-center">
          <p className="text-sm text-gray-500">Total Skor</p>
          <p className="text-4xl font-bold text-purple-700">{totalSkor}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-500">Kategori</p>
          <p className={cn('text-xl font-bold', kategoriColor[kategoriHasil])}>{kategoriHasil}</p>
        </div>
        <div className="flex-1" />
        <div className="flex gap-2">
          <button onClick={handleScore} disabled={saving} className="btn btn-primary">{saving ? 'Menyimpan...' : '💾 Simpan Penilaian'}</button>
          {data.nilai && !data.nilai.is_published && (
            <button onClick={handlePublish} disabled={publishing} className="btn btn-success">{publishing ? 'Publishing...' : '📢 Publikasi'}</button>
          )}
        </div>
      </div>

      {/* Score per indikator */}
      <div className="space-y-4">
        {data.answers?.map((a, i) => {
          const score = scores[a.indikator.id] || { skor: 0, catatan: '' };
          const buktiDukung = (data.bukti_dukungs || data.buktiDukungs || []).filter(b => b.indikator_id === a.indikator.id);
          return (
            <div key={a.id} className="card p-5">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-bold shrink-0">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <code className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{a.indikator.kode}</code>
                    <span className="text-xs text-gray-400">Bobot: {a.indikator.bobot} · Maks: {a.indikator.skor_maksimal}</span>
                  </div>
                  <p className="font-medium text-gray-900 text-sm">{a.indikator.nama}</p>

                  {/* Jawaban peserta */}
                  <div className="mt-2 p-3 rounded-lg bg-gray-50">
                    <p className="text-xs text-gray-500 mb-1">Jawaban Peserta:</p>
                    <p className="text-sm font-medium">{a.jawaban === 'ya' ? '✅ Ya' : a.jawaban === 'tidak' ? '❌ Tidak' : '—'}</p>
                    {a.keterangan && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500 mb-1">Keterangan/URL:</p>
                        {a.keterangan.startsWith('http') ? (
                          <a href={a.keterangan} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline break-all">
                            🔗 {a.keterangan}
                          </a>
                        ) : (
                          <p className="text-xs text-gray-600">{a.keterangan}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Bukti Dukung */}
                  {buktiDukung.length > 0 && (
                    <div className="mt-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
                      <p className="text-xs text-blue-700 font-medium mb-2">📎 Bukti Dukung ({buktiDukung.length})</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {buktiDukung.map((bukti) => (
                          <div key={bukti.id} className="relative group">
                            {bukti.tipe_file?.startsWith('image/') ? (
                              <a href={bukti.url} target="_blank" rel="noopener noreferrer" className="block">
                                <img
                                  src={bukti.url}
                                  alt={bukti.nama_file}
                                  className="w-full h-24 object-cover rounded border border-gray-200 hover:border-blue-400 transition-colors cursor-pointer"
                                />
                                <p className="text-xs text-gray-600 mt-1 truncate" title={bukti.nama_file}>{bukti.nama_file}</p>
                              </a>
                            ) : (
                              <a href={bukti.url} target="_blank" rel="noopener noreferrer" className="block p-3 bg-white rounded border border-gray-200 hover:border-blue-400 transition-colors">
                                <div className="text-2xl text-center mb-1">📄</div>
                                <p className="text-xs text-gray-600 text-center truncate" title={bukti.nama_file}>{bukti.nama_file}</p>
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Score input */}
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="form-label">Skor (0-{a.indikator.skor_maksimal})</label>
                      <input type="number" className="form-input" min={0} max={a.indikator.skor_maksimal}
                        value={score.skor}
                        onChange={e => setScores({ ...scores, [a.indikator.id]: { ...score, skor: Math.min(Number(e.target.value), a.indikator.skor_maksimal) } })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="form-label">Catatan Penilai</label>
                      <input className="form-input" placeholder="Catatan penilaian..."
                        value={score.catatan}
                        onChange={e => setScores({ ...scores, [a.indikator.id]: { ...score, catatan: e.target.value } })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Overall notes */}
      <div className="card p-5">
        <label className="form-label">Catatan Umum Penilaian</label>
        <textarea className="form-input" rows={3} placeholder="Catatan dan rekomendasi umum..." value={catatan} onChange={e => setCatatan(e.target.value)} />
      </div>

      <div className="sticky bottom-0 bg-white border-t border-gray-200 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 flex items-center justify-between shadow-[0_-4px_6px_rgba(0,0,0,0.05)]">
        <div>
          <span className="text-sm text-gray-500">Total: </span>
          <span className="text-lg font-bold text-purple-700">{totalSkor}</span>
          <span className={cn('ml-2 text-sm font-semibold', kategoriColor[kategoriHasil])}>{kategoriHasil}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={handleScore} disabled={saving} className="btn btn-primary">{saving ? 'Menyimpan...' : '💾 Simpan'}</button>
          {data.nilai && !data.nilai.is_published && (
            <button onClick={handlePublish} disabled={publishing} className="btn btn-success">{publishing ? 'Publishing...' : '📢 Publikasi'}</button>
          )}
        </div>
      </div>
    </div>
  );
}
