import React, { useState } from 'react';
import './CreateRoomView.css';
import { AuthService } from '../lib/auth';

interface CreateRoomViewProps {
  userId: string;
  onBack: () => void;
  onCreateComplete: () => void;
}

const CreateRoomView: React.FC<CreateRoomViewProps> = ({ userId, onBack, onCreateComplete }) => {
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    region: '',
    detailLocation: '',
    maxMembers: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const regionOptions = [
    '서울', '경기', '인천', '부산', '대구', '대전', '광주', '울산', '세종',
    '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // 에러 클리어
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.date) {
      newErrors.date = '모임 날짜를 선택해주세요';
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.date = '오늘 이후의 날짜를 선택해주세요';
      }
    }
    if (!formData.time) {
      newErrors.time = '모임 시간을 선택해주세요';
    }
    if (!formData.region) {
      newErrors.region = '지역을 선택해주세요';
    }
    if (!formData.detailLocation.trim()) {
      newErrors.detailLocation = '세부장소를 입력해주세요';
    }
    if (!formData.maxMembers.trim()) {
      newErrors.maxMembers = '최대 참여 인원을 입력해주세요';
    } else if (isNaN(Number(formData.maxMembers)) || Number(formData.maxMembers) < 2) {
      newErrors.maxMembers = '최소 2명 이상이어야 합니다';
    } else if (Number(formData.maxMembers) > 5) {
      newErrors.maxMembers = '최대 5명까지 가능합니다';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // 날짜와 시간을 조합하여 meetingDate 생성 (시간만 사용, 분은 00으로 고정)
      const meetingDateTime = `${formData.date}T${formData.time}:00:00`;
      
      await AuthService.createRoom({
        hostId: userId,
        title: `${formData.region} ${formData.detailLocation} 모임`,
        description: `${formData.date} ${formData.time}시에 ${formData.detailLocation}에서 진행되는 모임입니다.`,
        category: '일반',
        region: formData.region,
        maxParticipants: Number(formData.maxMembers),
        meetingDate: meetingDateTime,
        detailLocation: formData.detailLocation
      });

      alert('모임이 성공적으로 생성되었습니다!');
      onCreateComplete();
    } catch (error: any) {
      console.error('모임 생성 실패:', error);
      setErrors({
        submit: error.message || '모임 생성에 실패했습니다. 다시 시도해주세요.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="create-room-view">
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="create-room-container">
        <div className="create-room-header">
          <h1 className="create-room-title">새 모임 만들기</h1>
          <p className="create-room-subtitle">같은 가치관을 가진 사람들과 함께할 모임을 만들어보세요</p>
        </div>

        <form className="create-room-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <h3 className="section-title">모임 일정</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">모임 날짜</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className={`form-input ${errors.date ? 'error' : ''}`}
                />
                {errors.date && <span className="error-message">{errors.date}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">모임 시간</label>
                <select
                  name="time"
                  value={formData.time}
                  onChange={handleInputChange}
                  className={`form-select ${errors.time ? 'error' : ''}`}
                >
                  <option value="">시간을 선택해주세요</option>
                  <option value="09">오전 9시</option>
                  <option value="10">오전 10시</option>
                  <option value="11">오전 11시</option>
                  <option value="12">오후 12시</option>
                  <option value="13">오후 1시</option>
                  <option value="14">오후 2시</option>
                  <option value="15">오후 3시</option>
                  <option value="16">오후 4시</option>
                  <option value="17">오후 5시</option>
                  <option value="18">오후 6시</option>
                  <option value="19">오후 7시</option>
                  <option value="20">오후 8시</option>
                  <option value="21">오후 9시</option>
                  <option value="22">오후 10시</option>
                </select>
                {errors.time && <span className="error-message">{errors.time}</span>}
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-title">모임 장소</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">지역</label>
                <select
                  name="region"
                  value={formData.region}
                  onChange={handleInputChange}
                  className={`form-select ${errors.region ? 'error' : ''}`}
                >
                  <option value="">지역을 선택해주세요</option>
                  {regionOptions.map((region) => (
                    <option key={region} value={region}>{region}</option>
                  ))}
                </select>
                {errors.region && <span className="error-message">{errors.region}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">세부장소</label>
              <input
                type="text"
                name="detailLocation"
                value={formData.detailLocation}
                onChange={handleInputChange}
                className={`form-input ${errors.detailLocation ? 'error' : ''}`}
                placeholder="구체적인 만날 장소를 입력해주세요 (예: 강남역 2번 출구 스타벅스)"
                maxLength={100}
              />
              {errors.detailLocation && <span className="error-message">{errors.detailLocation}</span>}
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-title">모임 인원</h3>
            
            <div className="form-group">
              <label className="form-label">최대 참여 인원</label>
              <input
                type="number"
                name="maxMembers"
                value={formData.maxMembers}
                onChange={handleInputChange}
                className={`form-input ${errors.maxMembers ? 'error' : ''}`}
                placeholder="최대 참여 인원 (2~5명)"
                min="2"
                max="5"
              />
              {errors.maxMembers && <span className="error-message">{errors.maxMembers}</span>}
            </div>
          </div>

          {errors.submit && (
            <div className="error-message submit-error">{errors.submit}</div>
          )}

          <button 
            type="submit" 
            className={`create-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? '모임 생성 중...' : '모임 만들기'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateRoomView; 