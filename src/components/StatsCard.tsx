import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  iconBg: string;
  trend?: string;
  trendPositive?: boolean;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconBg,
  trend,
  trendPositive = true,
}) => {
  return (
    <div className="metric-card">
      <div className="metric-info">
        <h4>{title}</h4>
        <div className="metric-number">{value}</div>
        {subtitle && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
            {subtitle}
          </div>
        )}
        {trend && (
          <div
            className="metric-badge"
            style={{
              background: trendPositive ? 'var(--success-subtle)' : 'var(--danger-subtle)',
              color: trendPositive ? 'var(--success)' : 'var(--danger)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            {trendPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {trend}
          </div>
        )}
      </div>
      <div className="metric-icon-box" style={{ background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </div>
    </div>
  );
};

