'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from '@/components/ui/alert-dialog';
import { 
  Bell, 
  Plus, 
  Eye, 
  Edit,
  Trash2,
  Target,
  DollarSign,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { mockAPI } from '@/lib/mock-api';
import type { Alert, Stock } from '@/lib/mock-data';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [viewAlert, setViewAlert] = useState<Alert | null>(null);
  const [editAlert, setEditAlert] = useState<Alert | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    condition: '',
    targetValue: ''
  });
  const [alertForm, setAlertForm] = useState({
    name: '',
    symbol: '',
    condition: '',
    targetValue: '',
    deliveryMethods: ['email']
  });

  useEffect(() => {
    loadAlertsData();
  }, []);

  const loadAlertsData = async () => {
    try {
      setLoading(true);
      const [alertsData, stocksData] = await Promise.all([
        mockAPI.getAlerts('user-1'),
        mockAPI.getStocks()
      ]);
      
      setAlerts(alertsData);
      setStocks(stocksData);
    } catch (error) {
      console.error('Error loading alerts data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const alert = await mockAPI.createAlert('user-1', {
        name: alertForm.name,
        symbol: alertForm.symbol,
        condition: alertForm.condition,
        targetValue: parseFloat(alertForm.targetValue),
        isActive: true,
        deliveryMethods: alertForm.deliveryMethods
      });
      
      setAlerts(prev => [alert, ...prev]);
      setAlertForm({
        name: '',
        symbol: '',
        condition: '',
        targetValue: '',
        deliveryMethods: ['email']
      });
      setShowCreateForm(false);
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  };

  const handleToggleAlert = async (alertId: string) => {
    try {
      const updatedAlert = await mockAPI.toggleAlert(alertId);
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId ? updatedAlert : alert
      ));
    } catch (error) {
      console.error('Error toggling alert:', error);
    }
  };

  const handleDeleteAlert = async (alertId: string) => {
    try {
      await mockAPI.deleteAlert(alertId);
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  const openEdit = (alert: Alert) => {
    setEditAlert(alert);
    setEditForm({
      name: alert.name,
      condition: String(alert.condition),
      targetValue: String(alert.targetValue)
    });
  };

  const saveEdit = async () => {
    if (!editAlert) return;
    try {
      const updated = await mockAPI.updateAlert(editAlert.id, {
        name: editForm.name,
        condition: editForm.condition as any,
        targetValue: parseFloat(editForm.targetValue)
      });
      setAlerts(prev => prev.map(a => a.id === updated.id ? { ...a, ...updated } : a));
      setEditAlert(null);
    } catch (error) {
      console.error('Error updating alert:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getConditionText = (condition: string, targetValue: number) => {
    switch (condition) {
      case 'PRICE_ABOVE':
        return `Above ${formatCurrency(targetValue)}`;
      case 'PRICE_BELOW':
        return `Below ${formatCurrency(targetValue)}`;
      case 'PRICE_CHANGE_PERCENT_UP':
        return `+${targetValue}%`;
      case 'PRICE_CHANGE_PERCENT_DOWN':
        return `-${targetValue}%`;
      case 'VOLUME_SPIKE':
        return `${targetValue}x volume`;
      case 'TECHNICAL_LEVEL_BREAK':
        return `Break ${formatCurrency(targetValue)}`;
      default:
        return condition;
    }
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Price Alerts</h1>
              <p className="text-gray-600">Monitor market movements and get notified</p>
            </div>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Alert
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Create Alert Form */}
        {showCreateForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Create New Alert</CardTitle>
              <CardDescription>Set up a price alert for any asset</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateAlert} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Alert Name</Label>
                    <Input
                      id="name"
                      value={alertForm.name}
                      onChange={(e) => setAlertForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g., AAPL Price Alert"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="symbol">Symbol</Label>
                    <Select onValueChange={(value) => setAlertForm(prev => ({ ...prev, symbol: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an asset" />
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
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="condition">Condition</Label>
                    <Select onValueChange={(value) => setAlertForm(prev => ({ ...prev, condition: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PRICE_ABOVE">Price Above</SelectItem>
                        <SelectItem value="PRICE_BELOW">Price Below</SelectItem>
                        <SelectItem value="PRICE_CHANGE_PERCENT_UP">Price Up %</SelectItem>
                        <SelectItem value="PRICE_CHANGE_PERCENT_DOWN">Price Down %</SelectItem>
                        <SelectItem value="VOLUME_SPIKE">Volume Spike</SelectItem>
                        <SelectItem value="TECHNICAL_LEVEL_BREAK">Technical Break</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="targetValue">Target Value</Label>
                    <Input
                      id="targetValue"
                      type="number"
                      step="0.01"
                      value={alertForm.targetValue}
                      onChange={(e) => setAlertForm(prev => ({ ...prev, targetValue: e.target.value }))}
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div className="flex space-x-4">
                  <Button type="submit">Create Alert</Button>
                  <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Alerts List */}
        <div className="space-y-4">
          {alerts.map((alert) => (
            <Card key={alert.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="font-medium">{alert.symbol}</span>
                    </div>
                    <div>
                      <p className="font-medium">{alert.name}</p>
                      <p className="text-sm text-gray-600">
                        {getConditionText(alert.condition, alert.targetValue)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Current: {formatCurrency(alert.currentPrice)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={alert.isActive}
                        onCheckedChange={() => handleToggleAlert(alert.id)}
                      />
                      <span className="text-sm text-gray-600">
                        {alert.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <Badge variant={alert.isActive ? 'default' : 'secondary'}>
                      {alert.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <div className="flex space-x-1">
                      <Button variant="outline" size="sm" onClick={() => setViewAlert(alert)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openEdit(alert)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeleteAlert(alert.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* View Alert Dialog */}
        <AlertDialog open={!!viewAlert} onOpenChange={(open) => { if (!open) setViewAlert(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Alert Details</AlertDialogTitle>
              <AlertDialogDescription>
                {viewAlert && (
                  <div className="space-y-2">
                    <div className="text-sm"><span className="font-medium">Name:</span> {viewAlert.name}</div>
                    <div className="text-sm"><span className="font-medium">Symbol:</span> {viewAlert.symbol}</div>
                    <div className="text-sm"><span className="font-medium">Condition:</span> {getConditionText(viewAlert.condition, viewAlert.targetValue)}</div>
                    <div className="text-sm"><span className="font-medium">Active:</span> {viewAlert.isActive ? 'Yes' : 'No'}</div>
                    <div className="text-sm"><span className="font-medium">Current Price:</span> {formatCurrency(viewAlert.currentPrice)}</div>
                  </div>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Close</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Edit Alert Dialog */}
        <AlertDialog open={!!editAlert} onOpenChange={(open) => { if (!open) setEditAlert(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Edit Alert</AlertDialogTitle>
              <AlertDialogDescription>Update your alert settings.</AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <Label htmlFor="edit-name">Alert Name</Label>
                <Input id="edit-name" value={editForm.name} onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="edit-condition">Condition</Label>
                <Select value={editForm.condition} onValueChange={(value) => setEditForm(prev => ({ ...prev, condition: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PRICE_ABOVE">Price Above</SelectItem>
                    <SelectItem value="PRICE_BELOW">Price Below</SelectItem>
                    <SelectItem value="PRICE_CHANGE_PERCENT_UP">Price Up %</SelectItem>
                    <SelectItem value="PRICE_CHANGE_PERCENT_DOWN">Price Down %</SelectItem>
                    <SelectItem value="VOLUME_SPIKE">Volume Spike</SelectItem>
                    <SelectItem value="TECHNICAL_LEVEL_BREAK">Technical Break</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-target">Target Value</Label>
                <Input id="edit-target" type="number" step="0.01" value={editForm.targetValue} onChange={(e) => setEditForm(prev => ({ ...prev, targetValue: e.target.value }))} />
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={saveEdit}>Save</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {alerts.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Alerts Yet</h3>
              <p className="text-gray-600 mb-4">
                Create your first price alert to start monitoring the markets
              </p>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Alert
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}