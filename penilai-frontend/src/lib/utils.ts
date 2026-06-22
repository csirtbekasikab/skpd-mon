import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) { return clsx(inputs); }

export function formatDate(d: string | null | undefined): string {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(d: string | null | undefined): string {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function getStatusLabel(s: string): string {
  const m: Record<string, string> = {
    draft: 'Draft', submitted: 'Disubmit', verified: 'Terverifikasi',
    revision: 'Revisi', scored: 'Dinilai', published: 'Dipublikasi',
    scheduled: 'Dijadwalkan', in_progress: 'Berlangsung', completed: 'Selesai',
    selesai: 'Selesai', open: 'Menunggu', answered: 'Dijawab', closed: 'Selesai',
  };
  return m[s] || s;
}

export function getStatusColor(s: string): string {
  const m: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600', submitted: 'bg-blue-100 text-blue-700',
    verified: 'bg-emerald-100 text-emerald-700', revision: 'bg-amber-100 text-amber-700',
    scored: 'bg-purple-100 text-purple-700', published: 'bg-emerald-100 text-emerald-700',
    scheduled: 'bg-sky-100 text-sky-700', in_progress: 'bg-amber-100 text-amber-700',
    completed: 'bg-emerald-100 text-emerald-700', selesai: 'bg-emerald-100 text-emerald-700',
    open: 'bg-amber-100 text-amber-700', answered: 'bg-blue-100 text-blue-700',
  };
  return m[s] || 'bg-gray-100 text-gray-600';
}
