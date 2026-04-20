import { useState, useEffect, useCallback, useMemo } from 'react';
import { itineraryService, budgetService, documentsService } from '../services/trips';

// ── useItinerary ─────────────────────────────────────────────────────────────
export function useItinerary(tripId) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    if (!tripId) return;
    setLoading(true);
    try {
      const data = await itineraryService.getByTrip(tripId);
      setItems(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => { fetch(); }, [fetch]);

  const addItem = useCallback(async (item) => {
    const newItem = await itineraryService.create({ ...item, trip_id: tripId });
    setItems(prev => [...prev, newItem].sort((a, b) => a.day - b.day || a.time?.localeCompare(b.time)));
    return newItem;
  }, [tripId]);

  const updateItem = useCallback(async (id, updates) => {
    const updated = await itineraryService.update(id, updates);
    setItems(prev => prev.map(i => i.id === id ? updated : i));
    return updated;
  }, []);

  const deleteItem = useCallback(async (id) => {
    await itineraryService.delete(id);
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  // Group by day
  const byDay = useMemo(() => {
    return items.reduce((acc, item) => {
      const day = item.day || 1;
      if (!acc[day]) acc[day] = [];
      acc[day].push(item);
      return acc;
    }, {});
  }, [items]);

  return { items, byDay, loading, error, addItem, updateItem, deleteItem, refetch: fetch };
}

// ── useBudget ────────────────────────────────────────────────────────────────
export function useBudget(tripId) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    if (!tripId) return;
    setLoading(true);
    try {
      const data = await budgetService.getByTrip(tripId);
      setItems(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => { fetch(); }, [fetch]);

  const addItem = useCallback(async (item) => {
    const newItem = await budgetService.create({ ...item, trip_id: tripId });
    setItems(prev => [newItem, ...prev]);
    return newItem;
  }, [tripId]);

  const updateItem = useCallback(async (id, updates) => {
    const updated = await budgetService.update(id, updates);
    setItems(prev => prev.map(i => i.id === id ? updated : i));
    return updated;
  }, []);

  const deleteItem = useCallback(async (id) => {
    await budgetService.delete(id);
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  const stats = useMemo(() => {
    const total = items.reduce((s, i) => s + Number(i.amount), 0);
    const byCategory = items.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + Number(item.amount);
      return acc;
    }, {});
    return { total, byCategory };
  }, [items]);

  return { items, stats, loading, error, addItem, updateItem, deleteItem };
}

// ── useDocuments ─────────────────────────────────────────────────────────────
export function useDocuments(tripId) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    if (!tripId) return;
    setLoading(true);
    try {
      const data = await documentsService.getByTrip(tripId);
      setDocs(data);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => { fetch(); }, [fetch]);

  const addDoc = useCallback(async (doc) => {
    const newDoc = await documentsService.create({ ...doc, trip_id: tripId });
    setDocs(prev => [newDoc, ...prev]);
    return newDoc;
  }, [tripId]);

  const deleteDoc = useCallback(async (id) => {
    await documentsService.delete(id);
    setDocs(prev => prev.filter(d => d.id !== id));
  }, []);

  return { docs, loading, addDoc, deleteDoc };
}

// ── useLocalStorage ──────────────────────────────────────────────────────────
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setItem = useCallback((newValue) => {
    setValue(newValue);
    window.localStorage.setItem(key, JSON.stringify(newValue));
  }, [key]);

  return [value, setItem];
}
