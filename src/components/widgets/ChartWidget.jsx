import React from 'react';
import { MotifCard, MotifBadge } from '@ey-xd/motif-wc-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  AreaChart,
  Area,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { IconoirStatsUpSquare } from '@ey-xd/motif-icon';

/**
 * Format currency values for display
 */
const formatCurrency = (value) => {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value}`;
};

/**
 * Custom tooltip component
 */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  
  return (
    <div style={{ 
      backgroundColor: 'var(--motif-color-surface, #fff)',
      border: '1px solid var(--motif-color-border, #e0e0e0)',
      borderRadius: '8px',
      padding: '0.75rem',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    }}>
      <p style={{ fontSize: '0.75rem', color: 'var(--motif-color-text-secondary, #666)', marginBottom: '0.5rem' }}>
        {label}
      </p>
      {payload.map((entry, index) => (
        <p key={index} style={{ fontSize: '0.875rem', color: entry.color, margin: 0 }}>
          {entry.name}: {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
};

/**
 * Line Chart Variant
 */
const LineChartVariant = ({ data }) => (
  <ResponsiveContainer width="100%" height={200}>
    <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="var(--motif-color-border, #e0e0e0)" />
      <XAxis 
        dataKey="month" 
        stroke="var(--motif-color-text-secondary, #666)" 
        tick={{ fill: 'var(--motif-color-text-secondary, #666)', fontSize: 10 }} 
      />
      <YAxis 
        stroke="var(--motif-color-text-secondary, #666)" 
        tick={{ fill: 'var(--motif-color-text-secondary, #666)', fontSize: 10 }}
        tickFormatter={v => `$${(v/1000).toFixed(0)}k`}
      />
      <Tooltip content={<CustomTooltip />} />
      <Legend wrapperStyle={{ fontSize: 11 }} />
      <Line 
        type="monotone" 
        dataKey="revenue" 
        name="Revenue"
        stroke="var(--motif-color-primary, #2e2e38)" 
        strokeWidth={2} 
        dot={{ fill: 'var(--motif-color-primary, #2e2e38)', r: 3 }} 
        activeDot={{ r: 5 }}
      />
      <Line 
        type="monotone" 
        dataKey="profit" 
        name="Profit"
        stroke="var(--motif-color-success, #4caf50)" 
        strokeWidth={2} 
        dot={{ fill: 'var(--motif-color-success, #4caf50)', r: 3 }}
        activeDot={{ r: 5 }}
      />
    </LineChart>
  </ResponsiveContainer>
);

/**
 * Bar Chart Variant
 */
const BarChartVariant = ({ data }) => (
  <ResponsiveContainer width="100%" height={200}>
    <BarChart data={data.slice(0, 6)} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="var(--motif-color-border, #e0e0e0)" />
      <XAxis 
        dataKey="month" 
        stroke="var(--motif-color-text-secondary, #666)" 
        tick={{ fill: 'var(--motif-color-text-secondary, #666)', fontSize: 10 }} 
      />
      <YAxis 
        stroke="var(--motif-color-text-secondary, #666)" 
        tick={{ fill: 'var(--motif-color-text-secondary, #666)', fontSize: 10 }}
        tickFormatter={v => `$${(v/1000).toFixed(0)}k`}
      />
      <Tooltip content={<CustomTooltip />} />
      <Legend wrapperStyle={{ fontSize: 11 }} />
      <Bar 
        dataKey="revenue" 
        name="Revenue"
        fill="var(--motif-color-primary, #2e2e38)" 
        radius={[4, 4, 0, 0]} 
      />
      <Bar 
        dataKey="expenses" 
        name="Expenses"
        fill="var(--motif-color-error, #f44336)" 
        radius={[4, 4, 0, 0]} 
      />
    </BarChart>
  </ResponsiveContainer>
);

/**
 * Pie Chart Variant
 */
const PieChartVariant = ({ data }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
    <ResponsiveContainer width="50%" height={180}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={40}
          outerRadius={70}
          dataKey="value"
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip 
          formatter={(value) => formatCurrency(value)}
          contentStyle={{ 
            background: 'var(--motif-color-surface, #fff)', 
            border: '1px solid var(--motif-color-border, #e0e0e0)', 
            borderRadius: 8 
          }}
        />
      </PieChart>
    </ResponsiveContainer>
    
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {data.map((item, index) => (
        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div 
            style={{ 
              width: '12px', 
              height: '12px', 
              borderRadius: '4px',
              background: item.color 
            }} 
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--motif-color-text-secondary, #666)', flex: 1 }}>
            {item.name}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>
            {formatCurrency(item.value)}
          </span>
        </div>
      ))}
    </div>
  </div>
);

/**
 * Area Chart Variant
 */
const AreaChartVariant = ({ data }) => (
  <ResponsiveContainer width="100%" height={200}>
    <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
      <defs>
        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="var(--motif-color-primary, #2e2e38)" stopOpacity={0.3} />
          <stop offset="95%" stopColor="var(--motif-color-primary, #2e2e38)" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="var(--motif-color-success, #4caf50)" stopOpacity={0.3} />
          <stop offset="95%" stopColor="var(--motif-color-success, #4caf50)" stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="var(--motif-color-border, #e0e0e0)" />
      <XAxis dataKey="month" stroke="var(--motif-color-text-secondary, #666)" tick={{ fill: 'var(--motif-color-text-secondary, #666)', fontSize: 10 }} />
      <YAxis stroke="var(--motif-color-text-secondary, #666)" tick={{ fill: 'var(--motif-color-text-secondary, #666)', fontSize: 10 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
      <Tooltip content={<CustomTooltip />} />
      <Area type="monotone" dataKey="revenue" stroke="var(--motif-color-primary, #2e2e38)" fill="url(#revenueGradient)" />
      <Area type="monotone" dataKey="profit" stroke="var(--motif-color-success, #4caf50)" fill="url(#profitGradient)" />
    </AreaChart>
  </ResponsiveContainer>
);

/**
 * Chart Widget Component
 * Renders different chart types based on variant prop
 */
const ChartWidget = ({ data, variant = 'line' }) => {
  if (!data) return null;

  const renderChart = () => {
    switch (variant) {
      case 'bar':
        return <BarChartVariant data={data.data} />;
      case 'pie':
        return <PieChartVariant data={data.pieData} />;
      case 'area':
        return <AreaChartVariant data={data.data} />;
      case 'line':
      default:
        return <LineChartVariant data={data.data} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Main Chart */}
      <MotifCard>
        <div slot="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span dangerouslySetInnerHTML={{ __html: IconoirStatsUpSquare({ size: "16" }) }} style={{ color: 'var(--motif-color-primary, #2e2e38)', display: 'inline-flex' }} />
            <span style={{ fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--motif-color-primary, #2e2e38)' }}>
              {data.title}
            </span>
          </div>
          {data.subtitle && (
            <p style={{ fontSize: '0.75rem', color: 'var(--motif-color-text-secondary, #666)', margin: '0.5rem 0 0 0' }}>
              {data.subtitle}
            </p>
          )}
        </div>
        <div slot="body">
          {renderChart()}
        </div>
      </MotifCard>

      {/* Summary Stats */}
      {data.summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
          <MotifCard>
            <div slot="body" style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)', marginBottom: '0.5rem' }}>
                Total Revenue
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--motif-color-primary, #2e2e38)' }}>
                {formatCurrency(data.summary.totalRevenue)}
              </div>
            </div>
          </MotifCard>
          <MotifCard>
            <div slot="body" style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)', marginBottom: '0.5rem' }}>
                Total Profit
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--motif-color-success, #4caf50)' }}>
                {formatCurrency(data.summary.totalProfit)}
              </div>
            </div>
          </MotifCard>
          <MotifCard>
            <div slot="body" style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--motif-color-text-secondary, #666)', marginBottom: '0.5rem' }}>
                Growth
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--motif-color-warning, #ff9800)' }}>
                +{data.summary.growth}%
              </div>
            </div>
          </MotifCard>
        </div>
      )}
    </div>
  );
};

export default ChartWidget;
