import { supabase } from './supabase';
import type { 
  ArtistStats, 
  MovieStats, 
  LifeDirectionStats, 
  UserPreferenceStats,
  UserStatsCache 
} from './supabase';

/**
 * 통계 관리 서비스
 * - 사용자 취향 통계 조회
 * - 실시간 통계 업데이트
 * - 신규 아티스트/영화 자동 등록
 */
export class StatsService {
  
  /**
   * 현재 사용자의 취향에 대한 전체 통계 조회
   */
  static async getUserPreferenceStats(userId: string): Promise<UserPreferenceStats | null> {
    try {
      // 1. 사용자 프로필 및 선택한 가치관 조회
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('favorite_artist, favorite_movie')
        .eq('user_id', userId)
        .single();

      const { data: userLifeDirections } = await supabase
        .from('user_life_directions')
        .select('life_direction_id')
        .eq('user_id', userId);

      if (!profile) return null;

      // 2. 전체 사용자 수 조회
      const { data: userStats } = await supabase
        .from('user_stats_cache')
        .select('active_users')
        .order('last_updated', { ascending: false })
        .limit(1)
        .single();

      const totalUsers = userStats?.active_users || 0;

      // 3. 아티스트 통계 조회
      let artistStats = null;
      if (profile.favorite_artist) {
        const { data } = await supabase
          .from('artist_stats')
          .select('*')
          .eq('artist_name', profile.favorite_artist)
          .single();
        artistStats = data;
      }

      // 4. 영화 통계 조회
      let movieStats = null;
      if (profile.favorite_movie) {
        const { data } = await supabase
          .from('movie_stats')
          .select('*')
          .eq('movie_name', profile.favorite_movie)
          .single();
        movieStats = data;
      }

      // 5. 가치관 통계 조회
      const lifeDirectionIds = userLifeDirections?.map(uld => uld.life_direction_id) || [];
      let lifeDirectionStats: LifeDirectionStats[] = [];
      
      if (lifeDirectionIds.length > 0) {
        const { data } = await supabase
          .from('life_direction_stats')
          .select(`
            *,
            life_direction:life_directions(*)
          `)
          .in('life_direction_id', lifeDirectionIds);
        
        lifeDirectionStats = data || [];
      }

      // 6. 유사한 취향 사용자 수 계산
      const similarityData = await this.calculateSimilarUsers(userId, profile, lifeDirectionIds);

      return {
        user_preferences: {
          artist: profile.favorite_artist,
          movie: profile.favorite_movie,
          life_directions: lifeDirectionIds
        },
        statistics: {
          artist: artistStats,
          movie: movieStats,
          life_directions: lifeDirectionStats
        },
        total_users: totalUsers,
        similarity_data: similarityData
      };

    } catch (error) {
      console.error('사용자 취향 통계 조회 실패:', error);
      return null;
    }
  }

  /**
   * 인기 상위 취향 통계 조회
   */
  static async getTopPreferences(type: 'artist' | 'movie' | 'life_direction', limit = 10) {
    try {
      let tableName = '';
      let nameField = '';
      
      switch (type) {
        case 'artist':
          tableName = 'artist_stats';
          nameField = 'artist_name';
          break;
        case 'movie':
          tableName = 'movie_stats';
          nameField = 'movie_name';
          break;
        case 'life_direction':
          tableName = 'life_direction_stats';
          nameField = 'life_direction_id';
          break;
      }

      const query = supabase
        .from(tableName)
        .select('*')
        .order('user_count', { ascending: false })
        .limit(limit);

      if (type === 'life_direction') {
        query.select(`
          *,
          life_direction:life_directions(*)
        `);
      }

      const { data, error } = await query;

      if (error) throw error;

      // 전체 사용자 수도 함께 반환
      const { data: userStats } = await supabase
        .from('user_stats_cache')
        .select('active_users')
        .order('last_updated', { ascending: false })
        .limit(1)
        .single();

      return {
        top_items: data || [],
        total_users: userStats?.active_users || 0
      };

    } catch (error) {
      console.error('인기 취향 조회 실패:', error);
      return { top_items: [], total_users: 0 };
    }
  }

