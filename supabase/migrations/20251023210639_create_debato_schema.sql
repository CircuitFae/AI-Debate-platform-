/*
  # DebatoAI Database Schema

  ## Overview
  Creates the complete database schema for DebatoAI - a smart debate assistant platform.

  ## New Tables

  ### 1. profiles
  Extended user profile information linked to auth.users
  - `id` (uuid, primary key, references auth.users)
  - `username` (text, unique)
  - `full_name` (text)
  - `avatar_url` (text)
  - `debate_style` (text) - Formal, Creative, Technical
  - `ai_difficulty` (text) - Friendly, Balanced, Aggressive
  - `total_debates` (integer)
  - `wins` (integer)
  - `avg_score` (numeric)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. debates
  Core debate sessions
  - `id` (uuid, primary key)
  - `topic` (text)
  - `category` (text) - Social, Tech, Politics, etc.
  - `difficulty` (text) - Beginner, Intermediate, Expert
  - `opponent_type` (text) - AI or Human
  - `creator_id` (uuid, references profiles)
  - `opponent_id` (uuid, nullable, references profiles)
  - `status` (text) - pending, active, completed
  - `duration_minutes` (integer)
  - `winner_id` (uuid, nullable)
  - `started_at` (timestamptz)
  - `completed_at` (timestamptz)
  - `created_at` (timestamptz)

  ### 3. debate_arguments
  Individual arguments within debates
  - `id` (uuid, primary key)
  - `debate_id` (uuid, references debates)
  - `speaker_id` (uuid, references profiles)
  - `speaker_type` (text) - user or ai
  - `content` (text)
  - `stance` (text) - for or against
  - `argument_type` (text) - opening, rebuttal, closing
  - `timestamp` (timestamptz)
  - `ai_generated` (boolean)
  - `created_at` (timestamptz)

  ### 4. debate_analytics
  Performance metrics and AI scoring
  - `id` (uuid, primary key)
  - `debate_id` (uuid, references debates)
  - `user_id` (uuid, references profiles)
  - `logic_score` (numeric) - 0-100
  - `evidence_score` (numeric) - 0-100
  - `emotion_score` (numeric) - 0-100
  - `fluency_score` (numeric) - 0-100
  - `overall_score` (numeric) - 0-100
  - `coherence_percentage` (numeric)
  - `evidence_based_args` (integer)
  - `total_args` (integer)
  - `key_strengths` (jsonb)
  - `improvements` (jsonb)
  - `best_quote` (text)
  - `created_at` (timestamptz)

  ### 5. user_badges
  Gamification badges earned by users
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `badge_name` (text)
  - `badge_type` (text) - achievement, milestone, special
  - `earned_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Policies ensure users can only access their own data or public debate information
  - Authenticated users can create debates and view public debates
  - Users can only update their own profiles and arguments
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  full_name text,
  avatar_url text,
  debate_style text DEFAULT 'Formal',
  ai_difficulty text DEFAULT 'Balanced',
  total_debates integer DEFAULT 0,
  wins integer DEFAULT 0,
  avg_score numeric(5,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Debates table
CREATE TABLE IF NOT EXISTS debates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL,
  category text NOT NULL,
  difficulty text DEFAULT 'Beginner',
  opponent_type text DEFAULT 'AI',
  creator_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  opponent_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  status text DEFAULT 'pending',
  duration_minutes integer DEFAULT 15,
  winner_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE debates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all debates"
  ON debates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create debates"
  ON debates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Users can update own debates"
  ON debates FOR UPDATE
  TO authenticated
  USING (auth.uid() = creator_id OR auth.uid() = opponent_id)
  WITH CHECK (auth.uid() = creator_id OR auth.uid() = opponent_id);

-- Debate arguments table
CREATE TABLE IF NOT EXISTS debate_arguments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  debate_id uuid REFERENCES debates(id) ON DELETE CASCADE NOT NULL,
  speaker_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  speaker_type text DEFAULT 'user',
  content text NOT NULL,
  stance text NOT NULL,
  argument_type text DEFAULT 'opening',
  timestamp timestamptz DEFAULT now(),
  ai_generated boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE debate_arguments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view arguments in their debates"
  ON debate_arguments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM debates
      WHERE debates.id = debate_arguments.debate_id
      AND (debates.creator_id = auth.uid() OR debates.opponent_id = auth.uid())
    )
  );

CREATE POLICY "Users can insert arguments in their debates"
  ON debate_arguments FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = speaker_id AND
    EXISTS (
      SELECT 1 FROM debates
      WHERE debates.id = debate_arguments.debate_id
      AND (debates.creator_id = auth.uid() OR debates.opponent_id = auth.uid())
    )
  );

-- Debate analytics table
CREATE TABLE IF NOT EXISTS debate_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  debate_id uuid REFERENCES debates(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  logic_score numeric(5,2) DEFAULT 0,
  evidence_score numeric(5,2) DEFAULT 0,
  emotion_score numeric(5,2) DEFAULT 0,
  fluency_score numeric(5,2) DEFAULT 0,
  overall_score numeric(5,2) DEFAULT 0,
  coherence_percentage numeric(5,2) DEFAULT 0,
  evidence_based_args integer DEFAULT 0,
  total_args integer DEFAULT 0,
  key_strengths jsonb DEFAULT '[]'::jsonb,
  improvements jsonb DEFAULT '[]'::jsonb,
  best_quote text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE debate_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own analytics"
  ON debate_analytics FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert analytics"
  ON debate_analytics FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- User badges table
CREATE TABLE IF NOT EXISTS user_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  badge_name text NOT NULL,
  badge_type text DEFAULT 'achievement',
  earned_at timestamptz DEFAULT now()
);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own badges"
  ON user_badges FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can award badges"
  ON user_badges FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_debates_creator ON debates(creator_id);
CREATE INDEX IF NOT EXISTS idx_debates_status ON debates(status);
CREATE INDEX IF NOT EXISTS idx_arguments_debate ON debate_arguments(debate_id);
CREATE INDEX IF NOT EXISTS idx_analytics_user ON debate_analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_badges_user ON user_badges(user_id);