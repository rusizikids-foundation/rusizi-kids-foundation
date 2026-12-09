import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://uzawsozjkkabdosaytit.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_LnTuVjNzXIzU634n4dklVw_vy9JnAH9';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

export interface PendingRegistrationPayload {
  registration_type: 'Option A' | 'Option B' | 'Option C';
  child_name: string;
  gender: string;
  age: number;
  parent_name: string;
  parent_phone: string;
  address: string;
  school_status: string;
  activities: string[];
  status: 'Pending';
}

export async function insertPendingRegistration(
  payload: PendingRegistrationPayload
): Promise<void> {
  const { error } = await supabase.from('pending_registrations').insert([payload]);

  if (error) {
    throw new Error(error.message || 'Failed to save registration to RKF database.');
  }
}
