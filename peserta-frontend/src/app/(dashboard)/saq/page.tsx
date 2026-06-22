'use client';

import { useEffect, useState, useRef } from 'react';
import api from '@/lib/api';
import { cn, getStatusLabel, getStatusColor } from '@/lib/utils';

interface Indikator { id: string; kode: string; nama: string; deskripsi: string | null; standar_bukti: string | null; kategori: string | null; bobot: number; }
interface Answer { indikator_id: string; jawaban: string | null; keterangan: string | null; url?: string | null; }
interface Bukti { id: string; nama_file: string; tipe_file: string; ukuran: number; keterangan: string | null; indikator_id: string; path: string; }
interface SaqData { saq: { id: string; status: string; progress_persen: number; answers?: (Answer & { id: string })[]; buktiDukungs?: Bukti[] }; indikators: Indikator[]; periode: { nama: string }; }

const API_STORAGE = 'https://service.dev-app-tes.cloud/storage';

export default function SaqPage() {
  const [data, setData] = useState<SaqData | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [buktiMap, setBuktiMap] = useState<Record<string, Bukti[]>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState<Record<string, string>>({});
  const [uploadError, setUploadError] = useState<Record<string, string>>({});
  const [activeKategori, setActiveKategori] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => { fetchSaq(); }, []);

  const fetchSaq = async () => {
    try {
      const res = await api.get('/peserta/saq');
      const d: SaqData = res.data.data;
      setData(d);
      const ans: Record<string, Answer> = {};
      d.saq?.answers?.forEach((a) => { ans[a.indikator_id] = { indikator_id: a.indikator_id, jawaban: a.jawaban, keterangan: a.keterangan }; });
      setAnswers(ans);
      const bm: Record<string, Bukti[]> = {};
      d.saq?.buktiDukungs?.forEach((b) => { if (!bm[b.indikator_id]) bm[b.indikator_id] = []; bm[b.indikator_id].push(b); });
      setBuktiMap(bm);
      if (d.indikators?.length) {
        const cats = [...new Set(d.indikators.map((i) => i.kategori || 'Umum'))];
        if (!activeKategori) setActiveKategori(cats[0] as string);
      }
    } catch {} finally { setLoading(false); }
  };

  const updateAnswer = (indikatorId: string, field: 'jawaban' | 'keterangan' | 'url', value: string) => {
    // Store URL in keterangan field for backend compatibility
    if (field === 'url') {
      setAnswers(prev => ({ ...prev, [indikatorId]: { ...prev[indikatorId], indikator_id: indikatorId, url: value } }));
    } else {
      setAnswers(prev => ({ ...prev, [indikatorId]: { ...prev[indikatorId], indikator_id: indikatorId, [field]: value } }));
    }
  };

  const handleSave = async () => {
    if (!data?.saq) return;
    setSaving(true);
    try {
      const payload = Object.values(answers).map(a => ({ indikator_id: a.indikator_id, jawaban: a.jawaban, keterangan: a.url || a.keterangan }));
      await api.post(`/peserta/saq/${data.saq.id}/answers`, { answers: payload });
      await fetchSaq();
    } catch {} finally { setSaving(false); }
  };

  const handleSubmit = async () => {
    if (!data?.saq || !confirm('Yakin submit SAQ? Setelah submit, data tidak bisa diubah lagi.')) return;
    try { await api.post(`/peserta/saq/${data.saq.id}/submit`); await fetchSaq(); } catch {}
  };

  const handleUpload = async (indikatorId: string, file: File) => {
    if (!data?.saq) return;
    setUploading(indikatorId);
    setUploadFileName(prev => ({ ...prev, [indikatorId]: file.name }));
    setUploadError(prev => ({ ...prev, [indikatorId]: '' }));
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('indikator_id', indikatorId);
      await api.post(`/peserta/saq/${data.saq.id}/bukti-dukung`, fd);
      setUploadFileName(prev => ({ ...prev, [indikatorId]: '' }));
      await fetchSaq();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal upload file';
      setUploadError(prev => ({ ...prev, [indikatorId]: msg }));
    } finally { setUploading(null); }
  };

  const handleDeleteBukti = async (buktiId: string) => {
    if (!data?.saq || !confirm('Hapus bukti dukung ini?')) return;
    try { await api.delete(`/peserta/saq/${data.saq.id}/bukti-dukung/${buktiId}`); await fetchSaq(); } catch {}
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <svg className="animate-spin w-8 h-8 text-teal-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
        <p className="text-gray-400">Memuat kuesioner SAQ...</p>
      </div>
    </div>
  );

  if (!data) return (
    <div className="card p-12 text-center">
      <p className="text-gray-500 font-medium">Tidak ada periode aktif</p>
      <p className="text-gray-400 text-sm mt-1">Atau Anda belum terhubung ke instansi.</p>
    </div>
  );

  const indikators = data.indikators || [];
  const kategoris = [...new Set(indikators.map(i => i.kategori || 'Umum'))];
  const filtered = activeKategori ? indikators.filter(i => (i.kategori || 'Umum') === activeKategori) : indikators;
  const isEditable = data.saq.status === 'draft' || data.saq.status === 'revision';
  const answeredCount = Object.values(answers).filter(a => a.jawaban).length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Pengisian SAQ</h1>
          <p className="text-gray-500 text-xs mt-0.5">{data.periode?.nama}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('badge text-xs', getStatusColor(data.saq.status))}>{getStatusLabel(data.saq.status)}</span>
          <span className="text-xs text-gray-400">{answeredCount}/{indikators.length} terjawab</span>
        </div>
      </div>

      {/* Revision Notice */}
      {data.saq.status === 'revision' && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900 text-sm">Perlu Revisi</h3>
              <p className="text-amber-700 text-xs mt-1">
                SAQ Anda memerlukan perbaikan. Silakan periksa catatan dari penilai dan lakukan revisi yang diperlukan.
                Setelah selesai, jangan lupa untuk submit ulang SAQ Anda.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Progress */}
      <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
        <div className={cn(data.saq.progress_persen >= 100 ? 'bg-emerald-500' : 'bg-teal-500', 'h-full rounded-full transition-all')} style={{ width: `${data.saq.progress_persen}%` }} />
      </div>

      {/* Category tabs */}
      {kategoris.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {kategoris.map((k) => {
            const count = indikators.filter(i => (i.kategori || 'Umum') === k).length;
            const answered = indikators.filter(i => (i.kategori || 'Umum') === k && answers[i.id]?.jawaban).length;
            return (
              <button key={k} onClick={() => setActiveKategori(k)}
                className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-all border',
                  activeKategori === k ? 'bg-teal-500 text-white border-teal-500 shadow-sm' : 'bg-white text-gray-600 border-gray-200 hover:border-teal-300'
                )}>
                {k}
                <span className={cn('ml-2 text-xs px-1.5 py-0.5 rounded-full', activeKategori === k ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500')}>
                  {answered}/{count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Table — matching reference layout */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-teal-50 border-b border-teal-200">
                <th className="px-3 py-3 text-left text-xs font-bold text-teal-800 uppercase w-10">No</th>
                <th className="px-3 py-3 text-left text-xs font-bold text-teal-800 uppercase min-w-[280px]">Pertanyaan</th>
                <th className="px-3 py-3 text-center text-xs font-bold text-teal-800 uppercase w-28">Jawaban</th>
                <th className="px-3 py-3 text-left text-xs font-bold text-teal-800 uppercase min-w-[220px]">URL / Tautan</th>
                <th className="px-3 py-3 text-left text-xs font-bold text-teal-800 uppercase min-w-[200px]">Upload File</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ind, i) => {
                const answer = answers[ind.id] || {};
                const buktis = buktiMap[ind.id] || [];
                const isAnswered = !!answer.jawaban;

                return (
                  <tr key={ind.id} className={cn(
                    'border-b border-gray-100 transition',
                    isAnswered ? 'bg-teal-50/30' : 'hover:bg-gray-50'
                  )}>
                    {/* No */}
                    <td className="px-3 py-3 align-top">
                      <span className={cn(
                        'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                        isAnswered ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-500'
                      )}>{i + 1}</span>
                    </td>

                    {/* Pertanyaan */}
                    <td className="px-3 py-3 align-top">
                      <div className="flex items-start gap-2">
                        <div className="flex-1">
                          <p className="text-gray-900 font-medium text-sm leading-snug">{ind.nama}</p>
                          {ind.deskripsi && <p className="text-xs text-gray-400 mt-1 leading-relaxed">{ind.deskripsi}</p>}
                          {ind.standar_bukti && (
                            <div className="mt-2 flex items-start gap-1.5 text-xs text-amber-600 bg-amber-50 px-2 py-1.5 rounded">
                              <span className="shrink-0">💡</span>
                              <span>Standar: {ind.standar_bukti}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Jawaban */}
                    <td className="px-3 py-3 align-top text-center">
                      <select
                        className={cn(
                          'w-full text-xs rounded-lg border px-2 py-2 font-medium transition',
                          answer.jawaban === 'ya' ? 'bg-emerald-50 border-emerald-300 text-emerald-700' :
                          answer.jawaban === 'tidak' ? 'bg-red-50 border-red-300 text-red-700' :
                          'bg-white border-gray-300 text-gray-400'
                        )}
                        value={answer.jawaban || ''}
                        onChange={(e) => updateAnswer(ind.id, 'jawaban', e.target.value)}
                        disabled={!isEditable}
                      >
                        <option value="">— Pilih —</option>
                        <option value="ya">✅ Ya</option>
                        <option value="tidak">❌ Tidak</option>
                      </select>
                    </td>

                    {/* URL / Tautan */}
                    <td className="px-3 py-3 align-top">
                      <input
                        type="url"
                        className="w-full text-xs border border-gray-200 rounded-lg px-2 py-2 bg-white focus:ring-1 focus:ring-teal-400 focus:border-teal-400 transition placeholder:text-gray-300"
                        placeholder="https://..."
                        value={answer.url || answer.keterangan || ''}
                        onChange={(e) => updateAnswer(ind.id, 'url', e.target.value)}
                        disabled={!isEditable}
                      />
                      {(answer.url || answer.keterangan) && (
                        <a href={answer.url || answer.keterangan || ''} target="_blank" rel="noopener" className="text-[10px] text-teal-500 hover:underline mt-1 block truncate">🔗 Buka tautan</a>
                      )}
                    </td>

                    {/* Upload File */}
                    <td className="px-3 py-3 align-top">
                      <div className="space-y-1.5">
                        {buktis.map(b => (
                          <div key={b.id} className="flex items-center gap-1.5 group">
                            <a href={`${API_STORAGE}/${b.path}`} target="_blank" rel="noopener"
                              className="text-xs text-teal-600 hover:underline truncate flex-1" title={b.nama_file}>
                              📎 {b.nama_file}
                            </a>
                            {isEditable && (
                              <button onClick={() => handleDeleteBukti(b.id)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition" title="Hapus">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                              </button>
                            )}
                          </div>
                        ))}
                        {uploading === ind.id && uploadFileName[ind.id] && (
                          <div className="flex items-center gap-1.5 text-xs text-teal-600">
                            <svg className="animate-spin w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                            <span className="truncate">⏳ {uploadFileName[ind.id]}</span>
                          </div>
                        )}
                        {uploadError[ind.id] && (
                          <div className="flex items-center gap-1 text-xs text-red-500">
                            <span>❌ {uploadError[ind.id]}</span>
                            <button onClick={() => setUploadError(prev => ({ ...prev, [ind.id]: '' }))} className="text-red-400 hover:text-red-600">✕</button>
                          </div>
                        )}
                        {isEditable && uploading !== ind.id && (
                          <label className="inline-flex items-center gap-1 text-xs cursor-pointer transition text-teal-600 hover:text-teal-700 font-medium">
                            📁 Upload File
                            <input
                              ref={(el) => { fileInputRefs.current[ind.id] = el; }}
                              type="file"
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) { handleUpload(ind.id, f); e.target.value = ''; }
                              }}
                            />
                          </label>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400 text-sm">Tidak ada pertanyaan di kategori ini</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom actions */}
      {isEditable && filtered.length > 0 && (
        <div className="sticky bottom-0 bg-white border-t border-gray-200 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 flex items-center justify-between shadow-[0_-4px_6px_rgba(0,0,0,0.05)] z-10">
          <p className="text-sm text-gray-500">
            <span className="font-semibold text-teal-600">{answeredCount}</span> / {indikators.length} terjawab
          </p>
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving} className="btn btn-secondary text-sm">{saving ? 'Menyimpan...' : '💾 Simpan Draft'}</button>
            <button onClick={handleSubmit} className="btn btn-primary text-sm">🚀 Submit SAQ</button>
          </div>
        </div>
      )}
    </div>
  );
}
