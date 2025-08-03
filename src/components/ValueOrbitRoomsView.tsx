import React, { useState, useEffect } from 'react';
import './ValueOrbitRoomsView.css';
import { AuthService } from '../lib/auth';
import { Room } from '../lib/supabase';

interface LifeDirectionOption {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
}

// Room 인터페이스는 supabase.ts에서 가져옴

interface ValueOrbitRoomsViewProps {
  onRoomClick: (roomId: string) => void;
  onBack: () => void;
  onCreateRoom: () => void;
  lifeDirection?: LifeDirectionOption;
  refreshTrigger?: number; // 새로고침 트리거
}

const ValueOrbitRoomsView: React.FC<ValueOrbitRoomsViewProps> = ({ onRoomClick, onBack, onCreateRoom, lifeDirection, refreshTrigger }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState<string>('전체');
  
  // 지역 옵션 (CreateRoomView와 동일)
  const regionOptions = [
    '전체', '서울', '경기', '인천', '부산', '대구', '대전', '광주', '울산', '세종',
    '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'
  ];

  // 모임 목록 로드
  useEffect(() => {
    const loadRooms = async () => {
      setIsLoading(true);
      try {
        console.log('모임 목록 로딩 중, 가치관 ID:', lifeDirection?.id);
        const roomList = await AuthService.getRooms(lifeDirection?.id);
        console.log('로드된 모임 개수:', roomList.length);
        setRooms(roomList);
      } catch (error) {
        console.error('모임 목록 로드 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRooms();
  }, [lifeDirection?.id, refreshTrigger]);

  // 지역 필터링 및 날짜 오름차순으로 정렬
  const filteredAndSortedRooms = [...rooms]
    .filter(room => selectedRegion === '전체' || room.location === selectedRegion)
    .sort((a, b) => new Date(a.meeting_date).getTime() - new Date(b.meeting_date).getTime());

  // 날짜 포맷 함수
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}월 ${day}일`;
  };

  // 동적 제목 생성
  const getRoomsTitle = () => {
    if (lifeDirection) {
      return `${lifeDirection.category.replace(' 중심', '')} 궤도`;
    }
    return '가치관 궤도';
  };

  // 가치관 필터링 상태 표시
  const getFilterInfo = () => {
    const lifeDirectionText = lifeDirection ? `${lifeDirection.title} 가치관을 가진 분들의` : '모든 가치관';
    const regionText = selectedRegion === '전체' ? '전체 지역' : selectedRegion;
    return `${lifeDirectionText} ${regionText} 모임`;
  };
  
  // 지역 변경 핸들러
  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedRegion(e.target.value);
  };

  return (
    <div className="value-orbit-rooms-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      <div className="rooms-header">
        <div className="rooms-title-section">
          <h2 className="rooms-title">{getRoomsTitle()}</h2>
          <p className="filter-info">{getFilterInfo()}</p>
        </div>
        <button className="create-room-btn" onClick={onCreateRoom}>방 만들기</button>
      </div>
      
      {/* 지역 필터 */}
      <div className="region-filter">
        <label className="filter-label">지역 필터</label>
        <select 
          className="region-select" 
          value={selectedRegion} 
          onChange={handleRegionChange}
        >
          {regionOptions.map((region) => (
            <option key={region} value={region}>{region}</option>
          ))}
        </select>
      </div>
      <div className="rooms-list">
        {isLoading ? (
          <div className="loading-message">모임을 불러오는 중...</div>
        ) : filteredAndSortedRooms.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🌟</div>
            <div className="empty-content">
              {rooms.length === 0 ? (
                lifeDirection ? (
                  <>
                    <h3 className="empty-title">{lifeDirection.title} 가치관 모임이 아직 없어요</h3>
                    <p className="empty-description">
                      같은 가치관을 가진 분들과의 첫 만남을 만들어보세요!<br/>
                      새로운 인연과 의미 있는 경험이 기다리고 있어요.
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="empty-title">아직 생성된 모임이 없어요</h3>
                    <p className="empty-description">
                      오르빗에서 첫 번째 모임을 만들어보세요!<br/>
                      비슷한 가치관을 가진 사람들과 특별한 만남이 시작됩니다.
                    </p>
                  </>
                )
              ) : (
                <>
                  <h3 className="empty-title">{selectedRegion} 지역에 모임이 없어요</h3>
                  <p className="empty-description">
                    다른 지역을 선택하거나 {selectedRegion}에서 첫 번째 모임을 만들어보세요!<br/>
                    새로운 모임이 여러분을 기다리고 있어요.
                  </p>
                </>
              )}
              <div className="empty-actions">
                <button className="create-first-room-btn" onClick={onCreateRoom}>
                  <span className="btn-icon">✨</span>
                  첫 모임 만들기
                </button>
                <div className="empty-suggestions">
                  <p className="suggestions-title">💡 이런 모임은 어떨까요?</p>
                  <div className="suggestion-tags">
                    <span className="suggestion-tag">🍕 맛집 탐방</span>
                    <span className="suggestion-tag">📚 독서 모임</span>
                    <span className="suggestion-tag">🎨 문화 활동</span>
                    <span className="suggestion-tag">🏃‍♀️ 운동 모임</span>
                    <span className="suggestion-tag">☕ 카페 토크</span>
                    <span className="suggestion-tag">🎵 음악 감상</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          filteredAndSortedRooms.map(room => (
            <div className="room-card" key={room.id} onClick={() => onRoomClick(room.id)}>
              <div className="room-header">
                <div className="room-title-desc">
                  <div className="room-name">{room.title}</div>
                  <div className="room-description">{room.description}</div>
                  <div className="room-category">#모임</div>
                </div>
                <div className="room-info">
                  <div className="room-region">{room.location}</div>
                  <div className="room-date">{formatDate(room.meeting_date)}</div>
                </div>
              </div>
              <div className="room-members">{room.current_members}/{room.max_members}명</div>
              {(room.host_favorite_artist || room.host_favorite_movie) && (
                <>
                  <div className="host-favorites-label">
                    호스트 {room.host_name}님이 좋아하는
                  </div>
                  <div className="host-favorites">
                    {room.host_favorite_artist && (
                      <span className="favorite-item">🎵 {room.host_favorite_artist}</span>
                    )}
                    {room.host_favorite_movie && (
                      <span className="favorite-item">🎬 {room.host_favorite_movie}</span>
                    )}
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ValueOrbitRoomsView; 