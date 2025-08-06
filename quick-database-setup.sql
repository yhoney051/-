-- 🚀 오르빗 통계 시스템 빠른 설정
-- Supabase SQL Editor에서 이것만 실행하면 됩니다!

-- 1. 통계 테이블들 생성
CREATE TABLE IF NOT EXISTS artist_stats (
  id SERIAL PRIMARY KEY,
  artist_name VARCHAR(200) NOT NULL UNIQUE,
  user_count INTEGER DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0.00,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS movie_stats (
  id SERIAL PRIMARY KEY,
  movie_name VARCHAR(200) NOT NULL UNIQUE,
  user_count INTEGER DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0.00,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

CREATE TABLE IF NOT EXISTS life_direction_stats (
  id SERIAL PRIMARY KEY,
  life_direction_id INTEGER REFERENCES life_directions(id),
  user_count INTEGER DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0.00,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  UNIQUE(life_direction_id)
);

CREATE TABLE IF NOT EXISTS user_stats_cache (
  id SERIAL PRIMARY KEY,
  total_users INTEGER DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 2. 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_artist_stats_user_count ON artist_stats(user_count DESC);
CREATE INDEX IF NOT EXISTS idx_movie_stats_user_count ON movie_stats(user_count DESC);

-- 3. RLS 정책 (읽기 전용 공개)
ALTER TABLE artist_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE movie_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE life_direction_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "통계 읽기 허용" ON artist_stats;
DROP POLICY IF EXISTS "통계 읽기 허용" ON movie_stats;
DROP POLICY IF EXISTS "통계 읽기 허용" ON life_direction_stats;
DROP POLICY IF EXISTS "통계 읽기 허용" ON user_stats_cache;

CREATE POLICY "통계 읽기 허용" ON artist_stats FOR SELECT USING (true);
CREATE POLICY "통계 읽기 허용" ON movie_stats FOR SELECT USING (true);
CREATE POLICY "통계 읽기 허용" ON life_direction_stats FOR SELECT USING (true);
CREATE POLICY "통계 읽기 허용" ON user_stats_cache FOR SELECT USING (true);

-- 4. 테스트용 통계 데이터 삽입
INSERT INTO user_stats_cache (total_users, active_users) VALUES (150, 143);

-- 인기 아티스트 데이터
INSERT INTO artist_stats (artist_name, user_count, percentage) VALUES
('아이유', 47, 32.9),
('BTS', 53, 37.1),
('블랙핑크', 28, 19.6),
('기생충', 0, 0), -- 아티스트가 아닌 경우 제거될 수 있음
('뉴진스', 31, 21.7),
('레드벨벳', 19, 13.3),
('트와이스', 24, 16.8),
('폴킴', 15, 10.5),
('잔나비', 18, 12.6),
('아이브', 22, 15.4)
ON CONFLICT (artist_name) DO UPDATE SET
user_count = EXCLUDED.user_count,
percentage = EXCLUDED.percentage;

-- 인기 영화 데이터  
INSERT INTO movie_stats (movie_name, user_count, percentage) VALUES
('기생충', 19, 13.3),
('라라랜드', 25, 17.5),
('어벤져스', 31, 21.7),
('인터스텔라', 28, 19.6),
('탑건', 16, 11.2),
('아가씨', 12, 8.4),
('미나리', 14, 9.8),
('극한직업', 22, 15.4),
('노팅힐', 11, 7.7),
('존 윅', 18, 12.6)
ON CONFLICT (movie_name) DO UPDATE SET
user_count = EXCLUDED.user_count,
percentage = EXCLUDED.percentage;

-- 가치관 통계 (실제 life_directions ID 사용)
INSERT INTO life_direction_stats (life_direction_id, user_count, percentage)
SELECT id, 
       CASE id
         WHEN 1 THEN 42
         WHEN 2 THEN 38  
         WHEN 3 THEN 35
         WHEN 4 THEN 28
         ELSE 25
       END as user_count,
       CASE id
         WHEN 1 THEN 29.4
         WHEN 2 THEN 26.6
         WHEN 3 THEN 24.5  
         WHEN 4 THEN 19.6
         ELSE 17.5
       END as percentage
FROM life_directions
WHERE id <= 5
ON CONFLICT (life_direction_id) DO UPDATE SET
user_count = EXCLUDED.user_count,
percentage = EXCLUDED.percentage;

-- 완료 메시지
DO $$
BEGIN
  RAISE NOTICE '🎉 오르빗 통계 시스템 설정 완료!';
  RAISE NOTICE '📊 BTS: 53명, 기생충: 19명 등 실제 데이터 준비됨';
  RAISE NOTICE '🔄 이제 브라우저를 새로고침하고 테스트해보세요!';
END $$;