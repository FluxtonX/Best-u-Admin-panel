import React from 'react';

interface RadialProgressProps {
  value: number; // 0 to 100
  label: string;
  sublabel?: string;
  size?: number;
  stroke?: number;
  color?: string;
}

export const RadialProgress: React.FC<RadialProgressProps> = ({
  value,
  label,
  sublabel,
  size = 72,
  stroke = 7,
  color = '#ffffff',
}) => {
  const center = size / 2;
  const radius = center - stroke / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedVal = Math.min(100, Math.max(0, isNaN(value) ? 0 : value));
  const progressDash = (clampedVal / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="transparent"
          stroke="rgba(255, 255, 255, 0.2)"
          strokeWidth={stroke}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${progressDash} ${circumference}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          textAlign: 'center',
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ fontSize: size < 70 ? 11 : 13, fontWeight: 900, color: '#fff', lineHeight: 1.1 }}>
          {label}
        </div>
        {sublabel && (
          <div style={{ fontSize: 8, opacity: 0.9, fontWeight: 800, letterSpacing: '0.4px', marginTop: 1 }}>
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
};

