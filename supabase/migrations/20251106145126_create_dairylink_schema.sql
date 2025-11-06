/*
  # DairyLink Database Schema

  ## Overview
  This migration creates the complete database structure for the DairyLink milk supply chain management system.

  ## New Tables
  
  ### 1. `users`
  Stores user authentication and profile information
  - `id` (uuid, primary key) - User ID from auth.users
  - `email` (text) - User email
  - `role` (text) - User role: 'cs', 'bmc', or 'pu'
  - `name` (text) - User/Organization name
  - `location` (text) - Physical location
  - `phone_number` (text) - Contact number
  - `linked_bmc_id` (uuid) - For CS users, links to BMC
  - `linked_pu_id` (uuid) - For BMC users, links to PU
  - `created_at` (timestamptz) - Account creation timestamp

  ### 2. `cs_entries`
  Cooperative Society milk collection entries
  - `id` (uuid, primary key)
  - `cs_id` (uuid) - Reference to users table
  - `linked_bmc_id` (uuid) - Reference to linked BMC
  - `slot` (text) - 'Morning' or 'Evening'
  - `number_of_cans` (integer)
  - `net_quantity_litres` (numeric)
  - `out_time` (timestamptz)
  - `vehicle_number` (text)
  - `driver_name` (text)
  - `driver_mobile_number` (text)
  - `driver_experience` (text)
  - `entry_date` (date)
  - `created_at` (timestamptz)

  ### 3. `bmc_entries`
  Bulk Milk Cooler processing entries
  - `id` (uuid, primary key)
  - `bmc_id` (uuid) - Reference to users table
  - `cs_entry_id` (uuid) - Reference to cs_entries
  - `linked_pu_id` (uuid) - Reference to linked PU
  - `in_time` (timestamptz)
  - `out_time` (timestamptz)
  - `density` (numeric)
  - `vehicle_number` (text)
  - `driver_name` (text)
  - `driver_mobile_number` (text)
  - `driver_experience` (text)
  - `net_quantity_litres` (numeric)
  - `number_of_cans` (integer)
  - `entry_date` (date)
  - `created_at` (timestamptz)

  ### 4. `pu_entries`
  Processing Unit quality analysis entries
  - `id` (uuid, primary key)
  - `pu_id` (uuid) - Reference to users table
  - `bmc_entry_id` (uuid) - Reference to bmc_entries
  - `in_time` (timestamptz)
  - `received_time` (timestamptz)
  - `checked_time` (timestamptz)
  - `fat_category` (text) - 'Low', 'High', or 'Standard'
  - `fat_percentage` (numeric)
  - `snf_percentage` (numeric)
  - `low_fat_quantity` (numeric)
  - `high_fat_quantity` (numeric)
  - `standard_quantity` (numeric)
  - `remarks` (text)
  - `entry_date` (date)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - CS users can only view/edit their own data
  - BMC users can view linked CS data and edit their own BMC entries
  - PU users can view all linked BMC and CS data, edit only PU entries
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('cs', 'bmc', 'pu')),
  name text NOT NULL,
  location text NOT NULL,
  phone_number text,
  linked_bmc_id uuid REFERENCES users(id),
  linked_pu_id uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now()
);

-- Create cs_entries table
CREATE TABLE IF NOT EXISTS cs_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cs_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  linked_bmc_id uuid NOT NULL REFERENCES users(id),
  slot text NOT NULL CHECK (slot IN ('Morning', 'Evening')),
  number_of_cans integer NOT NULL DEFAULT 0,
  net_quantity_litres numeric NOT NULL DEFAULT 0,
  out_time timestamptz NOT NULL,
  vehicle_number text NOT NULL,
  driver_name text NOT NULL,
  driver_mobile_number text NOT NULL,
  driver_experience text,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Create bmc_entries table
CREATE TABLE IF NOT EXISTS bmc_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bmc_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cs_entry_id uuid REFERENCES cs_entries(id),
  linked_pu_id uuid NOT NULL REFERENCES users(id),
  in_time timestamptz NOT NULL,
  out_time timestamptz,
  density numeric NOT NULL DEFAULT 0,
  vehicle_number text NOT NULL,
  driver_name text NOT NULL,
  driver_mobile_number text NOT NULL,
  driver_experience text,
  net_quantity_litres numeric NOT NULL DEFAULT 0,
  number_of_cans integer NOT NULL DEFAULT 0,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Create pu_entries table
CREATE TABLE IF NOT EXISTS pu_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pu_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bmc_entry_id uuid REFERENCES bmc_entries(id),
  in_time timestamptz NOT NULL,
  received_time timestamptz NOT NULL,
  checked_time timestamptz NOT NULL,
  fat_category text NOT NULL CHECK (fat_category IN ('Low', 'High', 'Standard')),
  fat_percentage numeric NOT NULL DEFAULT 0,
  snf_percentage numeric NOT NULL DEFAULT 0,
  low_fat_quantity numeric DEFAULT 0,
  high_fat_quantity numeric DEFAULT 0,
  standard_quantity numeric DEFAULT 0,
  remarks text,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_cs_entries_cs_id ON cs_entries(cs_id);
CREATE INDEX IF NOT EXISTS idx_cs_entries_date ON cs_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_cs_entries_slot ON cs_entries(slot);
CREATE INDEX IF NOT EXISTS idx_bmc_entries_bmc_id ON bmc_entries(bmc_id);
CREATE INDEX IF NOT EXISTS idx_bmc_entries_date ON bmc_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_pu_entries_pu_id ON pu_entries(pu_id);
CREATE INDEX IF NOT EXISTS idx_pu_entries_date ON pu_entries(entry_date);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE cs_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE bmc_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE pu_entries ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- CS entries policies
CREATE POLICY "CS users can view own entries"
  ON cs_entries FOR SELECT
  TO authenticated
  USING (
    cs_id = auth.uid() OR
    linked_bmc_id IN (SELECT id FROM users WHERE id = auth.uid() AND role = 'bmc') OR
    linked_bmc_id IN (SELECT id FROM users WHERE linked_pu_id = auth.uid() AND role = 'bmc')
  );

CREATE POLICY "CS users can insert own entries"
  ON cs_entries FOR INSERT
  TO authenticated
  WITH CHECK (cs_id = auth.uid());

CREATE POLICY "CS users can update own entries"
  ON cs_entries FOR UPDATE
  TO authenticated
  USING (cs_id = auth.uid())
  WITH CHECK (cs_id = auth.uid());

CREATE POLICY "CS users can delete own entries"
  ON cs_entries FOR DELETE
  TO authenticated
  USING (cs_id = auth.uid());

-- BMC entries policies
CREATE POLICY "BMC users can view own and linked entries"
  ON bmc_entries FOR SELECT
  TO authenticated
  USING (
    bmc_id = auth.uid() OR
    linked_pu_id = auth.uid()
  );

CREATE POLICY "BMC users can insert own entries"
  ON bmc_entries FOR INSERT
  TO authenticated
  WITH CHECK (bmc_id = auth.uid());

CREATE POLICY "BMC users can update own entries"
  ON bmc_entries FOR UPDATE
  TO authenticated
  USING (bmc_id = auth.uid())
  WITH CHECK (bmc_id = auth.uid());

CREATE POLICY "BMC users can delete own entries"
  ON bmc_entries FOR DELETE
  TO authenticated
  USING (bmc_id = auth.uid());

-- PU entries policies
CREATE POLICY "PU users can view own entries"
  ON pu_entries FOR SELECT
  TO authenticated
  USING (pu_id = auth.uid());

CREATE POLICY "PU users can insert own entries"
  ON pu_entries FOR INSERT
  TO authenticated
  WITH CHECK (pu_id = auth.uid());

CREATE POLICY "PU users can update own entries"
  ON pu_entries FOR UPDATE
  TO authenticated
  USING (pu_id = auth.uid())
  WITH CHECK (pu_id = auth.uid());

CREATE POLICY "PU users can delete own entries"
  ON pu_entries FOR DELETE
  TO authenticated
  USING (pu_id = auth.uid());