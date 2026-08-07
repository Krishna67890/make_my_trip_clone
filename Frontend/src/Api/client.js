const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

const toQuery = (params = {}) => {
  const entries = Object.entries(params).filter(([, value]) => value !== '' && value != null);
  return entries.length ? `?${new URLSearchParams(entries)}` : '';
};

const request = async (path, { method = 'GET', body } = {}) => {
  const isFormData = body instanceof FormData;

  const response = await fetch(BASE_URL + path, {
    method,
    credentials: 'include',
    headers: isFormData || !body ? undefined : { 'Content-Type': 'application/json' },
    body: isFormData ? body : body && JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed with ${response.status}`);
  return data;
};

export const get = (path, params) => request(path + toQuery(params));
export const post = (path, body) => request(path, { method: 'POST', body });
export const patch = (path, body) => request(path, { method: 'PATCH', body });
