import axios from 'axios';

const api = axios.create({
  baseURL: 'https://service.dev-app-tes.cloud/api',
  headers: {
    'Accept': 'application/json',
  },
});

// Interceptor: attach Bearer token from localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Interceptor: redirect to login on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Pagination metadata
export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

// Extract array + pagination from Laravel paginated response
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractPaginated<T>(res: any): { data: T[]; meta: PaginationMeta } {
  const d = res.data?.data;

  // Paginated: { data: { current_page, data: [...], ... } }
  if (d && typeof d === 'object' && !Array.isArray(d) && 'data' in d) {
    return {
      data: Array.isArray(d.data) ? d.data : [],
      meta: {
        current_page: d.current_page ?? 1,
        last_page: d.last_page ?? 1,
        per_page: d.per_page ?? 10,
        total: d.total ?? 0,
        from: d.from ?? null,
        to: d.to ?? null,
      },
    };
  }

  // Direct array: { data: [...] }
  if (Array.isArray(d)) {
    return {
      data: d,
      meta: { current_page: 1, last_page: 1, per_page: d.length, total: d.length, from: 1, to: d.length },
    };
  }

  return { data: [], meta: { current_page: 1, last_page: 1, per_page: 10, total: 0, from: null, to: null } };
}

// Simple extract (no pagination)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractData<T>(res: any): T[] {
  return extractPaginated<T>(res).data;
}
