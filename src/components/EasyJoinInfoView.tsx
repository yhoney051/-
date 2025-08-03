import React from 'react';
import './EasyJoinInfoView.css';

interface EasyJoinInfoViewProps {
  onNext: () => void;
  onBack: () => void;
  favoriteMovie?: string;
  favoriteArtist?: string;
}

const EasyJoinInfoView: React.FC<EasyJoinInfoViewProps> = ({
  onNext,
  onBack,
  favoriteMovie = '라라랜드',
  favoriteArtist = 'IU'
}) => {
  return (
    <div className="easy-join-info-view">
      <div className="easy-join-info-container">
        <h1 className="easy-join-info-title">
          ⚡ 간편 참여
        </h1>
        
        <p className="easy-join-info-subtitle">
          지금은 취향만 저장하고, 끌리는 금요일엔 버튼 한 번으로 합류해보세요!
        </p>

        <div className="easy-join-info-actions">
          <button className="easy-join-continue-btn" onClick={onNext}>
            계속하기
          </button>
          
          <button className="easy-join-back-btn" onClick={onBack}>
            이전으로
          </button>
        </div>
      </div>
    </div>
  );
};

export default EasyJoinInfoView;