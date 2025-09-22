"use client";

import { useState, useEffect } from 'react';
import { AlertNotification } from '@/lib/types/alerts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Bell, 
  BellOff, 
  X, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Activity,
  Target,
  Mail,
  MessageSquare,
  Smartphone,
  SmartphoneIcon
} from 'lucide-react';

interface NotificationsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const CONDITION_ICONS = {
  PRICE_ABOVE: TrendingUp,
  PRICE_BELOW: TrendingDown,
  PRICE_CHANGE_PERCENT_UP: TrendingUp,
  PRICE_CHANGE_PERCENT_DOWN: TrendingDown,
  VOLUME_SPIKE: Activity,
  TECHNICAL_LEVEL_BREAK: Target,
};

const CONDITION_LABELS = {
  PRICE_ABOVE: 'Price Above',
  PRICE_BELOW: 'Price Below',
  PRICE_CHANGE_PERCENT_UP: 'Price Increase',
  PRICE_CHANGE_PERCENT_DOWN: 'Price Decrease',
  VOLUME_SPIKE: 'Volume Spike',
  TECHNICAL_LEVEL_BREAK: 'Technical Level',
};

export function NotificationsPanel({ isOpen, onClose }: NotificationsPanelProps) {
  const [notifications, setNotifications] = useState<AlertNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/notifications');
      const data = await response.json();
      
      if (response.ok) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId }),
      });
      
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const clearAll = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'DELETE',
      });
      
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const formatValue = (condition: string, value: number) => {
    switch (condition) {
      case 'PRICE_ABOVE':
      case 'PRICE_BELOW':
      case 'TECHNICAL_LEVEL_BREAK':
        return `$${value.toLocaleString()}`;
      case 'PRICE_CHANGE_PERCENT_UP':
      case 'PRICE_CHANGE_PERCENT_DOWN':
        return `${value}%`;
      case 'VOLUME_SPIKE':
        return `${value}x`;
      default:
        return value.toString();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-end">
      <Card className="w-96 h-full m-4 shadow-xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {unreadCount}
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Alert notifications and updates
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAll}
                className="text-muted-foreground hover:text-foreground"
              >
                Clear All
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <ScrollArea className="h-[calc(100vh-8rem)]">
            {isLoading ? (
              <div className="p-6 space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center">
                <BellOff className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Notifications</h3>
                <p className="text-muted-foreground">
                  You'll see alert notifications here when they trigger
                </p>
              </div>
            ) : (
              <div className="p-2">
                {notifications.map((notification) => {
                  const ConditionIcon = CONDITION_ICONS[notification.condition as keyof typeof CONDITION_ICONS];
                  const isRead = (notification as any).read;
                  
                  return (
                    <div
                      key={notification.id}
                      className={`p-4 border-b last:border-b-0 cursor-pointer transition-colors hover:bg-muted/50 ${
                        !isRead ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                      }`}
                      onClick={() => !isRead && markAsRead(notification.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                          {ConditionIcon ? (
                            <ConditionIcon className="h-5 w-5 text-primary" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-sm truncate">
                              {notification.name}
                            </h4>
                            {!isRead && (
                              <div className="h-2 w-2 bg-primary rounded-full flex-shrink-0"></div>
                            )}
                          </div>
                          
                          <p className="text-sm text-muted-foreground mb-2">
                            <span className="font-medium">{notification.symbol.toUpperCase()}</span> - {CONDITION_LABELS[notification.condition as keyof typeof CONDITION_LABELS]}
                          </p>
                          
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>
                              Current: <span className="font-medium">${notification.currentPrice.toFixed(2)}</span>
                            </span>
                            <span>
                              Target: <span className="font-medium">{formatValue(notification.condition, notification.targetValue)}</span>
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-muted-foreground">
                              {formatDate(notification.triggeredAt)}
                            </span>
                            <div className="flex items-center gap-1">
                              {notification.deliveryMethods.map((method, index) => (
                                <span key={index} className="text-xs">
                                  {method === 'IN_APP' ? <Bell className="h-4 w-4" /> : 
                                   method === 'EMAIL' ? <Mail className="h-4 w-4" /> :
                                   method === 'PUSH_NOTIFICATION' ? <SmartphoneIcon className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
