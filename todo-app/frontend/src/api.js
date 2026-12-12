const API_URL = '/api';
async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Cannot reach the server');
  return data;
}
const json = (method, body) => ({ method, body: JSON.stringify(body) });
export const login = (body) => request('/auth/login', json('POST', body));
export const register = (body) => request('/auth/register', json('POST', body));
export const me = () => request('/auth/me');
export const getTeams = () => request('/teams');
export const createTeam = (name) => request('/teams', json('POST', { name }));
export const addMember = (teamId, email) => request(`/teams/${teamId}/members`, json('POST', { email }));
export const createProject = (teamId, body) => request(`/teams/${teamId}/projects`, json('POST', body));
export const getProjects = (teamId) => request(`/teams/${teamId}/projects`);
export const getTasks = (projectId) => request(`/projects/${projectId}/tasks`);
export const createTask = (projectId, body) => request(`/projects/${projectId}/tasks`, json('POST', body));
export const updateTask = (taskId, body) => request(`/tasks/${taskId}`, json('PUT', body));
export const deleteTask = (taskId) => request(`/tasks/${taskId}`, { method: 'DELETE' });
export const getComments = (taskId) => request(`/tasks/${taskId}/comments`);
export const addComment = (taskId, text) => request(`/tasks/${taskId}/comments`, json('POST', { text }));
