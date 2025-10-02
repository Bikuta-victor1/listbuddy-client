/**
 * sync.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * PURPOSE:
 *  When the browser comes back online, iterate through every queued write in
 *  IndexedDB "outbox" and POST/PATCH/DELETE them to the server. If a write
 *  succeeds, remove it from the queue.
 *
 * WHEN CALLED:
 *  - On 'online' event (browser regained network)
 *  - You can also call it on app load if you want
 */
import { readOutbox, clearOutbox } from './idb';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
const token = () =>
  (typeof window === 'undefined' ? '' : localStorage.getItem('token') || '');

export async function replayOutbox() {
  // If still offline, nothing to do.
  if (!navigator.onLine) return;

  // Pull all queued mutations
  const entries = await readOutbox();
  // Keep track of successful ids so we can delete them from the queue
  const okIds: any[] = [];

  for (const e of entries) {
    try {
      if (e.type === 'create') {
        await fetch(`${BASE}/tasks`, {
          method: 'POST',
          headers: { 'Content-Type':'application/json', Authorization: `Bearer ${token()}` },
          body: JSON.stringify({ title: e.payload.title }),
        });
      } else if (e.type === 'toggle') {
        await fetch(`${BASE}/tasks/${e.payload.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type':'application/json', Authorization: `Bearer ${token()}` },
          body: JSON.stringify({ done: e.payload.done }),
        });
      } else if (e.type === 'remove') {
        await fetch(`${BASE}/tasks/${e.payload.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token()}` },
        });
      }
      okIds.push(e.id); // mark as success
    } catch {
      // If a request fails, we leave it in the outbox to try next time.
    }
  }

  // Remove all successfully replayed entries in one go.
  if (okIds.length) await clearOutbox(okIds);
}
