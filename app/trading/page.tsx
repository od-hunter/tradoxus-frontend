'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Target,
  BarChart3
} from 'lucide-react';
import { mockAPI, type Stock, type Trade } from '@/lib/mock-api';

export default function TradingPage() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [tradeForm, setTradeForm] = useState({
    symbol: '',
    type: 'BUY',
    quantity: '',
    price: ''
  });

  useEffect(() => {
    loadTradingData();
  }, []);

  const loadTradingData = async () => {
    try {
      setLoading(true);
      const [stocksData, tradesData] = await Promise.all([
        mockAPI.getStocks(),
        mockAPI.getTrades('user-1')
      ]);
      
      setStocks(stocksData);
      setTrades(tradesData);
    } catch (error) {
      console.error('Error loading trading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStockSelect = (symbol: string) => {
    const stock = stocks.find(s => s.symbol === symbol);
    setSelectedStock(stock || null);
    setTradeForm(prev => ({
      ...prev,
      symbol,
      price: stock?.price.toString() || ''
    }));
  };

  const handleTradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const trade = await mockAPI.executeTrade({
        symbol: tradeForm.symbol,
        type: tradeForm.type as 'BUY' | 'SELL',
        quantity: parseInt(tradeForm.quantity),
        price: parseFloat(tradeForm.price),
        total: parseFloat(tradeForm.price) * parseInt(tradeForm.quantity),
        notes: '',
        tags: []
      });
      
      setTrades(prev => [trade, ...prev]);
      setTradeForm({
        symbol: '',
        type: 'BUY',
        quantity: '',
        price: ''
      });
      setSelectedStock(null);
    } catch (error) {
      console.error('Error executing trade:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercent = (percent: number) => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <h1 className="text-3xl font-bold text-gray-900">Trading Platform</h1>
          <p className="text-gray-600">Execute trades and monitor market activity</p>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Trading Form */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Execute Trade</CardTitle>
                <CardDescription>Place buy or sell orders</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleTradeSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="symbol">Symbol</Label>
                    <Select onValueChange={handleStockSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a stock" />
                      </SelectTrigger>
                      <SelectContent>
                        {stocks.map(stock => (
                          <SelectItem key={stock.symbol} value={stock.symbol}>
                            {stock.symbol} - {stock.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select 
                      value={tradeForm.type} 
                      onValueChange={(value) => setTradeForm(prev => ({ ...prev, type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BUY">Buy</SelectItem>
                        <SelectItem value="SELL">Sell</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      value={tradeForm.quantity}
                      onChange={(e) => setTradeForm(prev => ({ ...prev, quantity: e.target.value }))}
                      placeholder="0"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="price">Price per Share</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={tradeForm.price}
                      onChange={(e) => setTradeForm(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  {tradeForm.quantity && tradeForm.price && (
                    <div className="p-3 bg-gray-500 rounded-lg">
                      <div className="flex justify-between text-sm">
                        <span>Total Value:</span>
                        <span className="font-medium">
                          {formatCurrency(Number.parseFloat(tradeForm.quantity || '0') * Number.parseFloat(tradeForm.price || '0'))}
                        </span>
                      </div>
                    </div>
                  )}

                  <Button type="submit" className="w-full">
                    Execute Trade
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Market Data */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 gap-6">
              {/* Market Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Market Overview</CardTitle>
                  <CardDescription>Real-time market data</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stocks.slice(0, 8).map((stock) => (
                      <div key={stock.symbol} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-400">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium">{stock.symbol}</span>
                          </div>
                          <div>
                            <p className="font-medium">{stock.symbol}</p>
                            <p className="text-sm text-gray-600">{stock.name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(stock.price)}</p>
                          <div className="flex items-center space-x-1">
                            {stock.changePercent >= 0 ? (
                              <ArrowUpRight className="h-4 w-4 text-green-600" />
                            ) : (
                              <ArrowDownRight className="h-4 w-4 text-red-600" />
                            )}
                            <p className={`text-sm ${stock.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {formatPercent(stock.changePercent)}
                            </p>
                          </div>
                          <p className="text-xs text-gray-500">Vol: {stock.volume.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Trades */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Trades</CardTitle>
                  <CardDescription>Your latest trading activity</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {trades.slice(0, 5).map((trade) => (
                      <div key={trade.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            trade.type === 'BUY' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                          }`}>
                            {trade.type === 'BUY' ? (
                              <TrendingUp className="h-4 w-4" />
                            ) : (
                              <TrendingDown className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{trade.symbol}</p>
                            <p className="text-sm text-gray-600">
                              {trade.quantity} shares @ {formatCurrency(trade.price)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(trade.total)}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(trade.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
