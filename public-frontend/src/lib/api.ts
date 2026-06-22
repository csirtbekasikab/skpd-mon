import axios from 'axios';

const api = axios.create({
  baseURL: 'https://service.dev-app-tes.cloud/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

export default api;
