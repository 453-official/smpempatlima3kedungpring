"use client";

/**
 * Mock service layer (Fase 1 - UI First).
 * Menyimpan data di localStorage browser untuk simulasi CRUD.
 * Pada Fase 2, implementasi ini diganti dengan service Supabase
 * tanpa mengubah antarmuka komponen (lihat docs/BACKEND-REQUIREMENTS.md).
 */

const PREFIX = "smp453.mock.";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage penuh / dinonaktifkan — abaikan, tetap in-memory */
  }
}

export interface MockCollection<T extends { id: string }> {
  list: () => T[];
  get: (id: string) => T | undefined;
  add: (item: T) => T;
  update: (id: string, patch: Partial<T>) => T | undefined;
  remove: (id: string) => boolean;
  reset: () => void;
}

export function createMockCollection<T extends { id: string }>(key: string, seed: T[]): MockCollection<T> {
  let memory: T[] | null = null;

  const load = (): T[] => {
    if (memory === null) memory = read<T[]>(key, seed.map((s) => ({ ...s })));
    return memory;
  };

  const persist = (items: T[]) => {
    memory = items;
    write(key, items);
  };

  return {
    list: () => [...load()],
    get: (id) => load().find((i) => i.id === id),
    add: (item) => {
      const items = load();
      const next = [...items, item];
      persist(next);
      return item;
    },
    update: (id, patch) => {
      const items = load();
      let updated: T | undefined;
      const next = items.map((i) => {
        if (i.id === id) {
          updated = { ...i, ...patch };
          return updated;
        }
        return i;
      });
      persist(next);
      return updated;
    },
    remove: (id) => {
      const items = load();
      const next = items.filter((i) => i.id !== id);
      const removed = next.length !== items.length;
      persist(next);
      return removed;
    },
    reset: () => persist(seed.map((s) => ({ ...s }))),
  };
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
