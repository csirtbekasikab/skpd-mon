'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import PetaKeterbukaan from '@/components/PetaKeterbukaan';

const API_STORAGE = 'https://service.dev-app-tes.cloud/storage';

interface Slider { id: string; judul: string; deskripsi: string | null; gambar: string; link: string | null; }
interface Ranking { rank: number; perangkat_daerah: string; kategori: string; total_skor: number; kategori_hasil: string; }
interface Settings { app_name?: string; app_description?: string; logo?: string; footer_text?: string; }

const kategoriColors: Record<string, string> = {
  'Sangat Informatif': 'bg-emerald-100 text-emerald-700',
  'Informatif': 'bg-blue-100 text-blue-700',
  'Cukup Informatif': 'bg-amber-100 text-amber-700',
  'Kurang Informatif': 'bg-orange-100 text-orange-700',
  'Tidak Informatif': 'bg-red-100 text-red-700',
};

const kategoriLabel: Record<string, string> = {
  sekretariat: 'Sekretariat', perangkat_daerah: 'Perangkat Daerah', kecamatan: 'Kecamatan',
  kelurahan: 'Kelurahan', puskesmas: 'Puskesmas', sekolah: 'Sekolah',
};

export default function PublicPage() {
  const [settings, setSettings] = useState<Settings>({});
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [ranking, setRanking] = useState<Ranking[]>([]);
  const [periode, setPeriode] = useState<string>('');
  const [stats, setStats] = useState({ total_pd: 0, total_dinilai: 0, periode: '' });
  const [activeSlide, setActiveSlide] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/public/settings').then(r => setSettings(r.data.data || {})).catch(() => {}),
      api.get('/public/sliders').then(r => setSliders(r.data.data || [])).catch(() => {}),
      api.get('/public/ranking').then(r => { setRanking(r.data.data?.ranking || []); setPeriode(r.data.data?.periode?.nama || ''); }).catch(() => {}),
      api.get('/public/stats').then(r => setStats(r.data.data || {})).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  // Auto-slide
  useEffect(() => {
    if (sliders.length <= 1) return;
    const timer = setInterval(() => setActiveSlide(prev => (prev + 1) % sliders.length), 5000);
    return () => clearInterval(timer);
  }, [sliders.length]);

  const appName = settings.app_name || 'e-Monev KIP Kabupaten Bekasi';
  const appDesc = settings.app_description || 'Sistem Monitoring dan Evaluasi Keterbukaan Informasi Publik Perangkat Daerah Kabupaten Bekasi';
  const footerText = settings.footer_text || '© 2026 PPID Utama Kabupaten Bekasi — Diskominfosantik';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 mx-auto mb-4 flex items-center justify-center shadow-lg">
            <svg className="w-9 h-9 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
          </div>
          <p className="text-gray-600 font-medium">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">
      {/* Navbar */}
      <header className="bg-white/95 backdrop-blur-xl border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              {settings.logo ? (
                <img src={`${API_STORAGE}/${settings.logo}`} alt="Logo" className="w-12 h-12 object-contain" />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
                </div>
              )}
              <div>
                <p className="text-base font-extrabold text-gray-900 leading-tight tracking-tight">{appName.split(' ').slice(0, 3).join(' ')}</p>
                <p className="text-xs text-gray-500 font-medium">Kabupaten Bekasi</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <a href="https://skpd-emonev.dev-app-tes.cloud/login" target="_blank" rel="noopener"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200">
                🔐 Login Peserta
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Slider */}
      {sliders.length > 0 ? (
        <section className="relative h-[400px] sm:h-[500px] overflow-hidden bg-gray-900">
          {sliders.map((slide, i) => (
            <div key={slide.id} className={`absolute inset-0 transition-all duration-700 ${i === activeSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}>
              <img src={`${API_STORAGE}/${slide.gambar}`} alt={slide.judul} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-12 max-w-7xl mx-auto">
                <h2 className="text-2xl sm:text-4xl font-bold text-white mb-2 animate-slide-in">{slide.judul}</h2>
                {slide.deskripsi && <p className="text-white/80 text-sm sm:text-base max-w-xl">{slide.deskripsi}</p>}
                {slide.link && <a href={slide.link} target="_blank" rel="noopener" className="inline-block mt-4 px-5 py-2.5 rounded-lg bg-white text-gray-900 text-sm font-semibold hover:bg-gray-100 transition">Selengkapnya →</a>}
              </div>
            </div>
          ))}
          {/* Dots */}
          {sliders.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {sliders.map((_, i) => (
                <button key={i} onClick={() => setActiveSlide(i)} className={`w-2.5 h-2.5 rounded-full transition-all ${i === activeSlide ? 'bg-white w-8' : 'bg-white/40 hover:bg-white/60'}`} />
              ))}
            </div>
          )}
        </section>
      ) : (
        /* Default hero when no sliders */
        <section className="relative py-20 sm:py-28 bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-800 overflow-hidden">
          <div className="absolute inset-0 opacity-10"><div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white" /><div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-white" /></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center relative z-10">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-4 animate-fade-in">{appName}</h1>
            <p className="text-blue-100 text-lg max-w-2xl mx-auto animate-fade-in">{appDesc}</p>
          </div>
        </section>
      )}

      {/* Stats */}
      <section className="py-16 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8">
            <div className="group relative overflow-hidden text-center p-8 rounded-3xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 animate-count-up">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                </div>
                <p className="text-5xl font-black text-white mb-2">{stats.total_pd}</p>
                <p className="text-sm text-blue-100 font-semibold uppercase tracking-wide">Perangkat Daerah</p>
              </div>
            </div>
            <div className="group relative overflow-hidden text-center p-8 rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 animate-count-up" style={{ animationDelay: '0.1s' }}>
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <p className="text-5xl font-black text-white mb-2">{stats.total_dinilai}</p>
                <p className="text-sm text-emerald-100 font-semibold uppercase tracking-wide">Sudah Dinilai</p>
              </div>
            </div>
            <div className="group relative overflow-hidden text-center p-8 rounded-3xl bg-gradient-to-br from-purple-500 via-purple-600 to-violet-700 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 animate-count-up" style={{ animationDelay: '0.2s' }}>
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <p className="text-5xl font-black text-white mb-2">{periode || '-'}</p>
                <p className="text-sm text-purple-100 font-semibold uppercase tracking-wide">Periode Aktif</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Peta Keterbukaan Kabupaten Bekasi */}
      <PetaKeterbukaan />

      {/* Ranking Table */}
      {ranking.length > 0 && (
        <section className="py-12 bg-gray-50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">🏆 Peringkat KIP</h2>
              <p className="text-gray-500 text-sm mt-1">{periode}</p>
            </div>

            {/* Top 3 podium */}
            {ranking.length >= 3 && (
              <div className="flex items-end justify-center gap-4 mb-8">
                {[ranking[1], ranking[0], ranking[2]].map((r, i) => {
                  const heights = ['h-28', 'h-36', 'h-24'];
                  const medals = ['🥈', '🥇', '🥉'];
                  const bgs = ['from-gray-200 to-gray-300', 'from-yellow-300 to-amber-400', 'from-amber-600 to-amber-700'];
                  return (
                    <div key={r.rank} className="text-center animate-fade-in" style={{ animationDelay: `${i * 0.15}s` }}>
                      <span className="text-3xl">{medals[i]}</span>
                      <p className="text-sm font-bold text-gray-900 mt-1 mb-2 max-w-[140px] truncate">{r.perangkat_daerah}</p>
                      <div className={`${heights[i]} w-24 rounded-t-xl bg-gradient-to-t ${bgs[i]} flex items-center justify-center`}>
                        <span className="text-2xl font-extrabold text-white drop-shadow">{r.total_skor}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Full table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Rank</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Perangkat Daerah</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Kategori</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Skor</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Hasil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {ranking.map(r => (
                      <tr key={r.rank} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-3">
                          <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            r.rank <= 3 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
                          }`}>{r.rank}</span>
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900 text-sm">{r.perangkat_daerah}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{kategoriLabel[r.kategori] || r.kategori}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-lg font-bold text-blue-600">{r.total_skor}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${kategoriColors[r.kategori_hasil] || 'bg-gray-100 text-gray-600'}`}>
                            {r.kategori_hasil}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Info section */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">Tentang e-Monev KIP</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Sistem monitoring dan evaluasi keterbukaan informasi publik yang transparan dan akuntabel</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '📋', title: 'Self Assessment', desc: 'Perangkat Daerah mengisi kuesioner SAQ secara mandiri melalui portal peserta.', color: 'from-blue-500 to-indigo-600' },
              { icon: '🔍', title: 'Verifikasi & Visitasi', desc: 'Tim Penilai memverifikasi dokumen dan melakukan kunjungan lapangan.', color: 'from-emerald-500 to-teal-600' },
              { icon: '🏆', title: 'Hasil Penilaian', desc: 'Hasil evaluasi dipublikasikan dalam bentuk peringkat KIP.', color: 'from-purple-500 to-violet-600' },
            ].map((item, i) => (
              <div key={i} className="group relative animate-fade-in" style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 rounded-3xl transition-opacity duration-300" style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))` }} />
                <div className="relative p-8 rounded-3xl bg-white border-2 border-gray-100 hover:border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} shadow-lg mb-5`}>
                    <span className="text-3xl">{item.icon}</span>
                  </div>
                  <h3 className="font-bold text-xl text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-12 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <div className="flex items-center justify-center gap-4 mb-6">
              {settings.logo ? (
                <img src={`${API_STORAGE}/${settings.logo}`} alt="" className="w-12 h-12 object-contain brightness-0 invert" />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
                </div>
              )}
              <span className="font-extrabold text-xl">{appName}</span>
            </div>
            <div className="h-px w-32 mx-auto bg-gradient-to-r from-transparent via-gray-600 to-transparent mb-6" />
            <p className="text-gray-400 text-sm max-w-2xl mx-auto leading-relaxed">{footerText}</p>
            <div className="mt-8 flex items-center justify-center gap-6 text-xs text-gray-500">
              <a href="#" className="hover:text-white transition">Tentang</a>
              <span>•</span>
              <a href="#" className="hover:text-white transition">Kontak</a>
              <span>•</span>
              <a href="#" className="hover:text-white transition">Bantuan</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
