'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useToast } from '@/components/Toast';
import Modal from '@/components/Modal';

interface Slider { id: string; judul: string; deskripsi: string | null; gambar: string; link: string | null; urutan: number; is_active: boolean; }

const API_STORAGE = 'https://service.dev-app-tes.cloud/storage';

export default function PengaturanPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'umum' | 'slider'>('umum');

  // Settings state
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [appName, setAppName] = useState('');
  const [appDesc, setAppDesc] = useState('');
  const [footerText, setFooterText] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [faviconPreview, setFaviconPreview] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  // Slider state
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [loadingSliders, setLoadingSliders] = useState(true);
  const [showSliderModal, setShowSliderModal] = useState(false);
  const [editSlider, setEditSlider] = useState<Slider | null>(null);
  const [sliderForm, setSliderForm] = useState({ judul: '', deskripsi: '', link: '', urutan: 0 });
  const [sliderFile, setSliderFile] = useState<File | null>(null);
  const [sliderPreview, setSliderPreview] = useState('');
  const [savingSlider, setSavingSlider] = useState(false);

  useEffect(() => { fetchSettings(); fetchSliders(); }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/admin/settings');
      const data = res.data.data || {};
      setSettings(data);
      setAppName(data.app_name || 'e-Monev KIP Kabupaten Bekasi');
      setAppDesc(data.app_description || '');
      setFooterText(data.footer_text || '');
      if (data.logo) setLogoPreview(`${API_STORAGE}/${data.logo}`);
      if (data.favicon) setFaviconPreview(`${API_STORAGE}/${data.favicon}`);
    } catch {}
  };

  const fetchSliders = async () => {
    setLoadingSliders(true);
    try { const res = await api.get('/admin/sliders'); setSliders(res.data.data || []); } catch {} finally { setLoadingSliders(false); }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const fd = new FormData();
      fd.append('app_name', appName);
      fd.append('app_description', appDesc);
      fd.append('footer_text', footerText);
      if (logoFile) fd.append('logo', logoFile);
      if (faviconFile) fd.append('favicon', faviconFile);
      await api.post('/admin/settings', fd);
      toast('Pengaturan berhasil disimpan', 'success');
      await fetchSettings();
      setLogoFile(null); setFaviconFile(null);
    } catch { toast('Gagal menyimpan pengaturan', 'error'); } finally { setSavingSettings(false); }
  };

  const openCreateSlider = () => {
    setEditSlider(null);
    setSliderForm({ judul: '', deskripsi: '', link: '', urutan: sliders.length });
    setSliderFile(null); setSliderPreview('');
    setShowSliderModal(true);
  };

  const openEditSlider = (s: Slider) => {
    setEditSlider(s);
    setSliderForm({ judul: s.judul, deskripsi: s.deskripsi || '', link: s.link || '', urutan: s.urutan });
    setSliderFile(null); setSliderPreview(`${API_STORAGE}/${s.gambar}`);
    setShowSliderModal(true);
  };

  const handleSaveSlider = async () => {
    if (!sliderForm.judul.trim()) { toast('Judul wajib diisi', 'warning'); return; }
    if (!editSlider && !sliderFile) { toast('Gambar wajib diupload', 'warning'); return; }
    setSavingSlider(true);
    try {
      const fd = new FormData();
      fd.append('judul', sliderForm.judul);
      fd.append('deskripsi', sliderForm.deskripsi);
      fd.append('link', sliderForm.link);
      fd.append('urutan', String(sliderForm.urutan));
      if (sliderFile) fd.append('gambar', sliderFile);
      if (editSlider) {
        fd.append('_method', 'PUT');
        await api.post(`/admin/sliders/${editSlider.id}`, fd);
        toast('Slider diperbarui', 'success');
      } else {
        await api.post('/admin/sliders', fd);
        toast('Slider ditambahkan', 'success');
      }
      setShowSliderModal(false); fetchSliders();
    } catch { toast('Gagal menyimpan slider', 'error'); } finally { setSavingSlider(false); }
  };

  const handleDeleteSlider = async (id: string) => {
    if (!confirm('Yakin hapus slider ini?')) return;
    try { await api.delete(`/admin/sliders/${id}`); toast('Slider dihapus', 'success'); fetchSliders(); } catch { toast('Gagal menghapus', 'error'); }
  };

  const handleToggleSlider = async (s: Slider) => {
    try {
      const fd = new FormData();
      fd.append('_method', 'PUT');
      fd.append('is_active', s.is_active ? '0' : '1');
      await api.post(`/admin/sliders/${s.id}`, fd);
      fetchSliders();
    } catch {}
  };

  const handleImagePreview = (file: File, setter: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = (e) => setter(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan Aplikasi</h1>
        <p className="text-gray-500 text-sm mt-0.5">Kelola logo, favicon, nama, dan slider publik</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {(['umum', 'slider'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
              activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {tab === 'umum' ? '⚙️ Pengaturan Umum' : '🖼️ Slider Publik'}
          </button>
        ))}
      </div>

      {/* Tab: Umum */}
      {activeTab === 'umum' && (
        <div className="card p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Logo */}
            <div>
              <label className="form-label">Logo Aplikasi</label>
              <div className="mt-2 flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                  {logoPreview ? <img src={logoPreview} alt="Logo" className="w-full h-full object-contain" /> : <span className="text-gray-300 text-2xl">🖼️</span>}
                </div>
                <div>
                  <label className="btn btn-secondary text-sm cursor-pointer">
                    Upload Logo
                    <input type="file" accept="image/*" className="hidden" onChange={e => {
                      const f = e.target.files?.[0];
                      if (f) { setLogoFile(f); handleImagePreview(f, setLogoPreview); }
                    }} />
                  </label>
                  <p className="text-xs text-gray-400 mt-1">PNG, JPG, SVG. Maks 2MB</p>
                </div>
              </div>
            </div>

            {/* Favicon */}
            <div>
              <label className="form-label">Favicon</label>
              <div className="mt-2 flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                  {faviconPreview ? <img src={faviconPreview} alt="Favicon" className="w-full h-full object-contain" /> : <span className="text-gray-300 text-lg">🔖</span>}
                </div>
                <div>
                  <label className="btn btn-secondary text-sm cursor-pointer">
                    Upload Favicon
                    <input type="file" accept=".ico,.png,.svg,image/png,image/svg+xml" className="hidden" onChange={e => {
                      const f = e.target.files?.[0];
                      if (f) { setFaviconFile(f); handleImagePreview(f, setFaviconPreview); }
                    }} />
                  </label>
                  <p className="text-xs text-gray-400 mt-1">ICO, PNG, SVG. Maks 1MB</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="form-label">Nama Aplikasi</label>
            <input className="form-input" placeholder="e-Monev KIP Kabupaten Bekasi" value={appName} onChange={e => setAppName(e.target.value)} />
          </div>

          <div>
            <label className="form-label">Deskripsi Aplikasi</label>
            <textarea className="form-input" rows={2} placeholder="Sistem Monitoring dan Evaluasi Keterbukaan Informasi Publik" value={appDesc} onChange={e => setAppDesc(e.target.value)} />
          </div>

          <div>
            <label className="form-label">Teks Footer</label>
            <input className="form-input" placeholder="© 2026 PPID Utama Kabupaten Bekasi" value={footerText} onChange={e => setFooterText(e.target.value)} />
          </div>

          <div className="flex justify-end">
            <button onClick={handleSaveSettings} disabled={savingSettings} className="btn btn-primary">{savingSettings ? 'Menyimpan...' : '💾 Simpan Pengaturan'}</button>
          </div>
        </div>
      )}

      {/* Tab: Slider */}
      {activeTab === 'slider' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={openCreateSlider} className="btn btn-primary">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" /></svg>
              Tambah Slider
            </button>
          </div>

          {loadingSliders ? (
            <div className="flex items-center justify-center h-32 text-gray-400">Memuat...</div>
          ) : sliders.length === 0 ? (
            <div className="card p-12 text-center text-gray-400">
              <p className="text-lg mb-2">Belum ada slider</p>
              <button onClick={openCreateSlider} className="text-primary-600 font-medium hover:underline">+ Tambah slider pertama</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sliders.map(s => (
                <div key={s.id} className="card overflow-hidden group">
                  <div className="relative h-40 bg-gray-100 overflow-hidden">
                    <img src={`${API_STORAGE}/${s.gambar}`} alt={s.judul} className="w-full h-full object-cover" />
                    {!s.is_active && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><span className="text-white text-sm font-medium bg-black/50 px-3 py-1 rounded-full">Nonaktif</span></div>}
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                      <button onClick={() => handleToggleSlider(s)} className={`p-1.5 rounded-lg backdrop-blur text-xs font-medium ${s.is_active ? 'bg-white/90 text-amber-600' : 'bg-white/90 text-emerald-600'}`}>{s.is_active ? 'Off' : 'On'}</button>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-gray-900 text-sm truncate">{s.judul}</p>
                    {s.deskripsi && <p className="text-xs text-gray-400 mt-0.5 truncate">{s.deskripsi}</p>}
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-400">Urutan: {s.urutan}</span>
                      <div className="flex gap-2">
                        <button onClick={() => openEditSlider(s)} className="text-xs text-primary-600 hover:underline">Edit</button>
                        <button onClick={() => handleDeleteSlider(s.id)} className="text-xs text-red-500 hover:underline">Hapus</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Slider Modal */}
      <Modal open={showSliderModal} onClose={() => setShowSliderModal(false)} title={editSlider ? 'Edit Slider' : 'Tambah Slider'} size="md"
        footer={<><button onClick={() => setShowSliderModal(false)} className="btn btn-secondary">Batal</button><button onClick={handleSaveSlider} disabled={savingSlider} className="btn btn-primary">{savingSlider ? 'Menyimpan...' : 'Simpan'}</button></>}>
        <div className="space-y-4">
          <div>
            <label className="form-label">Gambar Slider <span className="text-red-500">*</span></label>
            <div className="mt-1">
              {sliderPreview && <img src={sliderPreview} alt="" className="w-full h-40 object-cover rounded-lg mb-2" />}
              <label className="btn btn-secondary text-sm cursor-pointer">
                {editSlider ? 'Ganti Gambar' : 'Upload Gambar'}
                <input type="file" accept="image/*" className="hidden" onChange={e => {
                  const f = e.target.files?.[0];
                  if (f) { setSliderFile(f); handleImagePreview(f, setSliderPreview); }
                }} />
              </label>
            </div>
          </div>
          <div><label className="form-label">Judul <span className="text-red-500">*</span></label><input className="form-input" value={sliderForm.judul} onChange={e => setSliderForm({ ...sliderForm, judul: e.target.value })} /></div>
          <div><label className="form-label">Deskripsi</label><textarea className="form-input" rows={2} value={sliderForm.deskripsi} onChange={e => setSliderForm({ ...sliderForm, deskripsi: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Link (opsional)</label><input className="form-input" placeholder="https://..." value={sliderForm.link} onChange={e => setSliderForm({ ...sliderForm, link: e.target.value })} /></div>
            <div><label className="form-label">Urutan</label><input type="number" className="form-input" min={0} value={sliderForm.urutan} onChange={e => setSliderForm({ ...sliderForm, urutan: Number(e.target.value) })} /></div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
