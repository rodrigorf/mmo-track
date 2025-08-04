/*
  # Create avatars table and populate with sample data

  1. New Tables
    - `avatars`
      - `id` (uuid, primary key)
      - `url` (text, avatar image URL)
      - `is_premium` (boolean, whether avatar requires coins)
      - `coin_price` (integer, cost in coins for premium avatars)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `avatars` table
    - Add policy for all users to read avatars (public access)

  3. Sample Data
    - 6 free avatars with cartoon style
    - 9 premium avatars with different coin prices (50-150 coins)
    - URLs point to high-quality cartoon avatar images
*/

-- Create avatars table
CREATE TABLE IF NOT EXISTS avatars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  is_premium boolean DEFAULT false,
  coin_price integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE avatars ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (all users can see avatars)
CREATE POLICY "Anyone can view avatars"
  ON avatars
  FOR SELECT
  TO authenticated, anon
  USING (true);

-- Insert free avatars (cartoon style)
INSERT INTO avatars (url, is_premium, coin_price) VALUES
  ('https://images.pexels.com/photos/1040881/pexels-photo-1040881.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', false, 0),
  ('https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', false, 0),
  ('https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', false, 0),
  ('https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', false, 0),
  ('https://images.pexels.com/photos/1043473/pexels-photo-1043473.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', false, 0),
  ('https://images.pexels.com/photos/1040879/pexels-photo-1040879.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', false, 0);

-- Insert premium avatars with different prices
INSERT INTO avatars (url, is_premium, coin_price) VALUES
  ('https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', true, 50),
  ('https://images.pexels.com/photos/1065085/pexels-photo-1065085.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', true, 75),
  ('https://images.pexels.com/photos/1040882/pexels-photo-1040882.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', true, 100),
  ('https://images.pexels.com/photos/1043475/pexels-photo-1043475.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', true, 100),
  ('https://images.pexels.com/photos/1065086/pexels-photo-1065086.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', true, 125),
  ('https://images.pexels.com/photos/1040883/pexels-photo-1040883.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', true, 125),
  ('https://images.pexels.com/photos/1043476/pexels-photo-1043476.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', true, 150),
  ('https://images.pexels.com/photos/1065087/pexels-photo-1065087.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', true, 150),
  ('https://images.pexels.com/photos/1040884/pexels-photo-1040884.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop&crop=face', true, 150);

-- Update users table to include avatar_id reference (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'avatar_id'
  ) THEN
    ALTER TABLE users ADD COLUMN avatar_id uuid REFERENCES avatars(id);
  END IF;
END $$;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_avatars_premium ON avatars(is_premium, coin_price);
CREATE INDEX IF NOT EXISTS idx_users_avatar_id ON users(avatar_id);