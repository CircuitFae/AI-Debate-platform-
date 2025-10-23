import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  debate_style: string;
  ai_difficulty: string;
  total_debates: number;
  wins: number;
  avg_score: number;
  created_at: string;
  updated_at: string;
};

export type Debate = {
  id: string;
  topic: string;
  category: string;
  difficulty: string;
  opponent_type: string;
  creator_id: string;
  opponent_id: string | null;
  status: string;
  duration_minutes: number;
  winner_id: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
};

export type DebateArgument = {
  id: string;
  debate_id: string;
  speaker_id: string;
  speaker_type: string;
  content: string;
  stance: string;
  argument_type: string;
  timestamp: string;
  ai_generated: boolean;
  created_at: string;
};

export type DebateAnalytics = {
  id: string;
  debate_id: string;
  user_id: string;
  logic_score: number;
  evidence_score: number;
  emotion_score: number;
  fluency_score: number;
  overall_score: number;
  coherence_percentage: number;
  evidence_based_args: number;
  total_args: number;
  key_strengths: string[];
  improvements: string[];
  best_quote: string | null;
  created_at: string;
};

export type UserBadge = {
  id: string;
  user_id: string;
  badge_name: string;
  badge_type: string;
  earned_at: string;
};
