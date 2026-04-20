import { supabase } from './supabase';

// ── Trips ────────────────────────────────────────────────────────────────────

export const tripsService = {
  async getAll(userId) {
    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async create(trip) {
    const { data, error } = await supabase
      .from('trips')
      .insert([trip])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('trips')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id) {
    const { error } = await supabase.from('trips').delete().eq('id', id);
    if (error) throw error;
  },
};

// ── Itinerary Items ──────────────────────────────────────────────────────────

export const itineraryService = {
  async getByTrip(tripId) {
    const { data, error } = await supabase
      .from('itinerary_items')
      .select('*')
      .eq('trip_id', tripId)
      .order('day', { ascending: true })
      .order('time', { ascending: true });
    if (error) throw error;
    return data;
  },

  async create(item) {
    const { data, error } = await supabase
      .from('itinerary_items')
      .insert([item])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('itinerary_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id) {
    const { error } = await supabase.from('itinerary_items').delete().eq('id', id);
    if (error) throw error;
  },
};

// ── Budget Items ─────────────────────────────────────────────────────────────

export const budgetService = {
  async getByTrip(tripId) {
    const { data, error } = await supabase
      .from('budget_items')
      .select('*')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async create(item) {
    const { data, error } = await supabase
      .from('budget_items')
      .insert([item])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('budget_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id) {
    const { error } = await supabase.from('budget_items').delete().eq('id', id);
    if (error) throw error;
  },
};

// ── Documents ────────────────────────────────────────────────────────────────

export const documentsService = {
  async getByTrip(tripId) {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async create(doc) {
    const { data, error } = await supabase
      .from('documents')
      .insert([doc])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id) {
    const { error } = await supabase.from('documents').delete().eq('id', id);
    if (error) throw error;
  },
};
