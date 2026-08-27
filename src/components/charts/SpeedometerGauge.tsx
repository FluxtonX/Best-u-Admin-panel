import React from 'react';

interface SpeedometerGaugeProps {
  value?: number; // 0 to 100
  label?: string;
}

export const SpeedometerGauge: React.FC<SpeedometerGaugeProps> = ({
  value = 100,
  label = 'Queue Cleared',
}) => {
  // Semi-circle arc: r=40, arc length for 180deg = PI * 40 ≈ 125.66
  const r = 40;
  const c = Math.PI * r;
  const clampedVal = Math.min(100, Math.max(0, value));
  const progressDash = (clampedVal / 100) * c;

  // Needle angle from -90deg (0%) to +90deg (100%)
  const needleAngle = -90 + (clampedVal / 100) * 180;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
      <svg width="110" height="60" viewBox="0 0 110 60" style={{ overflow: 'visible' }}>
        {/* Background track arc */}
        <path
          d="M 15 55 A 40 40 0 0 1 95 55"
          fill="none"
          stroke="rgba(255, 255, 255, 0.2)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Active progress arc */}
        <path
          d="M 15 55 A 40 40 0 0 1 95 55"
          fill="none"
          stroke="#ffffff"
          strokeWidth="8"
          strokeDasharray={`${progressDash} ${c}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
        {/* Dynamic Needle indicator */}
        <g
          style={{
            transformOrigin: '55px 55px',
            transform: `rotate(${needleAngle}deg)`,
            transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <line
            x1="55"
            y1="55"
            x2="55"
            y2="22"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
        <circle cx="55" cy="55" r="4.5" fill="#ffffff" />
      </svg>
      <div
        style={{
          fontSize: 10,
          fontWeight: 800,
          marginTop: -2,
          color: '#ffffff',
          letterSpacing: '0.3px',
          textAlign: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
    </div>
  );
};

