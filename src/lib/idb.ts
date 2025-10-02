/**
 * idb.ts (IndexedDB helpers)
 * ─────────────────────────────────────────────────────────────────────────────
 * WHY:
 *  - Provide instant offline reads (show cached tasks immediately)
 *  - Queue writes while offline (outbox) and replay them when back online
 *
 * STORES:
 *  - "tasks": a single key "list" that holds the last known list of tasks
 *  - "outbox": append-only queue of write actions to replay later
 *
 * Each outbox entry has shape:
 *   { type: 'create' | 'toggle' | 'remove', payload: {...} }
 */
import { openDB } from 'idb';

// Open (or create) a database named "listbuddy" with version 1.
export const db = openDB('listbuddy', 1, {
  upgrade(db) {
    // Create object stores if they don't exist yet.
    if (!db.objectStoreNames.contains('tasks')) {
      // Keyed store; we'll store under key "list".
      db.createObjectStore('tasks');
    }
    if (!db.objectStoreNames.contains('outbox')) {
      // autoIncrement gives each queued entry a numeric key
      db.createObjectStore('outbox', { autoIncrement: true });
    }
  },
});

// Cache the full task list for instant offline reads
export async function cacheTasks(tasks: any[]) {
  const d = await db;
  await d.put('tasks', tasks, 'list'); // key "list" holds the array
}

// Read the cached list (or [] if nothing cached yet)
export async function readCachedTasks() {
  const d = await db;
  return (await d.get('tasks', 'list')) || [];
}

// Add a pending write to the outbox (e.g., {type:'create', payload:{title}})
export async function queueMutation(entry: any) {
  const d = await db;
  await d.add('outbox', entry);
}

// Enumerate all outbox entries, returning [{id, ...entry}, ...]
export async function readOutbox() {
  const d = await db;
  const tx = (await d).transaction('outbox', 'readonly');
  const store = tx.objectStore('outbox');
  const items: any[] = [];
  let cursor = await store.openCursor();
  while (cursor) {
    items.push({ id: cursor.key, ...cursor.value });
    cursor = await cursor.continue();
  }
  return items;
}

// Remove a set of outbox entries by id after successful replay
export async function clearOutbox(ids: IDBValidKey[]) {
  const d = await db;
  const tx = (await d).transaction('outbox', 'readwrite');
  const store = tx.objectStore('outbox');
  for (const id of ids) await store.delete(id);
  await tx.done;
}
