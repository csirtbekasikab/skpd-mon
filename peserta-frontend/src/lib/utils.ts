import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    draft: 'Draft', submitted: 'Disubmit', verified: 'Terverifikasi',
    revision: 'Revisi', scored: 'Dinilai', belum_mulai: 'Belum Mulai',
    open: 'Menunggu', answered: 'Dijawab', closed: 'Selesai',
  };
  return map[status] || status;
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600', submitted: 'bg-blue-100 text-blue-700',
    verified: 'bg-emerald-100 text-emerald-700', revision: 'bg-amber-100 text-amber-700',
    scored: 'bg-purple-100 text-purple-700', open: 'bg-amber-100 text-amber-700',
    answered: 'bg-blue-100 text-blue-700', closed: 'bg-gray-100 text-gray-500',
  };
  return map[status] || 'bg-gray-100 text-gray-600';
}
