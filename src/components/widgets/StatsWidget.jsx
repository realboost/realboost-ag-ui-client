import React, { useMemo } from 'react';
import { MotifCard } from '@ey-xd/motif-wc-react';
import {
  IconoirDollarCircle,
  IconoirUserCircle,
  IconoirStatsUpSquare,
  IconoirShoppingBag,
  IconoirActivity,
  IconoirArrowUpRight,
  IconoirArrowDownRight,
} from '@ey-xd/motif-icon';

/**
 * Map emoji icons to string keys for iconMap
 */
const mapEmojiToIcon = (emoji) => {
  const map = { '💰': 'dollar', '👥': 'users', '📈': 'trend', '🛒': 'cart' };
  return map[emoji] || 'activity';
};

/**
 * Normalize stats data from different sources
 */
const normalizeStatsData = (data) => {
  if (!data) return null;

  if (data.metrics && Array.isArray(data.metrics)) {
    return data;
  }

  if (data.cards && Array.isArray(data.cards)) {
    const metrics = data.cards.map((card, idx) => ({
      id: String(idx + 1),
      label: card.label,
      value: card.value,
      change: card.trend >= 0 ? `+${card.trend}%` : `${card.trend}%`,
      isPositive: card.trend >= 0,
      icon: mapEmojiToIcon(card.icon),
    }));
    return { metrics, period: 'Last 30 days' };
  }

  return null;
};

/**
 * Icon mapping for metric types
 */
const iconMap = {
  dollar: IconoirDollarCircle,
  users: IconoirUserCircle,
  trend: IconoirStatsUpSquare,
  cart: IconoirShoppingBag,
  activity: IconoirActivity,
};

/**
 * Single Metric Card Component
 */
const MetricCard = ({ metric }) => {
  const IconFunc = iconMap[metric.icon] || IconoirActivity;
  const TrendIconFunc = metric.isPositive ? IconoirArrowUpRight : IconoirArrowDownRight;

  return (
    <MotifCard>
      <div slot="body" style={{ padding: '1.25rem' }}>
        {/* Header with icon and trend */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '8px', 
            backgroundColor: 'var(--motif-color-primary-light, #e3f2fd)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span dangerouslySetInnerHTML={{ __html: IconFunc({ size: "20" }) }} style={{ color: 'var(--motif-color-primary, #2e2e38)', display: 'inline-flex' }} />
          </div>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            padding: '0.25rem 0.5rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 600,
            backgroundColor: metric.isPositive 
              ? 'var(--motif-color-success-light, #e8f5e9)' 
              : 'var(--motif-color-error-light, #ffebee)',
            color: metric.isPositive 
              ? 'var(--motif-color-success, #4caf50)' 
              : 'var(--motif-color-error, #f44336)'
          }}>
            <span dangerouslySetInnerHTML={{ __html: TrendIconFunc({ size: "14" }) }} style={{ display: 'inline-flex' }} />
            <span>{metric.change}</span>
          </div>
        </div>

        {/* Label */}
        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--motif-color-text-secondary, #666)', marginBottom: '0.25rem' }}>
          {metric.label}
        </div>

        {/* Value */}
        <div style={{ fontSize: '1.75rem', fontWeight: 600 }}>
          {metric.value}
        </div>

        {/* Description */}
        {metric.description && (
          <div style={{ fontSize: '0.75rem', color: 'var(--motif-color-text-secondary, #666)', marginTop: '0.5rem' }}>
            {metric.description}
          </div>
        )}
      </div>
    </MotifCard>
  );
};

/**
 * Stats Widget Component
 */
const StatsWidget = ({ data }) => {
  const normalizedData = useMemo(() => normalizeStatsData(data), [data]);

  if (!normalizedData?.metrics?.length) {
    return (
      <MotifCard>
        <div slot="body" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
            <span dangerouslySetInnerHTML={{ __html: IconoirActivity({ size: "32" }) }} style={{ color: 'var(--motif-color-text-secondary, #666)', display: 'inline-flex' }} />
          </div>
          <p style={{ color: 'var(--motif-color-text-secondary, #666)', fontSize: '0.875rem' }}>
            No stats data available
          </p>
        </div>
      </MotifCard>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
        {normalizedData.metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      {/* Period indicator */}
      {normalizedData.period && (
        <div style={{ 
          backgroundColor: 'var(--motif-color-surface-subtle, #f9f9f9)',
          borderRadius: '8px',
          padding: '0.75rem 1rem',
          border: '1px solid var(--motif-color-border, #e0e0e0)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.875rem'
        }}>
          <span style={{ color: 'var(--motif-color-text-secondary, #666)' }}>
            Showing data for: <span style={{ color: 'var(--motif-color-text, #000)', fontWeight: 500 }}>{normalizedData.period}</span>
          </span>
          {normalizedData.lastUpdated && (
            <span style={{ fontSize: '0.75rem', color: 'var(--motif-color-text-secondary, #666)' }}>
              Updated: {new Date(normalizedData.lastUpdated).toLocaleTimeString()}
            </span>
          )}
        </div>
      )}

      {/* Quick insights */}
      <MotifCard>
        <div slot="body" style={{ padding: '1rem', backgroundColor: 'var(--motif-color-info-light, #e3f2fd)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--motif-color-primary, #2e2e38)', marginBottom: '0.5rem' }}>
            <span dangerouslySetInnerHTML={{ __html: IconoirActivity({ size: "16" }) }} style={{ display: 'inline-flex' }} />
            Quick Insights
          </div>
          <ul style={{ fontSize: '0.875rem', color: 'var(--motif-color-text-secondary, #666)', margin: 0, paddingLeft: '1.25rem' }}>
            <li>Revenue is trending {normalizedData.metrics[0]?.isPositive ? 'up' : 'down'} compared to last period</li>
            <li>User engagement has {normalizedData.metrics[1]?.isPositive ? 'increased' : 'decreased'} significantly</li>
            <li>Consider optimizing conversion funnel for better results</li>
          </ul>
        </div>
      </MotifCard>
    </div>
  );
};

export default StatsWidget;
