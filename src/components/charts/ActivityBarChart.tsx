import React, { useState } from 'react';

export interface ActivityBarItem {
  day: string;
  value: number;
  count?: string;
}

interface ActivityBarChartProps {
  title?: string;
  data?: ActivityBarItem[];
  weeklyData?: ActivityBarItem[];
  monthlyData?: ActivityBarItem[];
  yearlyData?: ActivityBarItem[];
  period?: 'Weekly' | 'Monthly' | 'Yearly';
  onPeriodChange?: (period: 'Weekly' | 'Monthly' | 'Yearly') => void;
}

export const ActivityBarChart: React.FC<ActivityBarChartProps> = ({
  title = 'Member Activity & Engagement',
  data,
  weeklyData,
  monthlyData,
  yearlyData,
  period: externalPeriod,
  onPeriodChange,
}) => {
  const [internalPeriod, setInternalPeriod] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Weekly');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activePeriod = externalPeriod || internalPeriod;

  const handleSelectPeriod = (newPeriod: 'Weekly' | 'Monthly' | 'Yearly') => {
    setInternalPeriod(newPeriod);
    setDropdownOpen(false);
    if (onPeriodChange) {
      onPeriodChange(newPeriod);
    }
  };

  const defaultWeekly: ActivityBarItem[] = [
    { day: 'Mon', value: 12, count: '12 Active' },
    { day: 'Tue', value: 18, count: '18 Active' },
    { day: 'Wed', value: 15, count: '15 Active' },
    { day: 'Thu', value: 26, count: '26 Active' },
    { day: 'Fri', value: 22, count: '22 Active' },
    { day: 'Sat', value: 31, count: '31 Active' },
    { day: 'Sun', value: 19, count: '19 Active' },
  ];

  const defaultMonthly: ActivityBarItem[] = [
    { day: 'Wk 1', value: 35, count: '35 Members' },
    { day: 'Wk 2', value: 42, count: '42 Members' },
    { day: 'Wk 3', value: 28, count: '28 Members' },
    { day: 'Wk 4', value: 50, count: '50 Members' },
  ];

  const defaultYearly: ActivityBarItem[] = [
    { day: 'Jan', value: 15, count: '15 Members' },
    { day: 'Feb', value: 24, count: '24 Members' },
    { day: 'Mar', value: 38, count: '38 Members' },
    { day: 'Apr', value: 29, count: '29 Members' },
    { day: 'May', value: 45, count: '45 Members' },
    { day: 'Jun', value: 52, count: '52 Members' },
    { day: 'Jul', value: 40, count: '40 Members' },
    { day: 'Aug', value: 58, count: '58 Members' },
    { day: 'Sep', value: 48, count: '48 Members' },
    { day: 'Oct', value: 62, count: '62 Members' },
    { day: 'Nov', value: 70, count: '70 Members' },
    { day: 'Dec', value: 65, count: '65 Members' },
  ];

  let chartData: ActivityBarItem[];
  if (activePeriod === 'Monthly') {
    chartData = monthlyData && monthlyData.length > 0 ? monthlyData : defaultMonthly;
  } else if (activePeriod === 'Yearly') {
    chartData = yearlyData && yearlyData.length > 0 ? yearlyData : defaultYearly;
  } else {
    chartData = (weeklyData && weeklyData.length > 0 ? weeklyData : (data && data.length > 0 ? data : defaultWeekly));
  }

  const rawMax = Math.max(...chartData.map((d) => d.value), 10);
  const maxValue = rawMax > 0 ? rawMax * 1.15 : 100;
  const chartHeight = 140;

  return (
    <div style={{ width: '100%' }}>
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
                  minWidth: 120,
                  overflow: 'hidden',
                }}
              >
                {(['Weekly', 'Monthly', 'Yearly'] as const).map((opt) => (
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

      {/* Bar Chart Area */}
      <div
        style={{
          height: chartHeight + 40,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          position: 'relative',
          paddingBottom: 24,
        }}
      >
        {/* Grid Guidelines */}
        <div
          style={{
            position: 'absolute',
            inset: '0 0 24px 0',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            pointerEvents: 'none',
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                borderBottom: '1px dashed var(--border-subtle)',
                width: '100%',
              }}
            />
          ))}
        </div>

        {/* Bars */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            height: chartHeight,
            position: 'relative',
            zIndex: 2,
            padding: '0 4px',
            gap: activePeriod === 'Yearly' ? 4 : 8,
          }}
        >
          {chartData.map((item, idx) => {
            const maxValInChart = Math.max(...chartData.map((d) => d.value));
            const barHeight = Math.max(4, (item.value / maxValue) * chartHeight);
            const isHovered = hoveredIdx === idx;
            const isPeak = maxValInChart > 0 && item.value === maxValInChart;

            return (
              <div
                key={item.day}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  cursor: 'pointer',
                  flex: 1,
                  position: 'relative',
                }}
              >
                {/* Tooltip */}
                {isHovered && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -32,
                      background: 'var(--bg-card)',
                      border: '1px solid var(--accent-teal)',
                      color: 'var(--text-primary)',
                      padding: '4px 8px',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 800,
                      whiteSpace: 'nowrap',
                      zIndex: 10,
                      boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
                    }}
                  >
                    {item.count || `${item.value} Members`}
                  </div>
                )}

                {/* The Bar */}
                <div
                  style={{
                    width: activePeriod === 'Yearly' ? '12px' : '18px',
                    height: `${barHeight}px`,
                    background: isPeak || isHovered
                      ? '#00d2b4'
                      : 'rgba(0, 210, 180, 0.65)',
                    borderRadius: '5px 5px 2px 2px',
                    boxShadow: isPeak || isHovered
                      ? '0 0 16px rgba(0, 210, 180, 0.5)'
                      : 'none',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                />

                {/* Day label */}
                <span
                  style={{
                    fontSize: activePeriod === 'Yearly' ? 9.5 : 11,
                    fontWeight: 700,
                    color: isHovered ? '#00d2b4' : 'var(--text-muted)',
                    marginTop: 8,
                    textAlign: 'center',
                  }}
                >
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
