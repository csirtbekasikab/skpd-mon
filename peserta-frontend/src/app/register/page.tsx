'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';

interface Entity { id: string; nama: string; kategori: string; }

const kategoriList = [
  { key: 'sekretariat', label: 'Sekretariat', icon: '🏛️' },
  { key: 'perangkat_daerah', label: 'Perangkat Daerah', icon: '🏢' },
  { key: 'kecamatan', label: 'Kecamatan', icon: '🏘️' },
  { key: 'kelurahan', label: 'Kelurahan', icon: '🏡' },
  { key: 'puskesmas', label: 'Puskesmas', icon: '🏥' },
  { key: 'sekolah', label: 'Sekolah', icon: '🎓' },
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    kategori: '', perangkat_daerah_id: '', name: '', email: '',
    password: '', password_confirmation: '', nip: '', jabatan: '', phone: '',
  });
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingEntities, setLoadingEntities] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Fetch entities when kategori changes
  useEffect(() => {
    if (!form.kategori) { setEntities([]); return; }
    setLoadingEntities(true);
    setForm(prev => ({ ...prev, perangkat_daerah_id: '' }));
    api.get(`/registration/entities?kategori=${form.kategori}`)
      .then(r => setEntities(r.data.data || []))
      .catch(() => setEntities([]))
      .finally(() => setLoadingEntities(false));
  }, [form.kategori]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await api.post('/registration/register', form);
      setSuccess(true);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } };
      const errors = error.response?.data?.errors;
      if (errors) {
        setError(Object.values(errors).flat().join(', '));
      } else {
        setError(error.response?.data?.message || 'Registrasi gagal.');
      }
    } finally { setLoading(false); }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-white to-emerald-50 p-4">
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-100 mx-auto mb-6 flex items-center justify-center">
            <svg className="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Registrasi Berhasil!</h2>
          <p className="text-gray-500 mb-6">Akun Anda sedang menunggu verifikasi oleh Admin PPID Utama. Anda akan mendapat notifikasi setelah akun diaktifkan.</p>
          <Link href="/login" className="btn btn-primary">← Kembali ke Halaman Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-white to-emerald-50 p-4">
      <div className="w-full max-w-xl">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 mx-auto mb-3 flex items-center justify-center shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" /></svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Registrasi Peserta</h1>
          <p className="text-gray-500 text-sm mt-1">e-Monev KIP Kabupaten Bekasi</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

          {/* Step 1: Pilih Kategori */}
          <div>
            <label className="form-label">Kategori Instansi <span className="text-red-500">*</span></label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {kategoriList.map(k => (
                <button type="button" key={k.key}
                  onClick={() => setForm({ ...form, kategori: k.key })}
                  className={`p-3 rounded-lg border-2 text-left transition-all text-sm ${
                    form.kategori === k.key
                      ? 'border-teal-500 bg-teal-50 text-teal-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }`}>
                  <span className="text-lg">{k.icon}</span>
                  <p className="font-medium mt-1">{k.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Pilih Instansi (filtered by kategori) */}
          {form.kategori && (
            <div className="animate-fade-in">
              <label className="form-label">
                Pilih {kategoriList.find(k => k.key === form.kategori)?.label} <span className="text-red-500">*</span>
              </label>
              {loadingEntities ? (
                <p className="text-sm text-gray-400">Memuat daftar instansi...</p>
              ) : entities.length > 0 ? (
                <select className="form-input" value={form.perangkat_daerah_id}
                  onChange={e => setForm({ ...form, perangkat_daerah_id: e.target.value })} required>
                  <option value="">— Pilih Instansi —</option>
                  {entities.map(ent => <option key={ent.id} value={ent.id}>{ent.nama}</option>)}
                </select>
              ) : (
                <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">Belum ada data {kategoriList.find(k => k.key === form.kategori)?.label} yang terdaftar.</p>
              )}
            </div>
          )}

          {/* Step 3: Data diri */}
          {form.perangkat_daerah_id && (
            <div className="space-y-4 animate-fade-in border-t border-gray-100 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">Nama Lengkap <span className="text-red-500">*</span></label><input className="form-input" placeholder="Nama lengkap" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div><label className="form-label">Jabatan <span className="text-red-500">*</span></label><input className="form-input" placeholder="PPID Pelaksana" value={form.jabatan} onChange={e => setForm({ ...form, jabatan: e.target.value })} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">NIP</label><input className="form-input" placeholder="NIP (opsional)" value={form.nip} onChange={e => setForm({ ...form, nip: e.target.value })} /></div>
                <div><label className="form-label">No. HP</label><input className="form-input" placeholder="08xxx" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div><label className="form-label">Email <span className="text-red-500">*</span></label><input type="email" className="form-input" placeholder="email@instansi.go.id" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">Password <span className="text-red-500">*</span></label><input type="password" className="form-input" placeholder="Min. 8 karakter" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={8} /></div>
                <div><label className="form-label">Konfirmasi Password <span className="text-red-500">*</span></label><input type="password" className="form-input" placeholder="Ulangi password" value={form.password_confirmation} onChange={e => setForm({ ...form, password_confirmation: e.target.value })} required /></div>
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary w-full py-2.5">{loading ? 'Mendaftar...' : '🚀 Daftar Sekarang'}</button>
            </div>
          )}

          <div className="text-center">
            <p className="text-sm text-gray-500">Sudah punya akun? <Link href="/login" className="text-teal-600 font-medium hover:underline">Masuk</Link></p>
          </div>
        </form>

        <p className="text-center text-xs text-gray-400 mt-4">© 2026 PPID Utama Kabupaten Bekasi</p>
      </div>
    </div>
  );
}
