import { createClient } from '@supabase/supabase-js'

// Supabase 환경변수
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL!
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY!

// Supabase 클라이언트 생성
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 타입 정의
export interface User {
  id: string;
  email?: string;
  phone?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  name: string;
  gender?: 'male' | 'female' | 'other';
  location?: string;
  bio?: string;
  profile_image_url?: string;
  favorite_artist?: string;
  favorite_movie?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface LifeDirection {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
  created_at?: string;
}

export interface UserLifeDirection {
  id: string;
  user_id: string;
  life_direction_id: number;
  selected_at?: string;
}

export interface Room {
  id: string;
  title: string;
  description: string;
  location: string;
  max_members: number;
  current_members: number;
  meeting_date: string;
  created_by: string;
  host_favorite_artist?: string;
  host_favorite_movie?: string;
  host_name?: string;
  user_profiles?: {
    favorite_artist?: string;
    favorite_movie?: string;
    name?: string;
  };
  status: 'active' | 'full' | 'closed';
  created_at?: string;
  updated_at?: string;
}

export interface RoomParticipant {
  id: string;
  room_id: string;
  user_id: string;
  joined_at?: string;
}

// 통계 관련 타입 정의
export interface ArtistStats {
  id: number;
  artist_name: string;
  user_count: number;
  percentage: number;
  last_updated?: string;
}

export interface MovieStats {
  id: number;
  movie_name: string;
  user_count: number;
  percentage: number;
  last_updated?: string;
}

export interface LifeDirectionStats {
  id: number;
  life_direction_id: number;
  user_count: number;
  percentage: number;
  life_direction?: LifeDirection;
  last_updated?: string;
}

export interface UserStatsCache {
  id: number;
  total_users: number;
  active_users: number;
  last_updated?: string;
}

export interface UserPreferenceStats {
  user_preferences: {
    artist?: string;
    movie?: string;
    life_directions: number[];
  };
  statistics: {
    artist?: ArtistStats;
    movie?: MovieStats;
    life_directions: LifeDirectionStats[];
  };
  total_users: number;
  similarity_data?: {
    similar_users: number;
    similarity_score: number;
  };
} 