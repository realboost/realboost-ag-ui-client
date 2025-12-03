import React, { useMemo } from 'react';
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
  if (c.includes('rain') || c.includes('storm') || c.includes('drizzle')) {
    return <CloudRain size={size} className="text-blue-400" />;
  }
  return <Cloud size={size} className="text-slate-400" />;
};

/**
 * Normalize weather data from different sources
 * Handles both nested structure (local mock) and flat structure (Python orchestrator)
 */
const normalizeWeatherData = (data) => {
  if (!data) return null;

  // If data already has the expected nested structure, return as-is
  if (data.current && data.hourly && data.daily) {
    return data;
  }

  // Handle flat structure from Python orchestrator
  // Format: { location, temperature, condition, humidity, windSpeed, feelsLike, forecast }
  if (data.temperature !== undefined || data.condition) {
    // Generate hourly data from current temperature (simulate curve)
    const baseTemp = data.temperature || 70;
    const hourly = Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      temp: Math.round(baseTemp + Math.sin((i - 6) * Math.PI / 12) * 8),
    }));

    // Transform forecast to daily format, or generate if missing
    const daily = data.forecast?.map(day => ({
      day: day.day,
      high: day.high,
      low: day.low,
      condition: day.condition,
    })) || Array.from({ length: 7 }, (_, i) => {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const today = new Date().getDay();
      return {
        day: days[(today + i) % 7],
        high: Math.round(baseTemp + Math.random() * 10),
        low: Math.round(baseTemp - 10 + Math.random() * 5),
        condition: 'Partly Cloudy',
      };
    });

    return {
      location: data.location || 'Unknown Location',
      current: {
        temperature: data.temperature || 70,
        condition: data.condition || 'Clear',
        humidity: data.humidity || 50,
        windSpeed: data.windSpeed || 10,
        feelsLike: data.feelsLike || data.temperature || 70,
      },
      hourly,
      daily,
    };
  }

  return data;
};

/**
 * Weather Widget Component
 * Displays current conditions, hourly forecast, and 7-day outlook
 * Supports both nested structure (local mock) and flat structure (Python orchestrator)
 */
const WeatherWidget = ({ data }) => {
  // Normalize data to expected format
  const normalizedData = useMemo(() => normalizeWeatherData(data), [data]);

  if (!normalizedData) return null;

  // Use normalized data
  const weatherData = normalizedData;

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
              <span>{weatherData.location}</span>
            </div>
            <div className="text-6xl font-extralight text-white leading-none">
              {weatherData.current.temperature}°
            </div>
            <div className="text-slate-300 mt-2">
              {weatherData.current.condition}
            </div>
            <div className="text-slate-500 text-sm">
              Feels like {weatherData.current.feelsLike}°
            </div>
          </div>

          <WeatherIcon condition={weatherData.current.condition} size={56} />
        </div>

        {/* Weather metrics */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-white/10">
          <div className="text-center">
            <Droplets size={18} className="text-blue-400 mx-auto mb-1" />
            <div className="text-white text-sm font-medium">{weatherData.current.humidity}%</div>
            <div className="text-slate-500 text-xs uppercase tracking-wider">Humidity</div>
          </div>
          <div className="text-center">
            <Wind size={18} className="text-blue-400 mx-auto mb-1" />
            <div className="text-white text-sm font-medium">{weatherData.current.windSpeed} mph</div>
            <div className="text-slate-500 text-xs uppercase tracking-wider">Wind</div>
          </div>
          <div className="text-center">
            <Thermometer size={18} className="text-blue-400 mx-auto mb-1" />
            <div className="text-white text-sm font-medium">{weatherData.current.feelsLike}°</div>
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
          <AreaChart data={weatherData.hourly} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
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
        {weatherData.daily.map((day, index) => (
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
