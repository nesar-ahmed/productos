export type UserRole = 'admin' | 'member';
export type ProductStatus = 'draft' | 'active' | 'archived';

export interface CompanySummary {
  id: string;
  name: string;
  slug: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company: CompanySummary;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: UserProfile;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  companyName: string;
  email: string;
  password: string;
}

export interface DashboardStats {
  totalProducts: number;
  totalComponents: number;
  totalSuppliers: number;
  totalMaterials: number;
  productsWithPublishedPassports: number;
}

export interface DashboardProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  status: ProductStatus;
  updatedAt: string;
}

export interface DashboardActivity {
  id: string;
  eventType: string;
  entityType: string;
  entityId: string;
  description: string;
  occurredAt: string;
}

export interface DashboardResponse {
  company: CompanySummary;
  stats: DashboardStats;
  recentlyUpdatedProducts: DashboardProduct[];
  recentLifecycleActivity: DashboardActivity[];
  generatedAt: string;
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api').replace(
  /\/$/,
  '',
);
const TOKEN_STORAGE_KEY = 'productos.access-token';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function readErrorMessage(payload: unknown): string {
  if (typeof payload === 'object' && payload !== null) {
    const message = (payload as { message?: unknown }).message;

    if (Array.isArray(message)) {
      return message.map(String).join(' ');
    }

    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return 'Something went wrong. Please try again.';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the ProductOS API. Check that the backend is running and try again.',
      0,
    );
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(readErrorMessage(payload), response.status);
  }

  return payload as T;
}

function authorizedRequest<T>(path: string): Promise<T> {
  const accessToken = getAccessToken();

  if (!accessToken) {
    return Promise.reject(new ApiError('You need to sign in to continue.', 401));
  }

  return request<T>(path, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAccessToken(token: string): void {
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearAccessToken(): void {
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function getProfile(): Promise<UserProfile> {
  return authorizedRequest<UserProfile>('/auth/profile');
}

export async function getDashboard(): Promise<DashboardResponse> {
  return authorizedRequest<DashboardResponse>('/dashboard');
}
