const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function getToken() {
  return localStorage.getItem('token');
}

export function setSession(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function getStoredUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

export async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Помилка запиту до сервера.');
  }

  return data;
}

export const labels = {
  statuses: {
    new: 'Нове',
    confirmed: 'Підтверджене',
    in_progress: 'У роботі',
    waiting_payment: 'Очікує оплати',
    completed: 'Виконане',
    cancelled: 'Скасоване'
  },
  payments: {
    unpaid: 'Не оплачено',
    partial: 'Частково',
    paid: 'Оплачено'
  },
  roles: {
    admin: 'Адміністратор',
    manager: 'Менеджер',
    warehouse: 'Склад',
    owner: 'Власник'
  }
};

export function money(value) {
  return new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' }).format(Number(value || 0));
}
