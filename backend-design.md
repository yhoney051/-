# 오르빗 백엔드 설계

## 🎯 프로젝트 개요
가치관 기반 매칭 서비스 "오르빗"의 백엔드 시스템 설계

## 🗄️ 데이터베이스 스키마

### 1. 사용자 관리
```sql
-- 사용자 기본 정보
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 사용자 프로필
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  age INTEGER,
  gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
  location VARCHAR(100),
  bio TEXT,
  profile_image_url TEXT,
  favorite_artist VARCHAR(200),
  favorite_movie VARCHAR(200),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);
```

### 2. 가치관 시스템
```sql
-- 가치관 마스터 데이터
CREATE TABLE life_directions (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  icon VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 사용자 선택 가치관
CREATE TABLE user_life_directions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  life_direction_id INTEGER REFERENCES life_directions(id),
  selected_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  UNIQUE(user_id, life_direction_id)
);
```

### 3. 매칭 시스템
```sql
-- 매칭 결과
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID REFERENCES users(id) ON DELETE CASCADE,
  user2_id UUID REFERENCES users(id) ON DELETE CASCADE,
  match_score INTEGER CHECK (match_score >= 0 AND match_score <= 100),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'mutual', 'declined')),
  matched_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  UNIQUE(user1_id, user2_id)
);

-- 매칭 점수 세부 계산
CREATE TABLE match_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  category VARCHAR(100), -- 'life_direction', 'artist', 'movie'
  score INTEGER,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);
```

### 4. 모임 시스템
```sql
-- 모임 정보
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  description TEXT,
  location VARCHAR(200),
  max_members INTEGER DEFAULT 10,
  current_members INTEGER DEFAULT 0,
  meeting_date TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'full', 'closed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 모임 참여자
CREATE TABLE room_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'left')),
  UNIQUE(room_id, user_id)
);
```

### 5. 알림 시스템
```sql
-- 알림 관리
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50), -- 'match_found', 'room_invitation', 'message'
  title VARCHAR(200),
  message TEXT,
  data JSONB, -- 추가 데이터 (링크, ID 등)
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);
```

## 🔧 API 엔드포인트 설계

### 인증 API
- `POST /auth/register` - 회원가입
- `POST /auth/login` - 로그인
- `POST /auth/logout` - 로그아웃
- `GET /auth/me` - 현재 사용자 정보

### 프로필 API
- `GET /profile` - 내 프로필 조회
- `PUT /profile` - 프로필 업데이트
- `POST /profile/image` - 프로필 이미지 업로드

### 가치관 API
- `GET /life-directions` - 가치관 목록 조회
- `POST /profile/life-directions` - 가치관 선택
- `GET /profile/life-directions` - 내 선택 가치관 조회

### 매칭 API
- `GET /matches` - 내 매칭 결과 조회
- `POST /matches/:id/respond` - 매칭 응답 (수락/거절)
- `GET /matches/suggestions` - 새로운 매칭 제안

### 모임 API
- `GET /rooms` - 모임 목록 조회
- `POST /rooms` - 모임 생성
- `GET /rooms/:id` - 모임 상세 조회
- `POST /rooms/:id/join` - 모임 참여
- `DELETE /rooms/:id/leave` - 모임 떠나기

### 알림 API
- `GET /notifications` - 알림 목록 조회
- `PUT /notifications/:id/read` - 알림 읽음 처리

## 🔄 매칭 알고리즘

### 점수 계산 로직
1. **가치관 일치도 (60%)**
   - 공통 가치관 개수 / 전체 가치관 개수 * 60

2. **취향 일치도 (30%)**
   - 좋아하는 아티스트 일치: +15점
   - 좋아하는 영화 일치: +15점

3. **지역 일치도 (10%)**
   - 같은 지역: +10점
   - 인근 지역: +5점

### 매칭 조건
- 최소 매칭 점수: 70점 이상
- 일일 매칭 제안: 최대 5명
- 상호 매칭 시 알림 발송

## 🔐 보안 고려사항

### 데이터베이스 보안
- RLS (Row Level Security) 적용
- 개인정보 암호화
- API 키 환경변수 관리

### 사용자 인증
- JWT 토큰 기반 인증
- 세션 만료 시간 설정
- 비밀번호 해시화

## 📊 성능 최적화

### 인덱스 전략
```sql
-- 필수 인덱스들
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_matches_user1_user2 ON matches(user1_id, user2_id);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_room_members_room_id ON room_members(room_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id, is_read);
```

### 캐싱 전략
- 매칭 결과 캐싱 (Redis)
- 가치관 마스터 데이터 캐싱
- 사용자 프로필 캐싱

## 🚀 배포 전략

### 개발 환경
- Supabase (데이터베이스, 인증)
- Vercel/Netlify (프론트엔드)
- Node.js/Express (API 서버, 필요시)

### 모니터링
- Supabase 대시보드
- 성능 모니터링
- 에러 로깅 