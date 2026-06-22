'use client';

import { cn } from '@/lib/utils';
import type { PaginationMeta } from '@/lib/api';

interface Props {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export default function Pagination({ meta, onPageChange }: Props) {
  if (meta.last_page <= 1) return null;

  const pages: (number | '...')[] = [];
  const { current_page, last_page } = meta;

  if (last_page <= 7) {
    for (let i = 1; i <= last_page; i++) pages.push(i);
  } else {
    pages.push(1);
    if (current_page > 3) pages.push('...');
    for (let i = Math.max(2, current_page - 1); i <= Math.min(last_page - 1, current_page + 1); i++) {
      pages.push(i);
    }
    if (current_page < last_page - 2) pages.push('...');
    pages.push(last_page);
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-gray-100">
      <p className="text-sm text-gray-500">
        Menampilkan <span className="font-medium text-gray-700">{meta.from ?? 0}</span> - <span className="font-medium text-gray-700">{meta.to ?? 0}</span> dari <span className="font-medium text-gray-700">{meta.total}</span> data
      </p>

      <div className="flex items-center gap-1">
        {/* Prev */}
        <button
          disabled={current_page <= 1}
          onClick={() => onPageChange(current_page - 1)}
          className={cn(
            'px-2.5 py-1.5 rounded-md text-sm transition',
            current_page <= 1
              ? 'text-gray-300 cursor-not-allowed'
              : 'text-gray-600 hover:bg-gray-100'
          )}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>

        {/* Page numbers */}
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="px-2 text-gray-400 text-sm">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={cn(
                'w-8 h-8 rounded-md text-sm font-medium transition',
                p === current_page
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              {p}
            </button>
          )
        )}

        {/* Next */}
        <button
          disabled={current_page >= last_page}
          onClick={() => onPageChange(current_page + 1)}
          className={cn(
            'px-2.5 py-1.5 rounded-md text-sm transition',
            current_page >= last_page
              ? 'text-gray-300 cursor-not-allowed'
              : 'text-gray-600 hover:bg-gray-100'
          )}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
