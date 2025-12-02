import React from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip 
} from 'recharts';
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  Wind, 
  Droplets, 
  Thermometer, 
  MapPin 
} from 'lucide-react';

/**
 * Weather condition icon selector
 */
const WeatherIcon = ({ condition, size = 48 }) => {
  const c = (condition || '').toLowerCase();
  
  if (c.includes('sun') || c.includes('clear')) {
    return <Sun size={size} className="text-yellow-400" />;
  }
  if (c.includes('rain') || c.includes('storm')) {
    return <CloudRain size={size} className="text-blue-400" />;
  }
  return <Cloud size={size} className="text-slate-400" />;
};

/**
 * Weather Widget Component
 * Displays current conditions, hourly forecast, and 7-day outlook
 */
const WeatherWidget = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-4">
      {/* Current Weather Card */}
      <div className="bg-gradient-to-br from-blue-900/60 to-slate-900 rounded-2xl p-6 relative overflow-hidden">
        {/* Decorative gradient orb */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full blur-2xl" />
        
        <div className="relative flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-sm mb-1">
              <MapPin size={14} />
              <span>{data.location}</span>
            </div>
            <div className="text-6xl font-extralight text-white leading-none">
              {data.current.temperature}°
            </div>
            <div className="text-slate-300 mt-2">
              {data.current.condition}
            </div>
            <div className="text-slate-500 text-sm">
              Feels like {data.current.feelsLike}°
            </div>
          </div>
          
          <WeatherIcon condition={data.current.condition} size={56} />
        </div>

        {/* Weather metrics */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-white/10">
          <div className="text-center">
            <Droplets size={18} className="text-blue-400 mx-auto mb-1" />
            <div className="text-white text-sm font-medium">{data.current.humidity}%</div>
            <div className="text-slate-500 text-xs uppercase tracking-wider">Humidity</div>
          </div>
          <div className="text-center">
            <Wind size={18} className="text-blue-400 mx-auto mb-1" />
            <div className="text-white text-sm font-medium">{data.current.windSpeed} mph</div>
            <div className="text-slate-500 text-xs uppercase tracking-wider">Wind</div>
          </div>
          <div className="text-center">
            <Thermometer size={18} className="text-blue-400 mx-auto mb-1" />
            <div className="text-white text-sm font-medium">{data.current.feelsLike}°</div>
            <div className="text-slate-500 text-xs uppercase tracking-wider">Feels</div>
          </div>
        </div>
      </div>

      {/* Hourly Forecast Chart */}
      <div className="bg-slate-900/60 rounded-xl p-4 border border-indigo-500/10">
        <div className="text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3">
          24-Hour Forecast
        </div>
        <ResponsiveContainer width="100%" height={100}>
          <AreaChart data={data.hourly} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="hourlyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="hour" 
              stroke="#475569" 
              tick={{ fill: '#64748b', fontSize: 9 }} 
              tickFormatter={v => `${v}h`}
              interval={3}
            />
            <YAxis 
              stroke="#475569" 
              tick={{ fill: '#64748b', fontSize: 9 }}
              tickFormatter={v => `${v}°`}
            />
            <Tooltip 
              contentStyle={{ 
                background: '#1e1e2e', 
                border: '1px solid #6366f1', 
                borderRadius: 8,
                fontSize: 11
              }}
              formatter={(value) => [`${Math.round(value)}°F`, 'Temp']}
              labelFormatter={(label) => `${label}:00`}
            />
            <Area 
              type="monotone" 
              dataKey="temp" 
              stroke="#6366f1" 
              strokeWidth={2} 
              fill="url(#hourlyGradient)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* 7-Day Forecast */}
      <div className="grid grid-cols-7 gap-1.5">
        {data.daily.map((day, index) => (
          <div 
            key={index}
            className={`text-center p-2.5 rounded-xl transition-all ${
              index === 0 
                ? 'bg-indigo-500/20 border border-indigo-500/30' 
                : 'bg-slate-900/40 hover:bg-slate-900/60'
            }`}
          >
            <div className={`text-xs font-semibold mb-2 ${
              index === 0 ? 'text-indigo-400' : 'text-slate-500'
            }`}>
              {index === 0 ? 'Today' : day.day}
            </div>
            <WeatherIcon condition={day.condition} size={18} />
            <div className="text-white text-sm font-semibold mt-2">{day.high}°</div>
            <div className="text-slate-500 text-xs">{day.low}°</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeatherWidget;
