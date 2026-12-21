import type {
  AdminBooking,
  AvailabilityResponse,
  BookingOptions,
  BookingRequest,
  BookingResponse,
  BookingStatus,
  BusinessSettings,
  CarService,
  DashboardStats,
  UnavailableDate,
} from '../types';

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const ADMIN_TOKEN_KEY = 'aqs_admin_token';

export function getAdminToken(): string | null {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY);
}

export function clearAdminToken(): void {
  sessionStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function request<T>(path: string, init: RequestInit = {}, admin = false): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined) headers.set('Content-Type', 'application/json');
  if (admin) {
    const token = getAdminToken();
    if (token) headers.set('Authorization', `Basic ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(path, { ...init, headers });
  } catch {
    throw new ApiError(0, 'Network error. Please check your connection and try again.');
  }

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      response.status === 401
        ? 'Your admin session has expired. Please log in again.'
        : data.message || 'Something went wrong. Please try again.';
    throw new ApiError(response.status, message, data.fieldErrors ?? {});
  }
  return data as T;
}

export const api = {
  getServices: () => request<CarService[]>('/api/services'),
  getBookingOptions: () => request<BookingOptions>('/api/booking-options'),
  getAvailability: (date: string, serviceId: number) =>
    request<AvailabilityResponse>(`/api/availability?date=${date}&serviceId=${serviceId}`),
  createBooking: (body: BookingRequest) =>
    request<BookingResponse>('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),

  // Admin endpoints (HTTP Basic credentials from sessionStorage)
  adminLogin: async (username: string, password: string) => {
    const token = btoa(`${username}:${password}`);
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    try {
      return await request<{ username: string }>('/api/admin/me', {}, true);
    } catch (err) {
      clearAdminToken();
      throw err;
    }
  },
  adminDashboard: () => request<DashboardStats>('/api/admin/dashboard', {}, true),
  adminBookings: (params: { status?: string; date?: string; q?: string }) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v) as [string, string][],
    ).toString();
    return request<AdminBooking[]>(`/api/admin/bookings${query ? `?${query}` : ''}`, {}, true);
  },
  updateBookingStatus: (id: number, status: BookingStatus) =>
    request<AdminBooking>(
      `/api/admin/bookings/${id}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      true,
    ),
  adminServices: () => request<CarService[]>('/api/admin/services', {}, true),
  updateService: (id: number, body: Partial<CarService>) =>
    request<CarService>(`/api/admin/services/${id}`, { method: 'PUT', body: JSON.stringify(body) }, true),
  adminSettings: () => request<BusinessSettings>('/api/admin/settings', {}, true),
  updateSettings: (body: BusinessSettings) =>
    request<BusinessSettings>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(body) }, true),
  unavailableDates: () => request<UnavailableDate[]>('/api/admin/unavailable-dates', {}, true),
  addUnavailableDate: (date: string, reason: string) =>
    request<UnavailableDate>(
      '/api/admin/unavailable-dates',
      { method: 'POST', body: JSON.stringify({ date, reason }) },
      true,
    ),
  deleteUnavailableDate: (id: number) =>
    request<void>(`/api/admin/unavailable-dates/${id}`, { method: 'DELETE' }, true),
};
