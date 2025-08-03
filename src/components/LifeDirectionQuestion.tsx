import React, { useState, useEffect } from 'react';
import './LifeDirectionQuestion.css';
import { AuthService } from '../lib/auth';
import { LifeDirection } from '../lib/supabase';
import DevPageIndicator from './DevPageIndicator';

interface LifeDirectionOption {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
}

interface LifeDirectionQuestionProps {
  onAnswer: (questionId: string, answer: any) => void;
  initialValue?: LifeDirectionOption;
}

const LifeDirectionQuestion: React.FC<LifeDirectionQuestionProps> = ({ onAnswer, initialValue }) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [options, setOptions] = useState<LifeDirection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 가치관 데이터 로드
  useEffect(() => {
    const loadLifeDirections = async () => {
      try {
        const directions = await AuthService.getLifeDirections();
        setOptions(directions);
      } catch (error) {
        console.error('가치관 목록 로드 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLifeDirections();
  }, []);

  // 초기값 설정
  useEffect(() => {
    if (initialValue) {
      setSelectedOption(initialValue.id);
    }
  }, [initialValue]);

  const handleOptionSelect = (optionId: number) => {
    setSelectedOption(optionId);
    // 카드 선택 시 즉시 다음 단계로 이동
    const selectedOptionData = options.find(option => option.id === optionId);
    if (selectedOptionData) {
      onAnswer('lifeDirection', selectedOptionData);
    }
  };

  return (
    <div className="life-direction-question">
      <DevPageIndicator pageNumber="1" pageName="가치관선택" />
      <div className="question-header">
        <h2 className="question-title">
          Q. 당신이 가장 중요하게 생각하는 삶의 방향은?
        </h2>
        <p className="question-subtitle">
          가장 나다운 선택을 골라주세요.
        </p>
      </div>

      <div className="options-container">
        {isLoading ? (
          <div style={{textAlign: 'center', padding: '2rem'}}>
            가치관 목록을 불러오는 중...
          </div>
        ) : (
          options.map((option, index) => (
          <div
            key={option.id}
            className={`option-card ${selectedOption === option.id ? 'selected' : ''}`}
            onClick={() => handleOptionSelect(option.id)}
            style={{ '--animation-delay': `${index * 0.1}s` } as React.CSSProperties}
          >
            <div className="option-icon-category">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', width: '100%' }}>
                <span className="option-icon">{option.icon}</span>
                <span className="option-category">{option.category}</span>
              </div>
              <div className="option-checkbox">
                {selectedOption === option.id && (
                  <div className="checkmark">✓</div>
                )}
              </div>
            </div>
            <div className="option-content">
              <h3 className="option-title">{option.title}</h3>
              <p className="option-description">{option.description}</p>
            </div>
          </div>
        ))
        )}
      </div>

    </div>
  );
};

export default LifeDirectionQuestion; 