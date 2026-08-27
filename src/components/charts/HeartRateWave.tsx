import React from 'react';

export const HeartRateWave: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '42px', display: 'flex', alignItems: 'center' }}>
      <svg width="100%" height="42" viewBox="0 0 200 42" preserveAspectRatio="none">
        {/* Shadow glow path */}
        <path
          d="M 0 22 L 30 22 L 45 8 L 60 36 L 75 14 L 90 26 L 105 22 L 130 22 L 145 6 L 160 38 L 175 18 L 190 22 L 200 22"
          fill="none"
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Core crisp wave path */}
        <path
          d="M 0 22 L 30 22 L 45 8 L 60 36 L 75 14 L 90 26 L 105 22 L 130 22 L 145 6 L 160 38 L 175 18 L 190 22 L 200 22"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
