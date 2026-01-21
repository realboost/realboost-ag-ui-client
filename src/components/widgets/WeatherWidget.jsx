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
    return <Sun size={size} color="#fbbf24" />;
  }
  if (c.includes('rain') || c.includes('storm') || c.includes('drizzle')) {
    return <CloudRain size={size} color="#60a5fa" />;
  }
  return <Cloud size={size} color="#a0a0a0" />;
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Current Weather Card */}
      <div style={{ 
        background: 'linear-gradient(135deg, #0a0a0a 0%, #000000 100%)',
        borderRadius: '12px',
        padding: '1.5rem',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid #1a1a1a'
      }}>
        {/* Decorative gradient orb */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '160px',
          height: '160px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderRadius: '50%',
          filter: 'blur(40px)'
        }} />

        <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ddd', fontSize: '1rem', marginBottom: '0.5rem', fontWeight: '600' }}>
              <MapPin size={16} color="#ddd" />
              <span>{weatherData.location}</span>
            </div>
            <div style={{ fontSize: '3.75rem', fontWeight: '200', color: '#ffffff', lineHeight: 1 }}>
              {weatherData.current.temperature}°
            </div>
            <div style={{ color: '#e0e0e0', marginTop: '0.5rem', fontSize: '1rem' }}>
              {weatherData.current.condition}
            </div>
            <div style={{ color: '#999', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Feels like {weatherData.current.feelsLike}°
            </div>
          </div>

          <WeatherIcon condition={weatherData.current.condition} size={56} />
        </div>

        {/* Weather metrics */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(3, 1fr)', 
          gap: '1rem', 
          marginTop: '1.5rem', 
          paddingTop: '1.25rem', 
          borderTop: '1px solid rgba(255, 255, 255, 0.1)' 
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}>
              <Droplets size={18} color="#999" />
            </div>
            <div style={{ color: '#ffffff', fontSize: '0.875rem', fontWeight: '500' }}>{weatherData.current.humidity}%</div>
            <div style={{ color: '#777', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Humidity</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}>
              <Wind size={18} color="#999" />
            </div>
            <div style={{ color: '#ffffff', fontSize: '0.875rem', fontWeight: '500' }}>{weatherData.current.windSpeed} mph</div>
            <div style={{ color: '#777', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Wind</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}>
              <Thermometer size={18} color="#999" />
            </div>
            <div style={{ color: '#ffffff', fontSize: '0.875rem', fontWeight: '500' }}>{weatherData.current.feelsLike}°</div>
            <div style={{ color: '#777', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feels</div>
          </div>
        </div>
      </div>

      {/* Hourly Forecast Chart */}
      <div style={{ 
        background: '#0a0a0a',
        borderRadius: '12px',
        padding: '1rem',
        border: '1px solid #1a1a1a'
      }}>
        <div style={{ 
          color: '#ddd',
          fontSize: '0.875rem',
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          marginBottom: '0.75rem'
        }}>
          24-Hour Forecast
        </div>
        <ResponsiveContainer width="100%" height={100}>
          <AreaChart data={weatherData.hourly} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="hourlyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#999999" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#999999" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="hour"
              stroke="#333"
              tick={{ fill: '#999', fontSize: 9 }}
              tickFormatter={v => `${v}h`}
              interval={3}
            />
            <YAxis
              stroke="#333"
              tick={{ fill: '#999', fontSize: 9 }}
              tickFormatter={v => `${v}°`}
            />
            <Tooltip
              contentStyle={{
                background: '#1a1a1a',
                border: '1px solid #333',
                borderRadius: 8,
                fontSize: 11
              }}
              formatter={(value) => [`${Math.round(value)}°F`, 'Temp']}
              labelFormatter={(label) => `${label}:00`}
            />
            <Area
              type="monotone"
              dataKey="temp"
              stroke="#999"
              strokeWidth={2}
              fill="url(#hourlyGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* 7-Day Forecast */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.375rem' }}>
        {weatherData.daily.map((day, index) => (
          <div 
            key={index}
            style={{
              textAlign: 'center',
              padding: '0.625rem',
              borderRadius: '12px',
              transition: 'all 0.2s',
              background: index === 0 ? '#1a1a1a' : '#0a0a0a',
              border: index === 0 ? '1px solid #2a2a2a' : '1px solid #1a1a1a'
            }}
          >
            <div style={{ 
              fontSize: '0.875rem',
              fontWeight: '700',
              marginBottom: '0.5rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: index === 0 ? '#fff' : '#ddd'
            }}>
              {index === 0 ? 'Today' : day.day}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
              <WeatherIcon condition={day.condition} size={18} />
            </div>
            <div style={{ color: '#ffffff', fontSize: '0.875rem', fontWeight: '600', marginTop: '0.5rem' }}>{day.high}°</div>
            <div style={{ color: '#999', fontSize: '0.75rem' }}>{day.low}°</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeatherWidget;
