import type { AlertNotification } from '../types/alerts';
import { DeliveryType } from '../types/alerts';
import { EmailService } from './email-service';
import { SMSService } from './sms-service';
import { PushService } from './push-service';
import { prisma } from '@/lib/db';
import type { DeviceToken } from '@prisma/client';

export class NotificationService {
  private inAppNotifications: AlertNotification[] = [];
  private subscribers: ((notification: AlertNotification) => void)[] = [];
  private retryQueue: Array<{ notification: AlertNotification; attempts: number; nextRetry: number }> = [];
  private maxRetries = 3;
  private retryDelayMs = 5000; // 5 seconds

  // Send alert notification through all enabled delivery methods
  async sendAlertNotification(notification: AlertNotification): Promise<void> {
    const promises = notification.deliveryMethods.map(method => 
      this.sendNotificationWithRetry(notification, method)
    );

    await Promise.allSettled(promises);
  }

  // Send notification with retry mechanism
  private async sendNotificationWithRetry(notification: AlertNotification, method: DeliveryType): Promise<void> {
    try {
      await this.sendNotification(notification, method);
    } catch (error) {
      console.error(`Failed to send ${method} notification, adding to retry queue:`, error);
      this.addToRetryQueue(notification, method);
    }
  }

  // Add failed notification to retry queue
  private addToRetryQueue(notification: AlertNotification, method: DeliveryType): void {
    const retryItem = {
      notification: { ...notification, deliveryMethods: [method] },
      attempts: 0,
      nextRetry: Date.now() + this.retryDelayMs
    };
    this.retryQueue.push(retryItem);
  }

  // Process retry queue
  private async processRetryQueue(): Promise<void> {
    const now = Date.now();
    const itemsToRetry = this.retryQueue.filter(item => item.nextRetry <= now);
    
    for (const item of itemsToRetry) {
      if (item.attempts >= this.maxRetries) {
        console.error(`Max retries exceeded for notification ${item.notification.id}`);
        this.removeFromRetryQueue(item);
        continue;
      }

      try {
        await this.sendNotification(item.notification, item.notification.deliveryMethods[0]);
        this.removeFromRetryQueue(item);
        console.log(`Successfully retried notification ${item.notification.id}`);
      } catch (error) {
        item.attempts++;
        item.nextRetry = now + (this.retryDelayMs * (2 ** item.attempts)); // Exponential backoff
        console.warn(`Retry ${item.attempts} failed for notification ${item.notification.id}, next retry in ${item.nextRetry - now}ms`);
      }
    }
  }

  // Remove item from retry queue
  private removeFromRetryQueue(item: { notification: AlertNotification; attempts: number; nextRetry: number }): void {
    const index = this.retryQueue.indexOf(item);
    if (index > -1) {
      this.retryQueue.splice(index, 1);
    }
  }

  // Start retry processing
  startRetryProcessing(): void {
    setInterval(() => {
      this.processRetryQueue();
    }, 1000); // Check every second
  }

  // Send notification through specific delivery method
  private async sendNotification(notification: AlertNotification, method: DeliveryType): Promise<void> {
    try {
      switch (method) {
        case DeliveryType.IN_APP:
          await this.sendInAppNotification(notification);
          break;
        case DeliveryType.EMAIL:
          await this.sendEmailNotification(notification);
          break;
        case DeliveryType.PUSH_NOTIFICATION:
          await this.sendPushNotification(notification);
          break;
        case DeliveryType.SMS:
          await this.sendSMSNotification(notification);
          break;
        default:
          console.warn(`Unknown delivery method: ${method}`);
      }
    } catch (error) {
      console.error(`Failed to send ${method} notification:`, error);
      throw error; // Re-throw to trigger retry mechanism
    }
  }

  // In-app notification
  private async sendInAppNotification(notification: AlertNotification): Promise<void> {
    // Store notification for in-app display
    this.inAppNotifications.unshift(notification);
    
    // Keep only last 100 notifications
    if (this.inAppNotifications.length > 100) {
      this.inAppNotifications = this.inAppNotifications.slice(0, 100);
    }

    // Notify subscribers
    for (const callback of this.subscribers) {
      try {
        callback(notification);
      } catch (error) {
        console.error('Error notifying subscriber:', error);
      }
    }

    console.log(`In-app notification sent: ${notification.name} - ${notification.symbol}`);
  }

  // Email notification
  private async sendEmailNotification(notification: AlertNotification): Promise<void> {
    try {
      // Get user email from database
      const user = await prisma.user.findUnique({
        where: { id: notification.userId },
        select: { email: true }
      });

      if (!user?.email) {
        console.warn(`No email found for user ${notification.userId}`);
        return;
      }

      // Generate email content using EmailService
      const emailContent = EmailService.generateAlertEmailHTML({
        name: notification.name,
        symbol: notification.symbol,
        currentPrice: notification.currentPrice,
        condition: notification.condition,
        targetValue: notification.targetValue,
        triggeredAt: notification.triggeredAt,
      });

      // Send email via SendGrid
      const success = await EmailService.sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      });

