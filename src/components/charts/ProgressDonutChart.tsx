import React, { useState } from 'react';

export interface DonutSegment {
  label: string;
  value: number; // percentage (0 - 100)
  color: string;
  count?: number;
}

interface ProgressDonutChartProps {
  title?: string;
  centerValue?: string;
  centerLabel?: string;
  segments?: DonutSegment[];
  period?: 'All-time' | 'This Month' | 'This Week';
  onPeriodChange?: (period: 'All-time' | 'This Month' | 'This Week') => void;
}

export const ProgressDonutChart: React.FC<ProgressDonutChartProps> = ({
  title = 'Member Transformation Goals',
  centerValue = '0%',
  centerLabel = 'ACTIVE TARGETS',
  segments = [],
  period: externalPeriod,
  onPeriodChange,
}) => {
  const [internalPeriod, setInternalPeriod] = useState<'All-time' | 'This Month' | 'This Week'>('All-time');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const activePeriod = externalPeriod || internalPeriod;

  const handleSelectPeriod = (newPeriod: 'All-time' | 'This Month' | 'This Week') => {
    setInternalPeriod(newPeriod);
    setDropdownOpen(false);
    if (onPeriodChange) {
      onPeriodChange(newPeriod);
    }
  };

  const size = 160;
  const strokeWidth = 22;
  const center = size / 2;
  const radius = center - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;

  // Calculate cumulative offsets for segments immutably
  const totalVal = segments.reduce((sum, s) => sum + Math.max(0, s.value || 0), 0) || 1;
  
  const computedSegments = segments.reduce<{
    runningOffset: number;
    items: Array<DonutSegment & { fraction: number; strokeDash: number; offset: number }>;
  }>(
    (acc, seg) => {
      const fraction = Math.max(0, seg.value) / totalVal;
      const strokeDash = fraction * circumference;
      const offset = -(acc.runningOffset * circumference);
      return {
        runningOffset: acc.runningOffset + fraction,
        items: [
          ...acc.items,
          {
            ...seg,
            fraction,
            strokeDash,
            offset,
          },
        ],
      };
    },
    { runningOffset: 0, items: [] }
  ).items;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="panel-header-row" style={{ position: 'relative' }}>
        <div className="panel-header-title">{title}</div>
        
        {/* Dynamic Period Dropdown Button */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="panel-filter-toggle"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >
            <span>{activePeriod}</span>
            <span style={{ fontSize: 9, transition: 'transform 0.2s', transform: dropdownOpen ? 'rotate(180deg)' : 'none' }}>▼</span>
          </button>

          {dropdownOpen && (
            <>
              <div
                style={{ position: 'fixed', inset: 0, zIndex: 90 }}
                onClick={() => setDropdownOpen(false)}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: 6,
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 10,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
                  zIndex: 100,
                  minWidth: 130,
                  overflow: 'hidden',
                }}
              >
                {(['All-time', 'This Month', 'This Week'] as const).map((opt) => (
                  <div
                    key={opt}
                    onClick={() => handleSelectPeriod(opt)}
                    style={{
                      padding: '8px 14px',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: activePeriod === opt ? 'rgba(0, 210, 180, 0.15)' : 'transparent',
                      color: activePeriod === opt ? 'var(--accent-teal)' : 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (activePeriod !== opt) {
                        e.currentTarget.style.background = 'var(--bg-card-hover)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activePeriod !== opt) {
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    <span>{opt}</span>
                    {activePeriod === opt && <span style={{ fontSize: 10 }}>✓</span>}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* SVG Donut */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '10px 0',
          position: 'relative',
        }}
      >
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
          {/* Background track circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={strokeWidth}
          />
          {computedSegments.map((seg, idx) => {
            if (seg.fraction <= 0) return null;

            return (
              <circle
                key={idx}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${seg.strokeDash} ${circumference}`}
                strokeDashoffset={seg.offset}
                strokeLinecap="round"
                style={{ transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
              />
            );
          })}
        </svg>

        {/* Center Text */}
        <div
          style={{
            position: 'absolute',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            {centerValue}
          </div>
          <div style={{ fontSize: 9.5, color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '0.6px', marginTop: 2 }}>
            {centerLabel}
          </div>
        </div>
      </div>

      {/* Dynamic Legend */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 12,
          marginTop: 12,
          flexWrap: 'wrap',
        }}
      >
        {segments.map((seg, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11,
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: seg.color }}></span>
            <span>
              {seg.label} ({Math.round(seg.value)}%{seg.count !== undefined ? ` • ${seg.count}` : ''})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};


