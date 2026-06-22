export function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(dateStr: string) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getKategoriColor(kategori: string) {
  const map: Record<string, string> = {
    'Sangat Informatif': 'bg-emerald-100 text-emerald-700',
    'Informatif': 'bg-blue-100 text-blue-700',
    'Cukup Informatif': 'bg-amber-100 text-amber-700',
    'Kurang Informatif': 'bg-orange-100 text-orange-700',
    'Tidak Informatif': 'bg-red-100 text-red-700',
  };
  return map[kategori] || 'bg-gray-100 text-gray-700';
}

export function getStatusColor(status: string) {
  const map: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600',
    submitted: 'bg-blue-100 text-blue-700',
    revision: 'bg-amber-100 text-amber-700',
    verified: 'bg-emerald-100 text-emerald-700',
    scored: 'bg-purple-100 text-purple-700',
    aktif: 'bg-emerald-100 text-emerald-700',
    selesai: 'bg-gray-100 text-gray-600',
    arsip: 'bg-gray-100 text-gray-500',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
}

export function getKategoriLabel(kat: string) {
  const map: Record<string, string> = {
    sekretariat: 'Bagian Sekretariat Daerah',
    perangkat_daerah: 'Perangkat Daerah',
    kecamatan: 'Kecamatan',
    kelurahan: 'Kelurahan',
    puskesmas: 'BLUD Puskesmas',
    sekolah: 'Sekolah',
  };
  return map[kat] || kat;
}
