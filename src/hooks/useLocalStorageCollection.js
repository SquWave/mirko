import { useState, useEffect, useCallback } from 'react';

const STORAGE_PREFIX = 'mirko_';

const readCollection = (storageKey, fallback = []) => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (error) {
    console.error(`Error reading ${storageKey} from localStorage:`, error);
    return fallback;
  }
};

const writeCollection = (storageKey, items) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch (error) {
    console.error(`Error writing ${storageKey} to localStorage:`, error);
  }
};

const createId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

/**
 * Hook for persisting a collection of records in browser localStorage.
 * Mirrors the CRUD interface used across Wallet, Dashboard, and Statistics.
 */
export const useLocalStorageCollection = (collectionName, initialItems = []) => {
  const storageKey = `${STORAGE_PREFIX}${collectionName}`;
  const [data, setData] = useState(() => readCollection(storageKey, initialItems));

  useEffect(() => {
    writeCollection(storageKey, data);
  }, [storageKey, data]);

  const add = useCallback(async (item) => {
    const id = item.id ? String(item.id) : createId();
    const record = { ...item, id };

    setData((prev) => {
      if (prev.some((existing) => String(existing.id) === id)) {
        return prev;
      }
      return [...prev, record];
    });

    return record;
  }, []);

  const update = useCallback(async (item) => {
    if (!item || item.id === undefined || item.id === null) return;
    const targetId = String(item.id);

    setData((prev) =>
      prev.map((existing) =>
        String(existing.id) === targetId ? { ...existing, ...item, id: existing.id } : existing
      )
    );
  }, []);

  const remove = useCallback(async (id) => {
    const targetId = String(id);
    setData((prev) => prev.filter((existing) => String(existing.id) !== targetId));
  }, []);

  const replaceAll = useCallback((items = []) => {
    setData(Array.isArray(items) ? items : []);
  }, []);

  return { data, add, update, remove, replaceAll, loading: false };
};
