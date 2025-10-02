/**
 * api.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * PURPOSE:
 *  Browser-side helpers to call the NestJS API.
 *  - Reads JWT from localStorage (simple for now; later use httpOnly cookies)
 *  - On failure or offline, queues writes to IndexedDB "outbox"
 *
 * FUNCTIONS:
 *  signup, login, me, fetchTasks, createTask, toggleTask, removeTask
 */
import { queueMutation } from './idb';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Helper that returns the token string (or empty if none)
const token = () =>
  (typeof window === 'undefined' ? '' : localStorage.getItem('token') || '');

export async function signup(email: string, password: string) {
  const res = await fetch(`${BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Signup failed');
  localStorage.setItem('token', data.access_token);
}

export async function login(email: string, password: string) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Login failed');
  localStorage.setItem('token', data.access_token);
}

export async function me() {
  const res = await fetch(`${BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token()}` },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchTasks() {
  const res = await fetch(`${BASE}/tasks`, {
    headers: { Authorization: `Bearer ${token()}` },
  });
  if (!res.ok) throw new Error('Failed to load tasks');
  return res.json();
}

export async function createTask(title: string) {
  try {
    // Try to POST to the server normally
    const res = await fetch(`${BASE}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type':'application/json',
        Authorization: `Bearer ${token()}`,
      },
      body: JSON.stringify({ title }),
    });
    // If offline or got non-OK, fall through to queueing
    if (!navigator.onLine || !res.ok) throw new Error();
    return res.json();
  } catch {
    // Queue the write to outbox; UI already optimistically updated
    await queueMutation({ type: 'create', payload: { title } });
  }
}

export async function toggleTask(id: number, done: boolean) {
  try {
    const res = await fetch(`${BASE}/tasks/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type':'application/json',
        Authorization: `Bearer ${token()}`,
      },
      body: JSON.stringify({ done }),
    });
    if (!navigator.onLine || !res.ok) throw new Error();
    return res.json();
  } catch {
    await queueMutation({ type: 'toggle', payload: { id, done } });
  }
}

export async function removeTask(id: number) {
  try {
    const res = await fetch(`${BASE}/tasks/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token()}` },
    });
    if (!navigator.onLine || !res.ok) throw new Error();
    return true;
  } catch {
    await queueMutation({ type: 'remove', payload: { id } });
  }
}
