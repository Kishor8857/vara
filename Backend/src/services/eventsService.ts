import { supabaseAdmin } from '../config/supabase';

// ============ Event Interface ============

export interface Event {
  id?: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  location: string;
  registration_link?: string;
  status?: 'draft' | 'published';
  created_at?: string;
  updated_at?: string;
  max_participants?: number;
  category?: string;
  banner_image?: string;
  type?: 'upcoming' | 'past';
  created_by?: string;
}

// ============ Event Operations (Admin Only) ============

// Admin: Create event
export const createEvent = async (event: Event, adminId?: string) => {
  try {
    console.log('Creating event:', { event, adminId });
    const { data, error } = await supabaseAdmin
      .from('events')
      .insert([{
        title: event.title,
        description: event.description || null,
        date: event.date,
        time: event.time,
        location: event.location,
        registration_link: event.registration_link || null,
        status: event.status || 'draft',
        category: event.category || null,
        max_participants: event.max_participants || null,
        banner_image: event.banner_image || null,
        type: event.type || 'upcoming',
        created_by: adminId || null,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating event:', error);
      throw error;
    }
    console.log('Event created successfully:', data);
    return data;
  } catch (err: any) {
    console.error('Exception creating event:', err);
    throw err;
  }
};

// Admin: Update event
export const updateEvent = async (id: string, updates: Partial<Event>) => {
  const { data, error } = await supabaseAdmin
    .from('events')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Admin: Delete event
export const deleteEvent = async (id: string) => {
  const { error } = await supabaseAdmin
    .from('events')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
};

// Admin: Get all events (drafts and published)
export const getEventsByAdmin = async () => {
  const { data, error } = await supabaseAdmin
    .from('events')
    .select('*')
    .order('date', { ascending: true });

  if (error) throw error;
  return data;
};

// ============ Event Operations (Public/User Read-Only) ============

// User: Get published events only
export const getPublishedEvents = async () => {
  try {
    console.log('📍 Fetching published events from database...');
    const { data, error, status } = await supabaseAdmin
      .from('events')
      .select('*')
      .eq('status', 'published')
      .order('date', { ascending: true });

    if (error) {
      console.error('❌ Supabase error fetching events:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });
      throw new Error(`Failed to fetch events: ${error.message}`);
    }

    console.log(`✅ Successfully fetched ${data?.length || 0} published events`);
    return data || [];
  } catch (err: any) {
    console.error('❌ Exception in getPublishedEvents:', err);
    throw err;
  }
};

// User: Get single published event by ID
export const getPublishedEventById = async (id: string) => {
  try {
    console.log(`📍 Fetching published event with ID: ${id}`);
    const { data, error } = await supabaseAdmin
      .from('events')
      .select('*')
      .eq('id', id)
      .eq('status', 'published')
      .single();

    if (error) {
      console.error('❌ Supabase error fetching event:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      throw error;
    }

    console.log(`✅ Successfully fetched event: ${id}`);
    return data;
  } catch (err: any) {
    console.error('❌ Exception in getPublishedEventById:', err);
    throw err;
  }
};
