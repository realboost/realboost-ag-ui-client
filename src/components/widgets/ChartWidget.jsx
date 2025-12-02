import React from 'react';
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
import { TrendingUp } from 'lucide-react';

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
    <div className="bg-slate-900 border border-indigo-500/30 rounded-lg p-3 shadow-xl">
      <p className="text-slate-400 text-xs mb-2">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} className="text-sm" style={{ color: entry.color }}>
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
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis 
        dataKey="month" 
        stroke="#475569" 
        tick={{ fill: '#64748b', fontSize: 10 }} 
      />
      <YAxis 
        stroke="#475569" 
        tick={{ fill: '#64748b', fontSize: 10 }}
        tickFormatter={v => `$${(v/1000).toFixed(0)}k`}
      />
      <Tooltip content={<CustomTooltip />} />
      <Legend wrapperStyle={{ fontSize: 11 }} />
      <Line 
        type="monotone" 
        dataKey="revenue" 
        name="Revenue"
        stroke="#6366f1" 
        strokeWidth={2} 
        dot={{ fill: '#6366f1', r: 3 }} 
        activeDot={{ r: 5 }}
      />
      <Line 
        type="monotone" 
        dataKey="profit" 
        name="Profit"
        stroke="#10b981" 
        strokeWidth={2} 
        dot={{ fill: '#10b981', r: 3 }}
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
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis 
        dataKey="month" 
        stroke="#475569" 
        tick={{ fill: '#64748b', fontSize: 10 }} 
      />
      <YAxis 
        stroke="#475569" 
        tick={{ fill: '#64748b', fontSize: 10 }}
        tickFormatter={v => `$${(v/1000).toFixed(0)}k`}
      />
      <Tooltip content={<CustomTooltip />} />
      <Legend wrapperStyle={{ fontSize: 11 }} />
      <Bar 
        dataKey="revenue" 
        name="Revenue"
        fill="#6366f1" 
        radius={[4, 4, 0, 0]} 
      />
      <Bar 
        dataKey="expenses" 
        name="Expenses"
        fill="#ec4899" 
        radius={[4, 4, 0, 0]} 
      />
    </BarChart>
  </ResponsiveContainer>
);

/**
 * Pie Chart Variant
 */
const PieChartVariant = ({ data }) => (
  <div className="flex items-center gap-6">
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
            background: '#1e1e2e', 
            border: '1px solid #6366f1', 
            borderRadius: 8 
          }}
        />
      </PieChart>
    </ResponsiveContainer>
    
    <div className="flex-1 space-y-2">
      {data.map((item, index) => (
        <div key={index} className="flex items-center gap-3">
          <div 
            className="w-3 h-3 rounded" 
            style={{ background: item.color }} 
          />
          <span className="text-slate-400 text-xs flex-1">{item.name}</span>
          <span className="text-white text-xs font-medium">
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
          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis dataKey="month" stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} />
      <YAxis stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
      <Tooltip content={<CustomTooltip />} />
      <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#revenueGradient)" />
      <Area type="monotone" dataKey="profit" stroke="#10b981" fill="url(#profitGradient)" />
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
    <div className="space-y-4">
      {/* Main Chart */}
      <div className="bg-slate-900/60 rounded-xl p-5 border border-indigo-500/10">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-4">
          <TrendingUp size={14} />
          {data.title}
        </div>
        {data.subtitle && (
          <p className="text-slate-500 text-xs mb-4">{data.subtitle}</p>
        )}
        {renderChart()}
      </div>

      {/* Summary Stats */}
      {data.summary && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-900/60 rounded-xl p-4 border border-indigo-500/10 text-center">
            <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
              Total Revenue
            </div>
            <div className="text-lg font-semibold text-indigo-400">
              {formatCurrency(data.summary.totalRevenue)}
            </div>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-4 border border-indigo-500/10 text-center">
            <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
              Total Profit
            </div>
            <div className="text-lg font-semibold text-emerald-400">
              {formatCurrency(data.summary.totalProfit)}
            </div>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-4 border border-indigo-500/10 text-center">
            <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
              Growth
            </div>
            <div className="text-lg font-semibold text-amber-400">
              +{data.summary.growth}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChartWidget;
