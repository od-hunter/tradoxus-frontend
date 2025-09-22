"use client";

import { useState } from 'react';
import { AlertCondition, DeliveryType, CreateAlertRequest } from '@/lib/types/alerts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Bell, Mail, Smartphone, MessageSquare } from 'lucide-react';

interface AlertFormProps {
  onSubmit: (data: CreateAlertRequest) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<CreateAlertRequest>;
  isLoading?: boolean;
}

const SUPPORTED_SYMBOLS = [
  'btcusdt', 'ethusdt', 'bnbusdt', 'adausdt', 'xrpusdt', 'solusdt', 'dogeusdt',
  'maticusdt', 'avaxusdt', 'linkusdt', 'uniusdt', 'ltcusdt', 'atomusdt', 'ftmusdt',
  'nearusdt', 'algousdt', 'vetusdt', 'filusdt', 'trxusdt', 'etcusdt', 'xlmusdt',
  'sandusdt', 'manausdt', 'axsusdt', 'flowusdt', 'icpusdt', 'apeusdt', 'galausdt'
];

const CONDITION_OPTIONS = [
  { value: AlertCondition.PRICE_ABOVE, label: 'Price Above', description: 'Alert when price goes above target' },
  { value: AlertCondition.PRICE_BELOW, label: 'Price Below', description: 'Alert when price goes below target' },
  { value: AlertCondition.PRICE_CHANGE_PERCENT_UP, label: 'Price Increase %', description: 'Alert when price increases by percentage' },
  { value: AlertCondition.PRICE_CHANGE_PERCENT_DOWN, label: 'Price Decrease %', description: 'Alert when price decreases by percentage' },
  { value: AlertCondition.VOLUME_SPIKE, label: 'Volume Spike', description: 'Alert when trading volume spikes' },
  { value: AlertCondition.TECHNICAL_LEVEL_BREAK, label: 'Technical Level Break', description: 'Alert when technical level is broken' },
];

const DELIVERY_OPTIONS = [
  { value: DeliveryType.IN_APP, label: 'In-App', icon: Bell, description: 'Show notification in the app' },
  { value: DeliveryType.EMAIL, label: 'Email', icon: Mail, description: 'Send email notification' },
  { value: DeliveryType.PUSH_NOTIFICATION, label: 'Push', icon: Smartphone, description: 'Send push notification' },
  { value: DeliveryType.SMS, label: 'SMS', icon: MessageSquare, description: 'Send SMS notification' },
];

export function AlertForm({ onSubmit, onCancel, initialData, isLoading = false }: AlertFormProps) {
  const [formData, setFormData] = useState<CreateAlertRequest>({
    symbol: initialData?.symbol || 'btcusdt',
    name: initialData?.name || '',
    condition: initialData?.condition || AlertCondition.PRICE_ABOVE,
    value: initialData?.value || 0,
    deliveryMethods: initialData?.deliveryMethods || [{ type: DeliveryType.IN_APP }],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Alert name is required';
    }

    if (!formData.symbol) {
      newErrors.symbol = 'Please select a symbol';
    }

    if (formData.value <= 0) {
      newErrors.value = 'Value must be greater than 0';
    }

    if (formData.deliveryMethods.length === 0) {
      newErrors.deliveryMethods = 'At least one delivery method is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  };

  const handleDeliveryMethodChange = (method: DeliveryType, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        deliveryMethods: [...prev.deliveryMethods, { type: method }],
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        deliveryMethods: prev.deliveryMethods.filter(m => m.type !== method),
      }));
    }
  };

  const getValueLabel = () => {
    switch (formData.condition) {
      case AlertCondition.PRICE_ABOVE:
      case AlertCondition.PRICE_BELOW:
      case AlertCondition.TECHNICAL_LEVEL_BREAK:
        return 'Target Price (USD)';
      case AlertCondition.PRICE_CHANGE_PERCENT_UP:
      case AlertCondition.PRICE_CHANGE_PERCENT_DOWN:
        return 'Percentage (%)';
      case AlertCondition.VOLUME_SPIKE:
        return 'Volume Multiplier (x)';
      default:
        return 'Value';
    }
  };

  const getValuePlaceholder = () => {
    switch (formData.condition) {
      case AlertCondition.PRICE_ABOVE:
      case AlertCondition.PRICE_BELOW:
      case AlertCondition.TECHNICAL_LEVEL_BREAK:
        return '50000';
      case AlertCondition.PRICE_CHANGE_PERCENT_UP:
      case AlertCondition.PRICE_CHANGE_PERCENT_DOWN:
        return '5';
      case AlertCondition.VOLUME_SPIKE:
        return '2';
      default:
        return '0';
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          {initialData ? 'Edit Alert' : 'Create New Alert'}
        </CardTitle>
        <CardDescription>
          Set up price alerts to stay informed about market movements
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Alert Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Alert Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Bitcoin Price Alert"
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Asset Symbol and Target Price Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Symbol Selection */}
            <div className="space-y-2">
              <Label htmlFor="symbol">Asset Symbol</Label>
              <Select
                value={formData.symbol}
                onValueChange={(value) => setFormData(prev => ({ ...prev, symbol: value }))}
              >
                <SelectTrigger className={errors.symbol ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select an asset" />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_SYMBOLS.map(symbol => (
                    <SelectItem key={symbol} value={symbol}>
                      {symbol.replace('usdt', '/USDT').toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.symbol && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.symbol}
                </p>
              )}
            </div>

            {/* Value Input */}
            <div className="space-y-2">
              <Label htmlFor="value">{getValueLabel()}</Label>
              <Input
                id="value"
                type="number"
                step="any"
                value={formData.value}
                onChange={(e) => setFormData(prev => ({ ...prev, value: parseFloat(e.target.value) || 0 }))}
                placeholder={getValuePlaceholder()}
                className={errors.value ? 'border-red-500' : ''}
              />
              {errors.value && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.value}
                </p>
              )}
            </div>
          </div>

          {/* Condition Selection */}
          <div className="space-y-2">
            <Label htmlFor="condition">Alert Condition</Label>
            <Select
              value={formData.condition}
              onValueChange={(value) => setFormData(prev => ({ ...prev, condition: value as AlertCondition }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select condition" />
              </SelectTrigger>
              <SelectContent>
                {CONDITION_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-sm text-muted-foreground">{option.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Delivery Methods */}
          <div className="space-y-3">
            <Label>Delivery Methods</Label>
            <div className="grid grid-cols-2 gap-3">
              {DELIVERY_OPTIONS.map(option => {
                const Icon = option.icon;
                const isSelected = formData.deliveryMethods.some(m => m.type === option.value);
                
                return (
                  <label
                    key={option.value}
                    className={`flex items-center space-x-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                      isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => {
                        if (typeof checked === 'boolean') {
                          handleDeliveryMethodChange(option.value, checked);
                        }
                      }}
                    />
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      <div>
                        <div className="font-medium text-sm">{option.label}</div>
                        <div className="text-xs text-muted-foreground">{option.description}</div>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
            {errors.deliveryMethods && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.deliveryMethods}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? 'Creating...' : initialData ? 'Update Alert' : 'Create Alert'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
