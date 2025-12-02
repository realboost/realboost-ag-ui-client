import React from 'react';
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  TrendingDown,
  ShoppingCart, 
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

/**
 * Icon mapping for metric types
 */
const iconMap = {
  dollar: DollarSign,
  users: Users,
  trend: TrendingUp,
  cart: ShoppingCart,
  activity: Activity,
};

/**
 * Single Metric Card Component
 */
const MetricCard = ({ metric }) => {
  const Icon = iconMap[metric.icon] || Activity;
  const TrendIcon = metric.isPositive ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="bg-slate-900/60 rounded-xl p-5 border border-indigo-500/10 hover:border-indigo-500/20 transition-all">
      {/* Header with icon and trend */}
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-indigo-500/15 flex items-center justify-center">
          <Icon size={20} className="text-indigo-400" />
        </div>
        
        <div className={`
          flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold
          ${metric.isPositive 
            ? 'bg-emerald-500/15 text-emerald-400' 
            : 'bg-red-500/15 text-red-400'
          }
        `}>
          <TrendIcon size={14} />
          <span>{metric.change}</span>
        </div>
      </div>

      {/* Label */}
      <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
        {metric.label}
      </div>

      {/* Value */}
      <div className="text-white text-2xl font-semibold">
        {metric.value}
      </div>

      {/* Description */}
      {metric.description && (
        <div className="text-slate-600 text-xs mt-2">
          {metric.description}
        </div>
      )}
    </div>
  );
};

/**
 * Stats Widget Component
 * Displays KPI dashboard with multiple metric cards
 */
const StatsWidget = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-4">
      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4">
        {data.metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      {/* Period indicator */}
      {data.period && (
        <div className="bg-slate-900/40 rounded-lg px-4 py-3 border border-slate-800 flex items-center justify-between">
          <span className="text-slate-500 text-sm">
            Showing data for: <span className="text-slate-300">{data.period}</span>
          </span>
          {data.lastUpdated && (
            <span className="text-slate-600 text-xs">
              Updated: {new Date(data.lastUpdated).toLocaleTimeString()}
            </span>
          )}
        </div>
      )}

      {/* Quick insights */}
      <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-xl p-4 border border-indigo-500/20">
        <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium mb-2">
          <Activity size={16} />
          Quick Insights
        </div>
        <ul className="text-slate-400 text-sm space-y-1">
          <li>• Revenue is trending {data.metrics[0]?.isPositive ? 'up' : 'down'} compared to last period</li>
          <li>• User engagement has {data.metrics[1]?.isPositive ? 'increased' : 'decreased'} significantly</li>
          <li>• Consider optimizing conversion funnel for better results</li>
        </ul>
      </div>
    </div>
  );
};

export default StatsWidget;
