import { AnimationManifest } from '../types/salon';

export const API_BASE = '/api/v1';

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Price on Enquiry';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(Number(amount)) ? 0 : 2,
  }).format(Number(amount));
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/\D+/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const clean = path.startsWith('/') ? path.slice(1) : path;
  return `${base}${clean}`;
}

export async function fetchAnimationManifest(): Promise<AnimationManifest> {
  const res = await fetch(withBase('animations/manifest.json'), { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error('Unable to load animation manifest');
  }
  return res.json();
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem('ng_admin_token');
}

export function setAdminToken(token: string | null): void {
  if (token) sessionStorage.setItem('ng_admin_token', token);
  else sessionStorage.removeItem('ng_admin_token');
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` }));
    throw new Error(err.message || `Request failed (${res.status})`);
  }
  return res.json();
}
