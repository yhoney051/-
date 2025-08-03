import React from 'react';
import './RoomMatchPreview.css';

interface MatchedUser {
  id: string;
  nickname: string;
  age: number;
  favoriteArtist: string;
  favoriteMovie: string;
  matchReason: string; // "동일한 아티스트", "비슷한 영화 취향" 등
}

interface PreviewRoom {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  members: MatchedUser[];
}

interface RoomMatchPreviewProps {
  favoriteArtist: string;
  favoriteMovie: string;
  onJoinRoom: (roomId: string) => void;
}

const RoomMatchPreview: React.FC<RoomMatchPreviewProps> = ({ 
  favoriteArtist, 
  favoriteMovie, 
  onJoinRoom 
}) => {
  // 스마트 매칭 알고리즘
  const generatePreviewRoom = (): PreviewRoom | null => {
    if (!favoriteArtist || !favoriteMovie) return null;

    // 아티스트 카테고리 분류
    const getArtistCategory = (artist: string) => {
      const kpop = ['아이유', 'IU', 'BTS', '블랙핑크', '아이브', '뉴진스', '레드벨벳', '트와이스'];
      const ballad = ['폴킴', '벤', '태연', '이소라', '다비치', '바이브'];
      const indie = ['잔나비', '혁오', '검정치마', '데이식스', '브로콜리'];
      const hiphop = ['지드래곤', '크루셜스타', '빈지노', '에픽하이'];
      
      const lowerArtist = artist.toLowerCase();
      if (kpop.some(k => lowerArtist.includes(k.toLowerCase()))) return 'kpop';
      if (ballad.some(b => lowerArtist.includes(b.toLowerCase()))) return 'ballad';
      if (indie.some(i => lowerArtist.includes(i.toLowerCase()))) return 'indie';
      if (hiphop.some(h => lowerArtist.includes(h.toLowerCase()))) return 'hiphop';
      return 'etc';
    };

    // 영화 카테고리 분류
    const getMovieCategory = (movie: string) => {
      const romance = ['라라랜드', '비포 선라이즈', '노팅힐', '러브액츄얼리', '500일의 썸머'];
      const action = ['어벤져스', '탑건', '존 윅', '매드맥스', '미션임파서블'];
      const drama = ['기생충', '미나리', '버닝', '아가씨', '올드보이'];
      const comedy = ['극한직업', '내 머리 속의 지우개', '엽기적인 그녀'];
      
      const lowerMovie = movie.toLowerCase();
      if (romance.some(r => lowerMovie.includes(r.toLowerCase()))) return 'romance';
      if (action.some(a => lowerMovie.includes(a.toLowerCase()))) return 'action';
      if (drama.some(d => lowerMovie.includes(d.toLowerCase()))) return 'drama';
      if (comedy.some(c => lowerMovie.includes(c.toLowerCase()))) return 'comedy';
      return 'etc';
    };

    const artistCategory = getArtistCategory(favoriteArtist);
    const movieCategory = getMovieCategory(favoriteMovie);

    // 카테고리별 추천 아티스트/영화
    const similarContent: { [key: string]: string[] } = {
      kpop: ['아이유', 'BTS', '블랙핑크', '뉴진스', '아이브'],
      ballad: ['폴킴', '벤', '태연', '이소라', '다비치'],
      indie: ['잔나비', '혁오', '검정치마', '데이식스'],
      hiphop: ['지드래곤', '크루셜스타', '빈지노'],
      romance: ['라라랜드', '비포 선라이즈', '노팅힐', '500일의 썸머'],
      action: ['어벤져스', '탑건', '존 윅', '매드맥스'],
      drama: ['기생충', '미나리', '버닝', '아가씨'],
      comedy: ['극한직업', '엽기적인 그녀', '해피 데스 데이'],
      etc: ['윤종신', '아이유', '볼빨간사춘기', '인터스텔라', '기생충', '라라랜드']
    };

    const nicknames = ['음악러버', '영화매니아', '문화인', '취향저격', '멜로디', '시네마', '아트러버', '감성파'];
    const shuffledNicknames = nicknames.sort(() => Math.random() - 0.5);

    const dummyUsers: MatchedUser[] = [
      // 동일한 아티스트
      {
        id: '1',
        nickname: shuffledNicknames[0],
        age: Math.floor(Math.random() * 8) + 22, // 22-29세
        favoriteArtist: favoriteArtist,
        favoriteMovie: (similarContent[movieCategory] || ['인터스텔라'])[Math.floor(Math.random() * 3)],
        matchReason: '동일한 아티스트'
      },
      // 동일한 영화
      {
        id: '2', 
        nickname: shuffledNicknames[1],
        age: Math.floor(Math.random() * 8) + 22,
        favoriteArtist: (similarContent[artistCategory] || ['윤종신'])[Math.floor(Math.random() * 3)],
        favoriteMovie: favoriteMovie,
        matchReason: '동일한 영화'
      },
      // 비슷한 음악 취향
      {
        id: '3',
        nickname: shuffledNicknames[2],
        age: Math.floor(Math.random() * 8) + 22,
        favoriteArtist: (similarContent[artistCategory] || ['볼빨간사춘기'])[Math.floor(Math.random() * 3)],
        favoriteMovie: (similarContent[movieCategory] || ['기생충'])[Math.floor(Math.random() * 3)],
        matchReason: '비슷한 음악 취향'
      },
      // 비슷한 영화 취향
      {
        id: '4',
        nickname: shuffledNicknames[3],
        age: Math.floor(Math.random() * 8) + 22,
        favoriteArtist: (similarContent[artistCategory] || ['아이유'])[Math.floor(Math.random() * 3)],
        favoriteMovie: (similarContent[movieCategory] || ['인터스텔라'])[Math.floor(Math.random() * 3)],
        matchReason: '비슷한 영화 취향'
      }
    ];

    // 이번 주 금요일 날짜 계산
    const today = new Date();
    const friday = new Date(today);
    const daysUntilFriday = (5 - today.getDay() + 7) % 7;
    if (daysUntilFriday === 0 && today.getHours() >= 19) {
      friday.setDate(today.getDate() + 7);
    } else {
      friday.setDate(today.getDate() + daysUntilFriday);
    }

    // 취향에 따른 모임 제목 생성
    const generateRoomTitle = () => {
      const musicTitles: { [key: string]: string } = {
        kpop: 'K-POP 덕후들의 음악 이야기',
        ballad: '감성 발라드와 함께하는 저녁',
        indie: '인디 음악 애호가들의 만남',
        hiphop: '힙합 음악 토크 모임',
        etc: '다양한 음악 취향 공유 모임'
      };
      
      const movieTitles: { [key: string]: string } = {
        romance: '로맨스 영화 감상 후기 나눔',
        action: '액션 영화 마니아 모임',
        drama: '깊이 있는 드라마 영화 토크',
        comedy: '코미디 영화로 웃음 충전',
        etc: '영화 덕후들의 취향 토크'
      };

      const combinedTitles = [
        `${favoriteArtist} 팬들의 문화 모임`,
        `${favoriteMovie} 같은 영화 좋아하는 사람들`,
        '음악과 영화 이야기가 있는 저녁',
        '같은 취향 사람들과 만나는 시간',
        '나와 같은 가치관을 가진 사람들'
      ];

      // 50% 확률로 조합된 제목 또는 카테고리별 제목 사용
      if (Math.random() > 0.5) {
        return combinedTitles[Math.floor(Math.random() * combinedTitles.length)];
      } else {
        return Math.random() > 0.5 ? musicTitles[artistCategory] : movieTitles[movieCategory];
      }
    };

    // 장소 랜덤 생성
    const locations = [
      '홍대 감성 카페', '강남 맛집', '이태원 펺', '건대 분위기 좋은 곳',
      '신촌 핫플레이스', '서촌 예쁜 카페', '성수동 트렌디한 곳', '연남동 숨은 맛집'
    ];

    return {
      id: 'preview-room-1',
      title: generateRoomTitle(),
      date: `${friday.getMonth() + 1}월 ${friday.getDate()}일 (금)`,
      time: '저녁 7시',
      location: locations[Math.floor(Math.random() * locations.length)],
      members: dummyUsers
    };
  };

  const previewRoom = generatePreviewRoom();

  if (!previewRoom) {
    return (
      <div className="room-match-preview">
        <div className="preview-placeholder">
          <div className="placeholder-icon">🎭</div>
          <p>취향을 입력하면<br/>딱 맞는 모임을 추천해드릴게요!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="room-match-preview">

      <div className="preview-room-card">
        <div className="room-info">
          <div className="room-details">
            <span className="room-detail-item">🗓️ {previewRoom.date}</span>
            <span className="room-detail-divider">|</span>
            <span className="room-detail-item">🕖 {previewRoom.time}</span>
          </div>
          <div className="room-location">
            📌 {previewRoom.location}
          </div>
        </div>

        <div className="members-table">
          <div className="table-header">
            <div className="table-cell">닉네임</div>
            <div className="table-cell">나이</div>
            <div className="table-cell">🎬 영화</div>
            <div className="table-cell">🎵 아티스트</div>
          </div>
          {previewRoom.members.map((member) => (
            <div key={member.id} className="table-row">
              <div className="table-cell member-name">{member.nickname}</div>
              <div className="table-cell member-age">{member.age}세</div>
              <div className="table-cell member-movie">
                {member.favoriteMovie}
                {member.favoriteMovie === favoriteMovie && <span className="match-indicator"> (동일)</span>}
              </div>
              <div className="table-cell member-artist">
                {member.favoriteArtist}
                {member.favoriteArtist === favoriteArtist && <span className="match-indicator"> (동일)</span>}
              </div>
            </div>
          ))}
        </div>

        <div className="join-invitation">
          <p className="invitation-text">
            <strong>{previewRoom.date} {previewRoom.time}</strong><br/>
            이 사람들과 저녁 함께하는 건 어때요?
          </p>
        </div>
      </div>
    </div>
  );
};

export default RoomMatchPreview;