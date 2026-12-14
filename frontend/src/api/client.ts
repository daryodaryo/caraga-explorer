const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('caraga_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchDestinations(params?: {
  search?: string;
  category?: string;
  hiddenGem?: boolean;
}) {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params?.hiddenGem) query.set('hiddenGem', 'true');

  const res = await fetch(`${API_URL}/destinations?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to load destinations');
  const json = await res.json();
  return json.data;
}

export async function fetchDestinationById(id: string) {
  const res = await fetch(`${API_URL}/destinations/${id}`);
  if (!res.ok) throw new Error('Destination not found');
  const json = await res.json();
  return json.data;
}

export async function postReview(
  destinationId: string,
  payload: { rating: number; comment: string },
) {
  const res = await fetch(`${API_URL}/destinations/${destinationId}/reviews`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err: any = new Error('Failed to submit review');
    err.status = res.status;
    throw err;
  }
  const json = await res.json();
  return json.data;
}

export async function loginUser(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error('Invalid email or password');
  const json = await res.json();
  localStorage.setItem('caraga_token', json.data.accessToken);
  return json.data;
}

export async function registerUser(
  fullName: string,
  email: string,
  password: string,
) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName, email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    const message = Array.isArray(err?.message)
      ? err.message.join(', ')
      : err?.message || 'Registration failed';
    throw new Error(message);
  }
  const json = await res.json();
  localStorage.setItem('caraga_token', json.data.accessToken);
  return json.data;
}

export async function fetchCurrentUser() {
  const token = localStorage.getItem('caraga_token');
  if (!token) return null;

  const res = await fetch(`${API_URL}/auth/me`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    localStorage.removeItem('caraga_token');
    return null;
  }
  const json = await res.json();
  return json.data;
}

export function logoutUser() {
  localStorage.removeItem('caraga_token');
}

export async function fetchFavorites() {
  const res = await fetch(`${API_URL}/favorites`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch favorites');
  const json = await res.json();
  return json.data;
}

export async function toggleFavoriteApi(
  destinationId: string,
  isCurrentlySaved: boolean,
) {
  const res = await fetch(`${API_URL}/favorites/${destinationId}`, {
    method: isCurrentlySaved ? 'DELETE' : 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to update favorite');
  const json = await res.json();
  return json.data;
}
