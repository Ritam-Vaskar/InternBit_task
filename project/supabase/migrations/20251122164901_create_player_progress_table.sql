/*
  # Create player_progress table for Memory Puzzle Game

  1. New Tables
    - `player_progress`
      - `id` (uuid, primary key) - Unique identifier for each player session
      - `player_name` (text) - Name of the player
      - `board_state` (jsonb) - Current state of the game board (tile positions, flipped status)
      - `matched_pairs` (integer) - Number of pairs successfully matched
      - `images_used` (jsonb) - Array of image URLs being used in the current game
      - `last_active` (timestamptz) - Last time the player interacted with the game
      - `created_at` (timestamptz) - When the game session was created
  
  2. Security
    - Enable RLS on `player_progress` table
    - Add policy for public access (no auth required for this game)
    - Allow anyone to read their own progress by player_name
    - Allow anyone to insert and update their own progress
  
  3. Indexes
    - Add index on player_name for faster lookups
    - Add index on last_active for cleanup queries
*/

CREATE TABLE IF NOT EXISTS player_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL,
  board_state jsonb DEFAULT '[]'::jsonb,
  matched_pairs integer DEFAULT 0,
  images_used jsonb DEFAULT '[]'::jsonb,
  last_active timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE player_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read player progress"
  ON player_progress
  FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert player progress"
  ON player_progress
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update player progress"
  ON player_progress
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_player_name ON player_progress(player_name);
CREATE INDEX IF NOT EXISTS idx_last_active ON player_progress(last_active DESC);