  /**
   * 나와 비슷한 취향을 가진 사용자 수 계산
   */
  private static async calculateSimilarUsers(
    userId: string, 
    userProfile: { favorite_artist?: string; favorite_movie?: string }, 
    userLifeDirections: number[]
  ) {
    try {
      // 비슷한 취향 사용자 찾기 쿼리
      let similarUsersQuery = supabase
        .from('user_profiles')
        .select('user_id')
        .neq('user_id', userId)
        .eq('is_active', true);

      let conditions = [];
      
      // 아티스트 일치 조건
      if (userProfile.favorite_artist) {
        similarUsersQuery = similarUsersQuery.eq('favorite_artist', userProfile.favorite_artist);
        conditions.push('artist');
      }

      // 영화 일치 조건 (별도 쿼리로 처리)
      let movieSimilarUsers: string[] = [];
      if (userProfile.favorite_movie) {
        const { data } = await supabase
          .from('user_profiles')
          .select('user_id')
          .eq('favorite_movie', userProfile.favorite_movie)
          .neq('user_id', userId)
          .eq('is_active', true);
        
        movieSimilarUsers = data?.map(u => u.user_id) || [];
        conditions.push('movie');
      }

      // 가치관 일치 사용자 (별도 쿼리)
      let lifeDirectionSimilarUsers: string[] = [];
      if (userLifeDirections.length > 0) {
        const { data } = await supabase
          .from('user_life_directions')
          .select('user_id')
          .in('life_direction_id', userLifeDirections)
          .neq('user_id', userId);
        
        // 가치관이 2개 이상 일치하는 사용자만
        const userCounts = (data || []).reduce((acc, curr) => {
          acc[curr.user_id] = (acc[curr.user_id] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
        
        lifeDirectionSimilarUsers = Object.keys(userCounts).filter(
          uid => userCounts[uid] >= Math.min(2, userLifeDirections.length)
        );
        conditions.push('life_direction');
      }

      // 아티스트 일치 사용자
      const { data: artistSimilarUsers } = await similarUsersQuery;
      const artistUserIds = artistSimilarUsers?.map(u => u.user_id) || [];

      // 모든 조건에서 겹치는 사용자들 계산
      const allSimilarUsers = new Set([
        ...artistUserIds,
        ...movieSimilarUsers,
        ...lifeDirectionSimilarUsers
      ]);

      // 유사도 점수 계산 (간단한 버전)
      const totalConditions = conditions.length;
      const similarityScore = totalConditions > 0 ? 
        (allSimilarUsers.size / totalConditions) * 10 : 0;

      return {
        similar_users: allSimilarUsers.size,
        similarity_score: Math.min(100, Math.round(similarityScore))
      };

    } catch (error) {
      console.error('유사 사용자 계산 실패:', error);
      return {
        similar_users: 0,
        similarity_score: 0
      };
    }
  }

  /**
   * 새로운 아티스트/영화가 입력될 때 자동으로 통계에 추가
   */
  static async ensurePreferenceExists(type: 'artist' | 'movie', name: string): Promise<boolean> {
    try {
      const tableName = type === 'artist' ? 'artist_stats' : 'movie_stats';
      const nameField = type === 'artist' ? 'artist_name' : 'movie_name';

      // 이미 존재하는지 확인
      const { data: existing } = await supabase
        .from(tableName)
        .select('id')
        .eq(nameField, name)
        .single();

      if (existing) {
        return true; // 이미 존재함
      }

      // 새로 추가
      const { error } = await supabase
        .from(tableName)
        .insert({
          [nameField]: name,
          user_count: 0,
          percentage: 0
        });

      if (error) throw error;

      console.log(`새로운 ${type} "${name}" 통계 테이블에 추가됨`);
      return true;

    } catch (error) {
      console.error(`${type} 추가 실패:`, error);
      return false;
    }
  }

  /**
   * 통계 데이터 수동 새로고침 (개발/테스트용)
   */
  static async refreshAllStats(): Promise<boolean> {
    try {
      // Supabase RPC 함수 호출
      const { error } = await supabase.rpc('recalculate_daily_stats');
      
      if (error) throw error;
      
      console.log('통계 데이터 새로고침 완료');
      return true;

    } catch (error) {
      console.error('통계 새로고침 실패:', error);
      return false;
    }
  }

  /**
   * 실시간 통계 업데이트 구독
   */
  static subscribeToStatsUpdates(callback: (payload: any) => void) {
    const subscription = supabase
      .channel('stats_updates')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'artist_stats' 
        }, 
        callback
      )
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'movie_stats' 
        }, 
        callback
      )
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'life_direction_stats' 
        }, 
        callback
      )
      .subscribe();

    return subscription;
  }
}