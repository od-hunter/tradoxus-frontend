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
import type { Alert, CreateAlertRequest, UpdateAlertRequest, AlertCondition } from '@/lib/types/alerts';
import { useAlerts } from '@/hooks/use-alerts';
import { AlertForm } from '@/components/alerts/alert-form';

export default function AlertsPage() {
  const { alerts, isLoading, createAlert, updateAlert, deleteAlert, toggleAlert } = useAlerts();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [viewAlert, setViewAlert] = useState<Alert | null>(null);
  const [editAlert, setEditAlert] = useState<Alert | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    condition: '',
    targetValue: ''
  });

  useEffect(() => {}, []);

  const handleCreateAlert = async (data: CreateAlertRequest) => {
    await createAlert(data);
    setShowCreateForm(false);
  };

  const handleToggleAlert = async (alertId: string) => {
    try {
      await toggleAlert(alertId);
    } catch (error) {
      console.error('Error toggling alert:', error);
    }
  };

  const handleDeleteAlert = async (alertId: string) => {
    try {
      await deleteAlert(alertId);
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
      const updatePayload: UpdateAlertRequest = {
        id: editAlert.id,
        name: editForm.name,
        condition: editForm.condition as unknown as AlertCondition,
        value: Number.parseFloat(editForm.targetValue),
      };
      await updateAlert(updatePayload);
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

  const getConditionText = (condition: string, value: number) => {
    switch (condition) {
      case 'PRICE_ABOVE':
        return `Above ${formatCurrency(value)}`;
      case 'PRICE_BELOW':
        return `Below ${formatCurrency(value)}`;
      case 'PRICE_CHANGE_PERCENT_UP':
        return `+${value}%`;
      case 'PRICE_CHANGE_PERCENT_DOWN':
        return `-${value}%`;
      case 'VOLUME_SPIKE':
        return `${value}x volume`;
      case 'TECHNICAL_LEVEL_BREAK':
        return `Break ${formatCurrency(value)}`;
      default:
        return condition;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary" />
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
        {/* Create Alert Modal */}
        {showCreateForm && (
          <AlertDialog open={showCreateForm} onOpenChange={setShowCreateForm}>
            <AlertDialogContent className="mx-0 p-0 sm:mx-auto max-w-2xl max-h-[90vh] overflow-y-auto">
              <AlertForm
                onSubmit={handleCreateAlert}
                onCancel={() => setShowCreateForm(false)}
              />
            </AlertDialogContent>
          </AlertDialog>
        )}

        {/* Alerts List */}
        <div className="space-y-4">
          {alerts.map((alert) => (
            <Card key={alert.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center">
                      <span className="font-medium">{alert.symbol}</span>
                    </div>
                    <div>
                      <p className="font-medium">{alert.name}</p>
                      <p className="text-sm text-gray-600">
                        {getConditionText(String(alert.condition), (alert as any).value)}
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
                    <div className="text-sm"><span className="font-medium">Condition:</span> {getConditionText(String(viewAlert.condition), (viewAlert as any).value)}</div>
                    <div className="text-sm"><span className="font-medium">Active:</span> {viewAlert.isActive ? 'Yes' : 'No'}</div>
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