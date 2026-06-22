'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { cn, getStatusLabel, getStatusColor, formatDate } from '@/lib/utils';

const API_STORAGE = 'https://service.dev-app-tes.cloud/storage';

interface SaqAnswer {
  id: string; jawaban: string; keterangan: string;
  verifikasi_status: string | null; verifikasi_catatan: string | null;
  indikator: { id: string; kode: string; nama: string; standar_bukti: string; kategori: string };
}

interface SaqDetail {
  id: string; status: string; progress_persen: number; submitted_at: string | null;
  perangkat_daerah?: { nama: string; kode: string; alamat: string };
  answers?: SaqAnswer[];
  bukti_dukungs?: { id: string; nama_file: string; tipe_file: string; ukuran: number; path: string; indikator_id: string; indikator?: { kode: string } }[];
  verifikasis?: { id: string; status: string; catatan: string; penilai: { name: string } }[];
}

interface AnswerNote { answer_id: string; status: 'valid' | 'invalid'; catatan: string; }

export default function VerifikasiDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [saq, setSaq] = useState<SaqDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<Record<string, AnswerNote>>({});
  const [globalCatatan, setGlobalCatatan] = useState('');
  const [saving, setSaving] = useState(false);
  const [klarifikasiModal, setKlarifikasiModal] = useState(false);
  const [klarForm, setKlarForm] = useState({ indikator_id: '', pertanyaan: '' });

  useEffect(() => {
    api.get(`/penilai/verifikasi/${id}`).then(r => {
      const data = r.data.data;
      setSaq(data);
      // Pre-fill notes from existing verifikasi
      const n: Record<string, AnswerNote> = {};
      data.answers?.forEach((a: SaqAnswer) => {
        if (a.verifikasi_status) {
          n[a.id] = { answer_id: a.id, status: a.verifikasi_status as AnswerNote['status'], catatan: a.verifikasi_catatan || '' };
        }
      });
      setNotes(n);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const updateNote = (answerId: string, field: 'status' | 'catatan', value: string) => {
    setNotes(prev => ({
      ...prev,
      [answerId]: { ...prev[answerId], answer_id: answerId, status: prev[answerId]?.status || 'valid', [field]: value }
    }));
  };

  const markAllAs = (status: AnswerNote['status']) => {
    const n: Record<string, AnswerNote> = {};
    saq?.answers?.forEach(a => {
      n[a.id] = { answer_id: a.id, status, catatan: notes[a.id]?.catatan || '' };
    });
    setNotes(n);
  };

  const handleSubmitVerification = async () => {
    if (!confirm('Verifikasi seluruh jawaban SAQ ini sebagai VALID?')) return;

    setSaving(true);
    try {
      await api.post(`/penilai/verifikasi/${id}/verify`, {
        status: 'valid',
        catatan: globalCatatan,
        answer_notes: Object.values(notes),
      });
      router.push('/verifikasi');
    } catch {} finally { setSaving(false); }
  };

  const handleSendKlarifikasi = async () => {
    if (!klarForm.pertanyaan.trim()) return;
    setSaving(true);
    try {
      await api.post(`/penilai/verifikasi/${id}/klarifikasi`, klarForm);
      setKlarifikasiModal(false); setKlarForm({ indikator_id: '', pertanyaan: '' });
    } catch {} finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Memuat...</div>;
  if (!saq) return <div className="card p-8 text-center text-gray-400">Data tidak ditemukan</div>;

  const isVerifiable = saq.status === 'submitted';
  const totalAnswers = saq.answers?.length || 0;
  const verifiedCount = Object.values(notes).filter(n => n.status).length;
  const validCount = Object.values(notes).filter(n => n.status === 'valid').length;
  const invalidCount = Object.values(notes).filter(n => n.status === 'invalid').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-gray-600 mb-1">← Kembali</button>
          <h1 className="text-2xl font-bold text-gray-900">{saq.perangkat_daerah?.nama}</h1>
          <p className="text-gray-500 text-sm">{saq.perangkat_daerah?.kode} · Submit: {formatDate(saq.submitted_at)}</p>
        </div>
        <span className={cn('badge', getStatusColor(saq.status))}>{getStatusLabel(saq.status)}</span>
      </div>

      {/* Progress bar */}
      {isVerifiable && (
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-700">Progress Verifikasi</p>
            <span className="text-sm text-gray-500">{verifiedCount}/{totalAnswers} dicek</span>
          </div>
          <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
            <div className="h-full rounded-full transition-all bg-purple-500" style={{ width: `${totalAnswers ? (verifiedCount / totalAnswers) * 100 : 0}%` }} />
          </div>
          <div className="flex gap-4 mt-2 text-xs">
            <span className="text-emerald-600">✅ Valid: {validCount}</span>
            <span className="text-red-600">❌ Perlu Revisi: {invalidCount}</span>
            <span className="text-gray-400">⏳ Belum dicek: {totalAnswers - verifiedCount}</span>
          </div>
        </div>
      )}

      {/* Quick actions */}
      {isVerifiable && (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => markAllAs('valid')} className="btn btn-success text-xs">✅ Tandai Semua Valid</button>
          <button onClick={() => markAllAs('invalid')} className="btn btn-danger text-xs">❌ Tandai Semua Tidak Valid</button>
          <button onClick={() => setKlarifikasiModal(true)} className="btn btn-secondary text-xs">📩 Kirim Klarifikasi</button>
        </div>
      )}

      {/* Per-answer verification table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-purple-50 border-b border-purple-200">
                <th className="px-3 py-3 text-left text-xs font-bold text-purple-800 uppercase w-10">No</th>
                <th className="px-3 py-3 text-left text-xs font-bold text-purple-800 uppercase min-w-[250px]">Pertanyaan</th>
                <th className="px-3 py-3 text-center text-xs font-bold text-purple-800 uppercase w-24">Jawaban</th>
                <th className="px-3 py-3 text-left text-xs font-bold text-purple-800 uppercase min-w-[150px]">URL / Bukti</th>
                <th className="px-3 py-3 text-center text-xs font-bold text-purple-800 uppercase w-32">Status Verifikasi</th>
                <th className="px-3 py-3 text-left text-xs font-bold text-purple-800 uppercase min-w-[200px]">Catatan Verifikator</th>
              </tr>
            </thead>
            <tbody>
              {saq.answers?.map((a, i) => {
                const buktis = saq.bukti_dukungs?.filter(b => b.indikator_id === a.indikator.id) || [];
                const note = notes[a.id];
                const statusColor = note?.status === 'valid' ? 'bg-emerald-50' : note?.status === 'invalid' ? 'bg-red-50' : '';

                return (
                  <tr key={a.id} className={cn('border-b border-gray-100 transition', statusColor)}>
                    <td className="px-3 py-3 align-top">
                      <span className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                        note?.status === 'valid' ? 'bg-emerald-500 text-white' :
                        note?.status === 'invalid' ? 'bg-red-500 text-white' :
                        'bg-gray-200 text-gray-500'
                      )}>{i + 1}</span>
                    </td>

                    <td className="px-3 py-3 align-top">
                      <code className="text-[10px] bg-gray-100 text-gray-500 px-1 py-0.5 rounded">{a.indikator.kode}</code>
                      <p className="text-gray-900 font-medium text-sm mt-1 leading-snug">{a.indikator.nama}</p>
                      {a.indikator.standar_bukti && (
                        <p className="text-[10px] text-amber-600 mt-1">💡 {a.indikator.standar_bukti}</p>
                      )}
                    </td>

                    <td className="px-3 py-3 align-top text-center">
                      <span className={cn('inline-flex px-2 py-1 rounded-lg text-xs font-medium',
                        a.jawaban === 'ya' ? 'bg-emerald-100 text-emerald-700' :
                        a.jawaban === 'tidak' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-500'
                      )}>
                        {a.jawaban === 'ya' ? '✅ Ya' : a.jawaban === 'tidak' ? '❌ Tidak' : '—'}
                      </span>
                    </td>

                    <td className="px-3 py-3 align-top">
                      {a.keterangan && (
                        <a href={a.keterangan} target="_blank" rel="noopener" className="text-xs text-blue-600 hover:underline block truncate mb-1">🔗 {a.keterangan}</a>
                      )}
                      {buktis.map(b => (
                        <a key={b.id} href={`${API_STORAGE}/${b.path}`} target="_blank" rel="noopener" className="text-xs text-purple-600 hover:underline block truncate">
                          📎 {b.nama_file}
                        </a>
                      ))}
                      {!a.keterangan && buktis.length === 0 && <span className="text-xs text-gray-300">—</span>}
                    </td>

                    <td className="px-3 py-3 align-top text-center">
                      {isVerifiable ? (
                        <select value={note?.status || ''} onChange={(e) => updateNote(a.id, 'status', e.target.value)}
                          className={cn('text-xs rounded-lg border px-2 py-1.5 font-medium w-full',
                            note?.status === 'valid' ? 'bg-emerald-50 border-emerald-300 text-emerald-700' :
                            note?.status === 'invalid' ? 'bg-red-50 border-red-300 text-red-700' :
                            'border-gray-300'
                          )}>
                          <option value="">— Cek —</option>
                          <option value="valid">✅ Valid</option>
                          <option value="invalid">❌ Tidak Valid</option>
                        </select>
                      ) : (
                        <span className={cn('inline-flex px-2 py-1 rounded-lg text-xs font-medium',
                          a.verifikasi_status === 'valid' ? 'bg-emerald-100 text-emerald-700' :
                          a.verifikasi_status === 'invalid' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-500'
                        )}>{a.verifikasi_status || '—'}</span>
                      )}
                    </td>

                    <td className="px-3 py-3 align-top">
                      {isVerifiable ? (
                        <input className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:ring-1 focus:ring-purple-400 focus:border-purple-400 placeholder:text-gray-300"
                          placeholder="Catatan..."
                          value={note?.catatan || ''}
                          onChange={(e) => updateNote(a.id, 'catatan', e.target.value)} />
                      ) : (
                        <p className="text-xs text-gray-600">{a.verifikasi_catatan || '—'}</p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit section */}
      {isVerifiable && (
        <div className="card p-5 space-y-4">
          <div>
            <label className="form-label">Catatan Umum (opsional)</label>
            <textarea className="form-input" rows={3} placeholder="Catatan keseluruhan untuk SAQ ini..."
              value={globalCatatan} onChange={(e) => setGlobalCatatan(e.target.value)} />
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={handleSubmitVerification} disabled={saving} className="btn btn-success">
              {saving ? 'Menyimpan...' : '✅ Verifikasi Valid'}
            </button>
          </div>
        </div>
      )}

      {/* Klarifikasi Modal */}
      {klarifikasiModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setKlarifikasiModal(false)}>
          <div className="bg-white rounded-xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900">📩 Kirim Klarifikasi</h3>
            <div>
              <label className="form-label">Indikator (opsional)</label>
              <select className="form-input" value={klarForm.indikator_id} onChange={e => setKlarForm({ ...klarForm, indikator_id: e.target.value })}>
                <option value="">— Umum —</option>
                {saq.answers?.map(a => <option key={a.indikator.id} value={a.indikator.id}>[{a.indikator.kode}] {a.indikator.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Pertanyaan Klarifikasi</label>
              <textarea className="form-input" rows={4} placeholder="Tulis pertanyaan atau permintaan klarifikasi..." value={klarForm.pertanyaan} onChange={e => setKlarForm({ ...klarForm, pertanyaan: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setKlarifikasiModal(false)} className="btn btn-secondary">Batal</button>
              <button onClick={handleSendKlarifikasi} disabled={saving} className="btn btn-primary">{saving ? 'Mengirim...' : 'Kirim'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
