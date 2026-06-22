'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { cn, getStatusLabel, getStatusColor } from '@/lib/utils';

const API_STORAGE = 'https://service.dev-app-tes.cloud/storage';

interface SaqAnswer {
  id: string; jawaban: string; keterangan: string;
  verifikasi_status: string | null; verifikasi_catatan: string | null;
  indikator: { kode: string; nama: string; standar_bukti: string };
}
interface Bukti { id: string; nama_file: string; path: string; indikator_id: string; indikator?: { kode: string } }
interface SaqData {
  saq: {
    id: string; status: string; progress_persen: number;
    answers?: SaqAnswer[];
    buktiDukungs?: Bukti[];
    verifikasis?: { status: string; catatan: string; penilai?: { name: string }; verified_at: string }[];
  };
  indikators: { id: string; kode: string; nama: string }[];
  periode: { nama: string };
}

export default function HasilPage() {
  const [data, setData] = useState<SaqData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/peserta/saq').then(res => setData(res.data.data))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Memuat...</div>;
  if (!data?.saq) return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Hasil Pengisian</h1></div>
      <div className="card p-12 text-center"><p className="text-gray-400">Belum ada data SAQ</p></div>
    </div>
  );

  const { saq } = data;
  const answers = saq.answers || [];
  const buktis = saq.buktiDukungs || [];
  const verifikasi = saq.verifikasis?.[0];

  const totalVerified = answers.filter(a => a.verifikasi_status).length;
  const validCount = answers.filter(a => a.verifikasi_status === 'valid').length;
  const revisiCount = answers.filter(a => a.verifikasi_status === 'need_revision' || a.verifikasi_status === 'invalid').length;

  const statusBg: Record<string, string> = {
    draft: 'from-gray-400 to-gray-500',
    submitted: 'from-blue-500 to-indigo-600',
    revision: 'from-amber-500 to-orange-500',
    verified: 'from-emerald-500 to-teal-600',
    scored: 'from-purple-500 to-purple-700',
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Hasil Pengisian SAQ</h1><p className="text-gray-500 text-sm mt-0.5">{data.periode?.nama}</p></div>

      {/* Status overview */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className={cn('card p-4 text-white bg-gradient-to-br', statusBg[saq.status] || statusBg.draft)}>
          <p className="text-xs opacity-80">Status SAQ</p>
          <p className="text-lg font-bold mt-1">{getStatusLabel(saq.status)}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs text-gray-500">Progress</p>
          <p className="text-2xl font-bold text-teal-600 mt-1">{saq.progress_persen}%</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs text-gray-500">Terverifikasi</p>
          <p className="text-2xl font-bold text-purple-600 mt-1">{totalVerified}/{answers.length}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs text-gray-500">Valid / Revisi</p>
          <p className="text-lg font-bold mt-1">
            <span className="text-emerald-600">{validCount}</span>
            <span className="text-gray-300 mx-1">/</span>
            <span className="text-red-500">{revisiCount}</span>
          </p>
        </div>
      </div>

      {/* Verifikasi note */}
      {verifikasi && (
        <div className={cn('card p-4 border-l-4',
          verifikasi.status === 'valid' ? 'border-emerald-500 bg-emerald-50' : 'border-amber-500 bg-amber-50'
        )}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-bold">{verifikasi.status === 'valid' ? '✅ Terverifikasi' : '⚠️ Perlu Revisi'}</span>
            {verifikasi.penilai && <span className="text-xs text-gray-500">oleh {verifikasi.penilai.name}</span>}
          </div>
          {verifikasi.catatan && <p className="text-sm text-gray-700">{verifikasi.catatan}</p>}
        </div>
      )}

      {/* Per-answer results table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase w-10">No</th>
                <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase min-w-[250px]">Pertanyaan</th>
                <th className="px-3 py-3 text-center text-xs font-bold text-gray-600 uppercase w-24">Jawaban</th>
                <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase min-w-[130px]">Bukti</th>
                <th className="px-3 py-3 text-center text-xs font-bold text-gray-600 uppercase w-28">Verifikasi</th>
                <th className="px-3 py-3 text-left text-xs font-bold text-gray-600 uppercase min-w-[180px]">Catatan Verifikator</th>
              </tr>
            </thead>
            <tbody>
              {answers.map((a, i) => {
                const answerBuktis = buktis.filter(b => b.indikator_id === a.indikator?.kode || b.indikator?.kode === a.indikator?.kode);
                return (
                  <tr key={a.id} className={cn('border-b border-gray-100 transition',
                    a.verifikasi_status === 'valid' ? 'bg-emerald-50/30' :
                    a.verifikasi_status === 'need_revision' || a.verifikasi_status === 'invalid' ? 'bg-red-50/30' :
                    'hover:bg-gray-50'
                  )}>
                    <td className="px-3 py-3 align-top">
                      <span className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                        a.verifikasi_status === 'valid' ? 'bg-emerald-500 text-white' :
                        a.verifikasi_status === 'need_revision' || a.verifikasi_status === 'invalid' ? 'bg-red-500 text-white' :
                        a.jawaban ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-500'
                      )}>{i + 1}</span>
                    </td>

                    <td className="px-3 py-3 align-top">
                      <p className="text-gray-900 font-medium text-sm leading-snug">{a.indikator.nama}</p>
                    </td>

                    <td className="px-3 py-3 align-top text-center">
                      <span className={cn('inline-flex px-2 py-1 rounded-lg text-xs font-medium',
                        a.jawaban === 'ya' ? 'bg-emerald-100 text-emerald-700' :
                        a.jawaban === 'tidak' ? 'bg-red-100 text-red-700' :
                        a.jawaban === 'sebagian' ? 'bg-amber-100 text-amber-700' :
                        'bg-gray-100 text-gray-500'
                      )}>
                        {a.jawaban === 'ya' ? '✅ Ya' : a.jawaban === 'tidak' ? '❌ Tidak' : a.jawaban === 'sebagian' ? '⚠️ Sebagian' : '—'}
                      </span>
                    </td>

                    <td className="px-3 py-3 align-top">
                      {a.keterangan && (
                        <a href={a.keterangan} target="_blank" rel="noopener" className="text-xs text-blue-600 hover:underline block truncate">🔗 URL</a>
                      )}
                      {answerBuktis.map(b => (
                        <a key={b.id} href={`${API_STORAGE}/${b.path}`} target="_blank" rel="noopener" className="text-xs text-teal-600 hover:underline block truncate">📎 {b.nama_file}</a>
                      ))}
                      {!a.keterangan && answerBuktis.length === 0 && <span className="text-xs text-gray-300">—</span>}
                    </td>

                    <td className="px-3 py-3 align-top text-center">
                      {a.verifikasi_status ? (
                        <span className={cn('inline-flex px-2 py-1 rounded-lg text-xs font-medium',
                          a.verifikasi_status === 'valid' ? 'bg-emerald-100 text-emerald-700' :
                          a.verifikasi_status === 'need_revision' ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        )}>
                          {a.verifikasi_status === 'valid' ? '✅ Valid' : a.verifikasi_status === 'need_revision' ? '⚠️ Revisi' : '❌ Tidak Valid'}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300">Belum dicek</span>
                      )}
                    </td>

                    <td className="px-3 py-3 align-top">
                      {a.verifikasi_catatan ? (
                        <div className="bg-purple-50 rounded-lg px-2 py-1.5">
                          <p className="text-xs text-purple-700">{a.verifikasi_catatan}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
