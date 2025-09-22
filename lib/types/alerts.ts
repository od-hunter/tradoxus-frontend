export enum AlertCondition {
  PRICE_ABOVE = 'PRICE_ABOVE',
  PRICE_BELOW = 'PRICE_BELOW',
  PRICE_CHANGE_PERCENT_UP = 'PRICE_CHANGE_PERCENT_UP',
  PRICE_CHANGE_PERCENT_DOWN = 'PRICE_CHANGE_PERCENT_DOWN',
  VOLUME_SPIKE = 'VOLUME_SPIKE',
  TECHNICAL_LEVEL_BREAK = 'TECHNICAL_LEVEL_BREAK',
}

export enum DeliveryType {
  IN_APP = 'IN_APP',
  EMAIL = 'EMAIL',
  PUSH_NOTIFICATION = 'PUSH_NOTIFICATION',
  SMS = 'SMS',
}

export interface Alert {
  id: string;
  userId: string;
  symbol: string;
  name: string;
  condition: AlertCondition;
  value: number;
  isActive: boolean;
  deliveryMethods: AlertDeliveryMethod[];
  createdAt: Date;
  updatedAt: Date;
  triggeredAt?: Date;
  lastChecked?: Date;
}

export interface AlertDeliveryMethod {
  id: string;
  alertId: string;
  type: DeliveryType;
  config?: Record<string, any>;
  isEnabled: boolean;
  createdAt: Date;
}

export interface AlertTrigger {
  id: string;
  alertId: string;
  symbol: string;
  price: number;
  condition: AlertCondition;
  value: number;
  triggeredAt: Date;
  deliveredAt?: Date;
  deliveryStatus?: Record<string, any>;
}

export interface CreateAlertRequest {
  symbol: string;
  name: string;
  condition: AlertCondition;
  value: number;
  deliveryMethods: {
    type: DeliveryType;
    config?: Record<string, any>;
  }[];
}

export interface UpdateAlertRequest extends Partial<CreateAlertRequest> {
  id: string;
  isActive?: boolean;
}

export interface AlertNotification {
  id: string;
  alertId: string;
  userId: string;
  symbol: string;
  name: string;
  condition: AlertCondition;
  currentPrice: number;
  targetValue: number;
  triggeredAt: Date;
  deliveryMethods: DeliveryType[];
  read?: boolean;
}

export interface AssetInfo {
  symbol: string;
  name: string;
  currentPrice: number;
  change24h: number;
  changePercent24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
}

export interface AlertCheckResult {
  alertId: string;
  triggered: boolean;
  currentPrice: number;
  targetValue: number;
  condition: AlertCondition;
  reason?: string;
}
