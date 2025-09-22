"use client";

import { useState } from 'react';
import { Alert, AlertCondition, DeliveryType } from '@/lib/types/alerts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Bell, 
  BellOff, 
  Edit, 
  Trash2, 
  MoreVertical, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Target,
  Clock
} from 'lucide-react';

interface AlertListProps {
  alerts: Alert[];
  onEdit: (alert: Alert) => void;
  onDelete: (alertId: string) => void;
  onToggle: (alertId: string) => void;
  isLoading?: boolean;
}

const CONDITION_ICONS = {
  [AlertCondition.PRICE_ABOVE]: TrendingUp,
  [AlertCondition.PRICE_BELOW]: TrendingDown,
  [AlertCondition.PRICE_CHANGE_PERCENT_UP]: TrendingUp,
  [AlertCondition.PRICE_CHANGE_PERCENT_DOWN]: TrendingDown,
  [AlertCondition.VOLUME_SPIKE]: Activity,
  [AlertCondition.TECHNICAL_LEVEL_BREAK]: Target,
};

const CONDITION_LABELS = {
  [AlertCondition.PRICE_ABOVE]: 'Price Above',
  [AlertCondition.PRICE_BELOW]: 'Price Below',
  [AlertCondition.PRICE_CHANGE_PERCENT_UP]: 'Price Increase %',
  [AlertCondition.PRICE_CHANGE_PERCENT_DOWN]: 'Price Decrease %',
  [AlertCondition.VOLUME_SPIKE]: 'Volume Spike',
  [AlertCondition.TECHNICAL_LEVEL_BREAK]: 'Technical Level',
};

const DELIVERY_ICONS = {
  [DeliveryType.IN_APP]: Bell,
  [DeliveryType.EMAIL]: '📧',
  [DeliveryType.PUSH_NOTIFICATION]: '📱',
  [DeliveryType.SMS]: '💬',
};

export function AlertList({ alerts, onEdit, onDelete, onToggle, isLoading = false }: AlertListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleDelete = async (alertId: string) => {
    setDeletingId(alertId);
    try {
      await onDelete(alertId);
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggle = async (alertId: string) => {
    setTogglingId(alertId);
    try {
      await onToggle(alertId);
    } finally {
      setTogglingId(null);
    }
  };

  const formatValue = (condition: AlertCondition, value: number) => {
    switch (condition) {
      case AlertCondition.PRICE_ABOVE:
      case AlertCondition.PRICE_BELOW:
      case AlertCondition.TECHNICAL_LEVEL_BREAK:
        return `$${value.toLocaleString()}`;
      case AlertCondition.PRICE_CHANGE_PERCENT_UP:
      case AlertCondition.PRICE_CHANGE_PERCENT_DOWN:
        return `${value}%`;
      case AlertCondition.VOLUME_SPIKE:
        return `${value}x`;
      default:
        return value.toString();
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-muted rounded w-1/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Alerts Yet</h3>
          <p className="text-muted-foreground">
            Create your first alert to get notified about price movements
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {alerts.map((alert) => {
        const ConditionIcon = CONDITION_ICONS[alert.condition];
        const isDeleting = deletingId === alert.id;
        const isToggling = togglingId === alert.id;

        return (
          <Card key={alert.id} className={`transition-all ${!alert.isActive ? 'opacity-60' : ''}`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <ConditionIcon className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-lg">{alert.name}</h3>
                    <Badge variant={alert.isActive ? 'default' : 'secondary'}>
                      {alert.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>
                      <span className="font-medium">{alert.symbol.replace('usdt', '/USDT').toUpperCase()}</span> - {CONDITION_LABELS[alert.condition]} {formatValue(alert.condition, alert.value)}
                    </p>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        Created {formatDate(alert.createdAt)}
                      </div>
                      
                      {alert.triggeredAt && (
                        <div className="flex items-center gap-1 text-green-600">
                          <Bell className="h-4 w-4" />
                          Last triggered {formatDate(alert.triggeredAt)}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-sm text-muted-foreground">Delivery:</span>
                    <div className="flex items-center gap-1">
                      {alert.deliveryMethods
                        .filter(method => method.isEnabled)
                        .map((method, index) => (
                          <span key={index} className="text-sm">
                            {typeof DELIVERY_ICONS[method.type] === 'string' 
                              ? DELIVERY_ICONS[method.type] 
                              : '🔔'
                            } {method.type.replace('_', ' ')}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" disabled={isDeleting || isToggling}>
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(alert)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleToggle(alert.id)}
                      disabled={isToggling}
                    >
                      {alert.isActive ? (
                        <>
                          <BellOff className="h-4 w-4 mr-2" />
                          {isToggling ? 'Deactivating...' : 'Deactivate'}
                        </>
                      ) : (
                        <>
                          <Bell className="h-4 w-4 mr-2" />
                          {isToggling ? 'Activating...' : 'Activate'}
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleDelete(alert.id)}
                      disabled={isDeleting}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
