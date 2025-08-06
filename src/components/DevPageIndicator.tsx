import React from 'react';

interface DevPageIndicatorProps {
  pageNumber: string;
  pageName?: string;
}

const DevPageIndicator: React.FC<DevPageIndicatorProps> = ({ pageNumber, pageName }) => {
  // 개발 환경에서만 표시
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      background: 'rgba(255, 0, 0, 0.8)',
      color: 'white',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: 'bold',
      zIndex: 9999,
      fontFamily: 'monospace',
      border: '1px solid #fff'
    }}>
      #{pageNumber}{pageName ? ` ${pageName}` : ''}
    </div>
  );
};

export default DevPageIndicator;