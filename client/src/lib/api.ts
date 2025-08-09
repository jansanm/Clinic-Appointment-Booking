import { apiRequest } from "./queryClient";
import { LoginData, RegisterData } from "@shared/schema";
import { getAuthHeaders } from "./auth";

const API_BASE = "";

export const authApi = {
  async login(data: LoginData) {
    const res = await apiRequest("POST", `${API_BASE}/api/login`, data);
    return await res.json();
  },

  async register(data: RegisterData) {
    const res = await apiRequest("POST", `${API_BASE}/api/register`, data);
    return await res.json();
  },

  async me() {
    const headers = getAuthHeaders();
    const res = await fetch(`${API_BASE}/api/me`, {
      headers: Object.keys(headers).length > 0 ? headers : undefined,
    });
    if (!res.ok) throw new Error('Failed to fetch user info');
    return await res.json();
  },
};

export const slotsApi = {
  async getAvailableSlots(from: string, to: string) {
    const headers = getAuthHeaders();
    const res = await fetch(`${API_BASE}/api/slots?from=${from}&to=${to}`, {
      headers: Object.keys(headers).length > 0 ? headers : undefined,
    });
    if (!res.ok) throw new Error('Failed to fetch slots');
    return await res.json();
  },

  async bookSlot(slotId: string) {
    const authHeaders = getAuthHeaders();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...authHeaders,
    };
    const res = await fetch(`${API_BASE}/api/book`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ slotId }),
    });
    if (!res.ok) {
      const error = await res.json();
      throw error;
    }
    return await res.json();
  },
};

export const bookingsApi = {
  async getMyBookings() {
    const headers = getAuthHeaders();
    const res = await fetch(`${API_BASE}/api/my-bookings`, {
      headers: Object.keys(headers).length > 0 ? headers : undefined,
    });
    if (!res.ok) throw new Error('Failed to fetch bookings');
    return await res.json();
  },

  async getAllBookings() {
    const headers = getAuthHeaders();
    const res = await fetch(`${API_BASE}/api/all-bookings`, {
      headers: Object.keys(headers).length > 0 ? headers : undefined,
    });
    if (!res.ok) throw new Error('Failed to fetch all bookings');
    return await res.json();
  },
};
