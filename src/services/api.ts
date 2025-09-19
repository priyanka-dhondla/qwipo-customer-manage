import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export interface Customer {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  created_at: string;
  updated_at: string;
  addresses?: Address[];
}

export interface Address {
  id: number;
  customer_id: number;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  pin_code: string;
  country: string;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomerCreateData {
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
}

export interface AddressCreateData {
  customer_id: number;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  pin_code: string;
  country?: string;
  is_primary?: boolean;
}

export interface SearchFilters {
  search?: string;
  city?: string;
  state?: string;
  pin_code?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  order?: 'ASC' | 'DESC';
}

// Customer API functions
export const customersApi = {
  getAll: (filters?: SearchFilters) =>
    api.get('/customers', { params: filters }),

  getById: (id: number) =>
    api.get(`/customers/${id}`),

  create: (data: CustomerCreateData) =>
    api.post('/customers', data),

  update: (id: number, data: CustomerCreateData) =>
    api.put(`/customers/${id}`, data),

  delete: (id: number) =>
    api.delete(`/customers/${id}`),
};

// Address API functions
export const addressesApi = {
  getAll: () =>
    api.get('/addresses'),

  getById: (id: number) =>
    api.get(`/addresses/${id}`),

  getByCustomerId: (customerId: number) =>
    api.get(`/addresses/customer/${customerId}`),

  create: (data: AddressCreateData) =>
    api.post('/addresses', data),

  update: (id: number, data: AddressCreateData) =>
    api.put(`/addresses/${id}`, data),

  delete: (id: number) =>
    api.delete(`/addresses/${id}`),
};

export default api;