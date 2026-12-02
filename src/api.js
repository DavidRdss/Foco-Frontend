// A URL pode ser alterada pelo arquivo .env (EXPO_PUBLIC_API_URL).
// Android Emulator: http://10.0.2.2:3333/api
// iOS Simulator:    http://localhost:3333/api
// Celular físico:   http://IP_DO_COMPUTADOR:3333/api
const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3333/api').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch (error) {
    throw new Error(
      'Não foi possível conectar à API. Confere se o backend está ligado e se a URL em .env está correta.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Ocorreu um erro ao comunicar com o servidor.');
  }

  return data;
}

export const tasksApi = {
  list: () => request('/tasks'),
  create: (task) => request('/tasks', { method: 'POST', body: JSON.stringify(task) }),
  update: (id, task) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(task) }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};
