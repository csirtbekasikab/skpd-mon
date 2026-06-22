'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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

      // Only penilai can access this portal
      if (user.role !== 'penilai') {
        try {
          localStorage.setItem('token', token);
          await api.post('/auth/logout');
        } catch {}
        localStorage.removeItem('token');
        setError('Akses ditolak. Portal ini hanya untuk akun Tim Penilai.');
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-violet-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-violet-700 mx-auto mb-4 flex items-center justify-center shadow-lg">
            <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Portal Tim Penilai</h1>
          <p className="text-gray-500 text-sm mt-1">e-Monev KIP Kabupaten Bekasi</p>
        </div>

        <form onSubmit={handleLogin} className="card p-8 space-y-5">
          {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
          <div><label className="form-label">Email</label><input type="email" className="form-input" placeholder="penilai@emonev.bekasikab.go.id" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div><label className="form-label">Password</label><input type="password" className="form-input" placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          <button type="submit" disabled={loading} className="btn btn-primary w-full py-2.5">{loading ? 'Memproses...' : 'Masuk'}</button>
        </form>
        <p className="text-center text-xs text-gray-400 mt-6">© 2026 PPID Utama Kabupaten Bekasi</p>
      </div>
    </div>
  );
}
