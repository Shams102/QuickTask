import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

function extractErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the server is running.';
  }
  if (!error.response) {
    return 'Unable to reach the QuickTask server. Make sure the backend is running.';
  }
  return error.message || 'An unexpected error occurred.';
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = new Error(extractErrorMessage(error));
    normalized.status = error.response?.status;
    normalized.fieldErrors = error.response?.data?.errors;
    return Promise.reject(normalized);
  }
);

export async function fetchTasks({ status = 'all', priority = 'all', search = '' } = {}) {
  const params = {};
  if (status && status !== 'all') params.status = status;
  if (priority && priority !== 'all') params.priority = priority;
  if (search && search.trim()) params.search = search.trim();

  const { data } = await apiClient.get('/tasks', { params });
  return data;
}

export async function createTask(payload) {
  const { data } = await apiClient.post('/tasks', payload);
  return data;
}

export async function updateTask(id, payload) {
  const { data } = await apiClient.put(`/tasks/${id}`, payload);
  return data;
}

export async function toggleTaskCompletion(id) {
  const { data } = await apiClient.patch(`/tasks/${id}/toggle`);
  return data;
}

export async function deleteTask(id) {
  const { data } = await apiClient.delete(`/tasks/${id}`);
  return data;
}

