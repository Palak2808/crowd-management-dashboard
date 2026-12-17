import axios from 'axios';
import type { EntryRecord, PageResult, SeriesPoint, Site } from '../types';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com';
export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kloudspot_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export interface PeriodPayload {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}
export function getTodayRange() {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return { fromUtc: start.getTime(), toUtc: end.getTime() };
}
export async function login(email: string, password: string) {
  const { data } = await api.post('/api/auth/login', { email, password });
  const token =
    data?.token ?? data?.accessToken ?? data?.access_token ?? data?.jwt ?? data?.data?.token;
  if (!token)
    throw new Error(
      'Login succeeded but the response did not contain a recognized JWT token field. Check the Swagger response schema.'
    );
  localStorage.setItem('kloudspot_token', token);
  localStorage.setItem('kloudspot_user', email);
  return data;
}
export async function fetchSites(): Promise<Site[]> {
  const { data } = await api.get('/api/sites');
  return Array.isArray(data) ? data : (data?.sites ?? []);
}
export async function fetchFootfall(payload: PeriodPayload) {
  const { data } = await api.post('/api/analytics/footfall', payload);
  return data;
}
export async function fetchDwell(payload: PeriodPayload) {
  const { data } = await api.post('/api/analytics/dwell', payload);
  return data;
}
export async function fetchOccupancy(payload: PeriodPayload): Promise<SeriesPoint[]> {
  const { data } = await api.post('/api/analytics/occupancy', payload);
  return Array.isArray(data) ? data : (data?.buckets ?? data?.records ?? data?.data ?? []);
}
export async function fetchDemographics(payload: PeriodPayload): Promise<SeriesPoint[]> {
  const { data } = await api.post('/api/analytics/demographics', payload);
  return Array.isArray(data) ? data : (data?.buckets ?? data?.records ?? data?.data ?? []);
}
export async function fetchEntries(
  payload: PeriodPayload & { pageSize: number; pageNumber: number }
): Promise<PageResult> {
  const { data } = await api.post('/api/analytics/entry-exit', payload);
  return data;
}
export async function startSimulation() {
  return (await api.get('/api/sim/start')).data;
}
export async function stopSimulation() {
  return (await api.get('/api/sim/stop')).data;
}
export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error))
    return error.response?.data?.errorMessage || error.response?.data?.message || error.message;
  return error instanceof Error ? error.message : 'Something went wrong';
}
export function normalizeEntry(record: EntryRecord) {
  return { ...record, personName: record.personName || record.personId || 'Unknown visitor' };
}
