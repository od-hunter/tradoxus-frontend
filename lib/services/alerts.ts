import { PrismaClient } from '@prisma/client';
import { 
  Alert, 
  AlertCondition, 
  DeliveryType, 
  CreateAlertRequest, 
  UpdateAlertRequest,
  AlertCheckResult,
  AssetInfo
} from '../types/alerts';

const prisma = new PrismaClient();

export class AlertsService {
  // Create a new alert
  static async createAlert(userId: string, data: CreateAlertRequest): Promise<Alert> {
    const alert = await prisma.alert.create({
      data: {
        userId,
        symbol: data.symbol.toLowerCase(),
        name: data.name,
        condition: data.condition,
        value: data.value,
        deliveryMethods: {
          create: data.deliveryMethods.map(method => ({
            type: method.type,
            config: method.config || {},
            isEnabled: true,
          })),
        },
      },
      include: {
        deliveryMethods: true,
      },
    });

    return alert as Alert;
  }

  // Get all alerts for a user
  static async getUserAlerts(userId: string, activeOnly: boolean = false): Promise<Alert[]> {
    const alerts = await prisma.alert.findMany({
      where: {
        userId,
        ...(activeOnly && { isActive: true }),
      },
      include: {
        deliveryMethods: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return alerts as Alert[];
  }

  // Get active alerts for a specific symbol (efficient for monitoring)
  static async getActiveAlertsForSymbol(symbol: string): Promise<Alert[]> {
    const alerts = await prisma.alert.findMany({
      where: {
        symbol: symbol.toLowerCase(),
        isActive: true,
      },
      include: {
        deliveryMethods: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return alerts as Alert[];
  }

  // Get all active alerts (for bulk operations)
  static async getAllActiveAlerts(): Promise<Alert[]> {
    const alerts = await prisma.alert.findMany({
      where: {
        isActive: true,
      },
      include: {
        deliveryMethods: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return alerts as Alert[];
  }

  // Update an alert
  static async updateAlert(userId: string, data: UpdateAlertRequest): Promise<Alert> {
    const { id, deliveryMethods, ...updateData } = data;

    // First, verify the alert belongs to the user
    const existingAlert = await prisma.alert.findFirst({
      where: { id, userId },
    });

    if (!existingAlert) {
      throw new Error('Alert not found or access denied');
    }

    const alert = await prisma.alert.update({
      where: { id },
      data: {
        ...updateData,
        ...(deliveryMethods && {
          deliveryMethods: {
            deleteMany: {},
            create: deliveryMethods.map(method => ({
              type: method.type,
              config: method.config || {},
              isEnabled: true,
            })),
          },
        }),
      },
      include: {
        deliveryMethods: true,
      },
    });

    return alert as Alert;
  }

  // Delete an alert
  static async deleteAlert(userId: string, alertId: string): Promise<boolean> {
    const result = await prisma.alert.deleteMany({
      where: {
        id: alertId,
        userId,
      },
    });

    return result.count > 0;
  }

  // Toggle alert active status
  static async toggleAlert(userId: string, alertId: string): Promise<Alert> {
    const alert = await prisma.alert.findFirst({
      where: { id: alertId, userId },
    });

    if (!alert) {
      throw new Error('Alert not found or access denied');
    }

    const updatedAlert = await prisma.alert.update({
      where: { id: alertId },
      data: { isActive: !alert.isActive },
      include: {
        deliveryMethods: true,
      },
    });

    return updatedAlert as Alert;
  }

  // Get active alerts for a specific symbol
  static async getActiveAlertsForSymbol(symbol: string): Promise<Alert[]> {
    const alerts = await prisma.alert.findMany({
      where: {
        symbol: symbol.toLowerCase(),
        isActive: true,
      },
      include: {
        deliveryMethods: true,
      },
    });

    return alerts as Alert[];
  }

  // Check if an alert should be triggered
  static checkAlertCondition(
    alert: Alert, 
    currentPrice: number, 
    previousPrice?: number,
    volume24h?: number,
    avgVolume24h?: number
  ): AlertCheckResult {
    const { condition, value } = alert;
    let triggered = false;
    let reason = '';

    switch (condition) {
      case AlertCondition.PRICE_ABOVE:
        triggered = currentPrice >= value;
        reason = triggered ? `Price ${currentPrice} is above target ${value}` : '';
        break;

      case AlertCondition.PRICE_BELOW:
        triggered = currentPrice <= value;
        reason = triggered ? `Price ${currentPrice} is below target ${value}` : '';
        break;

      case AlertCondition.PRICE_CHANGE_PERCENT_UP:
        if (previousPrice) {
          const changePercent = ((currentPrice - previousPrice) / previousPrice) * 100;
          triggered = changePercent >= value;
          reason = triggered ? `Price increased ${changePercent.toFixed(2)}% (target: ${value}%)` : '';
        }
        break;

      case AlertCondition.PRICE_CHANGE_PERCENT_DOWN:
        if (previousPrice) {
          const changePercent = ((currentPrice - previousPrice) / previousPrice) * 100;
          triggered = changePercent <= -value;
          reason = triggered ? `Price decreased ${Math.abs(changePercent).toFixed(2)}% (target: ${value}%)` : '';
        }
        break;

      case AlertCondition.VOLUME_SPIKE:
        if (volume24h && avgVolume24h) {
          const volumeRatio = volume24h / avgVolume24h;
          triggered = volumeRatio >= value;
          reason = triggered ? `Volume spike detected: ${volumeRatio.toFixed(2)}x average` : '';
        }
        break;

      case AlertCondition.TECHNICAL_LEVEL_BREAK:
        // This would require more complex technical analysis
        // For now, we'll implement a simple support/resistance break
        triggered = currentPrice >= value || currentPrice <= value;
        reason = triggered ? `Technical level ${value} was broken` : '';
        break;

      default:
        triggered = false;
        reason = 'Unknown condition';
    }

    return {
      alertId: alert.id,
      triggered,
      currentPrice,
      targetValue: value,
      condition: alert.condition,
      reason: triggered ? reason : undefined,
    };
  }

  // Record alert trigger
  static async recordAlertTrigger(
    alertId: string,
    symbol: string,
    price: number,
    condition: AlertCondition,
    value: number,
    deliveryStatus?: Record<string, any>
  ): Promise<void> {
    await prisma.alertTrigger.create({
      data: {
        alertId,
        symbol: symbol.toLowerCase(),
        price,
        condition,
        value,
        deliveryStatus,
      },
    });

    // Update the alert's last triggered time
    await prisma.alert.update({
      where: { id: alertId },
      data: { triggeredAt: new Date() },
    });
  }

  // Update alert last checked time
  static async updateAlertLastChecked(alertId: string): Promise<void> {
    await prisma.alert.update({
      where: { id: alertId },
      data: { lastChecked: new Date() },
    });
  }

  // Get alert statistics for a user
  static async getAlertStats(userId: string): Promise<{
    total: number;
    active: number;
    triggered: number;
    recentTriggers: number;
  }> {
    const [total, active, triggered, recentTriggers] = await Promise.all([
      prisma.alert.count({ where: { userId } }),
      prisma.alert.count({ where: { userId, isActive: true } }),
      prisma.alert.count({ where: { userId, triggeredAt: { not: null } } }),
      prisma.alertTrigger.count({
        where: {
          alert: { userId },
          triggeredAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
          },
        },
      }),
    ]);

    return { total, active, triggered, recentTriggers };
  }

  // Get recent alert triggers for a user
  static async getRecentTriggers(userId: string, limit: number = 10) {
    return await prisma.alertTrigger.findMany({
      where: {
        alert: { userId },
      },
      include: {
        alert: {
          select: {
            name: true,
            symbol: true,
          },
        },
      },
      orderBy: {
        triggeredAt: 'desc',
      },
      take: limit,
    });
  }
}
