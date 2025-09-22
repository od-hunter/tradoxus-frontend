"use client";

import { useState, useEffect, useCallback } from 'react';
import { Alert, CreateAlertRequest, UpdateAlertRequest, AlertNotification } from '@/lib/types/alerts';

export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = useCallback(async (activeOnly = false) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const url = activeOnly ? '/api/alerts?activeOnly=true' : '/api/alerts';
      const response = await fetch(url);
      const data = await response.json();
      
      if (response.ok) {
        setAlerts(data.alerts || []);
      } else {
        throw new Error(data.error || 'Failed to fetch alerts');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch alerts');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createAlert = useCallback(async (data: CreateAlertRequest) => {
    try {
      const response = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      
      if (response.ok) {
        await fetchAlerts();
        return result.alert;
      } else {
        throw new Error(result.error || 'Failed to create alert');
      }
    } catch (err) {
      throw err;
    }
  }, [fetchAlerts]);

  const updateAlert = useCallback(async (data: UpdateAlertRequest) => {
    try {
      const response = await fetch(`/api/alerts/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      
      if (response.ok) {
        await fetchAlerts();
        return result.alert;
      } else {
        throw new Error(result.error || 'Failed to update alert');
      }
    } catch (err) {
      throw err;
    }
  }, [fetchAlerts]);

  const deleteAlert = useCallback(async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchAlerts();
      } else {
        const result = await response.json();
        throw new Error(result.error || 'Failed to delete alert');
      }
    } catch (err) {
      throw err;
    }
  }, [fetchAlerts]);

  const toggleAlert = useCallback(async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}/toggle`, {
        method: 'POST',
      });

      const result = await response.json();
      
      if (response.ok) {
        await fetchAlerts();
        return result.alert;
      } else {
        throw new Error(result.error || 'Failed to toggle alert');
      }
    } catch (err) {
      throw err;
    }
  }, [fetchAlerts]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  return {
    alerts,
    isLoading,
    error,
    fetchAlerts,
    createAlert,
    updateAlert,
    deleteAlert,
    toggleAlert,
  };
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<AlertNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      setIsLoading(true);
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
  }, []);

  const markAsRead = useCallback(async (notificationId: string) => {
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
  }, []);

  const clearAll = useCallback(async () => {
    try {
      await fetch('/api/notifications', {
        method: 'DELETE',
      });
      
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }, []);

  return {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    markAsRead,
    clearAll,
  };
}
