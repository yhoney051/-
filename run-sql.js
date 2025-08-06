const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// 환경변수에서 Supabase 설정 가져오기
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase 환경변수가 설정되지 않았습니다.');
  console.log('REACT_APP_SUPABASE_URL:', supabaseUrl ? '✅ 설정됨' : '❌ 없음');
  console.log('REACT_APP_SUPABASE_ANON_KEY:', supabaseKey ? '✅ 설정됨' : '❌ 없음');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runSQL() {
  try {
    console.log('🚀 SQL 스크립트 실행 중...');
    
    // SQL 파일 읽기
    const sqlContent = fs.readFileSync('./quick-database-setup.sql', 'utf8');
    
    // SQL 실행 (rpc 사용)
    const { data, error } = await supabase.rpc('exec_sql', { 
      sql_query: sqlContent 
    });

    if (error) {
      console.error('❌ SQL 실행 실패:', error);
      
      // 대안: 개별 테이블 생성 시도
      console.log('🔄 개별 테이블 생성 시도...');
      await createTablesIndividually();
    } else {
      console.log('✅ SQL 실행 성공!');
      console.log('📊 데이터:', data);
    }
    
    // 결과 확인
    await checkTables();
    
  } catch (err) {
    console.error('💥 오류 발생:', err);
    console.log('🔄 개별 테이블 생성 시도...');
    await createTablesIndividually();
  }
}

async function createTablesIndividually() {
  console.log('📋 개별 테이블 생성 중...');
  
  // 테이블 생성 쿼리들
  const queries = [
    // artist_stats 테이블
    `CREATE TABLE IF NOT EXISTS artist_stats (
      id SERIAL PRIMARY KEY,
      artist_name VARCHAR(200) NOT NULL UNIQUE,
      user_count INTEGER DEFAULT 0,
      percentage DECIMAL(5,2) DEFAULT 0.00,
      last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
    );`,
    
    // movie_stats 테이블  
    `CREATE TABLE IF NOT EXISTS movie_stats (
      id SERIAL PRIMARY KEY,
      movie_name VARCHAR(200) NOT NULL UNIQUE,
      user_count INTEGER DEFAULT 0,
      percentage DECIMAL(5,2) DEFAULT 0.00,
      last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
    );`,
    
    // 테스트 데이터 삽입
    `INSERT INTO artist_stats (artist_name, user_count, percentage) VALUES
    ('아이유', 47, 32.9),
    ('BTS', 53, 37.1),
    ('블랙핑크', 28, 19.6),
    ('뉴진스', 31, 21.7),
    ('레드벨벳', 19, 13.3)
    ON CONFLICT (artist_name) DO UPDATE SET
    user_count = EXCLUDED.user_count,
    percentage = EXCLUDED.percentage;`,
    
    `INSERT INTO movie_stats (movie_name, user_count, percentage) VALUES
    ('기생충', 19, 13.3),
    ('라라랜드', 25, 17.5),
    ('어벤져스', 31, 21.7),
    ('인터스텔라', 28, 19.6),
    ('탑건', 16, 11.2)
    ON CONFLICT (movie_name) DO UPDATE SET
    user_count = EXCLUDED.user_count,
    percentage = EXCLUDED.percentage;`
  ];
  
  for (let i = 0; i < queries.length; i++) {
    try {
      const { error } = await supabase.rpc('exec_sql', { sql_query: queries[i] });
      if (error) {
        console.log(`❌ 쿼리 ${i+1} 실패:`, error.message);
      } else {
        console.log(`✅ 쿼리 ${i+1} 성공`);
      }
    } catch (err) {
      console.log(`💥 쿼리 ${i+1} 오류:`, err.message);
    }
  }
}

async function checkTables() {
  console.log('\n🔍 테이블 확인 중...');
  
  try {
    // artist_stats 확인
    const { data: artistData, error: artistError } = await supabase
      .from('artist_stats')
      .select('*')
      .limit(5);
      
    if (!artistError && artistData) {
      console.log('✅ artist_stats 테이블:', artistData.length, '개 행');
      artistData.forEach(item => {
        console.log(`  🎵 ${item.artist_name}: ${item.user_count}명`);
      });
    } else {
      console.log('❌ artist_stats 테이블 없음');
    }
    
    // movie_stats 확인
    const { data: movieData, error: movieError } = await supabase
      .from('movie_stats')
      .select('*')
      .limit(5);
      
    if (!movieError && movieData) {
      console.log('✅ movie_stats 테이블:', movieData.length, '개 행');
      movieData.forEach(item => {
        console.log(`  🎬 ${item.movie_name}: ${item.user_count}명`);
      });
    } else {
      console.log('❌ movie_stats 테이블 없음');
    }
    
  } catch (err) {
    console.log('💥 테이블 확인 오류:', err.message);
  }
}

// 실행
runSQL();