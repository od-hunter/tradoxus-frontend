// Mock API services for frontend-only implementation
import { 
  mockUser, 
  mockStocks, 
  mockCryptos, 
  mockPortfolio, 
  mockAlerts, 
  mockTrades, 
  mockNotifications, 
  mockCourses,
  generateRandomPrice,
  generateHistoricalData,
  generatePortfolioPerformance,
  type User,
  type Stock,
  type Crypto,
  type Portfolio,
  type Alert,
  type Trade,
  type Notification,
  type Course
} from './mock-data';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API responses
export class MockAPI {
  // User API
  static async getCurrentUser(): Promise<User> {
    await delay(300);
    return { ...mockUser };
  }

  static async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    await delay(500);
    return { ...mockUser, ...updates };
  }

  // Stocks API
  static async getStocks(): Promise<Stock[]> {
    await delay(400);
    // Simulate real-time price updates
    return mockStocks.map(stock => ({
      ...stock,
      price: generateRandomPrice(stock.price),
      change: generateRandomPrice(stock.price) - stock.price,
      changePercent: ((generateRandomPrice(stock.price) - stock.price) / stock.price) * 100
    }));
  }

  static async getStock(symbol: string): Promise<Stock | null> {
    await delay(200);
    const stock = mockStocks.find(s => s.symbol === symbol);
    if (!stock) return null;
    
    return {
      ...stock,
      price: generateRandomPrice(stock.price),
      change: generateRandomPrice(stock.price) - stock.price,
      changePercent: ((generateRandomPrice(stock.price) - stock.price) / stock.price) * 100
    };
  }

  static async searchStocks(query: string): Promise<Stock[]> {
    await delay(300);
    return mockStocks.filter(stock => 
      stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
      stock.name.toLowerCase().includes(query.toLowerCase())
    );
  }

  static async getStockHistory(symbol: string, days: number = 30): Promise<any[]> {
    await delay(200);
    return generateHistoricalData(symbol, days);
  }

  // Crypto API
  static async getCryptos(): Promise<Crypto[]> {
    await delay(400);
    return mockCryptos.map(crypto => ({
      ...crypto,
      price: generateRandomPrice(crypto.price, 0.1),
      change24h: generateRandomPrice(crypto.price, 0.1) - crypto.price,
      changePercent24h: ((generateRandomPrice(crypto.price, 0.1) - crypto.price) / crypto.price) * 100
    }));
  }

  static async getCrypto(id: string): Promise<Crypto | null> {
    await delay(200);
    return mockCryptos.find(c => c.id === id) || null;
  }

  // Portfolio API
  static async getPortfolio(userId: string): Promise<Portfolio> {
    await delay(500);
    // Simulate real-time portfolio updates
    const updatedPositions = mockPortfolio.positions.map(position => {
      const newPrice = generateRandomPrice(position.currentPrice);
      const currentValue = newPrice * position.quantity;
      const gain = currentValue - (position.avgPrice * position.quantity);
      const gainPercent = (gain / (position.avgPrice * position.quantity)) * 100;
      
      return {
        ...position,
        currentPrice: newPrice,
        currentValue,
        gain,
        gainPercent
      };
    });

    const totalValue = updatedPositions.reduce((sum, pos) => sum + pos.currentValue, 0) + mockPortfolio.cashBalance;
    const totalGain = totalValue - 100000; // Assuming initial investment of 100k
    const totalGainPercent = (totalGain / 100000) * 100;

    return {
      ...mockPortfolio,
      totalValue,
      totalGain,
      totalGainPercent,
      positions: updatedPositions,
      performance: generatePortfolioPerformance(30)
    };
  }

  static async executeTrade(trade: Omit<Trade, 'id' | 'timestamp'>): Promise<Trade> {
    await delay(800);
    const newTrade: Trade = {
      ...trade,
      id: `trade-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    
    // Simulate trade execution
    console.log(`Executed ${trade.type} order: ${trade.quantity} shares of ${trade.symbol} at $${trade.price}`);
    
    return newTrade;
  }

  // Alerts API
  static async getAlerts(userId: string, activeOnly: boolean = false): Promise<Alert[]> {
    await delay(300);
    let alerts = [...mockAlerts];
    if (activeOnly) {
      alerts = alerts.filter(alert => alert.isActive);
    }
    return alerts;
  }

  static async createAlert(userId: string, alert: Omit<Alert, 'id' | 'createdAt' | 'currentPrice'>): Promise<Alert> {
    await delay(500);
    const newAlert: Alert = {
      ...alert,
      id: `alert-${Date.now()}`,
      createdAt: new Date().toISOString(),
      currentPrice: mockStocks.find(s => s.symbol === alert.symbol)?.price || 0
    };
    
    console.log(`Created alert: ${alert.name} for ${alert.symbol}`);
    return newAlert;
  }

  static async updateAlert(alertId: string, updates: Partial<Alert>): Promise<Alert> {
    await delay(400);
    const alert = mockAlerts.find(a => a.id === alertId);
    if (!alert) throw new Error('Alert not found');
    
    return { ...alert, ...updates };
  }

  static async deleteAlert(alertId: string): Promise<void> {
    await delay(300);
    console.log(`Deleted alert: ${alertId}`);
  }

  static async toggleAlert(alertId: string): Promise<Alert> {
    await delay(300);
    const alert = mockAlerts.find(a => a.id === alertId);
    if (!alert) throw new Error('Alert not found');
    
    return { ...alert, isActive: !alert.isActive };
  }

  // Trades API
  static async getTrades(userId: string): Promise<Trade[]> {
    await delay(300);
    return [...mockTrades];
  }

  static async getTrade(tradeId: string): Promise<Trade | null> {
    await delay(200);
    return mockTrades.find(t => t.id === tradeId) || null;
  }

  // Notifications API
  static async getNotifications(userId: string): Promise<Notification[]> {
    await delay(300);
    return [...mockNotifications];
  }

  static async markNotificationAsRead(notificationId: string): Promise<void> {
    await delay(200);
    console.log(`Marked notification ${notificationId} as read`);
  }

  static async markAllNotificationsAsRead(userId: string): Promise<void> {
    await delay(300);
    console.log(`Marked all notifications as read for user ${userId}`);
  }

  static async deleteNotification(notificationId: string): Promise<void> {
    await delay(200);
    console.log(`Deleted notification ${notificationId}`);
  }

  // Courses API
  static async getCourses(): Promise<Course[]> {
    await delay(400);
    return [...mockCourses];
  }

  static async getCourse(courseId: string): Promise<Course | null> {
    await delay(300);
    return mockCourses.find(c => c.id === courseId) || null;
  }

  static async enrollInCourse(userId: string, courseId: string): Promise<Course> {
    await delay(600);
    const course = mockCourses.find(c => c.id === courseId);
    if (!course) throw new Error('Course not found');
    
    return { ...course, isEnrolled: true, progress: 0 };
  }

  static async updateCourseProgress(courseId: string, moduleId: string, completed: boolean): Promise<void> {
    await delay(300);
    console.log(`Updated course progress: ${courseId} - ${moduleId} - ${completed}`);
  }

  // Analytics API
  static async getPortfolioAnalytics(userId: string): Promise<any> {
    await delay(500);
    return {
      totalReturn: 15750.50,
      totalReturnPercent: 14.32,
      bestPerformer: { symbol: 'TSLA', gain: 24.25 },
      worstPerformer: { symbol: 'MSFT', gain: 10.71 },
      sectorAllocation: {
        'Technology': 65.2,
        'Consumer Discretionary': 19.8,
        'Cash': 15.0
      },
      monthlyReturns: generatePortfolioPerformance(12)
    };
  }

  static async getTradeAnalytics(userId: string): Promise<any> {
    await delay(400);
    return {
      totalTrades: mockTrades.length,
      winRate: 75.0,
      avgGain: 8.5,
      totalVolume: 19750.00,
      topSymbols: ['AAPL', 'MSFT', 'TSLA'],
      monthlyTrades: Array.from({ length: 12 }, (_, i) => ({
        month: new Date(2024, i).toLocaleString('default', { month: 'short' }),
        trades: Math.floor(Math.random() * 10) + 1,
        volume: Math.floor(Math.random() * 5000) + 1000
      }))
    };
  }

  // Market Data API
  static async getMarketOverview(): Promise<any> {
    await delay(400);
    return {
      marketStatus: 'OPEN',
      indices: [
        { name: 'S&P 500', value: 4567.89, change: 12.34, changePercent: 0.27 },
        { name: 'NASDAQ', value: 14234.56, change: -45.67, changePercent: -0.32 },
        { name: 'DOW', value: 34567.89, change: 89.12, changePercent: 0.26 }
      ],
      topGainers: mockStocks.slice(0, 3),
      topLosers: mockStocks.slice(2, 5),
      mostActive: mockStocks.slice(0, 5)
    };
  }

  // Economic Calendar API
  static async getEconomicEvents(): Promise<any[]> {
    await delay(300);
    const events = [
      {
        id: 'event-1',
        title: 'Federal Reserve Interest Rate Decision',
        date: '2024-01-31T14:00:00Z',
        impact: 'High',
        currency: 'USD',
        actual: null,
        forecast: '5.25%',
        previous: '5.25%'
      },
      {
        id: 'event-2',
        title: 'Non-Farm Payrolls',
        date: '2024-02-02T08:30:00Z',
        impact: 'High',
        currency: 'USD',
        actual: null,
        forecast: '180K',
        previous: '216K'
      },
      {
        id: 'event-3',
        title: 'CPI (Consumer Price Index)',
        date: '2024-02-13T08:30:00Z',
        impact: 'Medium',
        currency: 'USD',
        actual: null,
        forecast: '3.2%',
        previous: '3.4%'
      }
    ];
    
    return events;
  }
}

// WebSocket simulation for real-time updates
export class MockWebSocket {
  private callbacks: Map<string, Function[]> = new Map();
  private interval: NodeJS.Timeout | null = null;

  connect() {
    console.log('Mock WebSocket connected');
    
    // Simulate real-time price updates
    this.interval = setInterval(() => {
      this.emit('priceUpdate', {
        symbol: 'AAPL',
        price: generateRandomPrice(185.32),
        timestamp: Date.now()
      });
    }, 2000);
  }

  disconnect() {
    console.log('Mock WebSocket disconnected');
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  on(event: string, callback: Function) {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, []);
    }
    this.callbacks.get(event)!.push(callback);
  }

  emit(event: string, data: any) {
    const callbacks = this.callbacks.get(event) || [];
    callbacks.forEach(callback => callback(data));
  }

  send(data: any) {
    console.log('Mock WebSocket send:', data);
  }
}

// Export singleton instances
export const mockAPI = MockAPI;
export const mockWebSocket = new MockWebSocket();
