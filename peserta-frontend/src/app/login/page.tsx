'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user } = res.data.data;

      // Only peserta can access this portal
      if (user.role !== 'peserta') {
        try {
          localStorage.setItem('token', token);
          await api.post('/auth/logout');
        } catch {}
        localStorage.removeItem('token');
        setError('Akses ditolak. Portal ini hanya untuk akun Peserta/PPID Pelaksana.');
        setLoading(false);
        return;
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      router.push('/');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Email atau password salah.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-white to-emerald-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 mx-auto mb-4 flex items-center justify-center shadow-lg">
            <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" /></svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Portal Peserta</h1>
          <p className="text-gray-500 text-sm mt-1">e-Monev KIP Kabupaten Bekasi</p>
        </div>

        <form onSubmit={handleLogin} className="card p-8 space-y-5">
          {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
          <div><label className="form-label">Email</label><input type="email" className="form-input" placeholder="email@instansi.go.id" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div><label className="form-label">Password</label><input type="password" className="form-input" placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          <button type="submit" disabled={loading} className="btn btn-primary w-full py-2.5">
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="text-center mt-4">
          <p className="text-sm text-gray-500">Belum memiliki akun? <Link href="/register" className="text-teal-600 font-medium hover:underline">Daftar Sekarang</Link></p>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">© 2026 PPID Utama Kabupaten Bekasi</p>
      </div>
    </div>
  );
}
