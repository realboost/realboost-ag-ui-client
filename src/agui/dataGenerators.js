/**
 * Data Generators for Widget Components
 * 
 * These functions generate realistic mock data for each widget type.
 * In production, this data would come from actual API calls via A2A agents.
 */

// Utility: Random number in range
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Utility: Random float with decimals
const randFloat = (min, max, decimals = 1) => 
  (Math.random() * (max - min) + min).toFixed(decimals);

/**
 * Generate weather data
 */
export const generateWeatherData = (location) => {
  const conditions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain', 'Clear', 'Overcast'];
  const temp = rand(55, 92);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return {
    location,
    current: {
      temperature: temp,
      feelsLike: temp + rand(-5, 5),
      condition: conditions[rand(0, conditions.length - 1)],
      humidity: rand(30, 80),
      windSpeed: rand(3, 28),
      windDirection: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][rand(0, 7)],
      uvIndex: rand(0, 11),
      pressure: randFloat(29.5, 30.5),
    },
    hourly: Array.from({ length: 24 }, (_, hour) => ({
      hour,
      temp: Math.round(temp + Math.sin(hour / 3.8) * 10 + rand(-3, 3)),
      precipitation: rand(0, 40),
    })),
    daily: Array.from({ length: 7 }, (_, dayOffset) => {
      const date = new Date();
      date.setDate(date.getDate() + dayOffset);
      return {
        day: days[date.getDay()],
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        high: temp + rand(0, 10),
        low: temp - rand(8, 18),
        condition: conditions[rand(0, conditions.length - 1)],
        precipitation: rand(0, 100),
      };
    }),
  };
};

/**
 * Generate chart/analytics data
 */
export const generateChartData = (variant) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return {
    title: 'Revenue Analytics',
    subtitle: '12-month performance overview',
    data: months.map(month => ({
      month,
      revenue: rand(28000, 85000),
      profit: rand(10000, 38000),
      expenses: rand(15000, 45000),
      orders: rand(150, 450),
    })),
    pieData: [
      { name: 'Product A', value: rand(4000, 6000), color: '#6366f1' },
      { name: 'Product B', value: rand(2800, 4200), color: '#8b5cf6' },
      { name: 'Product C', value: rand(2200, 3500), color: '#a855f7' },
      { name: 'Services', value: rand(1800, 2800), color: '#d946ef' },
      { name: 'Other', value: rand(1000, 1800), color: '#ec4899' },
    ],
    summary: {
      totalRevenue: rand(500000, 750000),
      totalProfit: rand(150000, 280000),
      avgMonthly: rand(40000, 60000),
      growth: randFloat(5, 18),
    },
  };
};

/**
 * Generate poll data
 */
export const generatePollData = () => {
  return {
    question: "What's your preferred frontend stack for 2025?",
    description: 'Vote for your favorite technology combination',
    options: [
      { id: 1, label: 'React + TypeScript', votes: rand(280, 420), color: '#6366f1' },
      { id: 2, label: 'Vue 3 + Nuxt', votes: rand(140, 260), color: '#10b981' },
      { id: 3, label: 'Svelte + SvelteKit', votes: rand(100, 200), color: '#f59e0b' },
      { id: 4, label: 'Next.js + tRPC', votes: rand(200, 340), color: '#ec4899' },
      { id: 5, label: 'Solid + Astro', votes: rand(60, 150), color: '#8b5cf6' },
      { id: 6, label: 'Angular + NgRx', votes: rand(80, 180), color: '#06b6d4' },
    ],
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };
};

/**
 * Generate dashboard stats/KPI data
 */
export const generateStatsData = () => {
  return {
    metrics: [
      {
        id: 'revenue',
        label: 'Total Revenue',
        value: `$${rand(650, 950)}K`,
        rawValue: rand(650000, 950000),
        change: `+${randFloat(6, 18)}%`,
        isPositive: true,
        icon: 'dollar',
        description: 'Total revenue this quarter',
      },
      {
        id: 'users',
        label: 'Active Users',
        value: `${randFloat(18, 35, 1)}K`,
        rawValue: rand(18000, 35000),
        change: `+${randFloat(4, 14)}%`,
        isPositive: true,
        icon: 'users',
        description: 'Monthly active users',
      },
      {
        id: 'conversion',
        label: 'Conversion Rate',
        value: `${randFloat(2.5, 4.8)}%`,
        rawValue: randFloat(2.5, 4.8),
        change: `-${randFloat(0.2, 1.2)}%`,
        isPositive: false,
        icon: 'trend',
        description: 'Visitor to customer rate',
      },
      {
        id: 'aov',
        label: 'Avg Order Value',
        value: `$${rand(85, 175)}`,
        rawValue: rand(85, 175),
        change: `+${randFloat(2, 8)}%`,
        isPositive: true,
        icon: 'cart',
        description: 'Average transaction size',
      },
    ],
    period: 'Last 30 days',
    lastUpdated: new Date().toISOString(),
  };
};

/**
 * Generate calendar/schedule data
 */
export const generateCalendarData = () => {
  const eventTypes = ['meeting', 'review', 'external', 'focus', 'break'];
  const eventColors = {
    meeting: '#6366f1',
    review: '#10b981',
    external: '#f59e0b',
    focus: '#8b5cf6',
    break: '#64748b',
  };

  const events = [
    { time: '09:00', title: 'Team Standup', type: 'meeting', duration: 30 },
    { time: '09:45', title: 'Email & Planning', type: 'focus', duration: 45 },
    { time: '10:30', title: 'Product Review', type: 'review', duration: 60 },
    { time: '12:00', title: 'Lunch Break', type: 'break', duration: 60 },
    { time: '13:00', title: 'Client Call', type: 'external', duration: 45 },
    { time: '14:00', title: 'Sprint Planning', type: 'meeting', duration: 90 },
    { time: '15:30', title: 'Code Review', type: 'review', duration: 45 },
    { time: '16:30', title: 'Deep Work', type: 'focus', duration: 90 },
    { time: '18:00', title: '1:1 with Manager', type: 'meeting', duration: 30 },
  ];

  return {
    date: new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric',
      year: 'numeric',
    }),
    events: events.map(event => ({
      ...event,
      color: eventColors[event.type],
      id: `event_${Math.random().toString(36).slice(2, 8)}`,
    })),
    summary: {
      totalEvents: events.length,
      totalMinutes: events.reduce((sum, e) => sum + e.duration, 0),
      meetingTime: events.filter(e => e.type === 'meeting').reduce((sum, e) => sum + e.duration, 0),
    },
  };
};

/**
 * Generate table/inventory data
 */
export const generateTableData = () => {
  const categories = ['Electronics', 'Accessories', 'Audio', 'Wearables', 'Computing'];
  const statuses = ['In Stock', 'Low Stock', 'Out of Stock', 'Pre-Order'];
  
  const products = [
    { name: 'MacBook Pro 16"', category: 'Computing', price: 2499 },
    { name: 'iPhone 15 Pro Max', category: 'Electronics', price: 1199 },
    { name: 'AirPods Pro 2', category: 'Audio', price: 249 },
    { name: 'iPad Air M2', category: 'Computing', price: 599 },
    { name: 'Apple Watch Ultra 2', category: 'Wearables', price: 799 },
    { name: 'Magic Keyboard', category: 'Accessories', price: 299 },
    { name: 'Studio Display', category: 'Computing', price: 1599 },
    { name: 'HomePod Mini', category: 'Audio', price: 99 },
    { name: 'AirTag 4-Pack', category: 'Accessories', price: 99 },
    { name: 'Vision Pro', category: 'Electronics', price: 3499 },
  ];

  return {
    headers: ['Product', 'Category', 'Stock', 'Price', 'Status'],
    rows: products.map(product => {
      const stock = rand(0, 150);
      let status = 'In Stock';
      if (stock === 0) status = 'Out of Stock';
      else if (stock < 25) status = 'Low Stock';
      
      return [
        product.name,
        product.category,
        stock.toString(),
        `$${product.price.toLocaleString()}`,
        status,
      ];
    }),
    summary: {
      totalProducts: products.length,
      totalValue: products.reduce((sum, p) => sum + p.price * rand(10, 100), 0),
      lowStockCount: rand(2, 5),
      outOfStockCount: rand(0, 2),
    },
  };
};
