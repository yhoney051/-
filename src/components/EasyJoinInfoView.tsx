import React from 'react';
import './EasyJoinInfoView.css';
import DevPageIndicator from './DevPageIndicator';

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
      <DevPageIndicator pageNumber="2" />
      <div className="easy-join-info-container">
        <h1 className="easy-join-info-title">
          ⚡ 간편 참여
        </h1>
        
        <p className="easy-join-info-subtitle">
          지금은 취향만 저장해 두고 가세요. 근처에 모임이 있을 때 알려 드릴게요.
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