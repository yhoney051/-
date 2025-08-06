import React, { useState } from 'react';
import './UserInfoStepView.css';
import DevPageIndicator from './DevPageIndicator';

interface RegionSelectionViewProps {
  onNext: (region: string) => void;
  onBack: () => void;
}

const RegionSelectionView: React.FC<RegionSelectionViewProps> = ({
  onNext,
  onBack
}) => {
  const [selectedRegion, setSelectedRegion] = useState('');

  const regions = [
    { value: 'seoul', label: '서울', emoji: '🏢' },
    { value: 'busan', label: '부산', emoji: '🌊' },
    { value: 'daegu', label: '대구', emoji: '🍃' },
    { value: 'incheon', label: '인천', emoji: '✈️' },
    { value: 'gwangju', label: '광주', emoji: '🎨' },
    { value: 'daejeon', label: '대전', emoji: '🔬' },
    { value: 'ulsan', label: '울산', emoji: '🏭' },
    { value: 'sejong', label: '세종', emoji: '🏛️' },
    { value: 'gyeonggi', label: '경기', emoji: '🏘️' },
    { value: 'gangwon', label: '강원', emoji: '⛰️' },
    { value: 'chungbuk', label: '충북', emoji: '🌲' },
    { value: 'chungnam', label: '충남', emoji: '🌾' },
    { value: 'jeonbuk', label: '전북', emoji: '🍚' },
    { value: 'jeonnam', label: '전남', emoji: '🌊' },
    { value: 'gyeongbuk', label: '경북', emoji: '🏔️' },
    { value: 'gyeongnam', label: '경남', emoji: '🌸' },
    { value: 'jeju', label: '제주', emoji: '🍊' }
  ];

  const handleNext = () => {
    if (!selectedRegion) {
      alert('지역을 선택해주세요.');
      return;
    }
    onNext(selectedRegion);
  };

  return (
    <div className="user-info-step-view">
      <DevPageIndicator pageNumber="5" />
      <button className="back-btn" onClick={onBack}>← 뒤로</button>
      
      <div className="step-container">
        <div className="step-header">
          <h1 className="step-title">어느 지역에 계신가요?</h1>
          <p className="step-subtitle">근처의 모임을 우선적으로 알려드려요</p>
        </div>

        <div className="regions-grid">
          {regions.map((region) => (
            <button
              key={region.value}
              className={`region-button ${selectedRegion === region.value ? 'selected' : ''}`}
              onClick={() => setSelectedRegion(region.value)}
            >
              <span className="region-emoji">{region.emoji}</span>
              <span className="region-label">{region.label}</span>
            </button>
          ))}
        </div>

        <div className="step-actions">
          <button 
            className="step-continue-btn" 
            onClick={handleNext}
            disabled={!selectedRegion}
          >
            다음으로
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegionSelectionView;