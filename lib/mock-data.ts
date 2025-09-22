// Comprehensive mock data for frontend-only implementation

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  high52w: number;
  low52w: number;
  pe: number;
  dividend: number;
  sector: string;
  industry: string;
}

export interface Crypto {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  volume24h: number;
  marketCap: number;
  rank: number;
  image: string;
  sparkline: number[];
}

export interface Portfolio {
  id: string;
  name: string;
  totalValue: number;
  cashBalance: number;
  totalGain: number;
  totalGainPercent: number;
  positions: Position[];
  performance: PerformanceData[];
}

export interface Position {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
  currentValue: number;
  gain: number;
  gainPercent: number;
  sector: string;
}

export interface PerformanceData {
  date: string;
  value: number;
  gain: number;
  gainPercent: number;
}

export interface Alert {
  id: string;
  name: string;
  symbol: string;
  condition: string;
  targetValue: number;
  currentPrice: number;
  isActive: boolean;
  createdAt: string;
  triggeredAt?: string;
  deliveryMethods: string[];
}

export interface Trade {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  total: number;
  timestamp: string;
  notes?: string;
  tags: string[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
  data?: any;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  rating: number;
  students: number;
  price: number;
  thumbnail: string;
  modules: Module[];
  isEnrolled: boolean;
  progress: number;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  duration: string;
  type: 'video' | 'article' | 'quiz' | 'assignment';
  isCompleted: boolean;
  content: string;
}

// Mock Data
export const mockUser: User = {
  id: 'user-1',
  email: 'john.doe@example.com',
  name: 'John Doe',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
  isVerified: true,
  createdAt: '2024-01-15T10:30:00Z'
};

export const mockStocks: Stock[] = [
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 185.32,
    change: 1.24,
    changePercent: 0.67,
    volume: 45678900,
    marketCap: 2850000000000,
    high52w: 198.23,
    low52w: 124.17,
    pe: 28.5,
    dividend: 0.96,
    sector: 'Technology',
    industry: 'Consumer Electronics'
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    price: 420.72,
    change: -2.15,
    changePercent: -0.51,
    volume: 23456700,
    marketCap: 3120000000000,
    high52w: 450.00,
    low52w: 309.45,
    pe: 32.1,
    dividend: 3.00,
    sector: 'Technology',
    industry: 'Software'
  },
  {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    price: 152.45,
    change: 0.85,
    changePercent: 0.56,
    volume: 18765400,
    marketCap: 1920000000000,
    high52w: 175.00,
    low52w: 120.00,
    pe: 25.8,
    dividend: 0.00,
    sector: 'Technology',
    industry: 'Internet'
  },
  {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    price: 248.50,
    change: 5.20,
    changePercent: 2.14,
    volume: 67890100,
    marketCap: 789000000000,
    high52w: 299.29,
    low52w: 138.80,
    pe: 45.2,
    dividend: 0.00,
    sector: 'Consumer Discretionary',
    industry: 'Electric Vehicles'
  },
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    price: 875.28,
    change: 12.45,
    changePercent: 1.44,
    volume: 34567800,
    marketCap: 2150000000000,
    high52w: 974.00,
    low52w: 200.00,
    pe: 65.3,
    dividend: 0.16,
    sector: 'Technology',
    industry: 'Semiconductors'
  }
];

export const mockCryptos: Crypto[] = [
  {
    id: 'bitcoin',
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 43250.50,
    change24h: 1250.30,
    changePercent24h: 2.98,
    volume24h: 28500000000,
    marketCap: 847000000000,
    rank: 1,
    image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
    sparkline: [42000, 42500, 42800, 43100, 43250, 43000, 43250]
  },
  {
    id: 'ethereum',
    symbol: 'ETH',
    name: 'Ethereum',
    price: 2650.75,
    change24h: 45.20,
    changePercent24h: 1.73,
    volume24h: 12500000000,
    marketCap: 318000000000,
    rank: 2,
    image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    sparkline: [2600, 2620, 2640, 2650, 2660, 2645, 2650]
  },
  {
    id: 'binancecoin',
    symbol: 'BNB',
    name: 'BNB',
    price: 315.40,
    change24h: -2.10,
    changePercent24h: -0.66,
    volume24h: 1200000000,
    marketCap: 47000000000,
    rank: 3,
    image: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
    sparkline: [315, 318, 316, 314, 315, 317, 315]
  }
];

export const mockPortfolio: Portfolio = {
  id: 'portfolio-1',
  name: 'Main Portfolio',
  totalValue: 125750.50,
  cashBalance: 25000.00,
  totalGain: 15750.50,
  totalGainPercent: 14.32,
  positions: [
    {
      id: 'pos-1',
      symbol: 'AAPL',
      name: 'Apple Inc.',
      quantity: 50,
      avgPrice: 165.00,
      currentPrice: 185.32,
      currentValue: 9266.00,
      gain: 1016.00,
      gainPercent: 12.32,
      sector: 'Technology'
    },
    {
      id: 'pos-2',
      symbol: 'MSFT',
      name: 'Microsoft Corporation',
      quantity: 25,
      avgPrice: 380.00,
      currentPrice: 420.72,
      currentValue: 10518.00,
      gain: 1018.00,
      gainPercent: 10.71,
      sector: 'Technology'
    },
    {
      id: 'pos-3',
      symbol: 'TSLA',
      name: 'Tesla, Inc.',
      quantity: 10,
      avgPrice: 200.00,
      currentPrice: 248.50,
      currentValue: 2485.00,
      gain: 485.00,
      gainPercent: 24.25,
      sector: 'Consumer Discretionary'
    }
  ],
  performance: Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    value: 100000 + Math.random() * 30000,
    gain: Math.random() * 5000 - 2500,
    gainPercent: Math.random() * 20 - 10
  }))
};

export const mockAlerts: Alert[] = [
  {
    id: 'alert-1',
    name: 'AAPL Price Alert',
    symbol: 'AAPL',
    condition: 'PRICE_ABOVE',
    targetValue: 200.00,
    currentPrice: 185.32,
    isActive: true,
    createdAt: '2024-01-20T09:00:00Z',
    deliveryMethods: ['email', 'push']
  },
  {
    id: 'alert-2',
    name: 'TSLA Volume Spike',
    symbol: 'TSLA',
    condition: 'VOLUME_SPIKE',
    targetValue: 2.0,
    currentPrice: 248.50,
    isActive: true,
    createdAt: '2024-01-18T14:30:00Z',
    deliveryMethods: ['sms', 'push']
  },
  {
    id: 'alert-3',
    name: 'BTC Drop Alert',
    symbol: 'BTC',
    condition: 'PRICE_BELOW',
    targetValue: 40000.00,
    currentPrice: 43250.50,
    isActive: false,
    createdAt: '2024-01-15T11:15:00Z',
    triggeredAt: '2024-01-22T08:45:00Z',
    deliveryMethods: ['email']
  }
];

export const mockTrades: Trade[] = [
  {
    id: 'trade-1',
    symbol: 'AAPL',
    type: 'BUY',
    quantity: 50,
    price: 165.00,
    total: 8250.00,
    timestamp: '2024-01-15T10:30:00Z',
    notes: 'Long-term investment',
    tags: ['long-term', 'tech']
  },
  {
    id: 'trade-2',
    symbol: 'MSFT',
    type: 'BUY',
    quantity: 25,
    price: 380.00,
    total: 9500.00,
    timestamp: '2024-01-18T14:20:00Z',
    notes: 'Cloud computing play',
    tags: ['cloud', 'enterprise']
  },
  {
    id: 'trade-3',
    symbol: 'TSLA',
    type: 'BUY',
    quantity: 10,
    price: 200.00,
    total: 2000.00,
    timestamp: '2024-01-20T09:15:00Z',
    notes: 'EV growth story',
    tags: ['ev', 'growth']
  }
];

export const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    title: 'Alert Triggered',
    message: 'AAPL has reached your target price of $200.00',
    type: 'success',
    isRead: false,
    createdAt: '2024-01-22T10:30:00Z',
    data: { symbol: 'AAPL', price: 200.15 }
  },
  {
    id: 'notif-2',
    title: 'Portfolio Update',
    message: 'Your portfolio gained 2.5% today (+$3,125)',
    type: 'info',
    isRead: true,
    createdAt: '2024-01-21T16:00:00Z',
    data: { gain: 3125, gainPercent: 2.5 }
  },
  {
    id: 'notif-3',
    title: 'Trade Executed',
    message: 'Successfully bought 10 shares of TSLA at $248.50',
    type: 'success',
    isRead: true,
    createdAt: '2024-01-20T09:15:00Z',
    data: { symbol: 'TSLA', quantity: 10, price: 248.50 }
  }
];

export const mockCourses: Course[] = [
  {
    id: 'course-1',
    title: 'Complete Trading Masterclass',
    description: 'Learn professional trading strategies from basics to advanced techniques',
    instructor: 'Sarah Johnson',
    duration: '12 weeks',
    level: 'Beginner',
    rating: 4.8,
    students: 15420,
    price: 199.99,
    thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=250&fit=crop',
    isEnrolled: true,
    progress: 65,
    modules: [
      {
        id: 'mod-1',
        title: 'Introduction to Trading',
        description: 'Understanding the basics of financial markets',
        duration: '45 min',
        type: 'video',
        isCompleted: true,
        content: 'https://example.com/video1'
      },
      {
        id: 'mod-2',
        title: 'Technical Analysis Fundamentals',
        description: 'Charts, patterns, and indicators',
        duration: '60 min',
        type: 'video',
        isCompleted: true,
        content: 'https://example.com/video2'
      },
      {
        id: 'mod-3',
        title: 'Risk Management',
        description: 'Protecting your capital',
        duration: '30 min',
        type: 'article',
        isCompleted: false,
        content: 'https://example.com/article1'
      }
    ]
  },
  {
    id: 'course-2',
    title: 'Cryptocurrency Investment Strategies',
    description: 'Master crypto trading and portfolio management',
    instructor: 'Mike Chen',
    duration: '8 weeks',
    level: 'Intermediate',
    rating: 4.6,
    students: 8930,
    price: 149.99,
    thumbnail: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=400&h=250&fit=crop',
    isEnrolled: false,
    progress: 0,
    modules: []
  }
];

// Utility functions for generating more mock data
export const generateRandomPrice = (basePrice: number, volatility: number = 0.05): number => {
  const change = (Math.random() - 0.5) * 2 * volatility * basePrice;
  return Math.max(0.01, basePrice + change);
};

export const generateHistoricalData = (symbol: string, days: number = 30) => {
  const basePrice = mockStocks.find(s => s.symbol === symbol)?.price || 100;
  return Array.from({ length: days }, (_, i) => ({
    date: new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    price: generateRandomPrice(basePrice),
    volume: Math.floor(Math.random() * 1000000) + 100000
  }));
};

export const generatePortfolioPerformance = (days: number = 30) => {
  let value = 100000;
  return Array.from({ length: days }, (_, i) => {
    const change = (Math.random() - 0.5) * 0.05 * value;
    value += change;
    return {
      date: new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      value: Math.round(value),
      gain: Math.round(value - 100000),
      gainPercent: Math.round(((value - 100000) / 100000) * 100 * 100) / 100
    };
  });
};