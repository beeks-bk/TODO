// Functions that call the backend.
// "/api/tasks" is sent to the backend by Nginx (in Docker) or by Vite (locally).
const API_URL = '/api/tasks';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Cannot reach the server');
  return data;
}

export const getTasks = () => request(API_URL);

export const addTask = (task) =>
  request(API_URL, { method: 'POST', body: JSON.stringify(task) });

export const updateTask = (id, changes) =>
  request(`${API_URL}/${id}`, { method: 'PUT', body: JSON.stringify(changes) });

export const deleteTask = (id) =>
  request(`${API_URL}/${id}`, { method: 'DELETE' });
