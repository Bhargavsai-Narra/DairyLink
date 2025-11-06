import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'cs' | 'bmc' | 'pu';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  location: string;
  phone_number?: string;
  linked_bmc_id?: string;
  linked_pu_id?: string;
  created_at: string;
}

export interface CSEntry {
  id: string;
  cs_id: string;
  linked_bmc_id: string;
  slot: 'Morning' | 'Evening';
  number_of_cans: number;
  net_quantity_litres: number;
  out_time: string;
  vehicle_number: string;
  driver_name: string;
  driver_mobile_number: string;
  driver_experience?: string;
  entry_date: string;
  created_at: string;
}

export interface BMCEntry {
  id: string;
  bmc_id: string;
  cs_entry_id?: string;
  linked_pu_id: string;
  in_time: string;
  out_time?: string;
  density: number;
  vehicle_number: string;
  driver_name: string;
  driver_mobile_number: string;
  driver_experience?: string;
  net_quantity_litres: number;
  number_of_cans: number;
  entry_date: string;
  created_at: string;
}

export interface PUEntry {
  id: string;
  pu_id: string;
  bmc_entry_id?: string;
  in_time: string;
  received_time: string;
  checked_time: string;
  fat_category: 'Low' | 'High' | 'Standard';
  fat_percentage: number;
  snf_percentage: number;
  low_fat_quantity?: number;
  high_fat_quantity?: number;
  standard_quantity?: number;
  remarks?: string;
  entry_date: string;
  created_at: string;
}