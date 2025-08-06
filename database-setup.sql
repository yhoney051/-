-- 오르빗 앱 통계 시스템 데이터베이스 설정
-- Supabase SQL Editor에서 실행하세요

-- =============================================
-- 1. 통계 테이블 생성
-- =============================================

-- 아티스트 통계 집계 테이블
CREATE TABLE IF NOT EXISTS artist_stats (
  id SERIAL PRIMARY KEY,
  artist_name VARCHAR(200) NOT NULL UNIQUE,
  user_count INTEGER DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0.00,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 영화 통계 집계 테이블  
CREATE TABLE IF NOT EXISTS movie_stats (
  id SERIAL PRIMARY KEY,
  movie_name VARCHAR(200) NOT NULL UNIQUE,
  user_count INTEGER DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0.00,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 가치관 통계 집계 테이블
CREATE TABLE IF NOT EXISTS life_direction_stats (
  id SERIAL PRIMARY KEY,
  life_direction_id INTEGER REFERENCES life_directions(id),
  user_count INTEGER DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0.00,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  UNIQUE(life_direction_id)
);

-- 전체 사용자 수 캐시
CREATE TABLE IF NOT EXISTS user_stats_cache (
  id SERIAL PRIMARY KEY,
  total_users INTEGER DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- =============================================
-- 2. 인덱스 생성
-- =============================================

-- 통계 테이블 인덱스
CREATE INDEX IF NOT EXISTS idx_artist_stats_user_count ON artist_stats(user_count DESC);
CREATE INDEX IF NOT EXISTS idx_artist_stats_name ON artist_stats(artist_name);
CREATE INDEX IF NOT EXISTS idx_movie_stats_user_count ON movie_stats(user_count DESC);
CREATE INDEX IF NOT EXISTS idx_movie_stats_name ON movie_stats(movie_name);
CREATE INDEX IF NOT EXISTS idx_life_direction_stats_count ON life_direction_stats(user_count DESC);

-- 기존 테이블 인덱스 최적화
CREATE INDEX IF NOT EXISTS idx_user_profiles_preferences ON user_profiles(favorite_artist, favorite_movie);
CREATE INDEX IF NOT EXISTS idx_user_profiles_active ON user_profiles(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_user_life_directions_user ON user_life_directions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_life_directions_direction ON user_life_directions(life_direction_id);

-- =============================================
-- 3. 통계 업데이트 함수들
-- =============================================

-- 개별 아티스트 통계 업데이트 함수
CREATE OR REPLACE FUNCTION update_artist_stats(artist_name_param TEXT, count_change INTEGER)
RETURNS void AS $$
BEGIN
  INSERT INTO artist_stats (artist_name, user_count, percentage) 
  VALUES (artist_name_param, GREATEST(0, count_change), 0)
  ON CONFLICT (artist_name) 
  DO UPDATE SET 
    user_count = GREATEST(0, artist_stats.user_count + count_change),
    last_updated = TIMEZONE('utc', NOW());
    
  -- 백분율 재계산
  UPDATE artist_stats 
  SET percentage = CASE 
    WHEN (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1) > 0 
    THEN ROUND((user_count * 100.0 / (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1))::numeric, 2)
    ELSE 0 
  END
  WHERE artist_name = artist_name_param;
END;
$$ LANGUAGE plpgsql;

-- 개별 영화 통계 업데이트 함수
CREATE OR REPLACE FUNCTION update_movie_stats(movie_name_param TEXT, count_change INTEGER)
RETURNS void AS $$
BEGIN
  INSERT INTO movie_stats (movie_name, user_count, percentage) 
  VALUES (movie_name_param, GREATEST(0, count_change), 0)
  ON CONFLICT (movie_name) 
  DO UPDATE SET 
    user_count = GREATEST(0, movie_stats.user_count + count_change),
    last_updated = TIMEZONE('utc', NOW());
    
  -- 백분율 재계산
  UPDATE movie_stats 
  SET percentage = CASE 
    WHEN (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1) > 0 
    THEN ROUND((user_count * 100.0 / (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1))::numeric, 2)
    ELSE 0 
  END
  WHERE movie_name = movie_name_param;
END;
$$ LANGUAGE plpgsql;

-- 가치관 통계 업데이트 함수
CREATE OR REPLACE FUNCTION update_life_direction_stats(direction_id INTEGER, count_change INTEGER)
RETURNS void AS $$
BEGIN
  INSERT INTO life_direction_stats (life_direction_id, user_count, percentage) 
  VALUES (direction_id, GREATEST(0, count_change), 0)
  ON CONFLICT (life_direction_id) 
  DO UPDATE SET 
    user_count = GREATEST(0, life_direction_stats.user_count + count_change),
    last_updated = TIMEZONE('utc', NOW());
    
  -- 백분율 재계산
  UPDATE life_direction_stats 
  SET percentage = CASE 
    WHEN (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1) > 0 
    THEN ROUND((user_count * 100.0 / (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1))::numeric, 2)
    ELSE 0 
  END
  WHERE life_direction_id = direction_id;
END;
$$ LANGUAGE plpgsql;

-- 사용자 통계 캐시 업데이트 함수
CREATE OR REPLACE FUNCTION update_user_stats_cache()
RETURNS void AS $$
BEGIN
  INSERT INTO user_stats_cache (total_users, active_users) 
  VALUES (
    (SELECT COUNT(*) FROM users),
    (SELECT COUNT(*) FROM user_profiles WHERE is_active = true)
  );
  
  -- 오래된 캐시 정리 (최근 10개만 유지)
  DELETE FROM user_stats_cache 
  WHERE id NOT IN (
    SELECT id FROM user_stats_cache 
    ORDER BY last_updated DESC 
    LIMIT 10
  );
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- 4. 프로필 업데이트 트리거 함수
-- =============================================

CREATE OR REPLACE FUNCTION trigger_update_preference_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- 새 사용자 프로필 생성 시
  IF TG_OP = 'INSERT' THEN
    -- 사용자 통계 캐시 업데이트
    PERFORM update_user_stats_cache();
    
    -- 아티스트 통계 업데이트
    IF NEW.favorite_artist IS NOT NULL THEN
      PERFORM update_artist_stats(NEW.favorite_artist, 1);
    END IF;
    
    -- 영화 통계 업데이트
    IF NEW.favorite_movie IS NOT NULL THEN
      PERFORM update_movie_stats(NEW.favorite_movie, 1);
    END IF;
    
    RETURN NEW;
  END IF;
  
  -- 프로필 업데이트 시
  IF TG_OP = 'UPDATE' THEN
    -- is_active 상태 변경 시 사용자 통계 캐시 업데이트
    IF NEW.is_active IS DISTINCT FROM OLD.is_active THEN
      PERFORM update_user_stats_cache();
    END IF;
    
    -- 아티스트 변경 시
    IF NEW.favorite_artist IS DISTINCT FROM OLD.favorite_artist THEN
      -- 이전 아티스트 카운트 감소
      IF OLD.favorite_artist IS NOT NULL THEN
        PERFORM update_artist_stats(OLD.favorite_artist, -1);
      END IF;
      
      -- 새 아티스트 카운트 증가
      IF NEW.favorite_artist IS NOT NULL THEN
        PERFORM update_artist_stats(NEW.favorite_artist, 1);
      END IF;
    END IF;
    
    -- 영화 변경 시
    IF NEW.favorite_movie IS DISTINCT FROM OLD.favorite_movie THEN
      -- 이전 영화 카운트 감소
      IF OLD.favorite_movie IS NOT NULL THEN
        PERFORM update_movie_stats(OLD.favorite_movie, -1);
      END IF;
      
      -- 새 영화 카운트 증가
      IF NEW.favorite_movie IS NOT NULL THEN
        PERFORM update_movie_stats(NEW.favorite_movie, 1);
      END IF;
    END IF;
    
    RETURN NEW;
  END IF;
  
  -- 프로필 삭제 시
  IF TG_OP = 'DELETE' THEN
    -- 사용자 통계 캐시 업데이트
    PERFORM update_user_stats_cache();
    
    -- 아티스트 통계 업데이트
    IF OLD.favorite_artist IS NOT NULL THEN
      PERFORM update_artist_stats(OLD.favorite_artist, -1);
    END IF;
    
    -- 영화 통계 업데이트
    IF OLD.favorite_movie IS NOT NULL THEN
      PERFORM update_movie_stats(OLD.favorite_movie, -1);
    END IF;
    
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- 5. 가치관 선택 트리거 함수
-- =============================================

CREATE OR REPLACE FUNCTION trigger_update_life_direction_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- 가치관 선택 추가 시
  IF TG_OP = 'INSERT' THEN
    PERFORM update_life_direction_stats(NEW.life_direction_id, 1);
    RETURN NEW;
  END IF;
  
  -- 가치관 선택 삭제 시
  IF TG_OP = 'DELETE' THEN
    PERFORM update_life_direction_stats(OLD.life_direction_id, -1);
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- 6. 트리거 생성
-- =============================================

-- 기존 트리거 삭제 후 재생성
DROP TRIGGER IF EXISTS trigger_user_profile_stats ON user_profiles;
DROP TRIGGER IF EXISTS trigger_life_direction_choice_stats ON user_life_directions;

-- 사용자 프로필 변경 시 통계 업데이트 트리거
CREATE TRIGGER trigger_user_profile_stats
  AFTER INSERT OR UPDATE OR DELETE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_preference_stats();

-- 가치관 선택 변경 시 통계 업데이트 트리거
CREATE TRIGGER trigger_life_direction_choice_stats
  AFTER INSERT OR DELETE ON user_life_directions
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_life_direction_stats();

-- =============================================
-- 7. 전체 통계 재계산 함수 (RPC용)
-- =============================================

CREATE OR REPLACE FUNCTION recalculate_daily_stats()
RETURNS void AS $$
BEGIN
  -- 사용자 통계 캐시 업데이트
  PERFORM update_user_stats_cache();
  
  -- 아티스트 통계 재계산
  TRUNCATE artist_stats;
  INSERT INTO artist_stats (artist_name, user_count, percentage)
  SELECT 
    favorite_artist,
    COUNT(*) as user_count,
    CASE 
      WHEN (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1) > 0 
      THEN ROUND((COUNT(*) * 100.0 / (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1))::numeric, 2)
      ELSE 0 
    END as percentage
  FROM user_profiles 
  WHERE favorite_artist IS NOT NULL AND is_active = true
  GROUP BY favorite_artist;
  
  -- 영화 통계 재계산
  TRUNCATE movie_stats;
  INSERT INTO movie_stats (movie_name, user_count, percentage)
  SELECT 
    favorite_movie,
    COUNT(*) as user_count,
    CASE 
      WHEN (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1) > 0 
      THEN ROUND((COUNT(*) * 100.0 / (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1))::numeric, 2)
      ELSE 0 
    END as percentage
  FROM user_profiles 
  WHERE favorite_movie IS NOT NULL AND is_active = true
  GROUP BY favorite_movie;
  
  -- 가치관 통계 재계산
  TRUNCATE life_direction_stats;
  INSERT INTO life_direction_stats (life_direction_id, user_count, percentage)
  SELECT 
    uld.life_direction_id,
    COUNT(*) as user_count,
    CASE 
      WHEN (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1) > 0 
      THEN ROUND((COUNT(*) * 100.0 / (SELECT active_users FROM user_stats_cache ORDER BY last_updated DESC LIMIT 1))::numeric, 2)
      ELSE 0 
    END as percentage
  FROM user_life_directions uld
  INNER JOIN user_profiles up ON uld.user_id = up.user_id
  WHERE up.is_active = true
  GROUP BY uld.life_direction_id;
  
  RAISE NOTICE '통계 데이터 재계산 완료';
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- 8. Row Level Security (RLS) 설정
-- =============================================

-- 통계 테이블들은 읽기 전용으로 모든 사용자에게 공개
ALTER TABLE artist_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE movie_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE life_direction_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats_cache ENABLE ROW LEVEL SECURITY;

-- 읽기 권한 부여
CREATE POLICY "통계 테이블 읽기 허용" ON artist_stats FOR SELECT USING (true);
CREATE POLICY "통계 테이블 읽기 허용" ON movie_stats FOR SELECT USING (true);  
CREATE POLICY "통계 테이블 읽기 허용" ON life_direction_stats FOR SELECT USING (true);
CREATE POLICY "통계 테이블 읽기 허용" ON user_stats_cache FOR SELECT USING (true);

-- =============================================
-- 9. 초기 데이터 설정
-- =============================================

-- 사용자 통계 캐시 초기화
SELECT update_user_stats_cache();

-- 전체 통계 초기 계산
SELECT recalculate_daily_stats();

-- 완료 메시지
DO $$
BEGIN
  RAISE NOTICE '===========================================';
  RAISE NOTICE '오르빗 통계 시스템 설정 완료!';
  RAISE NOTICE '- 통계 테이블 생성됨';
  RAISE NOTICE '- 자동 업데이트 트리거 활성화됨';
  RAISE NOTICE '- 초기 통계 데이터 계산됨';
  RAISE NOTICE '===========================================';
END $$;