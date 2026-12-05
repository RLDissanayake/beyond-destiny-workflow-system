const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const response = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || `Request failed (${response.status}).`);
  return data;
}
export function paginate(rows, {search = '',page = 1,limit = 10} = {}, key, fields) {
  const q = search.trim().toLowerCase();
  const filtered = rows.filter(row => fields.some(field => String(row[field] ?? '').toLowerCase().includes(q)));
  return { [key]: filtered.slice((page-1)*limit,page*limit), total: filtered.length };
}
export const dateOnly = value => value ? String(value).slice(0,10) : '';
export function price(value) {
  if (value === '' || value == null || !Number.isFinite(Number(value)) || Number(value) < 0) throw new Error('Enter a valid price.');
  return Number(value);
}