      if (success) {
        console.log(`Email notification sent successfully to ${user.email}: ${notification.name}`);
      } else {
        console.error(`Failed to send email notification to ${user.email}`);
      }
    } catch (error) {
      console.error('Error sending email notification:', error);
    }
  }

  // Push notification
  private async sendPushNotification(notification: AlertNotification): Promise<void> {
    try {
      // Get user's push tokens from database
      const user = await prisma.user.findUnique({
        where: { id: notification.userId },
        include: {
          deviceTokens: {
            where: { isActive: true }
          }
        }
      });

      if (!user) {
        console.warn(`User not found: ${notification.userId}`);
        return;
      }

      // Get active device tokens
      const pushTokens = (user.deviceTokens as DeviceToken[])
        .map((dt: DeviceToken) => dt.token)
        .filter((token): token is string => Boolean(token));

      if (pushTokens.length === 0) {
        console.warn(`No active push tokens found for user ${notification.userId}`);
        return;
      }

      // Generate push notification content
      const pushContent = PushService.generateAlertPushNotification({
        name: notification.name,
        symbol: notification.symbol,
        currentPrice: notification.currentPrice,
        condition: notification.condition,
        targetValue: notification.targetValue,
      });

      // Send push notification
      if (pushTokens.length === 1) {
        const success = await PushService.sendPushNotification({
          token: pushTokens[0],
          title: pushContent.title,
          body: pushContent.body,
          data: pushContent.data,
        });

        if (success) {
          console.log(`Push notification sent successfully to user ${notification.userId}`);
        } else {
          console.error(`Failed to send push notification to user ${notification.userId}`);
        }
      } else {
        // Send multicast notification
        const result = await PushService.sendMulticastPushNotification({
          tokens: pushTokens,
          title: pushContent.title,
          body: pushContent.body,
          data: pushContent.data,
        });

        console.log(`Multicast push notification sent to user ${notification.userId}: ${result.successCount} success, ${result.failureCount} failures`);
      }
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  }

  // SMS notification
  private async sendSMSNotification(notification: AlertNotification): Promise<void> {
    try {
      // Get user's phone number from database
      const user = await prisma.user.findUnique({
        where: { id: notification.userId },
        select: { phoneNumber: true }
      });

      if (!user) {
        console.warn(`User not found: ${notification.userId}`);
        return;
      }

      if (!user.phoneNumber) {
        console.warn(`No phone number found for user ${notification.userId}`);
        return;
      }

      // Validate phone number format
      if (!SMSService.isValidPhoneNumber(user.phoneNumber)) {
        console.warn(`Invalid phone number format for user ${notification.userId}: ${user.phoneNumber}`);
        return;
      }

      // Generate SMS content
      const smsContent = SMSService.generateAlertSMS({
        name: notification.name,
        symbol: notification.symbol,
        currentPrice: notification.currentPrice,
        condition: notification.condition,
        targetValue: notification.targetValue,
      });

      // Send SMS via Twilio
      const success = await SMSService.sendSMS({
        to: user.phoneNumber,
        body: smsContent,
      });

      if (success) {
        console.log(`SMS notification sent successfully to ${user.phoneNumber}: ${notification.name}`);
      } else {
        console.error(`Failed to send SMS notification to ${user.phoneNumber}`);
      }
    } catch (error) {
      console.error('Error sending SMS notification:', error);
    }
  }


  // Get human-readable condition text
  private getConditionText(condition: string): string {
    switch (condition) {
      case 'PRICE_ABOVE':
        return 'Price above target';
      case 'PRICE_BELOW':
        return 'Price below target';
      case 'PRICE_CHANGE_PERCENT_UP':
        return 'Price increase detected';
      case 'PRICE_CHANGE_PERCENT_DOWN':
        return 'Price decrease detected';
      case 'VOLUME_SPIKE':
        return 'Volume spike detected';
      case 'TECHNICAL_LEVEL_BREAK':
        return 'Technical level broken';
      default:
        return 'Alert condition met';
    }
  }

  // Get in-app notifications
  getInAppNotifications(): AlertNotification[] {
    return [...this.inAppNotifications];
  }

  // Subscribe to new notifications
  subscribe(callback: (notification: AlertNotification) => void): () => void {
    this.subscribers.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  // Mark notification as read
  markAsRead(notificationId: string): void {
    const notification = this.inAppNotifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
  }

  // Clear all notifications
  clearAll(): void {
    this.inAppNotifications = [];
  }

  // Get notification count
  getUnreadCount(): number {
    return this.inAppNotifications.filter(n => !n.read).length;
  }
}
