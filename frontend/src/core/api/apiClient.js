const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export async function apiClient(endpoint, options = {}) {
  const url = endpoint.startsWith('http')
    ? endpoint
    : `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    signal: options.signal ? AbortSignal.any([options.signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
    headers,
    body:
      options.body && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  });

  if (!response.ok) {
    let details;
    let errorMessage = 'No pudimos cargar la información.';
    try {
      const errorData = await response.json();
      details = errorData?.details;
      if (errorData?.message) {
        errorMessage = errorData.message;
      }
    } catch {
      // Ignorar si la respuesta de error no es JSON
    }
    const error = new Error(errorMessage);
    error.status = response.status;
    error.details = details;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
